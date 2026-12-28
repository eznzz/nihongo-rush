import * as T from 'three';
import {it,expect} from 'vitest';
import {prepareBodySimplifier} from './SimplifyBodyGeometry';
it('reduces indexed grid triangles without rewriting vertex attributes',async()=>{
 const simplify=await prepareBodySimplifier();
 const g=new T.PlaneGeometry(2,2,32,32),count=g.index!.count,uv=g.getAttribute('uv'),position=g.getAttribute('position');
 simplify(g);
 expect(g.index!.count).toBeLessThan(count);
 expect(g.getAttribute('uv')).toBe(uv);expect(g.getAttribute('position')).toBe(position);
});
