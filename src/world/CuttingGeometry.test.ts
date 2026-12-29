import {it,expect} from 'vitest';
import * as T from 'three';
import {CHUNK,HALF_WIDTH,point,project} from './ExpresswayProfile';
import {CUTTING,cuttingChunk,cuttingBridgeStations,cuttingFixtures,cuttingWallHeight,cuttingWallEnd,cuttingBarrierSection,cuttingGroundY} from './CuttingProfile';
import {tunnelSection} from './TunnelV2';
import {cuttingWalls,cuttingBridges,cuttingTerraces,cuttingBarriers,cuttingBridgeSection,cuttingWallSection} from './CuttingGeometry';

it('changes only the former viaduct chunks, including negative cycles and rollback',()=>{
 for(const id of [-21,-20,-9,-8,3,4,15,16])expect(cuttingChunk(id,true,false)).toBe(true);
 for(const id of [-10,-7,0,2,5,8,14,17])expect(cuttingChunk(id,true,false)).toBe(false);
 expect(cuttingChunk(3,false,false)).toBe(false);expect(cuttingChunk(3,true,true)).toBe(false);
});
it('keeps continuous walls and integral abutments outside the driving envelope',()=>{
 expect(CUTTING.wallInner).toBeGreaterThan(HALF_WIDTH);
 expect(CUTTING.bridgeBottom).toBeGreaterThan(5);
 for(const id of [-9,-8,3,4,15,16]){
  expect(cuttingBridgeStations(id)).toHaveLength(2);
  for(const s of cuttingBridgeStations(id))for(let at=s-CUTTING.bridgeHalfLength;at<=s+CUTTING.bridgeHalfLength;at+=2){
   const section=cuttingBridgeSection(at);
   expect(cuttingWallHeight(at)).toBeLessThan(CUTTING.bridgeBottom);
   for(const side of [-1,1]){
    const wall=cuttingWallSection(id,at,side),crest=point(at,wall[1][0]).y+wall[1][1];
    const [o,h]=section[side===1?6:9],toe=point(at,o).y+h;
    expect(Math.abs(o)-Math.abs(wall[1][0])).toBeGreaterThanOrEqual(.29);
    expect(Math.abs(o)).toBeLessThan(Math.abs(wall[2][0])-.2);
    expect(crest-toe).toBeGreaterThan(.28);
    expect(crest-toe).toBeLessThan(.36);
    expect(toe).toBeLessThan(cuttingGroundY(at,side));
   }
   expect(section[7][1]).toBe(CUTTING.bridgeBottom);
   expect(section[8][1]).toBe(CUTTING.bridgeBottom);
  }
 }
 expect(cuttingWallHeight(3*CHUNK)).toBeCloseTo(1.05);
 for(let s=3*CHUNK+1;s<3*CHUNK+48;s++)expect(cuttingWallHeight(s)).toBeGreaterThanOrEqual(cuttingWallHeight(s-1));
 for(let s=3*CHUNK+48;s<=5*CHUNK-24;s++)expect(cuttingWallHeight(s)).toBeCloseTo(CUTTING.wallHeight);
});
it('embeds retaining walls in the modern portal ring and aligns the taper with the tunnel curb',()=>{
 const inner=tunnelSection(),outer=tunnelSection(1.15);
 const radiusAt=(sec:[number,number][],h:number)=>{for(let i=1;i<sec.length/2;i++){const [x0,y0]=sec[i-1],[x1,y1]=sec[i];if(h>=y0&&h<=y1)return Math.abs(x0+(x1-x0)*(h-y0)/(y1-y0));}throw new Error('height outside portal');};
 for(const id of [-8,4,16]){
  const b=(id+1)*CHUNK,end=cuttingWallEnd(id);
  expect(end).toBeCloseTo(b-CUTTING.portalDepth+CUTTING.portalEmbed);
  expect(cuttingWallEnd(id,false)).toBe(b);
  for(const side of [-1,1]){
   const wall=cuttingWallSection(id,end,side);
   for(const [o,h] of wall.slice(1,3)){
    expect(Math.abs(o)).toBeGreaterThan(radiusAt(inner,h));
    expect(Math.abs(o)).toBeLessThan(radiusAt(outer,h));
   }
   const barrier=cuttingBarrierSection(id,b,side);
   expect(barrier[0][0]).toBeCloseTo(side*CUTTING.portalShoulderInner);
   expect(barrier[0][1]).toBe(0);
   expect(barrier[3][0]).toBeCloseTo(side*CUTTING.portalShoulderInner);
   expect(barrier[3][1]).toBeCloseTo(.48);
   expect(barrier[6][0]).toBeCloseTo(side*CUTTING.portalInner);
   expect(barrier[6][1]).toBeCloseTo(.48);
   expect(cuttingBarrierSection(id,b,side,false)[3][1]).toBeCloseTo(1.05);
   expect(cuttingBarrierSection(id-1,id*CHUNK,side)).toEqual(cuttingBarrierSection(id,id*CHUNK,side));
  }
 }
});
it('shares exact wall and bridge diffuser anchors with the physical light pool',()=>{
 for(const id of [-9,-8,3,4,15,16])for(const modern of [true,false]){
  const fixtures=cuttingFixtures(id,modern),walls=fixtures.filter(f=>f.kind==='wall'),bridges=fixtures.filter(f=>f.kind==='bridge');
  expect(bridges).toHaveLength(4);
  expect(new Set(fixtures.map(f=>f.s+':'+f.side+':'+f.kind)).size).toBe(fixtures.length);
  for(const f of fixtures){
   expect(f.sourceY).toBeCloseTo(f.y-.03);
   expect(f.s).toBeGreaterThan(id*CHUNK);expect(f.s).toBeLessThan((id+1)*CHUNK);
   if(f.kind==='wall'){expect(Math.abs(f.wall-f.o)).toBeCloseTo(.48);expect(f.head).toBeLessThan(cuttingWallHeight(f.s));expect(Math.min(...cuttingBridgeStations(id).map(b=>Math.abs(b-f.s)))).toBeGreaterThan(CUTTING.bridgeHalfLength);}
   else{expect(Math.abs(f.o)).toBeCloseTo(3.25);expect(f.y).toBeCloseTo(CUTTING.bridgeBottom-.23);}
  }
  for(let i=1;i<walls.length;i++){expect(walls[i].s-walls[i-1].s).toBe(20);expect(walls[i].side).toBe(-walls[i-1].side);}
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
  const barrier=cuttingBarriers(id);check(barrier);expect(barrier.index!.count/3).toBe(2240);barrier.dispose();
  expect(parts.reduce((sum,g)=>sum+g.index!.count/3,0)).toBeLessThan(2200);
  parts.forEach(g=>g.dispose());
 }
});
it('retaining wall and terrace share exact seam vertices and normals at the inner chunk boundary',()=>{
 for(const id of [-9,3,15]){
  for(const make of [cuttingWalls,cuttingTerraces,cuttingBarriers]){
   const a=make(id),b=make(id+1),s=(id+1)*CHUNK;
   const seam=(g:T.BufferGeometry)=>{const p=g.getAttribute('position'),n=g.getAttribute('normal'),out=new Set<string>();for(let i=0;i<p.count;i++)if(Math.abs(project(p.getX(i),p.getZ(i)).s-s)<.002){out.add([p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)].join(','));}return [...out].sort();};
   expect(seam(a).length).toBeGreaterThan(0);expect(seam(a)).toEqual(seam(b));a.dispose();b.dispose();
  }
 }
});

