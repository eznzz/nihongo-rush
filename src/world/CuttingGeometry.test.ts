import {it,expect} from 'vitest';
import * as T from 'three';
import {CHUNK,HALF_WIDTH,point,project} from './ExpresswayProfile';
import {CUTTING,cuttingChunk,cuttingBridgeStations,cuttingLampStations,cuttingLampAnchor,cuttingWallHeight,cuttingWallEnd} from './CuttingProfile';
import {cuttingWalls,cuttingBridges,cuttingTerraces} from './CuttingGeometry';

it('changes only the former viaduct chunks, including negative cycles and rollback',()=>{
 for(const id of [-21,-20,-9,-8,3,4,15,16])expect(cuttingChunk(id,true,false)).toBe(true);
 for(const id of [-10,-7,0,2,5,8,14,17])expect(cuttingChunk(id,true,false)).toBe(false);
 expect(cuttingChunk(3,false,false)).toBe(false);expect(cuttingChunk(3,true,true)).toBe(false);
});
it('keeps supports outside the driving envelope and bridge soffits supported',()=>{
 expect(CUTTING.wallInner).toBeGreaterThan(HALF_WIDTH);
 expect(CUTTING.bridgeBottom).toBeGreaterThan(5);
 for(const id of [-9,-8,3,4,15,16]){
  expect(cuttingBridgeStations(id)).toHaveLength(2);
  for(const s of cuttingBridgeStations(id))for(const at of [s-CUTTING.bridgeHalfLength,s,s+CUTTING.bridgeHalfLength]){
   expect(cuttingWallHeight(at)).toBeGreaterThan(CUTTING.bridgeBottom);
   expect(cuttingWallHeight(at)).toBeLessThan(CUTTING.bridgeTop);
  }
 }
 expect(cuttingWallHeight(3*CHUNK)).toBeCloseTo(.95);
 expect(cuttingWallEnd(4)).toBe(5*CHUNK-.75);
});
it('uses the same visible lamp anchor as real lighting and avoids bridges',()=>{
 for(const id of [-9,3,4])for(const s of cuttingLampStations(id))for(const side of [-1,1]){
  const lamp=cuttingLampAnchor(s,side);
  expect(lamp.position).toEqual(point(s,lamp.offset));
  expect(lamp.height-cuttingWallHeight(s)).toBeCloseTo(CUTTING.lampHeight);
  expect(Math.min(...cuttingBridgeStations(id).map(b=>Math.abs(b-s)))).toBeGreaterThan(CUTTING.bridgeHalfLength+3);
 }
});
function vertex(g:T.BufferGeometry,i:number){return new T.Vector3().fromBufferAttribute(g.getAttribute('position'),i);}
function check(g:T.BufferGeometry){
 const p=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv'),index=g.index!;
 expect(n.count).toBe(p.count);expect(uv.count).toBe(p.count);
 for(let i=0;i<p.count;i++){expect(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)+uv.getX(i)+uv.getY(i))).toBe(true);expect(new T.Vector3().fromBufferAttribute(n,i).length()).toBeCloseTo(1,4);}
 for(let i=0;i<index.count;i+=3){
  const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2),normal=vertex(g,b).sub(vertex(g,a)).cross(vertex(g,c).sub(vertex(g,a)));
  expect(normal.lengthSq()).toBeGreaterThan(1e-10);
  expect(normal.normalize().dot(new T.Vector3().fromBufferAttribute(n,a))).toBeGreaterThan(0);
 }
}
it('keeps valid front-facing geometry and a small triangle budget on curved chunks',()=>{
 for(const id of [-9,-8,3,4,15,16]){
  const parts=[cuttingWalls(id),cuttingBridges(id),cuttingTerraces(id)];
  for(const g of parts)check(g);
  expect(parts.reduce((sum,g)=>sum+g.index!.count/3,0)).toBeLessThan(2200);
  parts.forEach(g=>g.dispose());
 }
});
it('retaining wall and terrace share exact seam vertices and normals at the inner chunk boundary',()=>{
 for(const id of [-9,3,15]){
  for(const make of [cuttingWalls,cuttingTerraces]){
   const a=make(id),b=make(id+1),s=(id+1)*CHUNK;
   const seam=(g:T.BufferGeometry)=>{const p=g.getAttribute('position'),n=g.getAttribute('normal'),out=new Set<string>();for(let i=0;i<p.count;i++)if(Math.abs(project(p.getX(i),p.getZ(i)).s-s)<.002){out.add([p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)].join(','));}return [...out].sort();};
   expect(seam(a).length).toBeGreaterThan(0);expect(seam(a)).toEqual(seam(b));a.dispose();b.dispose();
  }
 }
});
