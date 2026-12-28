import {describe,it,expect} from 'vitest';
import {effectsQuality} from './EffectsQuality';
describe('effects density',()=>{it('uses Low effect density for both Low and Eco, full density for Default',()=>{expect(effectsQuality('low').density).toBe(.25);expect(effectsQuality('eco')).toEqual(effectsQuality('low'));expect(effectsQuality(null).density).toBe(1);expect(effectsQuality('full')).toEqual(effectsQuality(null));});});
