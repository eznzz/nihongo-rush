import {describe,it,expect} from 'vitest';
import * as T from 'three';
import {diffuseStaticMaterial} from './StaticSurfaceMaterial';
describe('static diffuse material',()=>{it('preserves shared atlas, color, emissive and vertex color state',()=>{const map=new T.Texture(),source=new T.MeshStandardMaterial({map,color:0x778899,emissive:0x112233,emissiveIntensity:.3,vertexColors:true,side:T.DoubleSide});const mat=diffuseStaticMaterial(source);expect(mat.map).toBe(map);expect(mat.color.equals(source.color)).toBe(true);expect(mat.emissive.equals(source.emissive)).toBe(true);expect(mat.emissiveIntensity).toBe(.3);expect(mat.vertexColors).toBe(true);expect(mat.side).toBe(T.DoubleSide);expect(mat.isMeshLambertMaterial).toBe(true);});});
