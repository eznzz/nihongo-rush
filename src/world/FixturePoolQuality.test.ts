import {it,expect} from 'vitest';
import {fixturePoolQuality} from './FixturePoolQuality';
it('uses Low fixture pool quality in Eco and full in Default',()=>{expect(fixturePoolQuality('eco')).toEqual(fixturePoolQuality('low'));expect(fixturePoolQuality(null)).toEqual({rows:8,cols:4});expect(fixturePoolQuality('full')).toEqual(fixturePoolQuality(null));});
