import {it,expect} from 'vitest';
import * as T from 'three';
import {capLoadedTexture,textureLimit,limitedDimensions,resizeRgba,asphaltTextureCap,atlasTextureBudget,limitModelTextures} from './TextureLimit';
it('uses the approved category matrix',()=>{for(const [profile,asphalt,environment,car] of [['cinematic',256,256,512],['eco',256,128,512],['low',128,64,256]] as const){expect(textureLimit(profile,'asphalt')).toBe(asphalt);expect(textureLimit(profile,'environment')).toBe(environment);expect(textureLimit(profile,'player')).toBe(car);expect(textureLimit(profile,'npc')).toBe(car);}});
it('preserves aspect ratio without enlargement',()=>{expect(limitedDimensions(1024,512,256)).toEqual([256,128]);expect(limitedDimensions(64,32,512)).toEqual([64,32]);});

it('averages RGBA data channels independently',()=>{expect(Array.from(resizeRgba(new Uint8Array([0,20,40,255,100,40,60,255]),2,1,1,1))).toEqual([50,30,50,255]);});

it('uses profile-specific asphalt caps',()=>{expect(asphaltTextureCap('cinematic')).toBe(256);expect(asphaltTextureCap('eco')).toBe(256);expect(asphaltTextureCap('low')).toBe(128);});

it('caps shared source clones and preserves independent asphalt budget',()=>{const make=()=>new T.DataTexture(new Uint8Array(512*256*4),512,256);const road=make(),wall=make(),clone=wall.clone();road.userData.textureCategory='asphalt';const root=new T.Group();root.add(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial({map:road,roughnessMap:wall})));limitModelTextures(root,64,'low');expect([road.image.width,road.image.height]).toEqual([128,64]);expect([wall.image.width,wall.image.height]).toEqual([64,32]);expect(clone.image).toBe(wall.image);});
it('derives shared atlas variants without changing UV proportions',()=>{expect(atlasTextureBudget('cinematic')).toEqual({tile:256,width:768,height:512});expect(atlasTextureBudget('eco')).toEqual({tile:128,width:384,height:256});expect(atlasTextureBudget('low')).toEqual({tile:64,width:192,height:128});});

it('resolves Arcade directly to the approved Eco texture budget',()=>{
 for(const category of ['player','npc','environment','asphalt'] as const)expect(textureLimit('arcade',category)).toBe(textureLimit('eco',category));
 expect(atlasTextureBudget('arcade')).toEqual(atlasTextureBudget('eco'));
});
it('handles shared materials and shader uniforms across meshes',()=>{
 const map=new T.DataTexture(new Uint8Array(8*8*4),8,8),material=new T.ShaderMaterial({uniforms:{maps:{value:[map,map]}}});
 const root=new T.Group();root.add(new T.Mesh(new T.BoxGeometry(),material),new T.Mesh(new T.BoxGeometry(),material));
 limitModelTextures(root,4,'arcade');expect(map.image.width).toBe(4);expect(map.image.height).toBe(4);
});

it('preserves all RGBA channels when averaging an odd-sized image',()=>{
 const pixels=new Uint8Array([0,10,20,30, 20,30,40,50, 100,110,120,130, 40,50,60,70, 60,70,80,90, 200,210,220,230]);
 expect(Array.from(resizeRgba(pixels,3,2,2,1))).toEqual([20,30,40,50,95,105,115,125]);
});

it('preserves HDR RGBA channels and values above one when resizing float textures',()=>{
 const texture=new T.DataTexture(new Float32Array([2,3,4,1,5,6,7,1,8,9,10,1,11,12,13,1]),2,2,T.RGBAFormat,T.FloatType);
 // Nearest-neighbour downsampling samples the centre of each destination pixel.
 // For a 2x2 -> 1x1 reduction that is the bottom-right source texel, not top-left.
 capLoadedTexture(texture,1);expect(texture.image.width).toBe(1);expect(texture.image.height).toBe(1);expect(Array.from(texture.image.data)).toEqual([11,12,13,1]);texture.dispose();
});

it('samples HDR pixels at destination centres without clamping their values',()=>{
 const pixels=new Float32Array([
  2,3,4,1, 5,6,7,1, 8,9,10,1, 11,12,13,1,
  14,15,16,1, 17,18,19,1, 20,21,22,1, 23,24,25,1
 ]);
 const texture=new T.DataTexture(pixels,4,2,T.RGBAFormat,T.FloatType);
 capLoadedTexture(texture,2);
 expect([texture.image.width,texture.image.height]).toEqual([2,1]);
 expect(Array.from(texture.image.data)).toEqual([17,18,19,1,23,24,25,1]);
 texture.dispose();
});
