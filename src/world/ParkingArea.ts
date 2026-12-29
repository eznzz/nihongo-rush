import * as T from 'three';
import {CHUNK,HALF_WIDTH,point} from './ExpresswayProfile';
import {PARKING,parkingOuter,parkingFixtures,parkingEnabled,parkingBoundary,parkingSidewalkWidth,parkingTruckExtra} from './ParkingProfile';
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
 private paint=new T.MeshStandardMaterial({color:0xd9d8c8,roughness:.92,side:T.DoubleSide});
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
 private large?:T.Material;
 private arrow?:T.Material;
 constructor(private quality:string|null){}
 private prepareAtlas(){if(this.atlas)return;const atlas=this.atlas=new ParkingAtlas(this.quality);atlas.surface(this.paving,'paving',true);atlas.surface(this.wcWall,'wcWall');atlas.surface(this.wcDoor,'wcDoor');atlas.surface(this.wood,'wood');atlas.surface(this.hazard,'cushion',true);atlas.surface(this.machine,'vendingSide');atlas.surface(this.blue,'vendingSide');atlas.surface(this.frontWhite,'vendingWhite',false,true);atlas.surface(this.frontBlue,'vendingBlue',false,true);atlas.surface(this.roofMat,'roof');atlas.surface(this.binMat,'binFront');this.large=atlas.decal('large');this.arrow=atlas.decal('straight');}
 private preparePaint(){if(this.paintTexture)return;const n=roadTextureCap(128,this.quality),canvas=document.createElement('canvas');canvas.width=canvas.height=n;const ctx=canvas.getContext('2d')!,im=ctx.createImageData(n,n);let seed=731;for(let i=0;i<im.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=218+(seed>>>24)%38;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}ctx.putImageData(im,0,0);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.userData.textureCategory='environment';this.paintTexture=map;this.paint.map=map;this.paint.needsUpdate=true;}
 add(g:T.Group,id:number,asphalt:T.MeshStandardMaterial,concrete:T.Material,steel:T.Material,box:T.BoxGeometry,panel:T.Material){
  if(!parkingEnabled())return;
  const a=Math.max(id*CHUNK,PARKING.start),b=Math.min((id+1)*CHUNK,PARKING.end);
  if(b<=a)return;
  this.preparePaint();this.prepareAtlas();
  if(!this.asphalt){this.asphalt=asphalt.clone();this.asphalt.vertexColors=false;this.asphalt.emissiveMap=null;this.asphalt.emissive.set(0x000000);this.asphalt.emissiveIntensity=0;}
  if(!this.barrierMaterial){this.barrierMaterial=concrete.clone();this.barrierMaterial.side=T.DoubleSide;}
  const barrier=this.barrierMaterial;
  const flat=(x:number):Edge=>()=>x;
  const add=(start:number,end:number,l:Edge,r:Edge,y0:number,y1:number,mat:T.Material,step=.5)=>{if(end>start)g.add(new T.Mesh(ribbon(start,end,l,r,y0,y1,step),mat));};
  const acoustic=(start:number,end:number,edge:Edge)=>{
   if(end<=start)return;
   for(let j=0;j<4;j++){
    const lo=1.05+j*.8625,hi=lo+.8625,geo=ribbon(start,end,edge,edge,lo,hi);
    const uv=geo.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,(start+(end-start)*Math.floor(i/2)/(uv.count/2-1))/4,i%2);
    g.add(new T.Mesh(geo,panel));
    add(start,end,s=>edge(s)+.045,s=>edge(s)+.045,lo-.018,lo+.018,steel);
    add(start,end,s=>edge(s)-.045,s=>edge(s)-.045,lo-.018,lo+.018,steel);
   }
  };
  const main=flat(-HALF_WIDTH),inner=flat(-HALF_WIDTH-PARKING.gap);
  // Shared station/height basis: widened asphalt is contiguous with the main carriageway.
  add(a,b,parkingOuter,main,0,0,this.asphalt);
  add(a,b,parkingOuter,parkingOuter,-1.2,0,concrete);
  add(Math.max(a,PARKING.split),Math.min(b,PARKING.join),s=>parkingOuter(s)-parkingSidewalkWidth(s),parkingOuter,.16,.16,this.paving);
  for(const edge of [parkingOuter,(s:number)=>parkingOuter(s)-parkingSidewalkWidth(s)])add(Math.max(a,PARKING.split),Math.min(b,PARKING.join),edge,edge,0,.16,concrete);
  // Match the main edge exactly at the site limits; continuous metric width.
  const edge=(s:number)=>{const t=Math.max(0,Math.min(1,(s-PARKING.start)/45,(PARKING.end-s)/45));const k=t*t*(3-2*t);return parkingOuter(s)+.275+(HALF_WIDTH-MAIN_SECTION.edge-.275)*(1-k);};
  add(a,b,s=>edge(s)-MARK_WIDTH/2,s=>edge(s)+MARK_WIDTH/2,.021,.021,this.paint);
  // Match the existing Wangan concrete barrier cross-section along the outer perimeter.
  const profile=[[0,0],[0,.18],[.16,.52],[.23,1.05],[.45,1.05],[.52,.52],[.68,.18],[.68,0]];
  for(let i=1;i<profile.length;i++){const [x,y]=profile[i-1],[u,v]=profile[i];add(a,b,s=>parkingBoundary(s)-x,s=>parkingBoundary(s)-u,y,v,barrier);}
  acoustic(a,b,s=>parkingBoundary(s)-.34);
  const c=Math.max(a,PARKING.split),d=Math.min(b,PARKING.join);
  if(d>c){
   // Continuous median apron and acoustic screen; no gaps across chunk seams.
   add(c,d,inner,main,.04,.04,concrete);
   const screen=flat(-HALF_WIDTH-PARKING.gap/2);
   acoustic(c,d,screen);
   add(c,d,parkingBoundary,s=>parkingOuter(s)-parkingSidewalkWidth(s),.16,.16,this.paving);
   for(let i=1;i<profile.length;i++){const [x,y]=profile[i-1],[u,v]=profile[i];add(c,d,s=>inner(s)+u,s=>inner(s)+x,v,y,barrier);}

   add(c,d,s=>screen(s)-.09,s=>screen(s)+.09,4.5,4.5,steel);
   const bayEdge=-HALF_WIDTH-PARKING.gap-PARKING.lane-PARKING.truckWidth-PARKING.truckBuffer;
   // Right-hand truck bays, parallel to the median barrier. Batch paint per chunk.
   const paintParts:T.BufferGeometry[]=[];
   const mark=(lo:number,hi:number,l:Edge,r:Edge)=>{lo=Math.max(c,lo);hi=Math.min(d,hi);if(hi>lo)paintParts.push(ribbon(lo,hi,l,r,.026,.026,.5));};
   const right=-HALF_WIDTH-PARKING.gap-.15;
   const truckEdge=right-PARKING.truckWidth;
   const safety=(s:number)=>right-parkingTruckExtra(s);
   mark(PARKING.split+4,PARKING.join-4,s=>safety(s),s=>safety(s)+.12);
   const decal=(s:number,o:number,w:number,len:number,mat:T.Material)=>{const lo=Math.max(c,s),hi=Math.min(d,s+len);if(hi<=lo)return;const geo=ribbon(lo,hi,flat(o-w/2),flat(o+w/2),.034,.034);const uv=geo.getAttribute('uv');for(let i=0;i<uv.count;i++)uv.setXY(i,i%2,(lo+(hi-lo)*Math.floor(i/2)/(uv.count/2-1)-s)/len);g.add(new T.Mesh(geo,mat));};
   for(const s of [1480,1580,1620])decal(s,right-PARKING.truckWidth-PARKING.truckBuffer-PARKING.lane/2,1.1,2.7,this.arrow!);
   for(let j=0;j<PARKING.truckBays;j++){
    const start=PARKING.truckStart+j*PARKING.truckPitch,end=start+PARKING.truckLength;
    decal(start+4,(right+truckEdge)/2,1.3,2.5,this.large!);
    mark(start,end,flat(right-.12),flat(right));
    for(const s of [start,end])mark(s,s+.12,flat(truckEdge),flat(right));
    // Dashed access edge: no physical obstruction or parked truck spawn.
    for(let s=start;s<end;s+=2)mark(s,Math.min(s+1,end),flat(truckEdge),flat(truckEdge+.12));
   }
   for(let s=PARKING.split+2;s<PARKING.join-2;s+=2){
    const access=Array.from({length:PARKING.truckBays},(_,j)=>PARKING.truckStart+j*PARKING.truckPitch).some(t=>s>=t-2&&s<=t+PARKING.truckLength+2);
    if(access)continue;
    const w=Math.min(PARKING.truckBuffer,parkingTruckExtra(s));if(w<.18)continue;
    mark(s,s+w+.18,at=>safety(at)+Math.min(w,Math.max(0,at-s-.18)),at=>safety(at)+Math.min(w,Math.max(0,at-s)));
    mark(s,s+2,at=>safety(at)+Math.min(w,Math.max(0,parkingTruckExtra(at)))-.10,at=>safety(at)+Math.min(w,Math.max(0,parkingTruckExtra(at))));
   }
   if(paintParts.length){
    const pos:number[]=[],uv:number[]=[],indices:number[]=[];
    for(const part of paintParts){const offset=pos.length/3;pos.push(...Array.from(part.getAttribute('position').array));uv.push(...Array.from(part.getAttribute('uv').array));indices.push(...Array.from(part.index!.array,v=>v+offset));part.dispose();}
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();g.add(new T.Mesh(geo,this.paint));
   }
   const pitch=PARKING.bayWidth/Math.sin((PARKING.bayAngle*Math.PI/180)),run=PARKING.bayDepth/Math.tan((PARKING.bayAngle*Math.PI/180));
   for(let i=0;i<=PARKING.bays;i++){
    const s=PARKING.bayStart+i*pitch;
    const lo=Math.max(c,s),hi=Math.min(d,s+run);
    const edge=(at:number)=>bayEdge-(at-s)*Math.tan((PARKING.bayAngle*Math.PI/180));
    add(lo,hi,at=>edge(at)-.075/Math.cos((PARKING.bayAngle*Math.PI/180)),at=>edge(at)+.075/Math.cos((PARKING.bayAngle*Math.PI/180)),.023,.023,this.paint);
   }
   add(Math.max(c,PARKING.bayStart+run),Math.min(d,PARKING.bayStart+PARKING.bays*pitch+run),flat(bayEdge-PARKING.bayDepth+.10),flat(bayEdge-PARKING.bayDepth+.25),.023,.023,this.paint);
  }
  const fixtures=parkingFixtures(id,true),items:{s:number;o:number;y:number;x:number;h:number;z:number}[]=[];
  for(const f of fixtures){const base=point(f.s,f.post),head=point(f.s,f.o);const delta=head.y-base.y;
   items.push({s:f.s,o:f.post,y:(f.y+delta)/2,x:.13,h:f.y+delta,z:.13},{s:f.s,o:(f.o+f.post)/2,y:f.y+.08,x:1.3,h:.12,z:.12});
  }
  const instances=(mat:T.Material,list:typeof items)=>{if(!list.length)return;const mesh=new T.InstancedMesh(box,mat,list.length),q=new T.Object3D();list.forEach((v,i)=>{const p=point(v.s,v.o),next=point(v.s+1,v.o);q.position.set(p.x,p.y+v.y,p.z);q.rotation.y=Math.atan2(p.x-next.x,p.z-next.z);q.scale.set(v.x,v.h,v.z);q.updateMatrix();mesh.setMatrixAt(i,q.matrix);});mesh.computeBoundingSphere();g.add(mesh);};
  const props:typeof items=[],yellow:typeof items=[],machines:typeof items=[];
  for(let s=Math.ceil(c/4)*4;s<d;s+=4)for(const o of [-HALF_WIDTH-PARKING.gap/2,parkingBoundary(s)-.34])props.push({s,o,y:2.25,x:.16,h:4.5,z:.16});
  for(const [tip,dir] of [[PARKING.split,-1],[PARKING.join,1]]){
   const o=-HALF_WIDTH-PARKING.gap/2;
   const nose=tip+dir*4.2;
   const lo=Math.max(a,Math.min(tip,nose)),hi=Math.min(b,Math.max(tip,nose));
   const width=(s:number)=>{const t=Math.min(1,Math.abs(s-tip)/4.2);return 1.34-.72*t*t;};
   const l=(s:number)=>o-width(s),r=(s:number)=>o+width(s);
   add(lo,hi,l,r,.78,.78,this.dark,.2);
   add(lo,hi,l,l,0,.78,this.hazard,.2);
   add(lo,hi,r,r,.78,0,this.hazard,.2);
   for(const end of [tip,nose])if(end>=a&&end<b){
    const w=width(end);yellow.push({s:end,o,y:.39,x:2*w,h:.78,z:.035});
   }
   add(lo,hi,l,r,0,0,this.dark,.2);
   if(tip>=a&&tip<b)props.push({s:tip,o,y:2.25,x:.28,h:4.5,z:.32});
   const length=32,from=Math.min(nose,tip+dir*(4.2+length)),to=Math.max(nose,tip+dir*(4.2+length));
   const mainEdge=-MAIN_SECTION.edge;
   const fraction=(s:number)=>Math.max(0,1-Math.abs(s-nose)/length);
   const center=(s:number)=>mainEdge+(o-mainEdge)*fraction(s);
   const half=(s:number)=>.62*fraction(s);
   for(const side of [-1,1])add(Math.max(a,from),Math.min(b,to),s=>center(s)+side*half(s)-.055,s=>center(s)+side*half(s)+.055,.026,.026,this.paint);
   for(let j=1;j<15;j++){const s=nose+dir*j*2,lo=Math.max(a,s-1),hi=Math.min(b,s+1);
    const edge=(at:number)=>center(at)+dir*(at-s)*.8;
    add(lo,hi,at=>Math.max(center(at)-half(at),Math.min(center(at)+half(at),edge(at)-.09)),at=>Math.max(center(at)-half(at),Math.min(center(at)+half(at),edge(at)+.09)),.027,.027,this.paint,.15);
   }
  }
  // Rest area: all objects stay behind the 1.5 m clear sidewalk.
  // Stable full-width bay section; each component belongs to its station chunk.
  const blue:typeof items=[],dark:typeof items=[],wood:typeof items=[],glass:typeof items=[],lights:typeof items=[],walls:typeof items=[],doors:typeof items=[],frontWhite:typeof items=[],frontBlue:typeof items=[],roofs:typeof items=[],bins:typeof items=[];
  const place=(list:typeof items,s:number,depth:number,y:number,x:number,h:number,z:number)=>{
   if(s>=a&&s<b)list.push({s,o:parkingOuter(s)-1.5-depth,y:y+.16,x,h,z});
  };
  const shelter=1540;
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
  for(const ds of [-.16,.16])place(glass,shelter-.1+ds,3.51,.76,.025,.15,.19);
  for(const s of [shelter-1.8,shelter+1.8])place(lights,s,2.7,2.60,.22,.07,1.05);
  // Compact WC facade, no interior. Front faces the pedestrian apron.
  const wc=1551;
  place(walls,wc,3.25,1.35,2.7,2.7,5.4);
  place(roofs,wc,3.25,2.77,2.95,.14,5.65);
  for(const ds of [-1.35,1.35]){
   place(doors,wc+ds,1.88,1.05,.035,2.1,1.05);
   place(glass,wc+ds,1.85,2.29,.025,.20,.42);
  }
  // Bollards protect the furniture without narrowing the sidewalk.
  for(let s=1535;s<=1555;s+=2.5)place(props,s,.28,.48,.10,.96,.10);
  instances(this.frontWhite,frontWhite);instances(this.frontBlue,frontBlue);instances(this.roofMat,roofs);instances(this.binMat,bins);instances(this.blue,blue);instances(this.dark,dark);instances(this.wood,wood);
  instances(this.glass,glass);instances(this.emitter,lights);instances(this.wcWall,walls);instances(this.wcDoor,doors);
  instances(this.machine,machines);instances(this.hazard,yellow);instances(steel,props);
  const fallback=new T.Group();fallback.name='legacy-parking-lights';
  const before=g.children.length;
  instances(steel,items);instances(this.emitter,fixtures.map(f=>({s:f.s,o:f.o,y:f.y,x:.42,h:.12,z:.65})));
  for(const child of g.children.slice(before))fallback.add(child);
  if(fallback.children.length)g.add(fallback);
  if(id===Math.floor(PARKING.start/CHUNK)){
   const s=PARKING.start-25,o=-HALF_WIDTH-1.0,p=point(s,o),q=point(s+1,o),canvas=document.createElement('canvas');
   canvas.width=roadTextureCap(128,this.quality);canvas.height=canvas.width;const ctx=canvas.getContext('2d')!;
   ctx.scale(canvas.width/128,canvas.height/128);ctx.fillStyle='#07583e';ctx.fillRect(0,0,128,128);ctx.strokeStyle='#fff';ctx.lineWidth=4;ctx.strokeRect(4,4,120,120);ctx.fillStyle='#fff';ctx.font='bold 65px sans-serif';ctx.fillText('P',42,68);ctx.font='bold 19px sans-serif';ctx.fillText('PA',18,103);ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(103,106);ctx.lineTo(76,80);ctx.lineTo(76,100);ctx.moveTo(76,80);ctx.lineTo(96,80);ctx.stroke();
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});const geo=new T.PlaneGeometry(1.25,1.25);
   const sign=new T.Mesh(geo,mat);sign.position.set(p.x,p.y+3.1,p.z);sign.rotation.y=Math.atan2(p.x-q.x,p.z-q.z);geo.addEventListener('dispose',()=>{mat.dispose();tex.dispose();});g.add(sign);
   instances(steel,[{s,o,y:1.23,x:.10,h:2.46,z:.10}]);
  }
 }
 dispose(){this.atlas?.dispose();this.frontWhite.dispose();this.frontBlue.dispose();this.roofMat.dispose();this.binMat.dispose();this.paving.dispose();this.wcWall.dispose();this.wcDoor.dispose();this.barrierMaterial?.dispose();this.asphalt?.dispose();this.paintTexture?.dispose();this.paint.dispose();this.screen.dispose();this.hazard.dispose();this.machine.dispose();this.blue.dispose();this.dark.dispose();this.wood.dispose();this.glass.dispose();this.emitter.dispose();}
}
