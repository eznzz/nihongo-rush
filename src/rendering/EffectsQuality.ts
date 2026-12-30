export function effectsQuality(profile:string|null){return {density:profile==='low'||profile==='eco'?.25:profile==='arcade'?.4:1};}
