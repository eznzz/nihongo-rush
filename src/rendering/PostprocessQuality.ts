export function postprocessQuality(profile:string|null){return {bokehSamples:profile==='full'||profile==='high'?32:16};}
