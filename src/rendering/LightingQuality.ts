import {ARCADE_PROFILE} from './ArcadeProfile';
export function lightingQuality(profile:string|null){return {highwayLights:profile==='arcade'?ARCADE_PROFILE.highwayLights:18};}
