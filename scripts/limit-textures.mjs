import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import sharp from 'sharp';
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS} from '@gltf-transform/extensions';
import {MeshoptDecoder,MeshoptEncoder} from 'meshoptimizer';
import {createHash} from 'node:crypto';
const LIMIT=1024;
const checkOnly=process.argv.includes('--check');
await Promise.all([MeshoptDecoder.ready,MeshoptEncoder.ready]);
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder,'meshopt.encoder':MeshoptEncoder});
async function* walk(dir){for(const e of await readdir(dir,{withFileTypes:true})){const p=join(dir,e.name);if(e.isDirectory())yield* walk(p);else yield p;}}
const digest=doc=>{const h=createHash('sha256');for(const m of doc.getRoot().listMeshes())for(const p of m.listPrimitives()){h.update(JSON.stringify([p.getMode(),p.listSemantics()]));for(const a of [...p.listSemantics().map(s=>p.getAttribute(s)),p.getIndices()])if(a){const v=a.getArray();h.update(Buffer.from(v.buffer,v.byteOffset,v.byteLength));}}return h.digest('hex');};
let checked=0,resized=0;
async function limit(data,label,maxDimension=LIMIT){const meta=await sharp(data).metadata();if(!meta.width||!meta.height)throw Error('Missing dimensions: '+label);checked++;if(Math.max(meta.width,meta.height)<=maxDimension)return null;const result=await sharp(data).resize({width:maxDimension,height:maxDimension,fit:'inside',withoutEnlargement:true}).toFormat(meta.format,{quality:95}).toBuffer();const out=await sharp(result).metadata();if(Math.max(out.width,out.height)>maxDimension)throw Error('Texture limit failed: '+label);if(checkOnly){console.log('TEXTURE_LIMIT_CHECK',label,meta.width,meta.height,'=>',out.width,out.height);return null;}resized++;console.log('TEXTURE_LIMIT',label,meta.width,meta.height,'=>',out.width,out.height);return result;}
for await(const path of walk('public')){
 const tunnelVariant=path.replaceAll('\\','/').match(/\/textures\/atlases\/wangan-tunnel-v[12]-(256|128|64)\.webp$/);
 if(tunnelVariant){const tile=Number(tunnelVariant[1]),meta=await sharp(await readFile(path)).metadata();if(meta.width!==tile*3||meta.height!==tile*2||meta.format!=='webp')throw Error('Invalid compact Wangan atlas: '+path);checked++;continue;}
 if(path.replaceAll('\\','/').match(/\/textures\/atlases\/wangan-tunnel-v[12]\.(png|webp)$/)){const meta=await sharp(await readFile(path)).metadata();if(meta.width!==1536||meta.height!==1024||meta.format!==(path.endsWith('.webp')?'webp':'png'))throw Error('Invalid Wangan atlas: '+path);checked++;continue;}
 const viaduct=path.replaceAll('\\','/').match(/\/textures\/atlases\/wangan-viaduct-v1-(basecolor|normal|orm)(?:-(256|128|64))?\.(webp|png)$/);
 if(viaduct){const meta=await sharp(await readFile(path)).metadata(),half=Boolean(viaduct[2]),tile=Number(viaduct[2]??512);if(meta.width!==tile*3||meta.height!==tile*2||meta.format!==viaduct[3]||(half&&viaduct[3]!=='webp'))throw Error('Invalid viaduct atlas: '+path);checked++;continue;}
 const cap=path.includes('/textures/wangan_hq/')?256:LIMIT;
 if(/\.(png|jpe?g|webp)$/i.test(path)){const result=await limit(await readFile(path),path,cap);if(result)await writeFile(path,result);}
 else if(/\.ktx2$/i.test(path)){const v=await readFile(path);if(v.length<28||v.readUInt32LE(20)>LIMIT||v.readUInt32LE(24)>LIMIT)throw Error('Oversized or invalid KTX2: '+path);checked++;}
 else if(/\.glb$/i.test(path)){const doc=await io.read(path);const before=digest(doc);let changed=false;for(const t of doc.getRoot().listTextures()){const image=t.getImage();if(!image)throw Error('Missing embedded texture: '+path);if(t.getMimeType()==='image/ktx2'){const v=Buffer.from(image);if(v.readUInt32LE(20)>LIMIT||v.readUInt32LE(24)>LIMIT)throw Error('Oversized KTX2: '+path);checked++;continue;}const result=await limit(image,path+'#'+t.getName(),/street|environment/i.test(path)?256:512);if(result){t.setImage(result);changed=true;}}if(changed){await io.write(path,doc);if(digest(await io.read(path))!==before)throw Error('Geometry changed: '+path);}}
 else if(/\.hdr$/i.test(path)){const header=(await readFile(path)).subarray(0,8192).toString('ascii');const m=header.match(/[+-]Y\s+(\d+)\s+[+-]X\s+(\d+)/);if(!m||Math.max(+m[1],+m[2])>LIMIT)throw Error('HDR exceeds limit or unreadable: '+path);checked++;}
 else if(/\.exr$/i.test(path)){const data=await readFile(path);let offset=8,found=false;while(offset<data.length&&data[offset]){const n=data.indexOf(0,offset),t=data.indexOf(0,n+1);if(n<0||t<0||t+5>data.length)break;const name=data.toString('ascii',offset,n),size=data.readUInt32LE(t+1);offset=t+5;if(name==='dataWindow'&&size===16){const w=data.readInt32LE(offset+8)-data.readInt32LE(offset)+1,h=data.readInt32LE(offset+12)-data.readInt32LE(offset+4)+1;if(w>LIMIT||h>LIMIT)throw Error('EXR exceeds limit: '+path);found=true;break;}offset+=size;}if(!found)throw Error('Unreadable EXR: '+path);checked++;}
}
console.log(JSON.stringify({textureLimit:LIMIT,checked,resized}));
