import {ARCADE_PROFILE} from '../rendering/ArcadeProfile';
export function economyTrafficLod(profile:string|null){return profile==='low'||profile==='eco'||profile==='arcade';}
export function trafficLodLevels(profile:string|null,cinematicLod:boolean){return economyTrafficLod(profile)||cinematicLod?[0,1,2]:[0];}
export function trafficLod(profile:string|null,distance:number,current?:number,cinematicLod=profile==='cinematic'){
 const economy=economyTrafficLod(profile);
 if(!economy&&!cinematicLod)return 0;
 const arcade=profile==='arcade';
 const near=arcade?ARCADE_PROFILE.trafficLodNear:economy?35:40,far=arcade?ARCADE_PROFILE.trafficLodFar:economy?100:90,hysteresis=10;
 if(current===0&&distance<near+hysteresis)return 0;
 if(current===2&&distance>far-hysteresis)return 2;
 if(current===1&&distance>=near-hysteresis&&distance<=far+hysteresis)return 1;
 return distance<near?0:distance<far?1:2;
}
export function trafficLodFile(file:string,level:number,economy:boolean){
 return economy||level>0?file.replace(/\.glb$/,'-npc-lod'+level+'.glb'):file;
}
export function generatedTrafficLod(file:string){return /-npc-lod[012]\.glb$/.test(file);}
