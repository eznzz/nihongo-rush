import {it,expect} from 'vitest';import {viaductSupportStations,viaductDiaphragmStations,taperedPierGeometry} from '../src/world/ExpresswayDetail';
it('places viaduct support frames at a stable 32m interval',()=>{expect(viaductSupportStations(0,160)).toEqual([16,48,80,112,144]);});

it('places viaduct deck diaphragms at a stable 4m interval',()=>{expect(viaductDiaphragmStations(0,16)).toEqual([2,6,10,14]);});

it('keeps global support phase across arbitrary and negative chunk boundaries',()=>{expect(viaductSupportStations(-20,20)).toEqual([-16,16]);expect(viaductSupportStations(17,49)).toEqual([48]);expect(viaductDiaphragmStations(3,9)).toEqual([6]);});
it('provides flat face normals and UVs for textured piers',()=>{const g=taperedPierGeometry();expect(g.getAttribute('position').count).toBe(36);expect(g.getAttribute('uv').count).toBe(36);expect(g.getAttribute('normal').count).toBe(36);g.dispose();});
