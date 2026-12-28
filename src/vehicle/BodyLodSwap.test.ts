import * as T from 'three';
import {it,expect} from 'vitest';
import {BodyLodSwap} from './BodyLodSwap';
it('swaps only candidate geometry and restores original identity',()=>{
 const body=new T.Group(),original=new T.BoxGeometry(1,1,1,2,2,2);
 const mesh=new T.Mesh(original,new T.MeshStandardMaterial()),lamp=mesh.clone();lamp.name='headlight';body.add(mesh,lamp);
 const swap=new BodyLodSwap(body);
 expect(swap.prepare(()=>new T.BoxGeometry())).toBe(1);
 swap.apply();expect(mesh.geometry).not.toBe(original);expect(lamp.geometry).toBe(original);
 swap.dispose();expect(mesh.geometry).toBe(original);
});
