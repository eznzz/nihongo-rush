export type ShadowQuality={maxLights:number;proxyPoints:number;playerTile:number;npcTile:number};
export function shadowQuality(profile:string|null):ShadowQuality{
 if(profile==='low')return {maxLights:0,proxyPoints:256,playerTile:64,npcTile:32};
 if(profile==='full'||profile==='high')return {maxLights:2,proxyPoints:1024,playerTile:128,npcTile:96};
 return {maxLights:1,proxyPoints:512,playerTile:96,npcTile:64};
}
