import * as T from 'three';
import {describe,it,expect} from 'vitest';
import {arcadeDiffuseMaterial,simplifyArcadeNpcMaterials,arcadeSurfaceMaterial,stripArcadeSurfaceLayers,simplifyArcadePlayerMaterials} from './ArcadeMaterials';

describe('arcade NPC diffuse materials',()=>{
 it('shares conversions and preserves color and base texture',()=>{
  const map=new T.Texture(),m=new T.MeshStandardMaterial({color:0x345678,map});
  const n=arcadeDiffuseMaterial(m) as T.MeshLambertMaterial;
  expect(n).toBeInstanceOf(T.MeshLambertMaterial);
  expect(n.color.equals(m.color)).toBe(true);
  expect(n.map).toBe(map);
  expect(arcadeDiffuseMaterial(m)).toBe(n);
  expect(m).toBeInstanceOf(T.MeshStandardMaterial);
 });
 it('preserves special surfaces',()=>{
  for(const m of [new T.MeshPhysicalMaterial(),new T.MeshStandardMaterial({transparent:true}),new T.MeshStandardMaterial({metalness:1}),new T.MeshStandardMaterial({emissive:0xff0000}),new T.MeshStandardMaterial({alphaTest:.5})])expect(arcadeDiffuseMaterial(m)).toBe(m);
 });
 it('preserves named lights and supports material arrays',()=>{
  const m=new T.MeshStandardMaterial(),root=new T.Group();
  const lamp=new T.Mesh(new T.BoxGeometry(),m);lamp.name='tail lamp';
  const body=new T.Mesh(new T.BoxGeometry(),[m,m]);root.add(lamp,body);
  simplifyArcadeNpcMaterials(root);
  expect(lamp.material).toBe(m);
  expect(body.material[0]).toBeInstanceOf(T.MeshLambertMaterial);
  expect(body.material[0]).toBe(body.material[1]);
 });
});

it('uses diffuse static surfaces only in arcade',()=>{
 const map=new T.Texture(),params={map,color:0x123456,roughness:.9,side:T.DoubleSide as T.Side};
 const arcade=arcadeSurfaceMaterial('arcade',params);
 expect(arcade).toBeInstanceOf(T.MeshLambertMaterial);expect(arcade.map).toBe(map);expect(arcade.side).toBe(T.DoubleSide);
 for(const profile of ['cinematic','eco','low',null])expect(arcadeSurfaceMaterial(profile,params)).toBeInstanceOf(T.MeshStandardMaterial);
});

it('strips tunnel secondary layers without replacing material or albedo',()=>{
 const map=new T.Texture(),normalMap=new T.Texture(),roughnessMap=new T.Texture();
 const m=new T.MeshStandardMaterial({map,normalMap,roughnessMap,metalness:.4,emissive:0x123456});
 stripArcadeSurfaceLayers(m,'cinematic');expect(m.normalMap).toBe(normalMap);
 stripArcadeSurfaceLayers(m,'arcade');expect(m.map).toBe(map);expect(m.normalMap).toBeNull();expect(m.roughnessMap).toBeNull();expect(m.metalness).toBe(0);expect(m.emissive.getHex()).toBe(0x123456);expect(m).toBeInstanceOf(T.MeshStandardMaterial);
});

it('simplifies a cloned player rubber material without mutating source assets',()=>{const normalMap=new T.Texture(),rubber=new T.MeshStandardMaterial({normalMap}),paint=new T.MeshStandardMaterial({normalMap});rubber.name='tire rubber';paint.name='body paint';const root=new T.Group(),mesh=new T.Mesh(new T.BoxGeometry(),rubber);root.add(mesh,new T.Mesh(new T.BoxGeometry(),paint));simplifyArcadePlayerMaterials(root);expect(mesh.material).not.toBe(rubber);expect(mesh.material.normalMap).toBeNull();expect(rubber.normalMap).toBe(normalMap);expect(paint.normalMap).toBe(normalMap);});

it('preserves custom shaders and alpha mapped materials',()=>{const custom=new T.MeshStandardMaterial();custom.onBeforeCompile=()=>{};const alpha=new T.MeshStandardMaterial({alphaMap:new T.Texture()});expect(arcadeDiffuseMaterial(custom)).toBe(custom);expect(arcadeDiffuseMaterial(alpha)).toBe(alpha);});
it('preserves meshes nested in light assemblies',()=>{const root=new T.Group(),lamp=new T.Group(),m=new T.MeshStandardMaterial(),mesh=new T.Mesh(new T.BoxGeometry(),m);lamp.name='headlight assembly';lamp.add(mesh);root.add(lamp);simplifyArcadeNpcMaterials(root);expect(mesh.material).toBe(m);});

it('preserves baked light maps and special render states',()=>{
 const lightMap=new T.Texture(),m=new T.MeshStandardMaterial({lightMap,lightMapIntensity:.5});
 const n=arcadeDiffuseMaterial(m) as T.MeshLambertMaterial;
 expect(n.lightMap).toBe(lightMap);expect(n.lightMapIntensity).toBe(.5);
 for(const special of [new T.MeshStandardMaterial({wireframe:true}),new T.MeshStandardMaterial({stencilWrite:true}),new T.MeshStandardMaterial({blending:T.AdditiveBlending}),new T.MeshStandardMaterial({clippingPlanes:[new T.Plane()]})])expect(arcadeDiffuseMaterial(special)).toBe(special);
});
it('shares cloned rubber within a vehicle and preserves protected shared materials',()=>{
 const root=new T.Group(),rubber=new T.MeshStandardMaterial({normalMap:new T.Texture()});rubber.name='rubber';
 const a=new T.Mesh(new T.BoxGeometry(),rubber),b=new T.Mesh(new T.BoxGeometry(),rubber);root.add(a,b);
 simplifyArcadePlayerMaterials(root);expect(a.material).toBe(b.material);expect(a.material).not.toBe(rubber);expect(rubber.normalMap).not.toBeNull();
 const protectedRoot=new T.Group(),lamp=new T.Group(),c=new T.Mesh(new T.BoxGeometry(),rubber);lamp.name='light assembly';lamp.add(new T.Mesh(new T.BoxGeometry(),rubber));protectedRoot.add(lamp,c);
 simplifyArcadePlayerMaterials(protectedRoot);expect(c.material).toBe(rubber);
});
