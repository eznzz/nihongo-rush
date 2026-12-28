import {describe,it,expect} from 'vitest';
import {roadDetailQuality} from './RoadDetailQuality';
describe('road detail quality',()=>{it('uses Low detail nuance in Eco and former Full detail in Default',()=>{expect(roadDetailQuality('eco')).toEqual(roadDetailQuality('low'));expect(roadDetailQuality(null)).toEqual({halos:true,tracks:true,ventStep:1});expect(roadDetailQuality('full')).toEqual(roadDetailQuality(null));});});
