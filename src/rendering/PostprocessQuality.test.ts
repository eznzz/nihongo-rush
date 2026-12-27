import {it,expect} from 'vitest';
import {postprocessQuality} from './PostprocessQuality';
it('preserves high bokeh samples and halves medium samples',()=>{expect(postprocessQuality('full').bokehSamples).toBe(32);expect(postprocessQuality('high').bokehSamples).toBe(32);expect(postprocessQuality('eco').bokehSamples).toBe(16);expect(postprocessQuality(null).bokehSamples).toBe(16);});
