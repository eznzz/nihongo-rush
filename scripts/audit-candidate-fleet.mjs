import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder} from 'meshoptimizer';
import * as T from 'three';
import sharp from 'sharp';
import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

const manifest=JSON.parse(await readFile('assets/vehicles/candidate-fleet.json','utf8'));
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const expected=manifest.candidates.map(c=>c.file).sort(),actual=(await readdir(manifest.source)).filter(n=>n.endsWith('.glb')).sort();
if(JSON.stringify(expected)!==JSON.stringify(actual))throw Error('Candidate manifest differs from staged GLBs');
const rows=[];
const vec=v=>v.toArray().map(x=>Number(x.toFixed(5)));
const triangleCount=p=>{const n=p.getIndices()?.getCount()??p.getAttribute('POSITION')?.getCount()??0;return p.getMode()===4?Math.floor(n/3):[5,6].includes(p.getMode())?Math.max(0,n-2):0;};
const wheelName=/wheel|tyre|tire|rim|rubber|tread|disc|disk|hub|rotor/i;
const brakeName=/caliper|brake.?cal/i;
const lampName=/headlight|taillight|head.?lamp|tail.?lamp|lamp|light|emissive|glint|brake.?light/i;
const exhaustName=/exhaust|muffler|silencer|tailpipe/i;
for(const item of manifest.candidates){
 const file=join(manifest.source,item.file);
 try{
  const bytes=await readFile(file);
  if(bytes.length<20||bytes.toString('ascii',0,4)!=='glTF'||bytes.readUInt32LE(4)!==2||bytes.readUInt32LE(8)!==bytes.length)throw Error('Invalid GLB 2.0 header/length');
  const sha256=createHash('sha256').update(bytes).digest('hex');
  const gitBlob=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  if(bytes.length!==item.bytes||gitBlob!==item.gitBlob)throw Error('Candidate differs from uploaded manifest');
  const doc=await io.read(file),root=doc.getRoot(),scene=root.getDefaultScene()??root.listScenes()[0];
  if(!scene)throw Error('Missing scene');
  const box=new T.Box3(),parts=[];let instances=0,triangles=0,drawCalls=0,alphaDoubleSided=0,nonTriangles=0;
  const visit=(node,path='')=>{
   const name=node.getName()||'(unnamed)',next=path+'/'+name,world=new T.Matrix4().fromArray(node.getWorldMatrix()),mesh=node.getMesh();
   if(mesh)instances++;
   for(const [primitiveIndex,p] of (mesh?.listPrimitives()??[]).entries()){
    const pos=p.getAttribute('POSITION');if(!pos)continue;
    const bounds=new T.Box3(),v=new T.Vector3(),a=[];
    for(let i=0;i<pos.getCount();i++){pos.getElement(i,a);v.fromArray(a).applyMatrix4(world);if(![v.x,v.y,v.z].every(Number.isFinite))throw Error('Nonfinite position: '+next);bounds.expandByPoint(v);}
    if(bounds.isEmpty())continue;box.union(bounds);
    const mat=p.getMaterial(),material=mat?.getName()??'',tri=triangleCount(p),alpha=mat?.getAlphaMode()??'OPAQUE',doubleSided=mat?.getDoubleSided()??false;
    triangles+=tri;drawCalls++;if(![4,5,6].includes(p.getMode()))nonTriangles++;
    if(alpha==='BLEND'&&doubleSided)alphaDoubleSided++;
    parts.push({node:next,mesh:mesh.getName(),primitiveIndex,material,triangles:tri,vertices:pos.getCount(),mode:p.getMode(),uv:!!p.getAttribute('TEXCOORD_0'),alpha,doubleSided,bounds});
   }
   for(const child of node.listChildren())visit(child,next);
  };
  for(const node of scene.listChildren())visit(node);
  if(box.isEmpty()||!triangles)throw Error('Empty triangle geometry');
  const size=box.getSize(new T.Vector3()),rotate=size.x>size.z,rotation=new T.Matrix4().makeRotationY(rotate?Math.PI/2:0),aligned=box.clone().applyMatrix4(rotation),extent=aligned.getSize(new T.Vector3()),center=aligned.getCenter(new T.Vector3());
  if(extent.z<=0||extent.x<=0||extent.y<=0)throw Error('Degenerate bounds');
  const region=p=>{const bb=p.bounds.clone().applyMatrix4(rotation),s=bb.getSize(new T.Vector3()),c=bb.getCenter(new T.Vector3());return {node:p.node,mesh:p.mesh,primitive:p.primitiveIndex,material:p.material,triangles:p.triangles,size:vec(s.clone().divideScalar(extent.z)),center:vec(new T.Vector3(c.x-center.x,c.y-aligned.min.y,c.z-center.z).divideScalar(extent.z)),uv:p.uv,alpha:p.alpha,doubleSided:p.doubleSided};};
  const normalized=parts.map(region),quadrants={leftNegativeZ:[],rightNegativeZ:[],leftPositiveZ:[],rightPositiveZ:[]},packed=[];
  for(const p of normalized){
   const [x,y,z]=p.center,[w,h,l]=p.size,n=p.node+' '+p.mesh+' '+p.material;
   const good=h>.045&&h<.25&&l>.04&&l<.27&&w<.24&&Math.abs(x)>extent.x/extent.z*.15&&y<extent.y/extent.z*.55&&Math.abs(z)>.12;
   if(wheelName.test(n)&&(w>.3||l>.35)){packed.push(p);continue;}
   if(good&&!/arch|fender|bumper|chassis|suspension|underbody|door|bonnet|hood|body kit/i.test(n)){
    const k=(x<0?'left':'right')+(z<0?'NegativeZ':'PositiveZ');
    quadrants[k].push({...p,score:(wheelName.test(n)?10:0)+(brakeName.test(n)?-3:0)+h});
   }
  }
  for(const k of Object.keys(quadrants))quadrants[k]=quadrants[k].sort((a,b)=>b.score-a.score).slice(0,12);
  const textureRows=[];
  for(const texture of root.listTextures()){
   const image=texture.getImage();let width=null,height=null,format=null,warning=null;
   if(image)try{const m=await sharp(image).metadata();width=m.width??null;height=m.height??null;format=m.format??null;}catch(e){warning=String(e);}
   textureRows.push({name:texture.getName(),mime:texture.getMimeType(),bytes:image?.byteLength??0,width,height,format,warning});
  }
  const uniqueTriangles=root.listMeshes().reduce((n,m)=>n+m.listPrimitives().reduce((a,p)=>a+triangleCount(p),0),0);
  const warnings=[];
  if(triangles>80000)warnings.push('over 80k instanced triangles');
  if(drawCalls>50)warnings.push('over 50 primitive draw submissions before batching');
  if(root.listMaterials().length>10)warnings.push('over 10 materials');
  if(bytes.length>5*1024*1024)warnings.push('over 5 MiB GLB');
  if(textureRows.some(t=>Math.max(t.width??0,t.height??0)>1024))warnings.push('texture exceeds 1024 px');
  if(Object.values(quadrants).some(q=>!q.length))warnings.push('incomplete wheel region candidates');
  if(packed.length)warnings.push('possible packed wheel primitive requires review');
  if(root.listSkins().length||root.listAnimations().length)warnings.push('animated or skinned asset requires rig review');
  if(nonTriangles)warnings.push('non-triangle primitives');
  const row={file:item.file,sha256,bytes:bytes.length,status:'decoded; manual approval pending',uniqueTriangles,triangles,drawCalls,alphaDoubleSided,estimatedDrawCallsWithDoubleSidedBlend:drawCalls+alphaDoubleSided,instances,nodes:root.listNodes().length,meshes:root.listMeshes().length,materials:root.listMaterials().length,textures:textureRows.length,textureRows,skins:root.listSkins().length,animations:root.listAnimations().length,bounds:{min:vec(box.min),max:vec(box.max),size:vec(size),lengthAxis:rotate?'X':'Z',forwardSign:'unverified'},wheelCandidates:quadrants,packedWheelCandidates:packed.slice(0,20),lampCandidates:normalized.filter(p=>lampName.test(p.node+' '+p.mesh+' '+p.material)).slice(0,80),exhaustCandidates:normalized.filter(p=>exhaustName.test(p.node+' '+p.mesh+' '+p.material)).slice(0,30),largestPrimitives:normalized.sort((a,b)=>b.triangles-a.triangles).slice(0,20),warnings,license:'not yet verified'};
  rows.push(row);
 }catch(e){rows.push({file:item.file,status:'failed',error:String(e)});}
}
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/candidate-fleet-audit.json',JSON.stringify({schemaVersion:1,rows},null,2));
for(const {file,status,bytes,triangles,uniqueTriangles,drawCalls,estimatedDrawCallsWithDoubleSidedBlend,materials,textures,bounds,wheelCandidates,warnings,error} of rows)console.log('CANDIDATE_FLEET '+JSON.stringify({file,status,bytes,triangles,uniqueTriangles,drawCalls,estimatedDrawCallsWithDoubleSidedBlend,materials,textures,bounds,wheelRegions:wheelCandidates?Object.fromEntries(Object.entries(wheelCandidates).map(([k,v])=>[k,v.length])):undefined,warnings,error}));
if(rows.some(r=>r.status==='failed'))process.exitCode=1;
