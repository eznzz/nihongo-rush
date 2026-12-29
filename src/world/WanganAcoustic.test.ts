import {it,expect} from 'vitest';
import * as T from 'three';
import {addWanganAcoustic,WANGAN_SCREEN} from './WanganAcoustic';
import {point} from './ExpresswayProfile';
it('uses identical screen height, post pitch and UV density for Wangan and parking',()=>{
 const box=new T.BoxGeometry(1,1,1),mat=new T.MeshStandardMaterial(),steel=new T.MeshStandardMaterial(),main=new T.Group(),pa=new T.Group(),s=1480;
 for(const _ of addWanganAcoustic(main,s,s+12,()=>5.8,1,true,box,mat,steel)){}
 for(const _ of addWanganAcoustic(pa,s,s+12,()=>-16,-1,true,box,mat,steel)){}
 const a=(main.children[0] as T.Mesh).geometry,b=(pa.children[0] as T.Mesh).geometry;
 expect(a.getAttribute('position').count).toBe(b.getAttribute('position').count);
 expect(Array.from(a.getAttribute('uv').array)).toEqual(Array.from(b.getAttribute('uv').array));
 expect((main.children.at(-1) as T.InstancedMesh).count).toBe(3);expect((pa.children.at(-1) as T.InstancedMesh).count).toBe(3);
 for(const [g,o,side] of [[a,5.8,1],[b,-16,-1]] as const){
  const pos=g.getAttribute('position');expect(pos.getY(0)-point(s,o).y).toBeCloseTo(WANGAN_SCREEN.base,4);
  expect(pos.getY(4)-point(s,o-side*.5*Math.tan(Math.PI/15)).y).toBeCloseTo(3.05,4);
 }
 main.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();else if(o instanceof T.Mesh)o.geometry.dispose();});
 pa.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();else if(o instanceof T.Mesh)o.geometry.dispose();});
 box.dispose();mat.dispose();steel.dispose();
});
it('keeps global texture phase and geometry at a chunk seam',()=>{
 const box=new T.BoxGeometry(),mat=new T.MeshStandardMaterial(),a=new T.Group(),b=new T.Group(),edge=(s:number)=>-12-.001*(s-1440)**2;
 for(const _ of addWanganAcoustic(a,1436,1440,edge,-1,true,box,mat,mat)){}
 for(const _ of addWanganAcoustic(b,1440,1444,edge,-1,true,box,mat,mat)){}
 const g=(a.children[0] as T.Mesh).geometry,h=(b.children[0] as T.Mesh).geometry,ap=g.getAttribute('position'),bp=h.getAttribute('position'),au=g.getAttribute('uv'),bu=h.getAttribute('uv');
 for(let i=0;i<5;i++){const j=ap.count-5+i;expect([ap.getX(j),ap.getY(j),ap.getZ(j)]).toEqual([bp.getX(i),bp.getY(i),bp.getZ(i)]);expect([au.getX(j),au.getY(j)]).toEqual([bu.getX(i),bu.getY(i)]);}
 for(const group of [a,b])group.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();else if(o instanceof T.Mesh)o.geometry.dispose();});box.dispose();mat.dispose();
});
