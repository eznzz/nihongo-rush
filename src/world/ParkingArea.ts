import {addWanganAcoustic,barrierEnd} from './WanganAcoustic';
import * as T from 'three';
import {CHUNK,HALF_WIDTH,point} from './ExpresswayProfile';
import {PARKING as BASE_PARKING,parkingSiteForRange,parkingOuter,parkingFixtures,parkingEnabled,parkingBoundary,parkingSidewalkWidth,parkingGore,parkingPaintClamp,parkingHatches,parkingTruckBounds,parkingTruckZones,parkingBayDivider,clipPaint,paintPolygonArea,parkingAmenityFixtures,PARKING_SHELTER,type PaintPoint} from './ParkingProfile';
import {MAIN_SECTION,MARK_WIDTH} from './RoadCrossSection';
import {ParkingAtlas} from './ParkingAtlas';
import {roadTextureCap} from '../rendering/TextureLimit';

type Edge=(s:number)=>number;
function ribbon(a:number,b:number,left:Edge,right:Edge,y0:number,y1:number,step=.5){
 const positions:number[]=[],uv:number[]=[],idx:number[]=[];
 const rows=Math.max(1,Math.ceil((b-a)/step));
 for(let j=0;j<=rows;j++){const s=a+(b-a)*j/rows;
  for(const [o,y] of [[left(s),y0],[right(s),y1]]){const p=point(s,o);positions.push(p.x,p.y+y,p.z);uv.push(o/2,s/2);}
  if(j){const k=j*2;idx.push(k-2,k-1,k,k,k-1,k+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
export class ParkingArea{
 private barrierMaterial?:T.Material;
 private asphalt?:T.MeshStandardMaterial;
 private paint=new T.MeshStandardMaterial({color:0xd9d8c8,roughness:.92,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 private paintTexture?:T.CanvasTexture;
 private screen=new T.MeshStandardMaterial({color:0x858f95,roughness:.85,side:T.DoubleSide});
 private hazard=new T.MeshStandardMaterial({color:0xe6b52c,roughness:.7,side:T.DoubleSide});
 private machine=new T.MeshStandardMaterial({color:0xd9dce0,roughness:.65});
 private blue=new T.MeshStandardMaterial({color:0x355d87,roughness:.65});
 private dark=new T.MeshStandardMaterial({color:0x30383b,roughness:.85,side:T.DoubleSide});
 private wood=new T.MeshStandardMaterial({color:0x846b50,roughness:.9});
 private glass=new T.MeshBasicMaterial({color:0xd9e4dc,toneMapped:false});
 private emitter=new T.MeshBasicMaterial({color:0xffe6bb,toneMapped:false});
 private atlas?:ParkingAtlas;
 private paving=new T.MeshStandardMaterial({color:0x999999,roughness:.95});
 private wcWall=new T.MeshStandardMaterial({color:0x999999,roughness:.95});
 private wcDoor=new T.MeshStandardMaterial({color:0x30383b,roughness:.85});
 private frontWhite=new T.MeshStandardMaterial({color:0xffffff,roughness:.7});
 private frontBlue=new T.MeshStandardMaterial({color:0x355d87,roughness:.7});
 private roofMat=new T.MeshStandardMaterial({color:0x30383b,roughness:.85});
 private binMat=new T.MeshStandardMaterial({color:0x30383b,roughness:.85});
 private extras=new Map<string,T.MeshStandardMaterial>();
 private objectMat(key:string){return this.extras.get(key)!;}
 private signs=new Map<string,T.Material>();
 private large?:T.Material;
 private arrow?:T.Material;
 constructor(private quality:string|null){}
 async preload(){this.preparePaint();this.prepareAtlas();await this.atlas!.preload();}
 private prepareAtlas(){
  if(this.atlas)return;const atlas=this.atlas=new ParkingAtlas(this.quality);
  for(const [mat,key] of [[this.paving,'paving'],[this.wcWall,'wcWall'],[this.wood,'wood'],[this.roofMat,'roof']] as const)atlas.surface(mat,'surfaces',key);
  for(const [mat,key,emit] of [[this.wcDoor,'wcDoor',false],[this.hazard,'cushionSide',false],[this.machine,'vendingSideWhite',false],[this.blue,'vendingSideBlue',false],[this.frontWhite,'vendingWhite',true],[this.frontBlue,'vendingBlue',true],[this.binMat,'binFront',false]] as const)atlas.surface(mat,'objects',key,emit);
  for(const key of ['vendingBackWhite','vendingBackBlue','vendingTopWhite','vendingTopBlue','binSide','brushedSteel','bollardSide','cushionFront','cushionRear','roofFascia','tactile','concreteCurb']){
   const mat=new T.MeshStandardMaterial({color:0x858787,roughness:.75,side:T.DoubleSide});
   this.extras.set(key,mat);atlas.surface(mat,key==='tactile'||key==='concreteCurb'?'surfaces':'objects',key);
  }
  for(const key of ['parkingSign','facilities','wcIcons','wcAccessible'])this.signs.set(key,atlas.decal(key,true));
  for(const key of ['paEntry','paExit','mergeLeft','mergeRight'])this.signs.set(key,atlas.decal(key));
  this.large=atlas.decal('large');this.arrow=atlas.decal('straight');
 }
 private preparePaint(){if(this.paintTexture)return;const n=roadTextureCap(128,this.quality),canvas=document.createElement('canvas');canvas.width=canvas.height=n;const ctx=canvas.getContext('2d')!,im=ctx.createImageData(n,n);let seed=731;for(let i=0;i<im.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=218+(seed>>>24)%38;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}ctx.putImageData(im,0,0);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.userData.textureCategory='environment';this.paintTexture=map;this.paint.map=map;this.paint.needsUpdate=true;}
 add(g:T.Group,id:number,asphalt:T.MeshStandardMaterial,concrete:T.Material,steel:T.Material,box:T.BoxGeometry,panel:T.Material,modernScreen=true,screenEnabled=true){
  if(!parkingEnabled())return;
  const offset=parkingSiteForRange(id*CHUNK,(id+1)*CHUNK);if(offset===undefined)return;
  const PARKING={...BASE_PARKING,start:BASE_PARKING.start+offset,split:BASE_PARKING.split+offset,join:BASE_PARKING.join+offset,end:BASE_PARKING.end+offset};
  const a=Math.max(id*CHUNK,PARKING.start),b=Math.min((id+1)*CHUNK,PARKING.end);
  this.preparePaint();this.prepareAtlas();
  // The preceding tunnel ends only 40 m before the widening. Place advance
  // guidance after its portal, 150 m before the separated branch.
  const signStation=PARKING.split-136;
  if(signStation>=id*CHUNK&&signStation<(id+1)*CHUNK){
   const s=signStation,o=-HALF_WIDTH-.85,p=point(s,o),q=point(s+1,o),yaw=Math.atan2(p.x-q.x,p.z-q.z);
   const sign=new T.Mesh(new T.PlaneGeometry(1.8,1.8),this.signs.get('parkingSign')!);const face=point(s-.22,o+.55);sign.position.set(face.x,p.y+6.3,face.z);sign.rotation.y=yaw;g.add(sign);
   const post=new T.Mesh(new T.BoxGeometry(.16,6.3,.16),steel);post.position.set(p.x,p.y+3.15,p.z);post.rotation.y=yaw;g.add(post);
  }
  const lane=-3.25;
  const guide=(s:number,w:number,len:number,key:string)=>{
   const lo=Math.max(id*CHUNK,s),hi=Math.min((id+1)*CHUNK,s+len);if(hi<=lo)return;
   const geo=ribbon(lo,hi,()=>lane-w/2,()=>lane+w/2,.045,.045),uv=geo.getAttribute('uv');
   for(let i=0;i<uv.count;i++)uv.setXY(i,i%2,(lo+(hi-lo)*Math.floor(i/2)/(uv.count/2-1)-s)/len);
   g.add(new T.Mesh(geo,this.signs.get(key)!));
  };
  guide(PARKING.split-145,1.8,3.8,'paEntry');
  guide(PARKING.split-50,1.8,3.8,'paEntry');
  guide(PARKING.split-43,1.5,3.2,'mergeLeft');
  if(b<=a)return;
  if(!this.asphalt){this.asphalt=asphalt.clone();this.asphalt.vertexColors=false;this.asphalt.emissiveMap=null;this.asphalt.emissive.set(0x000000);this.asphalt.emissiveIntensity=0;}
  if(!this.barrierMaterial){this.barrierMaterial=concrete.clone();this.barrierMaterial.side=T.DoubleSide;}
  const barrier=this.barrierMaterial;
  const flat=(x:number):Edge=>()=>x;
  const paintBatch:T.BufferGeometry[]=[],paintPositions:number[]=[],paintUV:number[]=[],paintIndices:number[]=[];
  const add=(start:number,end:number,l:Edge,r:Edge,y0:number,y1:number,mat:T.Material,step=.5)=>{if(end<=start)return;const geo=ribbon(start,end,l,r,y0,y1,step);if(mat===this.paint)paintBatch.push(geo);else g.add(new T.Mesh(geo,mat));};
  const acoustic=(start:number,end:number,center:Edge,side:number)=>{if(!screenEnabled)return;for(const _ of addWanganAcoustic(g,start,end,center,side,modernScreen,box,panel,steel)){/* shared geometry generator */}};
  // Clip each paint polygon to the chunk. A small lift and depth bias prevent
  // surface interpolation from cutting diagonal strips into disconnected dots.
  const polygon=(points:PaintPoint[])=>{
   const p=clipPaint(clipPaint(points,v=>v[0]-a),v=>b-v[0]);if(p.length<3||paintPolygonArea(p)<1e-6)return;
   const offset=paintPositions.length/3;
   for(const [s,o] of p){const q=point(s,o);paintPositions.push(q.x,q.y+.045,q.z);paintUV.push(o/2,s/2);}
   let signed=0;for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length];signed+=u[0]*v[1]-v[0]*u[1];}
   for(let i=1;i<p.length-1;i++){if(signed>0)paintIndices.push(offset,offset+i+1,offset+i);else paintIndices.push(offset,offset+i,offset+i+1);}
  };
  const hatch=(lo:number,hi:number,l:Edge,r:Edge,slope:number,spacing=2,width=.25)=>{for(const p of parkingHatches(Math.max(a,lo),Math.min(b,hi),l,r,slope,spacing,width))polygon(p);};
  const line=(lo:number,hi:number,l:Edge,r:Edge)=>add(Math.max(a,lo),Math.min(b,hi),l,r,.045,.045,this.paint);
  const main=flat(-HALF_WIDTH),inner=flat(-HALF_WIDTH-PARKING.gap);
  // Shared station/height basis: widened asphalt is contiguous with the main carriageway.
  add(a,b,parkingOuter,main,0,0,this.asphalt);
  add(a,b,parkingOuter,parkingOuter,-1.2,0,concrete);
  add(Math.max(a,PARKING.split),Math.min(b,PARKING.join),s=>parkingOuter(s)-parkingSidewalkWidth(s),parkingOuter,.16,.16,this.paving);
  for(const edge of [parkingOuter,(s:number)=>parkingOuter(s)-parkingSidewalkWidth(s)])add(Math.max(a,PARKING.split),Math.min(b,PARKING.join),edge,edge,0,.16,concrete);
  // Tactile paving occupies a narrow strip only where the sidewalk is full width.
  const tactileStart=Math.max(a,PARKING.split+30),tactileEnd=Math.min(b,PARKING.join-30);
  if(tactileEnd>tactileStart){const geo=ribbon(tactileStart,tactileEnd,s=>parkingOuter(s)-1.12,s=>parkingOuter(s)-.52,.164,.164);const uv=geo.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,i%2,(tactileStart+(tactileEnd-tactileStart)*Math.floor(i/2)/(uv.count/2-1))/.6);g.add(new T.Mesh(geo,this.objectMat('tactile')));}
  // Match the main edge exactly at the site limits; continuous metric width.
  const edge=(s:number)=>{const t=Math.max(0,Math.min(1,(s-PARKING.start)/45,(PARKING.end-s)/45));const k=t*t*(3-2*t);return parkingOuter(s)+.275+(HALF_WIDTH-MAIN_SECTION.edge-.275)*(1-k);};
  add(a,b,s=>edge(s)-MARK_WIDTH/2,s=>edge(s)+MARK_WIDTH/2,.045,.045,this.paint);
  // Match the existing Wangan concrete barrier cross-section along the outer perimeter.
  const profile=[[0,0],[0,.18],[.16,.52],[.23,1.05],[.45,1.05],[.52,.52],[.68,.18],[.68,0]];
  for(let i=1;i<profile.length;i++){const [x,y]=profile[i-1],[u,v]=profile[i];add(a,b,s=>parkingBoundary(s)-x,s=>parkingBoundary(s)-u,y,v,barrier);}
  acoustic(a,b,s=>parkingBoundary(s)-.34,-1);
  for(const s of [PARKING.start,PARKING.end])if(s>=a&&s<=b)g.add(barrierEnd(s,parkingBoundary(s),-1,barrier));
  const c=Math.max(a,PARKING.split),d=Math.min(b,PARKING.join);
  if(d>c){
   // Continuous median apron and acoustic screen; no gaps across chunk seams.
   add(c,d,inner,main,.04,.04,concrete);
   const screen=flat(-HALF_WIDTH-PARKING.gap+.34);
   acoustic(c,d,screen,1);
   add(c,d,parkingBoundary,s=>parkingOuter(s)-parkingSidewalkWidth(s),.16,.16,this.paving);
   for(let i=1;i<profile.length;i++){const [x,y]=profile[i-1],[u,v]=profile[i];add(c,d,s=>inner(s)+u,s=>inner(s)+x,v,y,barrier);}

   for(const s of [PARKING.split,PARKING.join])if(s>=c&&s<=d)g.add(barrierEnd(s,inner(s),1,barrier));
   // Right-hand truck bays and no-parking area cover the entire variable-width strip.
   const left=(s:number)=>parkingTruckBounds(s).left,right=(s:number)=>parkingTruckBounds(s).right;
   line(c,d,s=>Math.max(left(s),right(s)-MARK_WIDTH),right);
   const decal=(s:number,o:number,w:number,len:number,mat:T.Material)=>{const lo=Math.max(c,s),hi=Math.min(d,s+len);if(hi<=lo)return;const geo=ribbon(lo,hi,flat(o-w/2),flat(o+w/2),.050,.050);const uv=geo.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,i%2,(lo+(hi-lo)*Math.floor(i/2)/(uv.count/2-1)-s)/len);g.add(new T.Mesh(geo,mat));};
   for(const s of [1480+offset,1580+offset,1620+offset])decal(s,(parkingOuter(s)+parkingSidewalkWidth(s)+left(s))/2,1.1,2.7,this.arrow!);
   for(const zone of parkingTruckZones(offset)){
    const lo=Math.max(c,zone.from),hi=Math.min(d,zone.to);if(hi<=lo)continue;
    if(zone.kind==='hatch'){
     line(lo,hi,left,s=>Math.min(right(s),left(s)+MARK_WIDTH));
     hatch(lo,hi,s=>Math.min(right(s),left(s)+MARK_WIDTH),s=>Math.max(Math.min(right(s),left(s)+MARK_WIDTH),right(s)-MARK_WIDTH),1,1.9,.26);
     // full cross-lines close the hatched section against the parking bays.
     for(const s of [zone.from,zone.to])line(Math.max(c,s-.075),Math.min(d,s+.075),left,right);
    }else{
     const bayLeft=(s:number)=>Math.max(left(s),right(s)-PARKING.truckWidth);
     decal(zone.from+4,(right(zone.from+4)+bayLeft(zone.from+4))/2,1.3,2.5,this.large!);
     for(const s of [zone.from,zone.to])line(Math.max(c,s-.075),Math.min(d,s+.075),bayLeft,right);
     // Open/marked access side; the adjacent buffer remains drivable for trucks.
     for(let s=zone.from;s<zone.to;s+=2){line(Math.max(c,s),Math.min(d,zone.to,s+1),left,t=>Math.min(right(t),left(t)+MARK_WIDTH));line(Math.max(c,s),Math.min(d,zone.to,s+1),bayLeft,t=>Math.min(right(t),bayLeft(t)+MARK_WIDTH));}
    }
   }
   // Japanese-style double separators: straight legs follow 35 degrees and join
   // at a semicircular end toward the drive lane, rather than a single diagonal stripe.
   for(let i=0;i<=PARKING.bays;i++){
    const path=parkingBayDivider(i,offset),edges:PaintPoint[][]=[];
    for(let j=0;j<path.length;j++){
     const p=path[j],prev=path[Math.max(0,j-1)],next=path[Math.min(path.length-1,j+1)],dx=next[0]-prev[0],dy=next[1]-prev[1],n=Math.hypot(dx,dy)||1;
     const verts:PaintPoint[]=[[-dy/n,dx/n],[dy/n,-dx/n]].map(([x,y])=>{const s=p[0]+x*.055;return [s,Math.max(parkingOuter(s)+.275,parkingPaintClamp(s,p[1]+y*.055))] as PaintPoint;});edges.push(verts);
     if(j)polygon([edges[j-1][0],edges[j][0],edges[j][1],edges[j-1][1]]);
    }
   }

  }
  const fixtures=parkingFixtures(id,true),items:{s:number;o:number;y:number;x:number;h:number;z:number}[]=[];
  for(const f of fixtures){const base=point(f.s,f.post),head=point(f.s,f.o);const delta=head.y-base.y;
   items.push({s:f.s,o:f.post,y:(f.y+delta)/2,x:.13,h:f.y+delta,z:.13},{s:f.s,o:(f.o+f.post)/2,y:f.y+.08,x:1.3,h:.12,z:.12});
  }
  const faces=(front:T.Material,back:T.Material,top:T.Material,side:T.Material):T.Material[]=>[front,back,top,top,side,side];
  const instances=(mat:T.Material|T.Material[],list:typeof items,metric?:'wall'|'roof'|'wood')=>{
   if(!list.length)return;
   const groups=new Map<string,typeof items>();
   for(const v of list){const key=metric?[v.x,v.h,v.z].join('/'):'shared';const group=groups.get(key)??[];group.push(v);groups.set(key,group);}
   for(const group of groups.values()){
    const v=group[0];let geo=box;
    if(metric){
     geo=box.clone();const uv=geo.getAttribute('uv'),ix=geo.index!;
     for(let face=0;face<6;face++){
      const group=geo.groups[face],vertices=new Set<number>();for(let i=group.start;i<group.start+group.count;i++)vertices.add(ix.getX(i));
      const w=face<2?v.z:v.x,h=face===2||face===3?v.z:v.h;
      for(const i of vertices){const u=uv.getX(i),t=uv.getY(i);if(metric==='wood'&&(face===2||face===3))uv.setXY(i,t*v.z/1.65,u*v.x/.825);else uv.setXY(i,u*w/(metric==='wood'?1.65:2),t*h/(metric==='wood' ? .825 : 2));}
     }
    }
    // Consolidate identical face materials into one index group per material.
    // InstancedMesh disposal does not dispose its geometry, so own cloned buffers explicitly.
    let material=mat;
    if(Array.isArray(mat)){
     const unique=[...new Set(mat)];
     if(unique.length<mat.length){
      if(geo===box)geo=box.clone();
      const byMaterial=unique.map(()=>[] as number[]),index=geo.index!;
      for(const face of geo.groups){const target=byMaterial[unique.indexOf(mat[face.materialIndex??0])];for(let i=face.start;i<face.start+face.count;i++)target.push(index.getX(i));}
      geo.clearGroups();const merged:number[]=[];for(let i=0;i<byMaterial.length;i++){geo.addGroup(merged.length,byMaterial[i].length,i);merged.push(...byMaterial[i]);}geo.setIndex(merged);material=unique;
     }
    }
    const mesh=new T.InstancedMesh(geo,material,group.length),q=new T.Object3D();
    if(geo!==box)mesh.addEventListener('dispose',()=>geo.dispose());
    group.forEach((v,i)=>{const p=point(v.s,v.o),next=point(v.s+1,v.o);q.position.set(p.x,p.y+v.y,p.z);q.rotation.y=Math.atan2(p.x-next.x,p.z-next.z);q.scale.set(v.x,v.h,v.z);q.updateMatrix();mesh.setMatrixAt(i,q.matrix);});mesh.computeBoundingSphere();g.add(mesh);
   }
  };
  const props:typeof items=[],yellow:typeof items=[],rear:typeof items=[],machines:typeof items=[];
  for(const [tip,dir] of [[PARKING.split,-1],[PARKING.join,1]]){
   const o=-HALF_WIDTH-PARKING.gap/2;
   const nose=tip+dir*4.2;
   const lo=Math.max(a,Math.min(tip,nose)),hi=Math.min(b,Math.max(tip,nose));
   const width=(s:number)=>{const t=Math.min(1,Math.abs(s-tip)/4.2);return 1.34-.72*t*t;};
   const l=(s:number)=>o-width(s),r=(s:number)=>o+width(s);
   add(lo,hi,l,r,.78,.78,this.dark,.2);
   for(const [edge,flip] of [[l,false],[r,true]] as const)if(hi>lo){const geo=ribbon(lo,hi,edge,edge,flip?.78:0,flip?0:.78,.2),uv=geo.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,(lo+(hi-lo)*Math.floor(i/2)/(uv.count/2-1))/1.56,flip?1-i%2:i%2);g.add(new T.Mesh(geo,this.hazard));}
   for(const end of [tip,nose])if(end>=a&&end<b){
    const w=width(end);(end===nose?yellow:rear).push({s:end,o,y:.39,x:2*w,h:.78,z:.035});
   }

   const bounds=(s:number)=>parkingGore(tip,dir,s),range=bounds(nose);
   const from=Math.max(a,range.from),to=Math.min(b,range.to);
   if(to>from){
    const L=(s:number)=>bounds(s).left,R=(s:number)=>bounds(s).right;
    // Right edge is identical to Wangan's lane-edge center + half width.
    // Mainline's dashed marking is suppressed over this entire interval.
    line(from,to,s=>R(s)-MARK_WIDTH,R);
    line(from,to,L,s=>Math.min(R(s),L(s)+MARK_WIDTH));
    const capLo=Math.max(from,nose-.10),capHi=Math.min(to,nose+.10);
    line(capLo,capHi,L,R);
    hatch(from,to,s=>Math.min(R(s),L(s)+MARK_WIDTH),s=>Math.max(Math.min(R(s),L(s)+MARK_WIDTH),R(s)-MARK_WIDTH),dir,1.75,.28);
   }
   const connectorLo=Math.max(a,Math.min(nose,tip)),connectorHi=Math.min(b,Math.max(nose,tip));
   line(connectorLo,connectorHi,flat(-MAIN_SECTION.edge-MARK_WIDTH/2),flat(-MAIN_SECTION.edge+MARK_WIDTH/2));
   // Direction and PA text on the branch approach / departure, never in the gore.
   if(dir<0){const s=tip-25,lo=Math.max(a,s),hi=Math.min(b,s+3);if(hi>lo){const center=(t:number)=>(parkingOuter(t)+.35+parkingGore(tip,dir,t).left)/2,geo=ribbon(lo,hi,t=>center(t)-.55,t=>center(t)+.55,.05,.05);const uv=geo.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,i%2,(lo+(hi-lo)*Math.floor(i/2)/(uv.count/2-1)-s)/3);g.add(new T.Mesh(geo,this.arrow!));}}
   if(dir>0){
    const s=tip+24,len=2.7,lo=Math.max(a,s),hi=Math.min(b,s+len);
    const center=(t:number)=>(edge(t)+MARK_WIDTH/2+parkingGore(tip,dir,t).left)/2;
    if(hi>lo){const geo=ribbon(lo,hi,t=>center(t)-.55,t=>center(t)+.55,.05,.05),uv=geo.getAttribute('uv');
     for(let i=0;i<uv.count;i++)uv.setXY(i,i%2,(lo+(hi-lo)*Math.floor(i/2)/(uv.count/2-1)-s)/len);
     g.add(new T.Mesh(geo,this.arrow!));}
   }
   const station=tip+dir*16,len=2.7;
   const near=Math.max(a,station),far=Math.min(b,station+len);
   if(far>near){const center=(s:number)=>(edge(s)+MARK_WIDTH/2+parkingGore(tip,dir,s).left)/2,geo=ribbon(near,far,s=>center(s)-.85,s=>center(s)+.85,.035,.035),uv=geo.getAttribute('uv');
    for(let i=0;i<uv.count;i++)uv.setXY(i,i%2,(near+(far-near)*Math.floor(i/2)/(uv.count/2-1)-station)/len);g.add(new T.Mesh(geo,this.signs.get(dir<0?'paEntry':'paExit')!));}

  }
  // Rest area: all objects stay behind the 1.5 m clear sidewalk.
  // Stable full-width bay section; each component belongs to its station chunk.
  const blue:typeof items=[],dark:typeof items=[],wood:typeof items=[],glass:typeof items=[],lights:typeof items=[],walls:typeof items=[],doors:typeof items=[],frontWhite:typeof items=[],frontBlue:typeof items=[],roofs:typeof items=[],bins:typeof items=[],bollards:typeof items=[];
  const place=(list:typeof items,s:number,depth:number,y:number,x:number,h:number,z:number)=>{
   if(s>=a&&s<b)list.push({s,o:parkingOuter(s)-1.5-depth,y:y+.16,x,h,z});
  };
  const shelter=PARKING_SHELTER+offset;
  place(roofs,shelter,2.7,2.72,3.0,.14,7);
  for(const s of [shelter-3.25,shelter+3.25])for(const depth of [1.35,4.05])
   place(props,s,depth,1.35,.10,2.7,.10);
  for(const s of [shelter-2.2,shelter-1.0]){
   place(s<shelter-1.5?machines:blue,s,3.75,.94,.72,1.88,1.08);
   place(s<shelter-1.5?frontWhite:frontBlue,s,3.375,.94,.035,1.88,1.08);
  }
  for(const s of [shelter+.75,shelter+2.55]){
   for(let j=0;j<4;j++)place(wood,s,2.7+j*.13,.47,.11,.06,1.65);
   for(let j=0;j<3;j++)place(wood,s,3.17,.65+j*.10,.055,.085,1.65);
   for(const ds of [-.65,.65]){
    place(props,s+ds,2.94,.23,.43,.46,.07);
    place(props,s+ds,3.17,.65,.07,.45,.07);
   }
  }
  place(bins,shelter-.1,3.8,.47,.55,.94,.65);
  for(const f of parkingAmenityFixtures(id))lights.push(f.kind==='shelter'?{...f,y:f.y-.12}:f);
  // Compact WC facade, no interior. Front faces the pedestrian apron.
  const wc=1551+offset;
  place(walls,wc,3.25,1.35,2.7,2.7,5.4);
  place(roofs,wc,3.25,2.77,2.95,.14,5.65);
  for(const ds of [-1.35,1.35]){
   place(doors,wc+ds,1.88,1.05,.035,2.1,1.05);
  }
  // Bollards protect the furniture without narrowing the sidewalk.
  for(let s=1535+offset;s<=1555+offset;s+=2.5)place(bollards,s,.28,.46,.10,.92,.10);
  const metal=this.objectMat('brushedSteel'),whiteTop=this.objectMat('vendingTopWhite'),blueTop=this.objectMat('vendingTopBlue'),binSide=this.objectMat('binSide'),fascia=this.objectMat('roofFascia');
  instances(faces(this.frontWhite,whiteTop,whiteTop,whiteTop),frontWhite);
  instances(faces(this.frontBlue,blueTop,blueTop,blueTop),frontBlue);
  instances(faces(whiteTop,this.objectMat('vendingBackWhite'),whiteTop,this.machine),machines);
  instances(faces(blueTop,this.objectMat('vendingBackBlue'),blueTop,this.blue),blue);
  instances(faces(fascia,fascia,this.roofMat,fascia),roofs,'roof');
  instances(faces(this.binMat,binSide,metal,binSide),bins);
  instances(this.dark,dark);instances(this.wood,wood,'wood');
  instances(this.glass,glass);instances(this.emitter,lights);instances(this.wcWall,walls,'wall');
  instances(faces(this.wcDoor,metal,metal,metal),doors);
  instances(faces(this.objectMat('bollardSide'),this.objectMat('bollardSide'),metal,this.objectMat('bollardSide')),bollards);
  for(const [ends,mat] of [[yellow,this.objectMat('cushionFront')],[rear,this.objectMat('cushionRear')]] as const)instances(faces(this.dark,this.dark,this.dark,mat),ends);
  instances(steel,props);
  // Signs facing the sidewalk / approaching driver, independent of the facade UV.
  const wcSign=(s:number,depth:number,y:number,w:number,h:number,key:string)=>{
   if(s<a||s>=b)return;const o=parkingOuter(s)-1.5-depth,p=point(s,o),q=point(s+1,o),mesh=new T.Mesh(new T.PlaneGeometry(w,h),this.signs.get(key)!);
   mesh.position.set(p.x,p.y+y+.16,p.z);mesh.rotation.y=Math.atan2(p.x-q.x,p.z-q.z)+Math.PI/2;g.add(mesh);
  };
  wcSign(wc,1.89,2.25,.60,.40,'wcIcons');
   if(paintBatch.length||paintIndices.length){
    const pos=paintPositions,uv=paintUV,indices=paintIndices;
    for(const part of paintBatch){const offset=pos.length/3;pos.push(...Array.from(part.getAttribute('position').array));uv.push(...Array.from(part.getAttribute('uv').array));indices.push(...Array.from(part.index!.array,v=>v+offset));part.dispose();}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();g.add(new T.Mesh(geo,this.paint));
   }
  const fallback=new T.Group();fallback.name='legacy-parking-lights';
  const before=g.children.length;
  instances(steel,items);instances(this.emitter,fixtures.map(f=>({s:f.s,o:f.o,y:f.y,x:.42,h:.12,z:.65})));
  for(const child of g.children.slice(before))fallback.add(child);
  if(fallback.children.length)g.add(fallback);

 }
 dispose(){this.atlas?.dispose();for(const mat of this.extras.values())mat.dispose();this.frontWhite.dispose();this.frontBlue.dispose();this.roofMat.dispose();this.binMat.dispose();this.paving.dispose();this.wcWall.dispose();this.wcDoor.dispose();this.barrierMaterial?.dispose();this.asphalt?.dispose();this.paintTexture?.dispose();this.paint.dispose();this.screen.dispose();this.hazard.dispose();this.machine.dispose();this.blue.dispose();this.dark.dispose();this.wood.dispose();this.glass.dispose();this.emitter.dispose();}
}


