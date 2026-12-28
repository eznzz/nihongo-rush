import {describe,it,expect} from 'vitest';
import {roadDetailQuality} from './RoadDetailQuality';
describe('road detail quality',()=>{
 it('preserves full detail in Default and Full',()=>{for(const profile of ['default','full',null])expect(roadDetailQuality(profile)).toEqual({halos:true,tracks:true,ventStep:1,viaductSplices:true,viaductPipeSegments:8,viaductDiaphragmSpacing:8});});
 it('reduces detail in Eco and Low',()=>{for(const profile of ['eco','low'])expect(roadDetailQuality(profile)).toEqual({halos:false,tracks:false,ventStep:2,viaductSplices:false,viaductPipeSegments:6,viaductDiaphragmSpacing:16});});
});
