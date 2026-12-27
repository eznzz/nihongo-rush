export function startupWarmupPositions(profile:string|null):number[]{if(profile==='low')return [80,960];if(profile==='full'||profile==='high')return [80,560,960,1440];return [80,560,960];}
