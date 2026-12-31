import {atlasTextureBudget} from '../rendering/TextureLimit';
import * as T from 'three';
export const VIADUCT_ATLAS_WIDTH=1536,VIADUCT_ATLAS_HEIGHT=1024,VIADUCT_ATLAS_GUTTER=8;
// Pixel rectangles, top-left origin, exclusive max; identical for all three maps.
export const viaductRegions={
 pierConcrete:[0,0,512,512],deckConcrete:[512,0,1024,512],girderSteel:[1024,0,1536,512],
 weldSeam:[0,512,512,768],splicePlate:[512,512,1024,768],drainPipe:[1024,512,1280,768],
 mountingHardware:[1280,512,1536,768],cableTray:[0,768,512,1024],rubberJoint:[512,768,1024,1024],
 fixtureHousing:[1024,768,1536,1024]
} as const;
export type ViaductRegion=keyof typeof viaductRegions;
export function viaductRegionTransform(region:ViaductRegion){
 const [x0,y0,x1,y1]=viaductRegions[region],g=VIADUCT_ATLAS_GUTTER;
 return {offset:[(x0+g)/VIADUCT_ATLAS_WIDTH,1-(y1-g)/VIADUCT_ATLAS_HEIGHT],scale:[(x1-x0-2*g)/VIADUCT_ATLAS_WIDTH,(y1-y0-2*g)/VIADUCT_ATLAS_HEIGHT]};
}
export function viaductAtlasMode(value:string|null){return value==='full'||value==='1'||value==='compact'?'compact':null;}
type Maps={map:T.Texture;normalMap:T.Texture;orm:T.Texture};
export function loadViaductAtlas(_compact:boolean,ready:(maps:Maps)=>void){
 const {tile,width,height}=atlasTextureBudget();
 const loader=new T.TextureLoader(),loaded:T.Texture[]=[];let cancelled=false;
 const discard=()=>{for(const t of loaded)t.dispose();loaded.length=0;};
 const load=(channel:string)=>new Promise<T.Texture>((resolve,reject)=>{
  loader.load(import.meta.env.BASE_URL+'textures/atlases/wangan-viaduct-v1-'+channel+'-'+tile+'.webp?v=3',t=>{
   if(cancelled){t.dispose();reject(Error('cancelled'));return;}
   if(t.image.width!==width||t.image.height!==height){t.dispose();reject(Error('invalid '+channel+' dimensions'));return;}
   t.name='viaduct-atlas-'+channel;t.userData.wanganAtlas=true;t.userData.atlasTileSize=tile;t.colorSpace=channel==='basecolor'?T.SRGBColorSpace:T.NoColorSpace;
   t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;
   loaded.push(t);resolve(t);
  },undefined,reject);
 });
 Promise.all([load('basecolor'),load('normal'),load('orm')]).then(([map,normalMap,orm])=>{if(!cancelled)ready({map,normalMap,orm});}).catch(error=>{if(!cancelled)console.warn('Viaduct atlas unavailable; retaining fallback',error);cancelled=true;discard();});
 return ()=>{cancelled=true;discard();};
}
// Retain continuous local UVs, including the global station phase across chunks.
// Explicit gradients use the unwrapped UVs, avoiding the discontinuity at fract().
export function viaductAtlasChunk(source:string,region:ViaductRegion,uniform=false){
 const {offset,scale}=viaductRegionTransform(region);
 const o=uniform?'viaductAtlasOffset':'vec2('+offset.join(',')+')',s=uniform?'viaductAtlasScale':'vec2('+scale.join(',')+')';
 return source.replace(/texture2D\s*\(\s*(map|normalMap|roughnessMap|metalnessMap|aoMap)\s*,\s*(v\w+Uv)\s*\)/g,(_,map,uv)=>'textureGrad('+map+', '+o+' + fract('+uv+') * '+s+', dFdx('+uv+') * '+s+', dFdy('+uv+') * '+s+')');
}
export function applyViaductAtlas(mat:T.MeshStandardMaterial,region:ViaductRegion,maps:Maps){
 mat.map=maps.map;mat.normalMap=maps.normalMap;mat.roughnessMap=mat.metalnessMap=mat.aoMap=maps.orm;
 mat.color.set(0xffffff);mat.roughness=1;mat.metalness=1;mat.normalScale.set(.35,.35);
 mat.onBeforeCompile=shader=>{
  const {offset,scale}=viaductRegionTransform(region);shader.uniforms.viaductAtlasOffset={value:new T.Vector2(offset[0],offset[1])};shader.uniforms.viaductAtlasScale={value:new T.Vector2(scale[0],scale[1])};shader.fragmentShader='uniform vec2 viaductAtlasOffset; uniform vec2 viaductAtlasScale;\n'+shader.fragmentShader;
  for(const chunk of ['map_fragment','normal_fragment_maps','roughnessmap_fragment','metalnessmap_fragment','aomap_fragment'] as const){
   shader.fragmentShader=shader.fragmentShader.replace('#include <'+chunk+'>',viaductAtlasChunk(T.ShaderChunk[chunk],region,true));
  }
 };
 mat.customProgramCacheKey=()=> 'viaduct-atlas-uniform-v2';mat.needsUpdate=true;
}
