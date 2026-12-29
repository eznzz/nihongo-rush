import {resolveTrafficContact,type ContactState} from './TrafficContact';
import {CHUNK,HALF_WIDTH,point} from './ExpresswayProfile';
import {MAIN_SECTION,MARK_WIDTH} from './RoadCrossSection';
// One reversible pilot site in the first open Wangan section (chunks 8–11).
export const PARKING={start:1320,split:1450,join:1650,end:1800,gap:2.75,lane:3.8,bayDepth:2.868,bayWidth:3.0,bays:12,bayStart:1510,bayAngle:35,restWidth:5,truckWidth:3.5,truckLength:13,truckBuffer:.8,truckStart:1500,truckPitch:17,truckBays:3} as const;
const enabledByUrl=typeof location!=='undefined'&&(new URLSearchParams(location.search).get('parkingArea')??'1')==='1';
export function parkingEnabled(){return enabledByUrl;}
const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
export function parkingActive(s:number){s-=parkingSiteOffset(s);return s>PARKING.start&&s<PARKING.end;}
export function parkingOpening(s:number){return parkingActive(s)&&!parkingSeparated(s);}
export function parkingSeparated(s:number){s-=parkingSiteOffset(s);return s>=PARKING.split&&s<=PARKING.join;}
export function parkingTruckExtra(s:number){s-=parkingSiteOffset(s);return (PARKING.truckWidth+PARKING.truckBuffer)*smooth((s-PARKING.split)/40)*smooth((PARKING.join-s)/40);}
export function parkingOuter(s:number){s-=parkingSiteOffset(s);
 const taper=smooth((s-PARKING.start)/(PARKING.split-PARKING.start))*smooth((PARKING.end-s)/(PARKING.end-PARKING.join));
 const bayEnd=PARKING.bayStart+PARKING.bays*PARKING.bayWidth/Math.sin(PARKING.bayAngle*Math.PI/180)+PARKING.bayDepth/Math.tan(PARKING.bayAngle*Math.PI/180);
 const bay=smooth((s-(PARKING.bayStart-12))/12)*smooth((bayEnd+12-s)/12);
 return -HALF_WIDTH-(PARKING.gap+PARKING.lane)*taper-PARKING.bayDepth*bay-parkingTruckExtra(s);
}
export function parkingBarrierRanges(a:number,b:number,enabled=parkingEnabled()):[number,number][]{
 const offset=parkingSiteForRange(a,b);if(!enabled||offset===undefined)return [[a,b]];
 return [[a,Math.min(b,PARKING.start+offset)],[Math.max(a,PARKING.split+offset),Math.min(b,PARKING.join+offset)],[Math.max(a,PARKING.end+offset),b]].filter(([x,y])=>y>x) as [number,number][];
}
export function parkingIntervals(s:number,margin:number,enabled=parkingEnabled()):[number,number][]{
 const limit=Math.max(.5,HALF_WIDTH-margin);
 if(!enabled||!parkingActive(s))return [[-limit,limit]];
 const outer=parkingOuter(s);
 if(!parkingSeparated(s))return [[Math.min(-limit,outer+margin),limit]];
 const inner=-HALF_WIDTH-PARKING.gap,mid=(outer+inner)/2;
 return [[-limit,limit],[Math.min(mid,outer+margin),Math.max(mid,inner-margin)]];
}
export function parkingContains(s:number,o:number,margin:number,enabled=parkingEnabled()){return parkingIntervals(s,margin,enabled).some(([a,b])=>o>=a&&o<=b);}
export function parkingClamp(s:number,o:number,margin:number,enabled=parkingEnabled(),previousO=o){
 const intervals=parkingIntervals(s,margin,enabled);
 const clamp=(a:number,b:number,v:number)=>Math.max(a,Math.min(b,v));
 const selected=intervals.reduce((best,next)=>Math.abs(clamp(...next,previousO)-previousO)<Math.abs(clamp(...best,previousO)-previousO)?next:best);
 return clamp(...selected,o);
}
export function streetFixtureStations(id:number,enabled=parkingEnabled()){
 const stations:{s:number;side:number}[]=[];
 for(let j=0;j<4;j++)for(const side of [-1,1]){const s=id*CHUNK+(j+.5)*40;if(!(enabled&&side===-1&&parkingOpening(s)))stations.push({s,side});}
 return stations;
}
export function parkingFixtures(id:number,enabled=parkingEnabled()){
 if(!enabled)return [];
 const fixtures:{s:number;o:number;post:number;y:number;sourceY:number}[]=[];
 const offset=parkingSiteForRange(id*CHUNK,(id+1)*CHUNK);if(offset===undefined)return [];
 for(let s=PARKING.start+offset+40;s<PARKING.end+offset-20;s+=40)if(s>=id*CHUNK&&s<(id+1)*CHUNK){
  const post=parkingOuter(s)-.65,o=post+3.30637*5.8/7.33578,y=5.8;
  fixtures.push({s,o,post,y,sourceY:y-.01});
 }
 return fixtures;
}
export function parkingFixturePosition(f:ReturnType<typeof parkingFixtures>[number]){return point(f.s,f.o);}

