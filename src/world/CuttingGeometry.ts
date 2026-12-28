import * as T from 'three';
import {CHUNK,point,isUnderpassChunk} from './ExpresswayProfile';
import {CUTTING,cuttingBridgeStations,cuttingGroundY,cuttingWallEnd,cuttingWallHeight,cuttingWallOffsets,cuttingBarrierSection} from './CuttingProfile';

export type SectionPoint=[number,number];
type Section=(s:number)=>SectionPoint[];
// Metric UVs, explicit face winding and hard edges. The same global station
// coordinates and analytical normal calculation are used at chunk boundaries.
class RibbonBuilder{
 private positions:number[]=[];private normals:number[]=[];private uvs:number[]=[];private indices:number[]=[];
 private vertex(s:number,[o,h]:SectionPoint){const p=point(s,o);return new T.Vector3(p.x,p.y+h,p.z);}
 private add(v:T.Vector3,n:T.Vector3,u:number,w:number){this.positions.push(v.x,v.y,v.z);this.normals.push(n.x,n.y,n.z);this.uvs.push(u,w);}
 ribbon(a:number,b:number,section:Section,reverse=false,step=2,caps:boolean|'start'|'end'=false,barrierUV=false){
  const stations=[a];for(let s=Math.floor(a/step)*step+step;s<b;s+=step)stations.push(s);stations.push(b);
  const count=section(a).length;
  for(let face=0;face<count-1;face++){
   const base=this.positions.length/3;
   const initial=section(a),vertical=initial[face][0]===initial[face+1][0];
   for(const s of stations){
    const profile=section(s),p=this.vertex(s,profile[face]),q=this.vertex(s,profile[face+1]),edge=q.clone().sub(p);
    for(let j=0;j<2;j++){
     const k=face+j,before=this.vertex(s-.01,section(s-.01)[k]),after=this.vertex(s+.01,section(s+.01)[k]);
     const n=edge.clone().cross(after.sub(before)).normalize().multiplyScalar(reverse?-1:1);
     const uv=profile[k];
     this.add(j?q:p,n,barrierUV?(vertical?uv[1]:uv[0])/2:s/4,barrierUV?s/2:j*edge.length()/4);
    }
   }
   for(let i=0;i<stations.length-1;i++){const k=base+i*2;this.indices.push(...(reverse?[k,k+2,k+1,k+1,k+2,k+3]:[k,k+1,k+2,k+1,k+3,k+2]));}
  }
  if(caps)for(const s of caps==='start'?[a]:caps==='end'?[b]:[a,b]){
   const sec=section(s).slice();if(sec[0][0]===sec[sec.length-1][0]&&sec[0][1]===sec[sec.length-1][1])sec.pop();
   const base=this.positions.length/3;
   const tangent=this.vertex(s+.01,sec[0]).sub(this.vertex(s-.01,sec[0])).normalize().multiplyScalar(s===a?-1:1);
   const tris=T.ShapeUtils.triangulateShape(sec.map(([o,h])=>new T.Vector2(o,h)),[]);
   const vertices=sec.map(p=>this.vertex(s,p));
   const normal=new T.Vector3();
   for(const [i,j,k] of tris){normal.copy(vertices[j]).sub(vertices[i]).cross(vertices[k].clone().sub(vertices[i]));if(normal.lengthSq()>1e-12)break;}
   normal.normalize();if(normal.dot(tangent)<0)normal.negate();
   vertices.forEach((p,i)=>this.add(p,normal,sec[i][0]/4,sec[i][1]/4));
   for(const [i,j,k] of tris){const n=vertices[j].clone().sub(vertices[i]).cross(vertices[k].clone().sub(vertices[i]));this.indices.push(...(n.dot(normal)>0?[base+i,base+j,base+k]:[base+i,base+k,base+j]));}
  }
 }
 geometry(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.positions,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.normals,3));g.setAttribute('uv',new T.Float32BufferAttribute(this.uvs,2));g.setIndex(this.indices);g.computeBoundingSphere();return g;}
}
export function cuttingWallSection(id:number,s:number,side:number,modernPortal=true):SectionPoint[]{
 const h=cuttingWallHeight(s),o=cuttingWallOffsets(id,s,modernPortal);
 return [[side*o.inner,-.18],[side*o.topInner,h],[side*o.outer,h],[side*o.outer,-.18]];
}
export function cuttingWalls(id:number,modernPortal=true){
 const a=id*CHUNK,b=cuttingWallEnd(id,modernPortal),mesh=new RibbonBuilder();
 for(const side of [-1,1])mesh.ribbon(a,b,s=>cuttingWallSection(id,s,side,modernPortal),side<0,2,isUnderpassChunk(id-1)?false:'start');
 return mesh.geometry();
}
export function cuttingTerraces(id:number,modernPortal=true){
 const a=id*CHUNK,b=cuttingWallEnd(id,modernPortal),mesh=new RibbonBuilder();
 for(const side of [-1,1]){
  mesh.ribbon(a,b,s=>{
   const ground=cuttingGroundY(s,side),inner=side*CUTTING.wallOuter,outer=side*CUTTING.terraceOuter;
   return [[inner,ground-point(s,inner).y],[outer,ground-point(s,outer).y]];
  },side<0,2);
 }
 return mesh.geometry();
}
export function cuttingBarriers(id:number,modernPortal=true){
 const mesh=new RibbonBuilder(),a=id*CHUNK;
 for(const side of [-1,1])mesh.ribbon(a,a+CHUNK,s=>cuttingBarrierSection(id,s,side,modernPortal),side<0,2,false,true);
 return mesh.geometry();
}
function closedBox(lo:number,hi:number,bottom:number,top:number):SectionPoint[]{
 return [[lo,bottom],[lo,top],[hi,top],[hi,bottom],[lo,bottom]];
}
// A single, closed deck section with buried outer ramps and integral abutments.
// The abutment starts just behind the visible wall crest, drops below it and
// reaches the terrace. No raised wall hump and no floating approach wing.
export function cuttingBridgeSection(at:number):SectionPoint[]{
 const w=CUTTING.bridgeWing,outer=w+8,j=CUTTING.wallTopInner+CUTTING.abutmentInset;
 const grade=(o:number)=>cuttingGroundY(at,Math.sign(o))-point(at,o).y;
 const embed=(o:number)=>grade(o)-(CUTTING.abutmentEmbed-.18);
 return [[-outer,grade(-outer)-.20],[-outer,grade(-outer)+.04],
  [-w,CUTTING.bridgeTop],[w,CUTTING.bridgeTop],[outer,grade(outer)+.04],[outer,grade(outer)-.20],
  [j,embed(j)],[j,CUTTING.bridgeBottom],[-j,CUTTING.bridgeBottom],[-j,embed(-j)],[-outer,grade(-outer)-.20]];
}
export function cuttingBridges(id:number){
 const mesh=new RibbonBuilder();
 for(const s of cuttingBridgeStations(id)){
  const a=s-CUTTING.bridgeHalfLength,b=s+CUTTING.bridgeHalfLength;
  mesh.ribbon(a,b,cuttingBridgeSection,false,2,true);
  for(const edge of [a+.06,b-.34])mesh.ribbon(edge,edge+.28,()=>closedBox(-CUTTING.bridgeWing,CUTTING.bridgeWing,CUTTING.bridgeTop-.02,CUTTING.bridgeTop+.92),false,2,true);
 }
 return mesh.geometry();
}
