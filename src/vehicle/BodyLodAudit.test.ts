import * as T from 'three';
import {it,expect} from 'vitest';
import {auditBodyLod} from './BodyLodAudit';
it('audits only body meshes and protects named optics without mutation',()=>{
 const root=new T.Group(),body=new T.Group();root.add(body);
 const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());body.add(mesh);
 const lamp=mesh.clone();lamp.name='headlight';body.add(lamp);
 const wheel=mesh.clone();root.add(wheel);
 expect(auditBodyLod(body)).toEqual({candidateMeshes:1,protectedMeshes:1,candidateTriangles:12,protectedTriangles:12});
 expect(body.children).toEqual([mesh,lamp]);
});
