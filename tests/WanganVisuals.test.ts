import {it,expect} from 'vitest';
import {tunnelSpriteStations} from '../src/world/TunnelV2';
import {viaductSupportStations} from '../src/world/ExpresswayDetail';
import {TUNNEL_FIXTURE_HEIGHT,TUNNEL_LIGHT_COLOR} from '../src/world/ExpresswayProfile';
it('lays out alternating tunnel safety sprites without overlap',()=>{expect(tunnelSpriteStations(0,160)).toEqual([{s:40,side:-1,kind:'phone'},{s:120,side:1,kind:'fire'}]);});
it('aligns tunnel fixture point light with the flush diffuser',()=>{expect(TUNNEL_FIXTURE_HEIGHT-.05).toBeCloseTo(6.935);expect(TUNNEL_LIGHT_COLOR).toBe(0xe8f2ff);});
it('places viaduct support frames at a stable 32m interval',()=>{expect(viaductSupportStations(0,160)).toEqual([16,48,80,112,144]);});
