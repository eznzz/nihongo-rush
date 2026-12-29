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

it('recognizes only atlas dimensions matching the selected profile and independent asphalt cap',()=>{const root=new T.Group();const atlas=new T.DataTexture(new Uint8Array(192*128*4),192,128);atlas.userData.wanganAtlas=true;atlas.userData.atlasTileSize=64;const asphalt=new T.DataTexture(new Uint8Array(128*128*4),128,128);asphalt.userData.textureCategory='asphalt';const a=auditTextures(root,64,[atlas,asphalt],'low');expect(a.oversized).toHaveLength(0);expect(a.sharedAtlases).toHaveLength(1);expect(auditTextures(root,128,[atlas],'eco').oversized).toHaveLength(1);});
