import {it,expect} from 'vitest';
import {postprocessQuality} from './PostprocessQuality';
it('uses Low postprocess nuance for Eco and former Full quality for Default',()=>{expect(postprocessQuality('eco')).toEqual(postprocessQuality('low'));expect(postprocessQuality(null)).toEqual({bokehSamples:32,bokehScale:.5});expect(postprocessQuality('full')).toEqual(postprocessQuality(null));});
