import {it,expect} from 'vitest';
import {postprocessQuality} from './PostprocessQuality';
it('uses Default postprocess for Eco',()=>{expect(postprocessQuality('eco')).toEqual(postprocessQuality('low'));expect(postprocessQuality(null)).toEqual({bokehSamples:12,bokehScale:.375});expect(postprocessQuality('low')).toEqual({bokehSamples:8,bokehScale:.25});expect(postprocessQuality('full')).toEqual(postprocessQuality(null));});
