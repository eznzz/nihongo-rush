// Generate review-only calibration manifests from the decoded admission audit.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {proposeWheels} from './candidate-wheel-proposals.mjs';
const manifest=JSON.parse(await readFile('assets/vehicles/candidate-fleet.json','utf8'));
const audit=JSON.parse(await readFile('artifacts/candidate-fleet-audit.json','utf8'));
if(audit.schemaVersion!==1||!Array.isArray(audit.rows))throw Error('Unsupported audit');
const names=new Set(audit.rows.map(r=>r.file));
if(names.size!==audit.rows.length||names.size!==manifest.candidates.length||manifest.candidates.some(c=>!names.has(c.file)))throw Error('Audit/manifest mismatch');
const rows=manifest.candidates.map(c=>{
 const r=audit.rows.find(x=>x.file===c.file);
 if(r.status!=='decoded; manual approval pending'||r.bytes!==c.bytes||!/^[a-f0-9]{64}$/.test(r.sha256))throw Error('Invalid audit row: '+c.file);
 const regions=Object.fromEntries(Object.entries(r.wheelCandidates).map(([k,v])=>[k,v.map(p=>({node:p.node,mesh:p.mesh,primitive:p.primitive,center:p.center,size:p.size,score:p.score}))]));
 return {file:c.file,gitBlob:c.gitBlob,sha256:r.sha256,activation:'blocked',metrics:{triangles:r.triangles,uniqueTriangles:r.uniqueTriangles,drawCalls:r.drawCalls,materials:r.materials,skins:r.skins,animations:r.animations},sourceBounds:r.bounds,review:{wheelProposal:proposeWheels(r.wheelCandidates),wheelRegions:regions,packedWheels:r.packedWheelCandidates,lamps:r.lampCandidates,exhaust:r.exhaustCandidates},calibration:{forwardSign:null,scale:null,wheelMounts:null,frontOptics:null,rearOptics:null,exhaust:null,chassis:null},gates:{license:false,geometry:false,wheelMotion:false,optics:false,physics:false,visual:false,performance:false},warnings:r.warnings};
});
await mkdir('artifacts',{recursive:true});
await writeFile('artifacts/candidate-fleet-calibration.json',JSON.stringify({schemaVersion:1,coordinateSystem:'audit normalized regions; not runtime coordinates',rows},null,2));
console.log('Prepared '+rows.length+' review-only calibration records; activation blocked');
