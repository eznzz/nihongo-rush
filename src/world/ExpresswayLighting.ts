import {parkingEnabled,parkingFixtures,streetFixtureStations,parkingAmenityFixtures,parkingSeparated,PARKING} from './ParkingProfile';
import * as T from 'three';
import {CHUNK,HALF_WIDTH,point,TUNNEL_FIXTURE_SPACING,TUNNEL_FIXTURE_OFFSET,TUNNEL_FIXTURE_HEIGHT,TUNNEL_LIGHT_COLOR,UNDERPASS_FIXTURE_SPACING,UNDERPASS_FIXTURE_OFFSET,UNDERPASS_FIXTURE_HEIGHT,isUnderpassChunk,streetLightAnchor,STREET_POLE_OFFSET,STREET_EMITTER_INSET} from './ExpresswayProfile';
import {cuttingChunk,cuttingDetailEnabled,cuttingFixtures,legacyViaductEnabled} from './CuttingProfile';
const profiles=[
 {color:0xffb35b,ambient:0xb68b60,intensity:330,height:4.1,spacing:8,offset:5.35,fill:.34},
 {color:0xc9f2d4,ambient:0x829f91,intensity:260,height:6.1,spacing:8,offset:3.8,fill:.30},
 {color:TUNNEL_LIGHT_COLOR,ambient:0x9caec4,intensity:220,height:5.4,spacing:8,offset:2.7,fill:.34},
 {color:0xffdfad,ambient:0x819bcf,intensity:350,height:7.7,spacing:40,offset:6.25,fill:.25}
].map(p=>({...p,lightColor:new T.Color(p.color),ambientColor:new T.Color(p.ambient)}));
const replacementPanels=()=>typeof location!=='undefined'&&new URLSearchParams(location.search).get('noisePanels')!=='0';
function zone(s:number,cuttingEnabled:boolean){const k=((Math.floor(s/CHUNK)%12)+12)%12;return k<3?(replacementPanels()?3:0):k<5?(cuttingChunk(Math.floor(s/CHUNK),cuttingEnabled,false)?3:1):k<8?2:3;}
export const LIGHT_ACTIVATION_SCALE=5;
export const FORWARD_BANK_SCALE=3;
export const LIGHT_FADE_IN=.6,LIGHT_FADE_OUT=.35;
export function advanceLightGain(gain:number,dt:number,active:boolean){return T.MathUtils.clamp(gain+Math.max(0,dt)*(active?1/LIGHT_FADE_IN:-1/LIGHT_FADE_OUT),0,1);}
export class ExpresswayLighting{
 private slots=new WeakMap<T.PointLight,{key:string;gain:number}>();private lastUpdate=0;private lastS=NaN;
 private candidateKey='';private candidates:{s:number;side:number;inside:boolean;offset:number;height:number;distance:number;key:string;rank:number;position:ReturnType<typeof point>;amenity?:'shelter'|'bollard'}[]=[];
 private color=new T.Color();private ambient=new T.Color();
 private readonly detailEnabled=cuttingDetailEnabled();private readonly legacy=legacyViaductEnabled();private readonly cuttingEnabled=this.detailEnabled&&!this.legacy;
 private readonly modernPortal=typeof location==='undefined'||new URLSearchParams(location.search).get('tunnelV2')!=='0';
 private readonly tunnelLightTrial=typeof location!=='undefined'&&new URLSearchParams(location.search).get('tunnelLightTrial')==='1';
 update(s:number,lights:T.PointLight[],hemisphere:T.HemisphereLight,cinematic=false,v14=false,forward=0,continuous=true,playerOffset=0,zonedAmbient=true){
 const boundary=Math.round(s/CHUNK)*CHUNK,a=profiles[zone(boundary-1,this.cuttingEnabled)],b=profiles[zone(boundary+1,this.cuttingEnabled)],t=T.MathUtils.smoothstep(s,boundary-60,boundary+60);
 const mix=(x:number,y:number)=>T.MathUtils.lerp(x,y,t);
 this.color.copy(a.lightColor).lerp(b.lightColor,t);this.ambient.copy(a.ambientColor).lerp(b.ambientColor,t);
 if(zonedAmbient){hemisphere.color.copy(this.ambient);hemisphere.intensity=mix(a.fill,b.fill);}
 const spacing=mix(a.spacing,b.spacing),offset=mix(a.offset,b.offset),height=mix(a.height,b.height);
 // Match the physical lamp positions in ExpresswayRoad.make. Reassign only
 // outside the useful pool radius, fading by distance before switching.
 const direction=forward< -1?-1:1,radius=110*LIGHT_ACTIVATION_SCALE,reach=continuous?radius*FORWARD_BANK_SCALE:radius;
 const first=Math.floor((s-(direction<0?reach:radius))/CHUNK),last=Math.floor((s+(direction>0?reach:radius))/CHUNK),key=first+':'+last;
 const candidates=this.candidates;
 if(key!==this.candidateKey){this.candidateKey=key;candidates.length=0;
 for(let id=first;id<=last;id++){
 const inside=zone(id*CHUNK+1,this.cuttingEnabled)===2,cutting=cuttingChunk(id,this.cuttingEnabled,false),underpass=isUnderpassChunk(id)&&this.detailEnabled&&!cutting,modern=inside&&this.modernPortal,count=modern?CHUNK/TUNNEL_FIXTURE_SPACING:inside?10:underpass?CHUNK/UNDERPASS_FIXTURE_SPACING:4;
 if(cutting){
  for(const f of cuttingFixtures(id,this.modernPortal))candidates.push({s:f.s,side:f.side,inside:false,offset:Math.abs(f.o),height:f.sourceY,distance:0,key:f.s+':'+f.side+':'+f.kind,rank:0,position:point(f.s,f.o)});
  continue;
 }
 if(!inside&&!underpass){for(const f of parkingAmenityFixtures(id))candidates.push({s:f.s,side:-1,inside:false,offset:Math.abs(f.o),height:f.sourceY,distance:0,key:f.s+':'+f.kind,rank:0,position:point(f.s,f.o),amenity:f.kind});for(const f of parkingFixtures(id))candidates.push({s:f.s,side:-1,inside:false,offset:Math.abs(f.o),height:f.sourceY,distance:0,key:f.s+':parking',rank:0,position:point(f.s,f.o)});}
 const stations=inside||underpass?Array.from({length:count*2},(_,i)=>({s:id*CHUNK+(Math.floor(i/2)+.5)*CHUNK/count,side:i%2?1:-1})):streetFixtureStations(id);
 for(const {s:at,side} of stations){const offset=modern?TUNNEL_FIXTURE_OFFSET:inside?4.7:underpass?UNDERPASS_FIXTURE_OFFSET:STREET_POLE_OFFSET-STREET_EMITTER_INSET;candidates.push({s:at,side,inside,offset,height:modern?TUNNEL_FIXTURE_HEIGHT-.05:inside?5.5:underpass?UNDERPASS_FIXTURE_HEIGHT-.07:0,distance:0,key:at+':'+side,rank:0,position:inside||underpass?point(at,side*offset):streetLightAnchor(at,side)});}
 }}
 const parking=parkingEnabled(),inParking=parking&&parkingSeparated(s)&&playerOffset<-HALF_WIDTH-PARKING.gap/2;
 for(const c of candidates){c.distance=Math.hypot(c.s-s,c.side*c.offset-(parking?playerOffset:0));c.rank=c.amenity?c.distance-(c.amenity==='shelter'?55:0):c.distance-(continuous?direction*(c.s-s)*.48:0);}
 candidates.sort((a,b)=>a.rank-b.rank);
 const local=candidates.filter(c=>c.amenity&&inParking&&c.distance<(c.amenity==='shelter'?65:12)).slice(0,Math.min(3,Math.max(1,lights.length-2)));
 const eligible=[...local,...candidates.filter(c=>!c.amenity)];
 // Keep local slots and reserve one third of the bank for forward pairs.
 const currentZone=zone(s,this.cuttingEnabled),covered=currentZone===1||currentZone===2||cuttingChunk(Math.floor(s/CHUNK),this.cuttingEnabled,false),step=covered?16:40;
 let targets=eligible.slice(0,lights.length);
 if(continuous&&covered&&lights.length>=6){
  const reserve=2*Math.floor(lights.length/6),near=eligible.slice(0,lights.length-reserve),used=new Set(near);
  const ahead=eligible.filter(c=>!used.has(c)&&direction*(c.s-s)>=step&&direction*(c.s-s)<=step*FORWARD_BANK_SCALE*1.5);
  ahead.sort((a,b)=>Math.abs(direction*(a.s-s)-step*FORWARD_BANK_SCALE)-Math.abs(direction*(b.s-s)-step*FORWARD_BANK_SCALE));
  const far:typeof candidates=[];
  for(const first of ahead){if(far.length>=reserve)break;if(far.includes(first))continue;const pair=ahead.find(c=>c.s===first.s&&c.side!==first.side&&!far.includes(c));if(pair)far.push(first,pair);}
  targets=[...near,...far];for(const c of eligible){if(targets.length>=lights.length)break;if(!targets.includes(c))targets.push(c);}
 }
 const now=performance.now(),dt=Math.min(.1,Math.max(0,(now-this.lastUpdate)/1000)),reset=!Number.isFinite(this.lastS)||Math.abs(s-this.lastS)>100;
 this.lastUpdate=now;this.lastS=s;
 const identity=(c:typeof candidates[number])=>c.key;
 if(reset)for(const l of lights){this.slots.delete(l);l.intensity=0;}
 const occupied=new Set(lights.map(l=>this.slots.get(l)?.key));const remaining=targets.filter(c=>!occupied.has(identity(c)));
 for(const l of lights){
  let slot=this.slots.get(l),c=targets.find(c=>identity(c)===slot?.key);
  if(!c&&slot&&slot.gain>0){const next=advanceLightGain(slot.gain,dt,false);l.intensity*=next/slot.gain;slot.gain=next;if(next>0)continue;}
  if(!c)c=remaining.shift();
  if(!c){l.intensity=0;this.slots.delete(l);continue;}
  if(!slot||slot.key!==identity(c)){slot={key:identity(c),gain:reset?1:0};this.slots.set(l,slot);}
  slot.gain=advanceLightGain(slot.gain,dt,true);
  const p=c.position;l.position.set(p.x,p.y+c.height,p.z);
  const profile=profiles[zone(c.s,this.cuttingEnabled)];l.color.copy(continuous?profile.lightColor:this.color);const cutting=cuttingChunk(Math.floor(c.s/CHUNK),this.cuttingEnabled,false);l.distance=cutting?30:continuous?(c.inside?100:64):48;
  if(c.amenity){l.color.set(c.amenity==='shelter'?0xffefd7:0xffe6bc);l.distance=c.amenity==='shelter'?9:3.5;l.intensity=slot.gain*(c.amenity==='shelter'?52:8);continue;}
  if(this.tunnelLightTrial&&c.inside){l.distance=24;}
  l.intensity=(this.tunnelLightTrial&&c.inside?.55:1)*slot.gain*(cutting?190:continuous?profile.intensity:mix(a.intensity,b.intensity))*(v14?.8:cinematic?1:1)*(1-T.MathUtils.smoothstep(c.distance,(continuous?(c.inside?65:42):32)*LIGHT_ACTIVATION_SCALE,(continuous?(c.inside?110:80):64)*LIGHT_ACTIVATION_SCALE));
 }
 }
}

