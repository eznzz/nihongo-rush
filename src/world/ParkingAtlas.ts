import * as T from 'three';
type Region={uvOffset:number[];uvScale:number[]};
type Sheet={size:number[];regions:Record<string,Region>};
export class ParkingAtlas{
 private textures:T.Texture[]=[];
 private materials:T.Material[]=[];
 private stopped=false;
 private ready:Promise<{environment:Sheet;markings:Sheet;signage:Sheet;maps:T.Texture[]}>;
 constructor(quality:string|null){
 const profile=quality==='low'||quality==='eco'?quality:'cinematic';
 const root=import.meta.env.BASE_URL+'textures/parking/';
 this.ready=fetch(root+'uv_manifest.json?v=210').then(r=>{if(!r.ok)throw Error('PA manifest');return r.json();}).then(async manifest=>{
 const sheets=manifest[profile] as {environment:Sheet;markings:Sheet;signage:Sheet};
 const specs:[string,Sheet,boolean][]=[['environment_basecolor',sheets.environment,true],['environment_normal',sheets.environment,false],['environment_orm',sheets.environment,false],['environment_emissive',sheets.environment,true],['markings_basecolor',sheets.markings,true],['signage_basecolor',sheets.signage,true]];
 const maps=await Promise.all(specs.map(([name,sheet,srgb])=>new T.TextureLoader().loadAsync(root+profile+'_'+name+'.webp?v=210').then(t=>{
 if(this.stopped||t.image.width!==sheet.size[0]||t.image.height!==sheet.size[1]){t.dispose();throw Error('PA atlas dimensions or disposal');}
 t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.userData.wanganAtlas=true;t.userData.textureCategory=name.startsWith('markings')?'asphalt':'environment';t.userData.atlasTileSize=sheet.size[0]/(name.startsWith('signage')?2:4);t.anisotropy=4;this.textures.push(t);return t;
 })));
 return {...sheets,maps};
 });this.ready.catch(e=>{if(!this.stopped)console.warn('PA atlas fallback',e);});
 }
 surface(mat:T.MeshStandardMaterial,region:string,repeat=false,emissive=false){
 this.ready.then(({environment,maps})=>{if(this.stopped)return;const r=environment.regions[region];if(!r){console.warn('PA missing atlas region',region);return;}
 mat.map=maps[0];mat.normalMap=maps[1];mat.aoMap=mat.roughnessMap=mat.metalnessMap=maps[2];mat.color.set(0xffffff);mat.roughness=1;mat.metalness=1;mat.normalScale.set(.25,.25);
 if(emissive){mat.emissiveMap=maps[3];mat.emissive.set(0xffffff);mat.emissiveIntensity=.65;}
 this.region(mat,r,region,repeat);
 }).catch(e=>{if(!this.stopped)console.warn('PA material',region,e);});
 }
 decal(region:string,sign=false){
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,alphaTest:sign?0:.35,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,visible:false});this.materials.push(mat);
 this.ready.then(({markings,signage,maps})=>{if(this.stopped)return;const r=(sign?signage:markings).regions[region];if(!r)return;mat.map=maps[sign?5:4];this.region(mat,r,region,false);mat.visible=true;}).catch(e=>{if(!this.stopped)console.warn('PA material',region,e);});return mat;
 }
 private region(mat:T.MeshStandardMaterial,r:Region,key:string,repeat:boolean){
 const o='vec2('+r.uvOffset.join(',')+')',s='vec2('+r.uvScale.join(',')+')';
 mat.onBeforeCompile=shader=>{for(const chunk of ['map_fragment','normal_fragment_maps','roughnessmap_fragment','metalnessmap_fragment','aomap_fragment','emissivemap_fragment'] as const){
 shader.fragmentShader=shader.fragmentShader.replace('#include <'+chunk+'>',T.ShaderChunk[chunk].replace(/texture2D\s*\(\s*(map|normalMap|roughnessMap|metalnessMap|aoMap|emissiveMap)\s*,\s*(v\w+Uv)\s*\)/g,(_,m,u)=>'textureGrad('+m+', '+o+' + '+(repeat?'fract('+u+')':'clamp('+u+',0.0,1.0)')+' * '+s+', dFdx('+u+') * '+s+', dFdy('+u+') * '+s+')'));
 }};mat.customProgramCacheKey=()=> 'pa-v1-'+key+'-'+repeat;mat.needsUpdate=true;
 }
 dispose(){this.stopped=true;for(const t of this.textures)t.dispose();for(const m of this.materials)m.dispose();}
}
