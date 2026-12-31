import {describe,it,expect} from 'vitest';
import {lightingQuality} from './LightingQuality';
describe('environment lighting budgets',()=>{it('uses Default light count in every profile',()=>{expect(lightingQuality('low').highwayLights).toBe(18);expect(lightingQuality('eco')).toEqual(lightingQuality('low'));expect(lightingQuality(null).highwayLights).toBe(18);expect(lightingQuality('full')).toEqual(lightingQuality(null));});});

it('reduces only arcade light pool',()=>{expect(lightingQuality('arcade').highwayLights).toBe(12);expect(lightingQuality('cinematic').highwayLights).toBe(18);});
