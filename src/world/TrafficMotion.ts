const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function trafficSteer(before:number,after:number,distance:number,wheelbase:number,speed:number,lateralSpeed:number){
 const delta=Math.atan2(Math.sin(after-before),Math.cos(after-before));
 const curvature=delta/Math.max(.1,distance);
 return clamp(Math.atan(wheelbase*curvature)-Math.atan2(lateralSpeed,Math.max(1,speed)),-.35,.35);
}
