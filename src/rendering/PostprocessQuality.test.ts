import {it,expect} from 'vitest';
import {postprocessQuality} from './PostprocessQuality';
it('uses Default postprocess for Eco',()=>{expect(postprocessQuality('eco')).toEqual(postprocessQuality(null));expect(postprocessQuality(null)).toEqual({bokehSamples:32,bokehScale:.5});expect(postprocessQuality('full')).toEqual(postprocessQuality(null));});
