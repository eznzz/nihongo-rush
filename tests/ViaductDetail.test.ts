import {it,expect} from 'vitest';import {viaductSupportStations,viaductDiaphragmStations,taperedPierGeometry,viaductSweep,VIADUCT_BOX_GIRDER_CENTERS,VIADUCT_BOX_GIRDER_WIDTH,VIADUCT_BOX_GIRDER_WEB_OFFSET,viaductSpliceStations,viaductPipeSweep} from '../src/world/ExpresswayDetail';
it('places viaduct support frames at a stable 32m interval',()=>{expect(viaductSupportStations(0,160)).toEqual([16,48,80,112,144]);});

it('places viaduct deck diaphragms at a stable 8m interval',()=>{expect(viaductDiaphragmStations(0,16)).toEqual([4,12]);});

it('keeps global support phase across arbitrary and negative chunk boundaries',()=>{expect(viaductSupportStations(-20,20)).toEqual([-16,16]);expect(viaductSupportStations(17,49)).toEqual([48]);expect(viaductDiaphragmStations(3,9)).toEqual([4]);});
it('provides flat face normals and UVs for textured piers',()=>{const g=taperedPierGeometry();expect(g.getAttribute('position').count).toBe(36);expect(g.getAttribute('uv').count).toBe(36);expect(g.getAttribute('normal').count).toBe(36);g.dispose();});

it('shares exact swept section boundary positions and UVs between chunks',()=>{const a=viaductSweep(0,16,2,7,1,.5),b=viaductSweep(16,32,2,7,1,.5);const p=a.getAttribute('position'),q=b.getAttribute('position'),u=a.getAttribute('uv'),v=b.getAttribute('uv');for(let face=0;face<4;face++)for(let k=0;k<2;k++){const i=face*18+16+k,j=face*18+k;expect([p.getX(i),p.getY(i),p.getZ(i),u.getX(i),u.getY(i)]).toEqual([q.getX(j),q.getY(j),q.getZ(j),v.getX(j),v.getY(j)]);}a.dispose();b.dispose();});

it('defines two symmetric box girders with webs contained by the flange width',()=>{expect(VIADUCT_BOX_GIRDER_CENTERS).toEqual([-3.8,3.8]);expect(VIADUCT_BOX_GIRDER_WIDTH).toBeGreaterThan(2*VIADUCT_BOX_GIRDER_WEB_OFFSET);});

it('keeps box-girder field splice stations globally phased across chunks',()=>{expect(viaductSpliceStations(0,64)).toEqual([16,48]);expect(viaductSpliceStations(64,128)).toEqual([80,112]);expect(viaductSpliceStations(-32,32)).toEqual([-16,16]);});

it('keeps cylindrical drainage pipe rings coincident at chunk boundaries',()=>{const a=viaductPipeSweep(0,16,4.9,5.28,.06),b=viaductPipeSweep(16,32,4.9,5.28,.06);const p=a.getAttribute('position'),q=b.getAttribute('position');for(let i=0;i<9;i++)expect([p.getX(72+i),p.getY(72+i),p.getZ(72+i)]).toEqual([q.getX(i),q.getY(i),q.getZ(i)]);a.dispose();b.dispose();});

it('limits transverse detail density to two stations per 16m',()=>{expect(viaductDiaphragmStations(0,160)).toHaveLength(20);});

it('duplicates pipe UV seam and uses a bounded triangle budget',()=>{for(const segments of [6,8]){const g=viaductPipeSweep(0,16,4.9,5.28,.06,segments),u=g.getAttribute('uv'),n=g.getAttribute('normal');expect(u.getX(0)).toBe(0);expect(u.getX(segments)).toBe(1);expect(n.getX(0)).toBeCloseTo(n.getX(segments));expect(g.index!.count/3).toBe(16*segments);g.dispose();}});

it('omits hidden web faces while preserving the visible face budget',()=>{const full=viaductSweep(0,160,0,5.97,.18,1.55),web=viaductSweep(0,160,0,5.97,.18,1.55,[1,3]);expect(web.index!.count).toBe(full.index!.count/2);full.dispose();web.dispose();});

it('keeps curved girder normals continuous across positive and negative chunks',()=>{for(const s of [-320,160,480,1920]){const a=viaductSweep(s-16,s,3.8,5.97,2.15,1.55),b=viaductSweep(s,s+16,3.8,5.97,2.15,1.55);const n=a.getAttribute('normal'),m=b.getAttribute('normal');for(let face=0;face<4;face++)for(let k=0;k<2;k++){const i=face*18+16+k,j=face*18+k;expect([n.getX(i),n.getY(i),n.getZ(i)]).toEqual([m.getX(j),m.getY(j),m.getZ(j)]);}a.dispose();b.dispose();}});
