import * as T from 'three';
import {it,expect} from 'vitest';
import {auditTextures} from './TextureAudit';
it('reports oversized shared textures once and excludes render targets',()=>{
 const root=new T.Group(),map=new T.DataTexture(new Uint8Array(1024*256*4),1024,256),rt=new T.WebGLRenderTarget(1024,1024);
 const m=new T.MeshStandardMaterial({map,envMap:rt.texture});
 root.add(new T.Mesh(new T.BoxGeometry(),m),new T.Mesh(new T.BoxGeometry(),m));
 const a=auditTextures(root,512);expect(a.oversized).toHaveLength(1);expect(a.renderTargets).toBe(1);expect(a.maxDimension).toBe(1024);
});

it('audits standalone scene maps and deduplicates shared maps',()=>{
 const root=new T.Group(),sky=new T.DataTexture(new Uint8Array(1024*4),1024,1);
 const a=auditTextures(root,512,[sky,sky,null]);expect(a.textures).toBe(1);expect(a.oversized).toHaveLength(1);
});
