import {describe,it,expect} from 'vitest';
import {roadDetailQuality} from './RoadDetailQuality';
describe('road detail quality',()=>{it('preserves high baseline',()=>{expect(roadDetailQuality('full')).toEqual({halos:true,tracks:true,ventStep:1});expect(roadDetailQuality('high')).toEqual(roadDetailQuality('full'));});it('scales decorative details only',()=>{expect(roadDetailQuality('low')).toEqual({halos:false,tracks:false,ventStep:2});expect(roadDetailQuality(null)).toEqual(roadDetailQuality('eco'));expect(roadDetailQuality('eco').halos).toBe(true);});});
