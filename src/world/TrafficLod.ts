export function trafficLod(profile:string|null,distance:number,current?:number){
 if(profile!=='low'&&profile!=='eco')return 0;
 const near=35,far=100,hysteresis=10;
 if(current===0&&distance<near+hysteresis)return 0;
 if(current===2&&distance>far-hysteresis)return 2;
 if(current===1&&distance>=near-hysteresis&&distance<=far+hysteresis)return 1;
 return distance<near?0:distance<far?1:2;
}