export function parkingRestWidth(s:number){s-=parkingSiteOffset(s);return PARKING.restWidth*smooth((s-PARKING.split)/20)*smooth((PARKING.join-s)/20);}
export function parkingSidewalkWidth(s:number){s-=parkingSiteOffset(s);return 1.5*smooth((s-PARKING.split)/30)*smooth((PARKING.join-s)/30);}
export function parkingBoundary(s:number){return parkingOuter(s)-parkingSidewalkWidth(s)-parkingRestWidth(s);}


// Paint-only safety gore: boundaries follow the full median width as it opens.
// station increases in the driving direction; the nose sits 4.2 m from the wall.
export function parkingGore(tip:number,dir:number,s:number){
 const nose=tip+dir*4.2,length=32;
 const t=Math.max(0,Math.min(1,1-Math.abs(s-nose)/length));
 const main=-MAIN_SECTION.edge+MARK_WIDTH/2;
 const branch=-HALF_WIDTH-PARKING.gap+.08;
 return {left:main+(branch-main)*t,right:main,nose,from:Math.min(nose,nose+dir*length),to:Math.max(nose,nose+dir*length)};
}
export function parkingPaintClamp(s:number,o:number){return Math.max(parkingOuter(s)+.12,Math.min(-HALF_WIDTH-.10,o));}


