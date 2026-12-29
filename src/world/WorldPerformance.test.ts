import {it,expect} from 'vitest';
import {detailVisible,stationDistance,secondaryTextureSize} from './WorldPerformance';
it('uses nearest end of static batch, with symmetric hysteresis',()=>{
 expect(stationDistance(80,0,160)).toBe(0);
 expect(stationDistance(-20,0,160)).toBe(20);
 expect(stationDistance(300,0,160)).toBe(140);
 expect(detailVisible(280,0,160,120,false)).toBe(true);
 expect(detailVisible(290,0,160,120,false)).toBe(false);
 expect(detailVisible(290,0,160,120,true)).toBe(true);
 expect(detailVisible(-141,0,160,120,true)).toBe(false);
});
it('does not alter the legacy secondary map size',()=>{expect(secondaryTextureSize(true)).toBe(128);expect(secondaryTextureSize(false)).toBe(256);});
