import {expect,it} from 'vitest';
import * as T from 'three';
import {viaductRegions,viaductRegionTransform,viaductAtlasMode,viaductAtlasChunk} from './ViaductAtlas';
it('keeps named regions disjoint, in bounds and within the full/compact cap',()=>{
 const entries=Object.values(viaductRegions);
 expect(entries).toHaveLength(10);
 for(const [i,[x0,y0,x1,y1]] of entries.entries()){
  expect(x0).toBeGreaterThanOrEqual(0);expect(y0).toBeGreaterThanOrEqual(0);expect(x1).toBeLessThanOrEqual(1536);expect(y1).toBeLessThanOrEqual(1024);
  expect(Math.max(x1-x0,y1-y0)).toBeLessThanOrEqual(512);
  for(const [a,b,c,d] of entries.slice(i+1))expect(x0<c&&x1>a&&y0<d&&y1>b).toBe(false);
 }
});
it('maps gutter inset consistently at full and compact resolution',()=>{expect(viaductRegionTransform('pierConcrete')).toEqual({offset:[8/1536,1-504/1024],scale:[496/1536,496/1024]});});
it('keeps procedural baseline by default',()=>{expect(viaductAtlasMode(null)).toBeNull();expect(viaductAtlasMode('1')).toBe('compact');expect(viaductAtlasMode('full')).toBe('compact');});
it('patches all PBR sampler chunks with gradient sampling of local repeated UVs',()=>{
 for(const key of ['map_fragment','normal_fragment_maps','roughnessmap_fragment','metalnessmap_fragment','aomap_fragment'] as const){
  const patched=viaductAtlasChunk(T.ShaderChunk[key],'girderSteel');
  expect(patched).toContain('textureGrad(');expect(patched).toContain('fract(');expect(patched).toContain('dFdx(');
 }
});

it('shares uniform sampler source across atlas regions',()=>{const source=T.ShaderChunk.map_fragment;const a=viaductAtlasChunk(source,'pierConcrete',true);expect(a).toEqual(viaductAtlasChunk(source,'girderSteel',true));expect(a).toContain('viaductAtlasOffset');expect(a).toContain('viaductAtlasScale');});
