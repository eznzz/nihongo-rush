export function postprocessQuality(profile:string|null){const high=profile==='full'||profile==='high';return {bokehSamples:high?32:16,bokehScale:high?.5:.375};}
