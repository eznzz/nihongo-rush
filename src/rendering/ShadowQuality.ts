export type ShadowQuality={maxLights:number;proxyPoints:number;playerTile:number;npcTile:number};
export function shadowQuality(profile:string|null):ShadowQuality{
 if(profile==='low'||profile==='eco')return {maxLights:0,proxyPoints:256,playerTile:64,npcTile:32};
 return {maxLights:2,proxyPoints:1024,playerTile:128,npcTile:96};
}
