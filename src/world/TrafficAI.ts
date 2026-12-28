import {trafficLateralLimit} from './TrafficMotion';
import {MAIN_LANES} from './RoadCrossSection';
export const LANES=MAIN_LANES;
export type TrafficMode='CRUISE'|'FOLLOW'|'BRAKE'|'OVERTAKE'|'AVOID'|'LANE_CHANGE';
export type TrafficObstacle={s:number;o:number;speed:number;length:number;width:number;lateralSpeed?:number;target?:number;player?:boolean};
export type TrafficDriver={s:number;o:number;lane:number;target:number;speed:number;desired:number;cooldown:number;mode:TrafficMode; lateralVelocity?:number; acceleration?:number; contactTime?:number};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function driveTraffic(c:TrafficDriver,length:number,width:number,obstacles:readonly TrafficObstacle[],dt:number,plan=true){
 dt=clamp(dt,0,.1);c.cooldown=Math.max(0,c.cooldown-dt);c.contactTime=Math.max(0,(c.contactTime??0)-dt);
 const occupies=(b:TrafficObstacle,o:number)=>Math.abs(b.o-o)<(width+b.width)/2+.35||Math.abs(b.o+(b.lateralSpeed??0)*1.5-o)<(width+b.width)/2+.35||(b.target!==undefined&&Math.abs(b.target-o)<(width+b.width)/2+.35);
 const gap=(b:TrafficObstacle)=>b.s-c.s-(length+b.length)/2;
 const front=(o:number)=>{let nearest:TrafficObstacle|undefined;for(const b of obstacles)if(b.s>=c.s&&(!nearest||b.s<nearest.s)&&occupies(b,o))nearest=b;return nearest;};
 let checkedLanes=0,safeLanes=0;
 const safe=(lane:number)=>{const bit=1<<lane;if(checkedLanes&bit)return !!(safeLanes&bit);const o=LANES[lane];const result=obstacles.every(b=>{const d=b.s-c.s,half=(length+b.length)/2;const separated=d>=0?d-half>Math.max(9,c.speed*1.1+(c.speed-b.speed)*2): -d-half>Math.max(8,b.speed*.9+(b.speed-c.speed)*2);return separated||!occupies(b,o);});checkedLanes|=bit;if(result)safeLanes|=bit;return result;};
 const initialTarget=c.target;const lead=front(c.o),targetLead=c.o===LANES[c.target]?lead:front(LANES[c.target]);
 const hazard=lead&&gap(lead)<Math.max(18,c.speed*2.2+Math.max(0,c.speed-lead.speed)*2);
 const changing=c.target!==c.lane;
 if(plan&&(c.contactTime??0)===0&&!changing&&Math.abs(c.o-LANES[c.lane])<.15&&c.speed>=3&&hazard&&c.cooldown===0){
  const choices=[c.lane-1,c.lane+1].filter(l=>l>=0&&l<LANES.length&&safe(l));
  choices.sort((a,b)=>(front(LANES[b])?.s??Infinity)-(front(LANES[a])?.s??Infinity));
  if(choices.length){c.target=choices[0];c.mode=lead.player?'AVOID':'OVERTAKE';}
 }
 if(c.target!==c.lane){
  // Recheck the destination throughout the maneuver; return only if the original lane is safe.
  if(!safe(c.target)&&safe(c.lane)&&Math.abs(c.o-LANES[c.lane])<Math.abs(c.o-LANES[c.target])){c.target=c.lane;c.cooldown=3;}
  if(c.target!==c.lane&&c.mode!=='AVOID'&&c.mode!=='OVERTAKE')c.mode='LANE_CHANGE';
 }
 let desired=c.desired;
 if(c.target!==c.lane&&!safe(c.target))desired=Math.min(desired,Math.max(0,c.speed-3));
 const finalLead=c.target===initialTarget?targetLead:front(LANES[c.target]);
 for(const b of [lead,targetLead===lead?undefined:targetLead,finalLead===lead||finalLead===targetLead?undefined:finalLead]){
  if(!b)continue;const g=gap(b),safeGap=3+c.speed*1.3;
  desired=Math.min(desired,Math.max(0,b.speed+(g-safeGap)*.55),Math.sqrt(Math.max(0,2*7*Math.max(0,g-2)+Math.max(0,b.speed)**2)));
 }
 const emergency=obstacles.some(b=>b.s>=c.s&&gap(b)<Math.max(3,(c.speed-b.speed)*.8)&&occupies(b,c.o));
 if(emergency&&lead)desired=Math.min(desired,Math.max(0,lead.speed));
 const old=c.speed;const wanted=clamp((desired-c.speed)*1.8,-(emergency?9:4.5),2);c.acceleration=(c.acceleration??0)+clamp(wanted-(c.acceleration??0),-12*dt,8*dt);c.speed=Math.max(0,c.speed+c.acceleration*dt);
 if(c.target===c.lane)c.mode=desired<c.desired-1?(desired<c.speed-2?'BRAKE':'FOLLOW'):'CRUISE';
 const offset=LANES[c.target]-c.o;const limit=trafficLateralLimit(c.speed),recovering=(c.contactTime??0)>0||Math.abs(c.lateralVelocity??0)>limit+.02;const limit=trafficLateralLimit(c.speed);const lateralTarget=recovering?0:clamp(offset*1.2,-Math.min(limit,Math.sqrt(2*1.2*Math.abs(offset))),Math.min(limit,Math.sqrt(2*1.2*Math.abs(offset))));c.lateralVelocity=(c.lateralVelocity??0)+clamp(lateralTarget-(c.lateralVelocity??0),-(recovering?3.2:2.8)*dt,(recovering?3.2:2.8)*dt);if(!recovering)c.lateralVelocity=clamp(c.lateralVelocity,-limit,limit);c.o+=c.lateralVelocity*dt;
 if(Math.abs(LANES[c.target]-c.o)<.025&&Math.abs(c.lateralVelocity)<.1){c.o=LANES[c.target];c.lateralVelocity=0;if(c.lane!==c.target){c.lane=c.target;c.cooldown=2.5;}}
 c.s+=(old+c.speed)*.5*dt;
}
