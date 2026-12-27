import {it,expect} from 'vitest';
import {ASPHALT_ATLAS_SIZE} from './AsphaltMaterial';
it('caps procedural asphalt atlas at 1024',()=>{expect(ASPHALT_ATLAS_SIZE).toBe(1024);});
