import {describe,it,expect} from 'vitest';
import {lightingQuality} from './LightingQuality';
describe('environment lighting budgets',()=>{it('uses identical light counts for Low and Eco and former Full count for Default',()=>{expect(lightingQuality('low').highwayLights).toBe(6);expect(lightingQuality('eco')).toEqual(lightingQuality('low'));expect(lightingQuality(null).highwayLights).toBe(18);expect(lightingQuality('full')).toEqual(lightingQuality(null));});});
