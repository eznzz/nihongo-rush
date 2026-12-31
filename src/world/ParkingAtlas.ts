import * as T from 'three';
type Family='surfaces'|'objects'|'markings';
type Channel='basecolor'|'normal'|'orm'|'emissive';
type Region={uvOffset:number[];uvScale:number[];wrap:'repeat'|'repeatU'|'clamp'};
type Sheet={size:number[];tileCap:number;maxSafeMip:number;regions:Record<string,Region>;files:Partial<Record<Channel,string>>};
type Loaded={sheet:Sheet;maps:Partial<Record<Channel,T.Texture>>};
const families:Family[]=['surfaces','objects','markings'];
export class ParkingAtlas{
 private textures:T.Texture[]=[];
 private materials:T.Material[]=[];
 private stopped=false;
 private ready:Promise<Record<Family,Loaded>>;
 constructor(quality:string|null){
 const profile=quality==='low'||quality==='eco'?quality:'cinematic';
 const root=import.meta.env.BASE_URL+'textures/parking/';
 this.ready=fetch(root+'uv_manifest.json?v=300').then(r=>{if(!r.ok)throw Error('PA manifest');return r.json();}).then(async manifest=>{
 if(manifest.schema!=='wangan-pa-atlas-v3')throw Error('PA V3 manifest required');
 const sheets=manifest.profiles[profile] as Record<Family,Sheet>;
 const entries=await Promise.all(families.map(async family=>{
 const sheet=sheets[family],maps:Loaded['maps']={};
 await Promise.all(Object.entries(sheet.files).map(async ([channel,file])=>{
 const t=await new T.TextureLoader().loadAsync(root+file+'?v=300');
 if(this.stopped||t.image.width!==sheet.size[0]||t.image.height!==sheet.size[1]){t.dispose();throw Error('PA atlas dimensions or disposal');}
 t.colorSpace=channel==='basecolor'||channel==='emissive'?T.SRGBColorSpace:T.NoColorSpace;
 t.userData.wanganAtlas=true;t.userData.textureCategory=family==='markings'?'asphalt':'environment';t.userData.atlasTileSize=sheet.tileCap;
 t.anisotropy=1;if(sheet.maxSafeMip===0){t.generateMipmaps=false;t.minFilter=T.LinearFilter;}t.needsUpdate=true;
 this.textures.push(t);maps[channel as Channel]=t;
 }));
 return [family,{sheet,maps}] as const;
 }));
 return Object.fromEntries(entries) as Record<Family,Loaded>;
 });this.ready.catch(e=>{if(!this.stopped)console.warn('PA atlas fallback',e);});
 }
 async preload(){await this.ready.catch(()=>undefined);}
 surface(mat:T.MeshStandardMaterial,family:'surfaces'|'objects',region:string,emissive=false){
 this.ready.then(all=>{if(this.stopped)return;const {sheet,maps}=all[family],r=sheet.regions[region];if(!r)throw Error('PA missing region '+region);
 mat.map=maps.basecolor!;mat.normalMap=maps.normal!;mat.aoMap=mat.roughnessMap=mat.metalnessMap=maps.orm!;
 mat.color.set(0xffffff);mat.roughness=1;mat.metalness=1;mat.normalScale.set(.27,.27);
 if(emissive&&maps.emissive){mat.emissiveMap=maps.emissive;mat.emissive.set(0xffffff);mat.emissiveIntensity=.65;}
 this.region(mat,sheet,r);
 }).catch(e=>{if(!this.stopped)console.warn('PA material',region,e);});
 }
 decal(region:string,sign=false){
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,alphaTest:sign?0:.35,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,visible:false});this.materials.push(mat);
 this.ready.then(all=>{if(this.stopped)return;const family:Family=sign?'objects':'markings',{sheet,maps}=all[family],r=sheet.regions[region];if(!r)throw Error('PA missing decal '+region);
 mat.map=maps.basecolor!;this.region(mat,sheet,r);mat.visible=true;}).catch(e=>{if(!this.stopped)console.warn('PA material',region,e);});return mat;
 }
 private region(mat:T.MeshStandardMaterial,sheet:Sheet,r:Region){
 const o='paAtlasOffset',s='paAtlasScale',size='paAtlasSize',max='paAtlasMaxGradient';
 const wrap=(u:string)=>r.wrap==='repeat'?'fract('+u+')':r.wrap==='repeatU'?'vec2(fract('+u+'.x),clamp('+u+'.y,0.0,1.0))':'clamp('+u+',0.0,1.0)';
 const grad=(u:string,axis:string)=>'('+axis+'('+u+') * '+s+' * min(1.0, '+max+' / max(0.00001,max(length(dFdx('+u+') * '+s+' * '+size+'),length(dFdy('+u+') * '+s+' * '+size+')))))';
 mat.onBeforeCompile=shader=>{shader.uniforms.paAtlasOffset={value:new T.Vector2(r.uvOffset[0],r.uvOffset[1])};shader.uniforms.paAtlasScale={value:new T.Vector2(r.uvScale[0],r.uvScale[1])};shader.uniforms.paAtlasSize={value:new T.Vector2(sheet.size[0],sheet.size[1])};shader.uniforms.paAtlasMaxGradient={value:2**sheet.maxSafeMip};shader.fragmentShader='uniform vec2 paAtlasOffset; uniform vec2 paAtlasScale; uniform vec2 paAtlasSize; uniform float paAtlasMaxGradient;\n'+shader.fragmentShader;for(const chunk of ['map_fragment','normal_fragment_maps','roughnessmap_fragment','metalnessmap_fragment','aomap_fragment','emissivemap_fragment'] as const){
 shader.fragmentShader=shader.fragmentShader.replace('#include <'+chunk+'>',T.ShaderChunk[chunk].replace(/texture2D\s*\(\s*(map|normalMap|roughnessMap|metalnessMap|aoMap|emissiveMap)\s*,\s*(v\w+Uv)\s*\)/g,(_,m,u)=>'textureGrad('+m+', '+o+' + '+wrap(u)+' * '+s+', '+grad(u,'dFdx')+', '+grad(u,'dFdy')+')'));
 }};mat.customProgramCacheKey=()=> 'pa-v4-uniform-'+r.wrap;mat.needsUpdate=true;
 }
 dispose(){this.stopped=true;for(const t of this.textures)t.dispose();for(const m of this.materials)m.dispose();}
}
