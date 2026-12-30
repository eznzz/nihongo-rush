export type ShadowQuality={maxLights:number;proxyPoints:number;playerTile:number;npcTile:number};
export function shadowQuality(profile:string|null):ShadowQuality{
 if(profile==='low'||profile==='eco')return {maxLights:0,proxyPoints:256,playerTile:64,npcTile:32};
 return {maxLights:2,proxyPoints:512,playerTile:96,npcTile:64};
}
