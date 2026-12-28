export function roadDetailQuality(profile:string|null){const low=profile==='low'||profile==='eco';return {halos:!low,tracks:!low,ventStep:low?2:1};}
