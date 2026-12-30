import {ARCADE_PROFILE} from '../rendering/ArcadeProfile';
export function cityQuality(profile:string|null){const low=profile==='low'||profile==='eco';const arcade=profile==='arcade';return low||arcade?{behind:arcade?ARCADE_PROFILE.cityBehind:2,ahead:arcade?ARCADE_PROFILE.cityAhead:4,compactLights:true,halos:false}:{behind:3,ahead:5,compactLights:false,halos:true};}

export function cityBeaconOffsets(profile:string|null):readonly number[]{return profile==='arcade'?ARCADE_PROFILE.cityBeaconOffsets:[-.30,.30];}