// Amenity diffusers and actual light anchors share exactly one layout.
export const PARKING_SHELTER=1540;
export type ParkingAmenity={s:number;o:number;y:number;sourceY:number;x:number;h:number;z:number;kind:'shelter'|'bollard'};
export function parkingAmenityFixtures(id:number,enabled=parkingEnabled()):ParkingAmenity[]{
 if(!enabled)return [];
 const all:ParkingAmenity[]=[];const offset=parkingSiteForRange(id*CHUNK,(id+1)*CHUNK);if(offset===undefined)return [];
 const add=(s:number,depth:number,y:number,x:number,h:number,z:number,kind:ParkingAmenity['kind'])=>{
  s+=offset;if(s<id*CHUNK||s>=(id+1)*CHUNK)return;
  all.push({s,o:parkingOuter(s)-1.5-depth,y,sourceY:kind==='shelter'?y-h/2-.01:y,x,h,z,kind});
 };
 for(const s of [PARKING_SHELTER-1.8,PARKING_SHELTER+1.8])add(s,2.7,2.76,.22,.07,1.05,'shelter');
 for(let s=1535;s<=1555;s+=2.5)add(s,.28,1.10,.108,.045,.108,'bollard');
 return all;
}
export function parkingMainEdgeOpenings(offset=0){
 const entry=parkingGore(PARKING.split,-1,PARKING.split-4.2),exit=parkingGore(PARKING.join,1,PARKING.join+4.2);
 return [[PARKING.start+offset,entry.from+offset],[exit.to+offset,PARKING.end+offset]] as const;
}
export function parkingTruckBounds(s:number){
 const inner=-HALF_WIDTH-PARKING.gap,left=inner-parkingTruckExtra(s);
 return {left,right:Math.max(left,inner-.12)};
}
export function parkingTruckZones(offset=0){
 const zones:{from:number;to:number;kind:'hatch'|'bay'}[]=[];let cursor:number=PARKING.split;
 for(let j=0;j<PARKING.truckBays;j++){const from=PARKING.truckStart+j*PARKING.truckPitch,to=from+PARKING.truckLength;zones.push({from:cursor,to:from,kind:'hatch'},{from,to,kind:'bay'});cursor=to;}
 zones.push({from:cursor,to:PARKING.join,kind:'hatch'});return zones.map(z=>({...z,from:z.from+offset,to:z.to+offset}));
}
// Convex clipping in road coordinates: [station, lateral offset]. No degenerating ribbon ends.
export type PaintPoint=[number,number];
export function clipPaint(poly:PaintPoint[],value:(p:PaintPoint)=>number):PaintPoint[]{
 const out:PaintPoint[]=[];if(!poly.length)return out;
 let prev=poly[poly.length-1],v=value(prev);
 for(const cur of poly){const w=value(cur);if((v>=0)!==(w>=0)){const t=v/(v-w);out.push([prev[0]+(cur[0]-prev[0])*t,prev[1]+(cur[1]-prev[1])*t]);}if(w>=0)out.push(cur);prev=cur;v=w;}return out;
}
export function paintPolygonArea(p:PaintPoint[]){let area=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];area+=a[0]*b[1]-b[0]*a[1];}return Math.abs(area)/2;}
export function parkingHatches(start:number,end:number,left:(s:number)=>number,right:(s:number)=>number,slope:number,spacing=2,width=.25){
 const polygons:PaintPoint[][]=[];if(end<=start)return polygons;
 // Global station grid keeps every strip in phase across chunk seams / zones.
 for(let a=start;a<end-1e-8;){const b=Math.min(end,(Math.floor((a+1e-7)*2)+1)/2);
  const p:PaintPoint[]=[[a,left(a)],[b,left(b)],[b,Math.max(left(b),right(b))],[a,Math.max(left(a),right(a))]];
  const phase=([s,o]:PaintPoint)=>s+slope*o,values=p.map(phase);
  for(let n=Math.floor(Math.min(...values)/spacing);n<=Math.floor(Math.max(...values)/spacing);n++){
   const lo=n*spacing,q=clipPaint(clipPaint(p,v=>phase(v)-lo),v=>lo+width-phase(v));
   if(q.length>=3&&paintPolygonArea(q)>1e-6)polygons.push(q);
  }a=b;
 }return polygons;
}
// Double U-divider, with a round cap facing the travel lane. 35-degree entry is unchanged.
export function parkingBayDivider(index:number,offset=0):PaintPoint[]{
 const angle=PARKING.bayAngle*Math.PI/180,ds=-Math.cos(angle),doff=Math.sin(angle),ns=-doff,no=ds;
 const pitch=PARKING.bayWidth/Math.sin(angle),lane=-HALF_WIDTH-PARKING.gap-PARKING.lane-PARKING.truckWidth-PARKING.truckBuffer;
 const s0=PARKING.bayStart+offset+index*pitch,r=.22;
 const capS=s0-ds*(r+.10),capO=lane-doff*(r+.10),length=(PARKING.bayDepth-.32-doff*(r+.10))/doff;
 const curbS=capS-ds*length,curbO=capO-doff*length;
 const curbLine=lane-PARKING.bayDepth+.275;
 const foot=(side:number):PaintPoint=>{const s=curbS+side*ns*r,o=curbO+side*no*r;return [s+(curbLine-o)*ds/doff,curbLine];};
 const path:PaintPoint[]=[foot(1)];
 for(let i=0;i<=12;i++){const t=Math.PI*i/12;path.push([capS+ns*r*Math.cos(t)+ds*r*Math.sin(t),capO+no*r*Math.cos(t)+doff*r*Math.sin(t)]);}
 path.push(foot(-1));return path;
}

