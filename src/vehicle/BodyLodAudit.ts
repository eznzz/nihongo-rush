import * as T from 'three';
export function auditBodyLod(body:T.Group){
 let candidateTriangles=0,protectedTriangles=0,candidateMeshes=0,protectedMeshes=0;
 const protectedName=/light|lamp|emissive|brake|tail|glow|popup|hinge|wheel|tyre|tire|rim|glass|window|mirror|exhaust|misc_a/i;
 body.traverse(o=>{
 if(!(o instanceof T.Mesh))return;
 const triangles=Math.floor((o.geometry.index?.count??o.geometry.getAttribute('position')?.count??0)/3);
 let protect=o instanceof T.SkinnedMesh||o instanceof T.InstancedMesh||Array.isArray(o.material)||!!o.geometry.morphAttributes.position?.length||o.children.length>0;
 for(let n:T.Object3D|null=o;n&&n!==body;n=n.parent)if(protectedName.test(n.name)||!n.visible)protect=true;
 for(const m of Array.isArray(o.material)?o.material:[o.material])if(m.transparent||m.alphaTest>0||protectedName.test(m.name)||(m instanceof T.MeshPhysicalMaterial&&m.transmission>0)||(m instanceof T.MeshStandardMaterial&&(m.emissiveMap||m.emissive.getHex()!==0)))protect=true;
 if(protect){protectedMeshes++;protectedTriangles+=triangles;}else{candidateMeshes++;candidateTriangles+=triangles;}
 });return {candidateMeshes,protectedMeshes,candidateTriangles,protectedTriangles};
}
