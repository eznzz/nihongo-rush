import * as T from 'three';
import {point} from './ExpresswayProfile';
export type AcousticEdge=(s:number)=>number;
export const WANGAN_SCREEN={base:1.05,height:2,postPitch:4,postHeight:2.08,postCenter:2.05,spacing:.5} as const;
// One renderer for Wangan mainline, parking perimeter and median. Geometry and UV phase are shared.
export function* addWanganAcoustic(g:T.Group,start:number,end:number,center:AcousticEdge,side:number,modern:boolean,box:T.BoxGeometry,panel:T.Material,steel:T.Material):Generator<T.Group,void,unknown>{
 if(end<=start)return;
 const length=end-start,steps=Math.max(1,Math.ceil(length/(modern?WANGAN_SCREEN.spacing:.04))),levels=modern?[0,.5,1,1.5,2]:[0,2],positions:number[]=[],uv:number[]=[],indices:number[]=[];
 for(let i=0;i<=steps;i++){
  const s=start+length*i/steps,phase=Math.round(s/.04)%4;
  for(let j=0;j<levels.length;j++){
   const h=levels[j],o=center(s)+(modern?-side*Math.max(0,h-1.5)*Math.tan(Math.PI/15):side*(phase===1||phase===2?.02:-.02)),p=point(s,o);
   positions.push(p.x,p.y+WANGAN_SCREEN.base+h,p.z);uv.push(s/4,h/2);
   if(i&&j){const k=i*levels.length+j,n=levels.length;indices.push(k-n-1,k-n,k-1,k-1,k-n,k);}
  }
  if(i%64===63)yield g;
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();g.add(new T.Mesh(geo,panel));
 for(const h of modern?[1.08,1.55,2.05,2.55]:[1.08,2.08,3.02]){
  const p:number[]=[],u:number[]=[],idx:number[]=[],rows=Math.max(1,Math.ceil(length/.5));
  for(let i=0;i<=rows;i++){const s=start+length*i/rows,q=point(s,center(s)-side*(modern?.045:.085));for(const y of [h-(modern?.018:.035),h+(modern?.018:.035)]){p.push(q.x,q.y+y,q.z);u.push(s/4,y/2);}if(i){const k=i*2;idx.push(k-2,k-1,k,k,k-1,k+1);}}
  const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(p,3));r.setAttribute('uv',new T.Float32BufferAttribute(u,2));r.setIndex(idx);r.computeVertexNormals();g.add(new T.Mesh(r,steel));
 }
 const stations:number[]=[];for(let s=Math.ceil(start/WANGAN_SCREEN.postPitch)*WANGAN_SCREEN.postPitch;s<end;s+=WANGAN_SCREEN.postPitch)stations.push(s);
 if(stations.length){const posts=new T.InstancedMesh(box,steel,stations.length),d=new T.Object3D();stations.forEach((s,i)=>{const p=point(s,center(s)),q=point(s+1,center(s+1));d.position.set(p.x,p.y+WANGAN_SCREEN.postCenter,p.z);d.rotation.set(0,Math.atan2(q.x-p.x,q.z-p.z),0);d.scale.set(.16,WANGAN_SCREEN.postHeight,.16);d.updateMatrix();posts.setMatrixAt(i,d.matrix);});posts.computeBoundingSphere();g.add(posts);}
}
