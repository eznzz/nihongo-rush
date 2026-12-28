import {it,expect} from 'vitest';import {viaductSupportStations} from '../src/world/ExpresswayDetail';
it('places viaduct support frames at a stable 32m interval',()=>{expect(viaductSupportStations(0,160)).toEqual([16,48,80,112,144]);});
