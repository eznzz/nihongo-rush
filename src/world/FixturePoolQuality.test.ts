import {it,expect} from 'vitest';
import {fixturePoolQuality} from './FixturePoolQuality';
it('scales road light pool tessellation without removing light pools',()=>{expect(fixturePoolQuality('low')).toEqual({rows:4,cols:2});expect(fixturePoolQuality('eco')).toEqual({rows:6,cols:4});expect(fixturePoolQuality(null)).toEqual({rows:6,cols:4});expect(fixturePoolQuality('full')).toEqual({rows:8,cols:4});expect(fixturePoolQuality('high')).toEqual({rows:8,cols:4});});
