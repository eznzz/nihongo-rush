import {it,expect} from 'vitest';import {viaductSupportStations,viaductDiaphragmStations} from '../src/world/ExpresswayDetail';
it('places viaduct support frames at a stable 32m interval',()=>{expect(viaductSupportStations(0,160)).toEqual([16,48,80,112,144]);});

it('places viaduct deck diaphragms at a stable 4m interval',()=>{expect(viaductDiaphragmStations(0,16)).toEqual([2,6,10,14]);});