it('bridge meshes have closed shells and actual downward-facing soffits over every lane',()=>{
 const mat=new T.MeshBasicMaterial();
 for(const id of [-9,-8,3,4,15,16]){
  const g=cuttingBridges(id),mesh=new T.Mesh(g,mat),edges=new Map<string,number>(),idx=g.index!;
  const key=(i:number)=>vertex(g,i).toArray().map(x=>Math.round(x*10000)).join(',');
  for(let i=0;i<idx.count;i+=3)for(const [j,k] of [[0,1],[1,2],[2,0]]){
   const edge=[key(idx.getX(i+j)),key(idx.getX(i+k))].sort().join('|');
   edges.set(edge,(edges.get(edge)??0)+1);
  }
  expect([...edges.values()].every(n=>n===2)).toBe(true);
  for(const s of cuttingBridgeStations(id))for(const o of [-HALF_WIDTH,0,HALF_WIDTH]){
   const p=point(s,o),ray=new T.Raycaster(new T.Vector3(p.x,p.y+1,p.z),new T.Vector3(0,1,0));
   const hit=ray.intersectObject(mesh)[0];
   expect(hit).toBeDefined();expect(hit.point.y-p.y).toBeCloseTo(CUTTING.bridgeBottom,2);
  }
  g.dispose();
 }
 mat.dispose();
});
