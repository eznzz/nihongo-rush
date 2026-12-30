import * as T from 'three';

const cache=new WeakMap<T.Material,T.MeshLambertMaterial>();
const protectedName=/light|lamp|emissive|brake|tail|glow|glass|window|mirror|chrome/i;

// Keep special, transparent, reflective and emissive surfaces on their original shaders.
export function arcadeDiffuseMaterial(m:T.Material):T.Material{
 if(!(m instanceof T.MeshStandardMaterial)||m.transparent||m.opacity!==1||
    m.alphaTest>0||m.envMap||m.metalness>.25||m.emissiveMap||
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
  if(!(o instanceof T.Mesh)||o instanceof T.SkinnedMesh||protectedName.test(o.name))return;
  o.material=Array.isArray(o.material)?o.material.map(arcadeDiffuseMaterial):arcadeDiffuseMaterial(o.material);
 });
}
