export function trafficLod(profile:string|null,distance:number,current?:number){
 if(profile==='full'||profile==='high')return 0;
 const near=profile==='low'?35:70,far=profile==='low'?100:150;
 const hysteresis=10;
 if(current===0&&distance<near+hysteresis)return 0;
 if(current===2&&distance>far-hysteresis)return 2;
 if(current===1&&distance>=near-hysteresis&&distance<=far+hysteresis)return 1;
 return distance<near?0:distance<far?1:2;
}
