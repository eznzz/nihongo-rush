import {describe,it,expect} from 'vitest';
import {lightingQuality} from './LightingQuality';
describe('environment lighting budgets',()=>{it('uses Default light count in every profile',()=>{expect(lightingQuality('low').highwayLights).toBe(18);expect(lightingQuality('eco')).toEqual(lightingQuality('low'));expect(lightingQuality(null).highwayLights).toBe(18);expect(lightingQuality('full')).toEqual(lightingQuality(null));});});

it('uses six actual light slots only for explicit hybrid trial',()=>{expect(lightingQuality('cinematic',true).highwayLights).toBe(6);expect(lightingQuality('cinematic').highwayLights).toBe(18);});