// Stable population plan, independent of chunk loading order and traffic AI.
export type ParkingVehicleSlot={kind:'car'|'truck'|'boss';s:number;o:number;angle:number;seed:number};
export function parkingVehicleSlots(siteOffset=0):ParkingVehicleSlot[]{
 let seed=(Math.imul(Math.floor((PARKING.start+siteOffset)/CHUNK),2654435761)^0x5041)>>>0;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const count=2+Math.floor(random()*4),truckRoll=random(),boss=random()<.5;
 // Independent deterministic truck roll; pilot site exercises the occupied case.
 const truck=truckRoll>=.5;
 const bays=Array.from({length:PARKING.bays},(_,i)=>i);
 for(let i=bays.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[bays[i],bays[j]]=[bays[j],bays[i]];}
 const angle=PARKING.bayAngle*Math.PI/180,pitch=PARKING.bayWidth/Math.sin(angle);
 const lane=-HALF_WIDTH-PARKING.gap-PARKING.lane-PARKING.truckWidth-PARKING.truckBuffer;
 const slots:ParkingVehicleSlot[]=bays.filter(i=>!boss||i!==PARKING.bays-1).slice(0,count).map(i=>({kind:'car',s:siteOffset+PARKING.bayStart+(i+.5)*pitch+(PARKING.bayDepth/2-.65)/Math.tan(angle),o:lane-PARKING.bayDepth/2+.65,angle:angle,seed:Math.floor(random()*4294967296)}));
 if(truck){const s=PARKING.truckStart+Math.floor(random()*PARKING.truckBays)*PARKING.truckPitch+PARKING.truckLength/2,b=parkingTruckBounds(s+siteOffset);slots.push({kind:'truck',s:s+siteOffset,o:b.right-PARKING.truckWidth/2,angle:0,seed:Math.floor(random()*4294967296)});}
 if(boss){const s=PARKING.bayStart+PARKING.bays*pitch+PARKING.bayDepth/Math.tan(angle)+5-9.2;slots.push({kind:'boss',s:s+siteOffset,o:parkingOuter(s+siteOffset)+1.55,angle:8*Math.PI/180,seed:Math.floor(random()*4294967296)});}
 return slots;
}

// PA sites repeat only in the open section after a tunnel. Each pair of
// gaps contains three and four road cycles in a deterministic shuffled order.
const PA_CYCLE=12*CHUNK,PA_PAIR=7*PA_CYCLE;
export function parkingSiteOffset(s:number):number{
 const pair=Math.floor((s-PARKING.start)/PA_PAIR);
 const base=pair*PA_PAIR;
 const hash=(Math.imul(pair^0x5041,2654435761)>>>0);
 const middle=base+((hash>>>31)?3:4)*PA_CYCLE;
 return s>=PARKING.start+middle?middle:base;
}
export function parkingSiteForRange(a:number,b:number):number|undefined{
 const offset=parkingSiteOffset(b);
 if(a<PARKING.end+offset&&b>PARKING.start+offset)return offset;
 const previous=parkingSiteOffset(a);
 return a<PARKING.end+previous&&b>PARKING.start+previous?previous:undefined;
}

// Static tapered crash cushions at both ends of each parking median.
export function collideParkingCushions(q:ContactState,s:number,length:number,width:number,mass:number){
 const offset=parkingSiteForRange(s-12,s+12);if(offset===undefined)return 0;
 let hit=0;const o=-HALF_WIDTH-PARKING.gap/2;
 for(const [tip,dir] of [[PARKING.split+offset,-1],[PARKING.join+offset,1]]){
  if(Math.abs(s-tip)>12)continue;
  for(let i=3;i>=0;i--){const t=(i+.5)/4,station=tip+dir*4.2*t,p=point(station,o),next=point(station+1,o),yaw=Math.atan2(p.x-next.x,p.z-next.z),w=2*(1.34-.72*t*t);
   hit=Math.max(hit,resolveTrafficContact(q,length,width,{x:p.x,z:p.z,yaw},1.05,w,0,undefined,mass));
  }
 }
 return hit;
}
