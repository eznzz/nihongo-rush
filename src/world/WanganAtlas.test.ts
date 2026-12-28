import * as T from 'three';
import {describe,it,expect} from 'vitest';
import {atlasRegions,atlasUv,atlasWidth,atlasHeight,atlasBoxFace,atlasRegionAspect} from './WanganAtlas';
describe('Wangan atlas',()=>{it('keeps regions inside the atlas and within 512 px',()=>{for(const r of Object.values(atlasRegions)){expect(r[0]).toBeGreaterThanOrEqual(0);expect(r[1]).toBeGreaterThanOrEqual(0);expect(r[2]).toBeLessThanOrEqual(atlasWidth);expect(r[3]).toBeLessThanOrEqual(atlasHeight);expect(Math.max(r[2]-r[0],r[3]-r[1])).toBeLessThanOrEqual(512);}});it('inverts image Y and insets UVs',()=>{const a=atlasUv('exit',0,0),b=atlasUv('exit',1,1);expect(a[0]).toBeLessThan(b[0]);expect(a[1]).toBeLessThan(b[1]);expect(a[0]).toBeCloseTo(11/1536);});});

it('assigns atlas only to the selected box face',()=>{const g=atlasBoxFace('fireCabinet',1);expect(g.groups.filter(x=>x.materialIndex===1)).toEqual([{start:30,count:6,materialIndex:1}]);const uv=g.getAttribute('uv');expect(uv.getX(4)).toBeCloseTo(atlasUv('fireCabinet',0,1)[0]);expect(uv.getX(0)).toBe(0);g.dispose();});

it('rejects invalid box faces',()=>{expect(()=>atlasBoxFace('exitDoor',6)).toThrow(RangeError);expect(()=>atlasBoxFace('exitDoor',-1)).toThrow(RangeError);});

it('keeps equipment face aspect ratios close to source regions',()=>{expect(1.68/2.20).toBeCloseTo(atlasRegionAspect('exitDoor'),1);expect(.295/.68).toBeCloseTo(atlasRegionAspect('phoneCabinet'),1);expect(.50/.80).toBeCloseTo(atlasRegionAspect('electrical'),1);});

it('uses two draw groups without losing box triangles',()=>{for(let face=0;face<6;face++){const g=atlasBoxFace('exitDoor',face);expect(g.groups.length).toBe(2);expect(g.getIndex()!.count).toBe(36);expect(Array.from(g.getIndex()!.array).slice(30).every(i=>i>=face*4&&i<face*4+4)).toBe(true);g.dispose();}});

it('provides a dedicated tunnel light-fixture atlas region within the approved per-region size cap',()=>{const r=atlasRegions.fixture;expect(r[2]-r[0]).toBeLessThanOrEqual(512);expect(r[3]-r[1]).toBeLessThanOrEqual(512);expect(r[0]).toBeGreaterThanOrEqual(0);expect(r[1]).toBeGreaterThanOrEqual(0);});

import {regenerateTunnelConcretePixels,TUNNEL_CONCRETE_REGION} from '../../scripts/tunnel-concrete-atlas.mjs';
it('changes only the concrete atlas rectangle and is deterministic',()=>{
 const w=1536,h=1024,source=Buffer.alloc(w*h*4,127);
 for(let i=3;i<source.length;i+=4)source[i]=255;
 const a=regenerateTunnelConcretePixels(source,w,h),b=regenerateTunnelConcretePixels(source,w,h);
 expect(a.equals(b)).toBe(true);
 const {x,y,width,height}=TUNNEL_CONCRETE_REGION;
 for(let py=0;py<h;py++){
  const row=py*w*4,inside=py>=y&&py<y+height;
  if(!inside){expect(a.subarray(row,row+w*4).equals(source.subarray(row,row+w*4))).toBe(true);continue;}
  expect(a.subarray(row,row+x*4).equals(source.subarray(row,row+x*4))).toBe(true);
  const right=(x+width)*4;
  expect(a.subarray(row+right,row+w*4).equals(source.subarray(row+right,row+w*4))).toBe(true);
 }
 expect(a.subarray((y*w+x)*4,(y*w+x)*4+3)).not.toEqual(source.subarray((y*w+x)*4,(y*w+x)*4+3));
});

it('maps the dedicated fixture region onto the selected luminaire face only',()=>{
 const g=atlasBoxFace('fixture',3),base=new T.BoxGeometry(),uv=g.getAttribute('uv'),source=base.getAttribute('uv');
 expect(g.groups.filter(v=>v.materialIndex===1)).toEqual([{start:30,count:6,materialIndex:1}]);
 for(let i=12;i<16;i++){
  const expected=atlasUv('fixture',source.getY(i),1-source.getX(i));
  expect(uv.getX(i)).toBeCloseTo(expected[0]);
  expect(uv.getY(i)).toBeCloseTo(expected[1]);
 }
 expect(uv.getX(0)).toBe(source.getX(0));
 g.dispose();base.dispose();
});
