import * as T from 'three';

const cache=new WeakMap<T.Material,T.MeshLambertMaterial>();
const protectedName=/light|lamp|emissive|brake|tail|glow|glass|window|mirror|chrome/i;

// Keep special, transparent, reflective and emissive surfaces on their original shaders.
export function arcadeDiffuseMaterial(m:T.Material):T.Material{
 if(!(m instanceof T.MeshStandardMaterial)||m.transparent||m.opacity!==1||
    m.alphaTest>0||m.alphaMap||m.envMap||m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||m.customProgramCacheKey!==T.Material.prototype.customProgramCacheKey||m.metalness>.25||m.emissiveMap||
    m.emissive.getHex()!==0||protectedName.test(m.name)||
    m instanceof T.MeshPhysicalMaterial)return m;
 const cached=cache.get(m);if(cached)return cached;
 const n=new T.MeshLambertMaterial({
  color:m.color,map:m.map,aoMap:m.aoMap,aoMapIntensity:m.aoMapIntensity,
  side:m.side,vertexColors:m.vertexColors,fog:m.fog,
  depthTest:m.depthTest,depthWrite:m.depthWrite,colorWrite:m.colorWrite,
  polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,
  polygonOffsetUnits:m.polygonOffsetUnits,toneMapped:m.toneMapped,
 });
 n.name=m.name;cache.set(m,n);return n;
}
export function simplifyArcadeNpcMaterials(root:T.Object3D){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh)||o instanceof T.SkinnedMesh||o.geometry.morphAttributes.position?.length||protectedName.test(o.name))return;
  for(let parent:T.Object3D|null=o.parent;parent;parent=parent.parent)if(protectedName.test(parent.name))return;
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
 const seen=new Set<T.MeshStandardMaterial>();
 root.traverse(o=>{if(!(o instanceof T.Mesh)||o instanceof T.SkinnedMesh||protectedName.test(o.name))return;
 for(const m of Array.isArray(o.material)?o.material:[o.material]){
  if(!(m instanceof T.MeshStandardMaterial)||m instanceof T.MeshPhysicalMaterial||m.transparent||m.alphaTest>0||m.emissiveMap||m.emissive.getHex()!==0||protectedName.test(m.name)||!/(?:tyre|tire|rubber)/i.test(m.name)||seen.has(m))continue;
  seen.add(m);stripArcadeSurfaceLayers(m,'arcade');
 }
 });
}
