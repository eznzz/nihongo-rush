export function postprocessQuality(profile:string|null){const full=profile!=='low';return {bokehSamples:full?32:16,bokehScale:full?.5:.375};}
