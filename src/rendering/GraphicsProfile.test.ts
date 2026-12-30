import {describe,it,expect} from 'vitest';
import {graphicsProfile} from './GraphicsProfile';
describe('graphics presets',()=>{
 it('uses the former full profile as Default and removes the separate full tier',()=>{expect(graphicsProfile(null)).toEqual({scale:1,liveReflection:true,postprocess:true});expect(graphicsProfile('')).toEqual(graphicsProfile(null));expect(graphicsProfile('full')).toEqual(graphicsProfile(null));expect(graphicsProfile('high')).toEqual(graphicsProfile(null));});
 it('keeps Low and gives Eco full render resolution with Default postprocess',()=>{expect(graphicsProfile('low')).toEqual({scale:.65,liveReflection:false,postprocess:false});expect(graphicsProfile('eco')).toEqual({scale:1,liveReflection:false,postprocess:true});});
 it('provides an isolated arcade profile',()=>{expect(graphicsProfile('arcade')).toEqual({scale:1,liveReflection:false,postprocess:false,stylized:true,lightQuality:'simple'});});
});
