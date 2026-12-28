export function postprocessQuality(profile:string|null){const full=profile!=='low'&&profile!=='eco';return {bokehSamples:full?12:8,bokehScale:full?.375:.25};}
