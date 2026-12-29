import {CHUNK,HALF_WIDTH,isUnderpassChunk,point} from './ExpresswayProfile';

export const CUTTING={
 wallInner:HALF_WIDTH+.62,wallTopInner:HALF_WIDTH+.78,wallOuter:HALF_WIDTH+1.38,
 wallHeight:4.8,bridgeSpacing:80,bridgeHalfLength:4,bridgeBottom:5.35,bridgeTop:6.25,
 portalDepth:.75,portalEmbed:.20,portalBlend:16,portalInner:HALF_WIDTH+.7,portalShoulderInner:HALF_WIDTH+.12,
 abutmentInset:.30,abutmentEmbed:.32,
 bridgeWing:HALF_WIDTH+5.5,terraceOuter:128,lampSpacing:40,
 lampPost:HALF_WIDTH+1.08,lampOffset:HALF_WIDTH+.10,lampHeight:1.8
} as const;
export function legacyViaductEnabled(){return typeof location!=='undefined'&&new URLSearchParams(location.search).get('legacyViaduct')==='1';}
export function cuttingChunk(id:number,detailed=true,legacy=legacyViaductEnabled()){return detailed&&!legacy&&isUnderpassChunk(id);}
export function cuttingDetailEnabled(){return typeof location==='undefined'||new URLSearchParams(location.search).get('roadDetail')!=='0';}
const smooth=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
export function cuttingBridgeStations(id:number){const a=id*CHUNK;return Array.from({length:CHUNK/CUTTING.bridgeSpacing},(_,i)=>a+(i+.5)*CUTTING.bridgeSpacing);}
export function cuttingLampStations(id:number){const a=id*CHUNK;return Array.from({length:CHUNK/CUTTING.lampSpacing},(_,i)=>a+(i+.5)*CUTTING.lampSpacing);}
export function cuttingWallHeight(s:number){
 const cycle=12*CHUNK,local=((s%cycle)+cycle)%cycle-3*CHUNK;
 // Smooth entry from the ordinary barrier and a short matching approach to the portal.
 const entry=1.05+(CUTTING.wallHeight-1.05)*smooth(local/48);
 return entry-(CUTTING.wallHeight-4.2)*smooth((local-(2*CHUNK-24))/24);
}
export function cuttingGroundY(s:number,side:number){
 return point(s,side*CUTTING.wallOuter).y+cuttingWallHeight(s)-.18;
}
export function cuttingLampAnchor(s:number,side:number){
 const offset=side*CUTTING.lampOffset,height=cuttingWallHeight(s)+CUTTING.lampHeight;
 return {s,offset,height,position:point(s,offset)};
}
export function cuttingWallEnd(id:number,modernPortal=true){return (id+1)*CHUNK-(modernPortal&&!isUnderpassChunk(id+1)?CUTTING.portalDepth-CUTTING.portalEmbed:0);}
// Last wall embeds into the modern portal ring (not into its opening).
export function cuttingPortalBlend(id:number,s:number,modernPortal=true){
 return modernPortal&&!isUnderpassChunk(id+1)?smooth((s-((id+1)*CHUNK-CUTTING.portalBlend))/CUTTING.portalBlend):0;
}
export function cuttingWallOffsets(id:number,s:number,modernPortal=true){
 const t=cuttingPortalBlend(id,s,modernPortal);
 return {inner:CUTTING.wallInner+(CUTTING.portalInner+.04-CUTTING.wallInner)*t,
  topInner:CUTTING.wallTopInner+(CUTTING.portalInner+.12-CUTTING.wallTopInner)*t,
  outer:CUTTING.wallOuter};
}
// The ordinary barrier is kept unchanged at the entrance and middle seam.
// At the modern portal it becomes the exact 0.48 m shoulder cross-section.
const jersey=[[0,0],[0,.18],[.16,.52],[.23,1.05],[.45,1.05],[.52,.52],[.68,.18],[.68,0]];
const curb=CUTTING.portalShoulderInner-HALF_WIDTH;
const shoulder=[[curb,0],[curb,.16],[curb,.32],[curb,.48],[.32,.48],[.50,.48],[.70,.48],[.70,0]];
export function cuttingBarrierSection(id:number,s:number,side:number,modernPortal=true):[number,number][]{
 const t=cuttingPortalBlend(id,s,modernPortal);
 return jersey.map(([o,h],i)=>[side*(HALF_WIDTH+o+(shoulder[i][0]-o)*t),h+(shoulder[i][1]-h)*t]);
}

/** Exact shared diffuser and PointLight layout for the sunken road. */
export type CuttingFixture={s:number;side:number;kind:'wall'|'bridge';wall:number;head:number;o:number;y:number;sourceY:number};
export function cuttingFixtures(id:number,modernPortal=true):CuttingFixture[]{
 const a=id*CHUNK,fixtures:CuttingFixture[]=[];
 for(let s=a+10;s<a+CHUNK;s+=20){
  const side=Math.floor(s/20)%2===0?-1:1,height=cuttingWallHeight(s),head=Math.min(3.9,height-.32);
  if(head<1.6)continue;
  const v=cuttingWallOffsets(id,s,modernPortal),wall=side*(v.inner+(v.topInner-v.inner)*(head+.18)/(height+.18));
  fixtures.push({s,side,kind:'wall',wall,head,o:wall-side*.48,y:head-.10,sourceY:head-.13});
 }
 for(const s of cuttingBridgeStations(id))for(const side of [-1,1]){
  const o=side*3.25,y=CUTTING.bridgeBottom-.23;
  fixtures.push({s,side,kind:'bridge',wall:o,head:CUTTING.bridgeBottom-.12,o,y,sourceY:y-.03});
 }
 return fixtures;
}
