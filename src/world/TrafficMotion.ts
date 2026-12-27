const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export function trafficSteer(before:number,after:number,distance:number,wheelbase:number,speed:number,lateralSpeed:number){
 const delta=Math.atan2(Math.sin(after-before),Math.cos(after-before));
 const curvature=delta/Math.max(.1,distance);
 return clamp(Math.atan(wheelbase*curvature)-Math.atan(trafficHeadingOffset(speed,lateralSpeed)),-.35,.35);
}

export function trafficLateralLimit(speed:number){return Math.min(1.65,Math.max(0,speed-1)*Math.tan(.14));}
export function trafficHeadingOffset(speed:number,lateralSpeed:number){return clamp(lateralSpeed/Math.max(1,speed),-Math.tan(.14),Math.tan(.14));}
