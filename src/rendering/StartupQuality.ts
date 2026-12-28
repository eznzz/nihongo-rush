export function startupWarmupPositions(profile:string|null):number[]{return profile==='low'||profile==='eco'?[80,960]:[80,560,960,1440];}
