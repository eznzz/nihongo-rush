import {describe,it,expect} from 'vitest';
import {ARCADE_PROFILE,applyArcadeFlags} from './ArcadeProfile';

describe('central arcade profile',()=>{
 it('keeps the approved shared budgets',()=>{
  expect(ARCADE_PROFILE).toMatchObject({textureProfile:'eco',cityBehind:2,cityAhead:4,shadowProxyPoints:256,reflectionSize:32});
 });
 it('applies only secondary-cost reductions',()=>{
  const params=new URLSearchParams();
  applyArcadeFlags(params);
  expect(params.get('pbrAsphalt')).toBe('0');
  expect(params.get('roadDetail')).toBe('0');
  expect(params.get('pavementFx')).toBe('0');
  expect(params.get('liveReflection')).toBe('0');
  expect(params.get('traffic')).toBeNull();
  expect(params.get('fixedScale')).toBeNull();
 });
});
