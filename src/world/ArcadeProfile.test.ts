import {describe,it,expect} from 'vitest';
import {graphicsProfile} from '../rendering/GraphicsProfile';
import {cityQuality} from './CityQuality';
import {trafficLod} from './TrafficLod';

describe('arcade profile integration',()=>{
 it('keeps scale fixed and disables expensive secondary rendering',()=>{
  expect(graphicsProfile('arcade')).toMatchObject({scale:1,liveReflection:false,postprocess:false,stylized:true});
 });
 it('uses compact city and economical NPC thresholds',()=>{
  expect(cityQuality('arcade')).toEqual({behind:2,ahead:4,compactLights:true,halos:false});
  expect(trafficLod('arcade',20)).toBe(0);
  expect(trafficLod('arcade',60)).toBe(1);
  expect(trafficLod('arcade',120)).toBe(2);
 });
});
