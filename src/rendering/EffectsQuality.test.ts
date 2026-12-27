import {describe,it,expect} from 'vitest';
import {effectsQuality} from './EffectsQuality';
describe('effects density',()=>{it('scales particle pools without disabling effects',()=>{expect(effectsQuality('low').density).toBe(.25);expect(effectsQuality('eco').density).toBe(.5);expect(effectsQuality('full').density).toBe(1);expect(effectsQuality(null)).toEqual(effectsQuality('eco'));expect(effectsQuality('high')).toEqual(effectsQuality('full'));});});
