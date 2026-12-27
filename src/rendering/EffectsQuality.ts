export function effectsQuality(profile:string|null){
 return {density:profile==='low'?.25:profile==='full'||profile==='high'?1:.5};
}
