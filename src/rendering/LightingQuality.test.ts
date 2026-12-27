import {describe,it,expect} from 'vitest';
import {lightingQuality} from './LightingQuality';
describe('environment lighting budgets',()=>{it('keeps fixed even light banks per preset',()=>{expect(lightingQuality('low').highwayLights).toBe(6);expect(lightingQuality('eco').highwayLights).toBe(12);expect(lightingQuality('full').highwayLights).toBe(18);expect(lightingQuality(null)).toEqual(lightingQuality('eco'));expect(lightingQuality('high')).toEqual(lightingQuality('full'));});});
