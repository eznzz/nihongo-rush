import {CHUNK,HALF_WIDTH,isUnderpassChunk,point} from './ExpresswayProfile';

export const CUTTING={
 wallInner:HALF_WIDTH+.62,wallTopInner:HALF_WIDTH+.78,wallOuter:HALF_WIDTH+1.38,
 wallHeight:4.8,bridgeSpacing:80,bridgeHalfLength:4,bridgeBottom:5.35,bridgeTop:6.25,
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
 const entry=.95+(CUTTING.wallHeight-.95)*smooth(local/48);
 const base=entry-(CUTTING.wallHeight-4.2)*smooth((local-(2*CHUNK-24))/24);
 const bridgeDistance=Math.abs(((s%CUTTING.bridgeSpacing)+CUTTING.bridgeSpacing)%CUTTING.bridgeSpacing-CUTTING.bridgeSpacing/2);
 const support=1-smooth((bridgeDistance-CUTTING.bridgeHalfLength)/3);
 return Math.max(base,base+(CUTTING.bridgeBottom+.16-base)*support*Number(bridgeDistance<CUTTING.bridgeHalfLength+3));
}
export function cuttingGroundY(s:number,side:number){
 return point(s,side*CUTTING.wallOuter).y+cuttingWallHeight(s)-.18;
}
export function cuttingLampAnchor(s:number,side:number){
 const offset=side*CUTTING.lampOffset,height=cuttingWallHeight(s)+CUTTING.lampHeight;
 return {s,offset,height,position:point(s,offset)};
}
export function cuttingWallEnd(id:number){return (id+1)*CHUNK-(isUnderpassChunk(id+1)?0:.75);}
