import {ARCADE_PROFILE} from './ArcadeProfile';
export type ShadowQuality={maxLights:number;proxyPoints:number;playerTile:number;npcTile:number};
export function shadowQuality(profile:string|null):ShadowQuality{
 if(profile==='low'||profile==='eco')return {maxLights:0,proxyPoints:256,playerTile:64,npcTile:32};
 return {maxLights:2,proxyPoints:ARCADE_PROFILE.shadowProxyPoints,playerTile:96,npcTile:64};
}
