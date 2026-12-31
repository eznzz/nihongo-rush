import * as T from 'three';

const cache=new WeakMap<T.Material,T.MeshLambertMaterial>();
const protectedName=/light|lamp|emissive|brake|tail|glow|glass|window|mirror|chrome/i;

function hasSpecialState(m:T.MeshStandardMaterial){
 return m instanceof T.MeshPhysicalMaterial||m.transparent||m.opacity!==1||m.alphaTest>0||!!m.alphaMap||!!m.envMap||!!m.emissiveMap||m.emissive.getHex()!==0||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||m.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey||m.blending!==T.NormalBlending||m.stencilWrite||!!m.clippingPlanes?.length||m.wireframe||protectedName.test(m.name);
}
function protectedMesh(o:T.Mesh){
 if(o instanceof T.SkinnedMesh||Object.values(o.geometry.morphAttributes).some(a=>(a?.length??0)>0))return true;
 for(let parent:T.Object3D|null=o;parent;parent=parent.parent)if(protectedName.test(parent.name))return true;
 return false;
}

// Keep special, transparent, reflective and emissive surfaces on their original shaders.
export function arcadeDiffuseMaterial(m:T.Material):T.Material{
 if(!(m instanceof T.MeshStandardMaterial)||hasSpecialState(m)||m.metalness>.25)return m;
 const cached=cache.get(m);if(cached)return cached;
 const n=new T.MeshLambertMaterial({
  color:m.color,map:m.map,aoMap:m.aoMap,aoMapIntensity:m.aoMapIntensity,
  lightMap:m.lightMap,lightMapIntensity:m.lightMapIntensity,
  side:m.side,vertexColors:m.vertexColors,fog:m.fog,
  depthTest:m.depthTest,depthWrite:m.depthWrite,colorWrite:m.colorWrite,
  polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,
  polygonOffsetUnits:m.polygonOffsetUnits,toneMapped:m.toneMapped,
 });
 n.name=m.name;cache.set(m,n);return n;
}
export function simplifyArcadeNpcMaterials(root:T.Object3D){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||protectedMesh(o))return;
  o.material=Array.isArray(o.material)?o.material.map(arcadeDiffuseMaterial):arcadeDiffuseMaterial(o.material);
 });
}

// Explicitly selected static surfaces only.
export function arcadeSurfaceMaterial(profile:string|null,params:T.MeshStandardMaterialParameters):T.MeshStandardMaterial|T.MeshLambertMaterial{
 if(profile!=='arcade')return new T.MeshStandardMaterial(params);
 const {color,map,side,vertexColors,fog}=params;
 const diffuse:T.MeshLambertMaterialParameters={};
 if(color!==undefined)diffuse.color=color;if(map!==undefined)diffuse.map=map;
 if(side!==undefined)diffuse.side=side;if(vertexColors!==undefined)diffuse.vertexColors=vertexColors;if(fog!==undefined)diffuse.fog=fog;
 return new T.MeshLambertMaterial(diffuse);
}

// Preserve Standard material identity and atlas shader compatibility while removing secondary maps.
export function stripArcadeSurfaceLayers(material:T.MeshStandardMaterial,profile:string|null){
 if(profile!=='arcade')return;
 material.normalMap=null;material.bumpMap=null;material.roughnessMap=null;material.metalnessMap=null;material.aoMap=null;
 material.roughness=1;material.metalness=0;material.needsUpdate=true;
}

export function simplifyArcadePlayerMaterials(root:T.Object3D){
 // Clone only eligible rubber materials, avoiding mutation of shared source assets.
 const replacements=new Map<T.MeshStandardMaterial,T.MeshStandardMaterial>();
 const protectedMaterials=new Set<T.Material>();
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||!protectedMesh(o))return;
  for(const m of Array.isArray(o.material)?o.material:[o.material])protectedMaterials.add(m);
 });
 const replace=(m:T.Material):T.Material=>{
  if(!(m instanceof T.MeshStandardMaterial)||hasSpecialState(m)||protectedMaterials.has(m)||!/(?:tyre|tire|rubber)/i.test(m.name))return m;
  if(!m.normalMap&&!m.bumpMap&&!m.roughnessMap&&!m.metalnessMap&&!m.aoMap&&m.roughness===1&&m.metalness===0)return m;
  const cached=replacements.get(m);if(cached)return cached;
  const copy=m.clone();stripArcadeSurfaceLayers(copy,'arcade');replacements.set(m,copy);return copy;
 };
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||protectedMesh(o))return;
  o.material=Array.isArray(o.material)?o.material.map(replace):replace(o.material);
 });
}
