import {describe,it,expect} from 'vitest';
import {graphicsProfile} from './GraphicsProfile';
describe('graphics presets',()=>{
 it('maps existing menu values to render budgets',()=>{expect(graphicsProfile('low')).toEqual({scale:.65,liveReflection:false,postprocess:false});expect(graphicsProfile('eco').scale).toBe(.85);expect(graphicsProfile('full').scale).toBe(1);});
 it('defaults to medium and supports high alias',()=>{expect(graphicsProfile(null)).toEqual(graphicsProfile('eco'));expect(graphicsProfile('high')).toEqual(graphicsProfile('full'));});
});
