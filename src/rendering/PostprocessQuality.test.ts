import {it,expect} from 'vitest';
import {postprocessQuality} from './PostprocessQuality';
it('preserves high bokeh samples and halves medium samples',()=>{expect(postprocessQuality('full').bokehSamples).toBe(32);expect(postprocessQuality('high').bokehSamples).toBe(32);expect(postprocessQuality('eco').bokehSamples).toBe(16);expect(postprocessQuality(null).bokehSamples).toBe(16);});

it('reduces medium bokeh target while preserving high',()=>{expect(postprocessQuality('full').bokehScale).toBe(.5);expect(postprocessQuality('high').bokehScale).toBe(.5);expect(postprocessQuality('eco').bokehScale).toBe(.375);expect(postprocessQuality(null).bokehScale).toBe(.375);});
