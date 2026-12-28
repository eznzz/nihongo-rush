export function postprocessQuality(profile:string|null){const full=profile!=='low'&&profile!=='eco';return {bokehSamples:full?32:16,bokehScale:full?.5:.375};}
