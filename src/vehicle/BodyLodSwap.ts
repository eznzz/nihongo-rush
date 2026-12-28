import * as T from 'three';
import {bodyLodCandidates} from './BodyLodAudit';
// Geometry-only replacement; keep original bounds, transforms, materials and wheel rig.
export class BodyLodSwap{
 private originals=new Map<T.Mesh,T.BufferGeometry>();
 private replacements=new Map<T.Mesh,T.BufferGeometry>();
 constructor(private body:T.Group){}
 prepare(simplify:(geometry:T.BufferGeometry)=>T.BufferGeometry){
  this.restore();
  for(const g of this.replacements.values())g.dispose();
  this.originals.clear();this.replacements.clear();
  for(const mesh of bodyLodCandidates(this.body).candidates){
   const original=mesh.geometry,copy=original.clone();
   let next:T.BufferGeometry;
   try{next=simplify(copy);}catch(e){copy.dispose();console.warn('Body LOD candidate skipped',mesh.name,e);continue;}
   if(next!==copy)copy.dispose();
   const count=(g:T.BufferGeometry)=>g.index?.count??g.getAttribute('position').count;
   if(next===original)continue;
   if(!next.getAttribute('position')||count(next)<3||count(next)>=count(original)||Object.keys(original.attributes).some(k=>!next.getAttribute(k))){next.dispose();continue;}
   original.computeBoundingBox();original.computeBoundingSphere();
   next.boundingBox=original.boundingBox?.clone()??null;next.boundingSphere=original.boundingSphere?.clone()??null;
   this.originals.set(mesh,original);this.replacements.set(mesh,next);
  }
  return this.replacements.size;
 }
 apply(){for(const [mesh,g] of this.replacements)mesh.geometry=g;}
 restore(){for(const [mesh,g] of this.originals)mesh.geometry=g;}
 dispose(){this.restore();for(const g of this.replacements.values())g.dispose();this.replacements.clear();this.originals.clear();}
}
