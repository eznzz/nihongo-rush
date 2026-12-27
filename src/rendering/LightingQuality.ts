export function lightingQuality(profile:string|null){
 if(profile==='low')return {highwayLights:6};
 if(profile==='full'||profile==='high')return {highwayLights:18};
 return {highwayLights:12};
}
