import {it,expect} from 'vitest';
import {NIGHT_SKY_WIDTH,NIGHT_SKY_HEIGHT} from './NightSky';
it('caps procedural sky and preserves equirectangular aspect',()=>{expect(NIGHT_SKY_WIDTH).toBe(1024);expect(NIGHT_SKY_HEIGHT).toBe(512);});
