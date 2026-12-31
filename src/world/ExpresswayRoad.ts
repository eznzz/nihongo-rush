import {diffuseStaticMaterial} from './StaticSurfaceMaterial';
import {bakedLocalGain} from './StaticLightBake';
import {worldPerformanceEnabled,detailVisible} from './WorldPerformance';
import {addWanganAcoustic,barrierEnd} from './WanganAcoustic';
import {limitModelTextures,textureLimit,capLoadedTexture,roadTextureCap,asphaltTextureCap} from '../rendering/TextureLimit';
import {roadPaint,hqSurface,hqTexture} from './RoadPaint';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MAIN_SECTION,MARK_WIDTH} from './RoadCrossSection';
import * as T from 'three';
import {FixturePools} from './FixturePools';
import {TunnelV2} from './TunnelV2';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {CHUNK,HALF_WIDTH,point,tunnel,isUnderpassChunk,wanganRedAmount,streetLightAnchor,STREET_EMITTER_INSET,STREET_EMITTER_HEIGHT,STREET_POLE_OFFSET} from './ExpresswayProfile';
import {CUTTING,cuttingChunk,cuttingWallHeight} from './CuttingProfile';
import {ParkingArea} from './ParkingArea';
import {parkingSiteForRange,parkingBarrierRanges,parkingEnabled,parkingOpening,streetFixtureStations,parkingFixtures,parkingAmenityFixtures,PARKING,parkingMainEdgeOpenings} from './ParkingProfile';
import {cuttingBarriers} from './CuttingGeometry';
import {stripData} from './ExpresswayStripData';
import {ExpresswayDetail,roadDetailTextures} from './ExpresswayDetail';
import {asphaltMicrostructure} from './AsphaltPBR';
export class ExpresswayRoad{
 private readonly perfV8=worldPerformanceEnabled();private hiddenDetails=0;
 private detail=new ExpresswayDetail();
 private parking?:ParkingArea;
 private parkingMainAsphalt?:T.MeshStandardMaterial;
 private parkingRoadMaterial(){if(!this.parkingMainAsphalt){this.parkingMainAsphalt=this.asphalt.clone();this.parkingMainAsphalt.emissiveMap=null;this.parkingMainAsphalt.emissiveIntensity=.025;}return this.parkingMainAsphalt;}
 private cuttingAsphalt?:T.MeshStandardMaterial;
 private cuttingLightMaterial(){
  if(this.cuttingAsphalt)return this.cuttingAsphalt;
  const mat=this.asphalt.clone();
  // No periodic fake pools at the former pole positions; physical fixture pool owns local lighting.
  mat.emissiveMap=null;mat.emissive.set(0xffefd9);mat.emissiveIntensity=.025;this.cuttingAsphalt=mat;return mat;
 }
 private fixturePools=new URLSearchParams(location.search).get('fixturePools')==='1'?new FixturePools():undefined;
 private streetAsset?:T.Group;
 private streetParts:T.Mesh[]=[];private streetBatches:T.BufferGeometry[]=[];
 private streetScale=1;
 private streetBase=0;
 private async loadStreetLights(){
  try{
   const {scene}=await new GLTFLoader().loadAsync(import.meta.env.BASE_URL+'models/street_light.glb');
   scene.updateMatrixWorld(true);
   const bounds=new T.Box3().setFromObject(scene),h=bounds.max.y-bounds.min.y;
   limitModelTextures(scene,textureLimit(this.quality,'environment'));this.streetAsset=scene;
   if(this.disposed||!Number.isFinite(h)||h<=0){this.disposeStreetLights();return;}
   this.streetScale=8/h;this.streetBase=bounds.min.y;
   scene.traverse(o=>{if(o instanceof T.Mesh){this.streetParts.push(o);for(const mat of Array.isArray(o.material)?o.material:[o.material]){if(mat instanceof T.MeshStandardMaterial){mat.roughness=Math.max(.4,mat.roughness);mat.emissiveIntensity=Math.min(1.5,mat.emissiveIntensity);mat.fog=true;}else if(mat instanceof T.MeshBasicMaterial){mat.fog=true;}}}});
   if(this.perfV8)this.batchStreetParts();
   for(const [id,g] of this.chunks)this.replaceStreetLights(id,g);for(const [id,g] of this.warmChunks)this.replaceStreetLights(id,g);for(const [id,g] of this.preloaded)this.replaceStreetLights(id,g);
   if(this.building?.group)this.replaceStreetLights(this.building.id,this.building.group);
  }catch(e){console.warn('Street light model unavailable; retaining fallback',e);}
 }
 private batchStreetParts(){
  const groups=new Map<T.Material,T.Mesh[]>(),untouched:T.Mesh[]=[];
  for(const part of this.streetParts){
   if(Array.isArray(part.material)||part instanceof T.SkinnedMesh||part.matrixWorld.determinant()<=0||Object.keys(part.geometry.morphAttributes).length){untouched.push(part);continue;}
   const list=groups.get(part.material)??[];list.push(part);groups.set(part.material,list);
  }
  for(const [mat,parts] of groups){
   if(parts.length<2){untouched.push(...parts);continue;}
   const copies=parts.map(part=>part.geometry.clone().applyMatrix4(part.matrixWorld));
   // Merge only compatible full geometries. If an asset uses draw ranges or mixed attributes, retain original parts.
   const merged=parts.every(part=>part.geometry.drawRange.start===0&&part.geometry.drawRange.count===Infinity)?mergeGeometries(copies):null;
   for(const copy of copies)copy.dispose();
   if(!merged){untouched.push(...parts);continue;}
   this.streetBatches.push(merged);untouched.push(new T.Mesh(merged,mat));
  }
  this.streetParts=untouched;
 }
 private replaceStreetLights(id:number,g:T.Group){
  if(!this.streetParts.length)return;
  const old=g.getObjectByName('legacy-street-lights'),parking=g.getObjectByName('legacy-parking-lights');
  if(!old&&!parking)return;
  const stations:{s:number;post:number;target:number;scale:number}[]=[];
  if(old)for(const {s,side} of streetFixtureStations(id))stations.push({s,post:side*STREET_POLE_OFFSET,target:side*(STREET_POLE_OFFSET-1),scale:this.streetScale});
  if(parking)for(const f of parkingFixtures(id))stations.push({s:f.s,post:f.post,target:f.o,scale:this.streetScale*f.y/STREET_EMITTER_HEIGHT});
  const group=new T.Group(),d=new T.Object3D(),m=new T.Matrix4(),base=new T.Matrix4().makeTranslation(0,-this.streetBase,0);
  for(const part of this.streetParts){
   const mesh=new T.InstancedMesh(part.geometry,part.material,stations.length);
   for(let i=0;i<stations.length;i++){const {s,post,target,scale}=stations[i],p=point(s,post),q=point(s,target);
    d.position.set(p.x,p.y,p.z);d.rotation.set(0,Math.atan2(-(q.z-p.z),q.x-p.x),0);d.scale.setScalar(scale);d.updateMatrix();m.copy(d.matrix).multiply(base).multiply(part.matrixWorld);mesh.setMatrixAt(i,m);}
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();group.add(mesh);
  }
  for(const fallback of [old,parking])if(fallback){g.remove(fallback);fallback.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();});}
  if(this.perfV8)group.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});g.add(group);
 }
 private disposeStreetLights(){
  const geometries=new Set<T.BufferGeometry>(),materials=new Set<T.Material>(),textures=new Set<T.Texture>();
  this.streetAsset?.traverse(o=>{if(o instanceof T.Mesh){geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])materials.add(m);}});
  for(const m of materials){for(const v of Object.values(m))if(v instanceof T.Texture)textures.add(v);m.dispose();}for(const t of textures)t.dispose();for(const g of geometries)g.dispose();for(const g of this.streetBatches)g.dispose();this.streetBatches=[];this.streetParts=[];this.streetAsset=undefined;
 }
 readonly root=new T.Group();private chunks=new Map<number,T.Group>();private center=NaN;private warmChunks=new Map<number,T.Group>();private readonly warmLimit=3;private preloaded=new Map<number,T.Group>();private pinnedIds=new Set<number>();private startupPinned=new Set<number>();private preloadHits=0;private runtimeBuilds=0;get preloadStats(){return {perfV8:this.perfV8,hiddenDetails:this.hiddenDetails,streetBatches:this.streetBatches.length,pinned:this.pinnedIds.size,resident:this.preloaded.size,active:this.chunks.size,warm:this.warmChunks.size,hits:this.preloadHits,runtimeBuilds:this.runtimeBuilds,rollingBuilds:this.rollingBuilds,maxGeneratorStepMs:this.maxGeneratorStepMs,maxDisposalStepMs:this.maxDisposalStepMs,pendingDisposals:this.disposalQueue.length,startupGeneratorMaxMs:this.startupGeneratorMaxMs,startupDisposalMaxMs:this.startupDisposalMaxMs,stageMaxMs:{...this.stageMaxMs}};}private disposed=false;private building?:{id:number;job:Generator<T.Group,T.Group,unknown>;group?:T.Group};
 dispose(){if(this.disposed)return;this.disposed=true;this.cancelBuild();this.drainDisposal(Infinity);for(const g of this.chunks.values()){this.root.remove(g);g.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();else if(o instanceof T.Mesh&&o.geometry!==this.box)o.geometry.dispose();});}this.chunks.clear();for(const g of this.warmChunks.values())this.releaseChunk(g);this.warmChunks.clear();for(const g of this.preloaded.values())this.releaseChunk(g);this.preloaded.clear();this.disposeStreetLights();this.detail.dispose();this.parking?.dispose();this.fixturePools?.dispose();this.tunnelV2?.dispose();this.box.dispose();const materials=[this.parkingMainAsphalt,this.cuttingAsphalt,this.asphalt,this.tunnelAsphalt,this.bakedAsphalt,this.concrete,this.tunnelWall,this.tunnelRoof,this.roof,this.paint,this.panelMaterial,this.jointMaterial,this.drainMaterial,this.drainChannel,this.lamp,this.steel,this.windows,this.signMaterial,this.gantrySteel];this.signGreen.dispose();this.tunnelLamp.dispose();const textures=new Set<T.Texture>();for(const m of materials){if(!m)continue;for(const value of Object.values(m))if(value instanceof T.Texture&&!value.userData.wanganAtlas)textures.add(value);m.dispose();}for(const t of textures)t.dispose();}

 private tunnelV2=new URLSearchParams(location.search).get('tunnelV2')!=='0'?new TunnelV2():undefined;
 private readonly hybridBake=new URLSearchParams(location.search).get('hybridBake')==='1';
 private wearEnabled=new URLSearchParams(location.search).get('asphaltWear')!=='0';
 private jointMaterial=new T.MeshStandardMaterial({color:0x292c2e,roughness:.92});
 private drainChannel=new T.MeshStandardMaterial({color:0x202224,roughness:.94,metalness:0});
 private drainMaterial=new T.MeshStandardMaterial({color:0x353a3d,roughness:.85,metalness:.15});
 private bakedAsphalt?:T.MeshStandardMaterial;private tunnelAsphalt?:T.MeshStandardMaterial;
 private asphalt=new T.MeshStandardMaterial({color:0xaaaaaa,roughness:.88,side:T.DoubleSide});
 private concrete:T.MeshStandardMaterial|T.MeshLambertMaterial=new T.MeshStandardMaterial({color:0x777a80,roughness:.9,side:T.DoubleSide});
 private tunnelWall=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,side:T.DoubleSide,emissive:0x000000,emissiveIntensity:0});
 private tunnelRoof=new T.MeshStandardMaterial({color:0x92979a,roughness:.95,side:T.DoubleSide,emissive:0x000000,emissiveIntensity:0});
 private roof=new T.MeshStandardMaterial({color:0x41464c,roughness:.9,side:T.DoubleSide});
 private paint=roadPaint();
 private lamp=new T.MeshBasicMaterial({color:0xffe6bb,fog:true});private tunnelLamp=new T.MeshBasicMaterial({color:0xe8f2ff,fog:true});
 private smoothBarriers=new URLSearchParams(location.search).get('smoothBarriers')!=='0';
 private noisePanels=new URLSearchParams(location.search).get('noisePanels')!=='0';
 private acousticV2=new URLSearchParams(location.search).get('acousticV2')!=='0';
 private panelMaterial:T.MeshStandardMaterial|T.MeshLambertMaterial=new T.MeshStandardMaterial({color:0xb1bdc4,roughness:.83,metalness:.12,side:T.DoubleSide});
 private gantrySteel=new T.MeshStandardMaterial({map:hqTexture('galvanized_steel',true,this.perfV8?128:256),roughness:.72,metalness:.45});
 private signGreen=hqTexture('sign_green');
 private gantryComposite=new URLSearchParams(location.search).get('gantryComposite')!=='0';
 private steel=new T.MeshStandardMaterial({color:0x555e68,metalness:.5,roughness:.6});
 private box=new T.BoxGeometry(1,1,1);private windows=new T.MeshBasicMaterial({color:0xe5bc77});private signMaterial:T.MeshBasicMaterial;
 constructor(private baked=true,private detailed=true,private pavementFx=false,cinematic=false,private stableShell=true,pbrAsphalt=false,continuousLighting=true,private quality:string|null='full'){this.streetReady=this.loadStreetLights();if(this.noisePanels){const n=roadTextureCap(128,this.quality),bytes=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const wave=Math.sin(x/n*Math.PI*2*8),v=Math.round(185+22*wave+5*Math.sin(y*2.7+x*1.3)),i=(y*n+x)*4;bytes.set([v,v,v,255],i);}const map=new T.DataTexture(bytes,n,n);map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;this.panelMaterial.bumpMap=map;this.panelMaterial.bumpScale=.004;if(this.acousticV2){map.dispose();this.panelMaterial.bumpMap=null;this.panelMaterial.map=hqTexture('acoustic_panel');this.panelMaterial.color.set(0xffffff);}}if(this.hybridBake&&new URLSearchParams(location.search).get('hybridMaterials')==='1'){const concrete=this.concrete,panel=this.panelMaterial;this.concrete=diffuseStaticMaterial(concrete as T.MeshStandardMaterial);this.panelMaterial=diffuseStaticMaterial(panel as T.MeshStandardMaterial);panel.bumpMap?.dispose();concrete.dispose();panel.dispose();}const canvas=document.createElement('canvas');canvas.width=roadTextureCap(256,this.quality);canvas.height=canvas.width/4;const ctx=canvas.getContext('2d')!;ctx.scale(canvas.width/512,canvas.height/128);ctx.fillStyle='#146247';ctx.fillRect(0,0,512,128);ctx.strokeStyle='#fff';ctx.lineWidth=5;ctx.strokeRect(5,5,502,118);ctx.fillStyle='#fff';ctx.font='bold 34px sans-serif';ctx.fillText('湾岸線  WANGAN',24,48);ctx.font='24px sans-serif';ctx.fillText('B  Bayshore Route   ↑',24,96);const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;this.signMaterial=new T.MeshBasicMaterial({map});const asphaltUrl=import.meta.env.BASE_URL+(hqSurface()?'textures/wangan_hq/asphalt_albedo.webp':'textures/asphalt_pit_lane_diff_1k.jpg');const tex=new T.TextureLoader().load(asphaltUrl,t=>{capLoadedTexture(t,asphaltTextureCap(this.quality));console.info('Wangan asphalt texture loaded',t.image.width,t.image.height);},undefined,error=>{console.error('Wangan asphalt texture failed',asphaltUrl,error);const fallback=document.createElement('canvas');fallback.width=fallback.height=asphaltTextureCap(this.quality);const c=fallback.getContext('2d')!;const pixels=c.createImageData(fallback.width,fallback.height);let seed=71;for(let i=0;i<pixels.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=90+(seed>>>24)*.22;pixels.data.set([v,v,v,255],i);}c.putImageData(pixels,0,0);tex.image=fallback;tex.needsUpdate=true;});tex.userData.textureCategory='asphalt';tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;this.asphalt.map=tex;this.asphalt.transparent=false;this.asphalt.opacity=1;this.asphalt.depthWrite=true;this.asphalt.alphaTest=0;if(cinematic){this.asphalt.roughness=.90;this.asphalt.metalness=0;}if(pbrAsphalt){const maps=asphaltMicrostructure(asphaltTextureCap(this.quality));this.asphalt.normalMap=hqSurface()?hqTexture('asphalt_normal',false):maps.normalMap;this.asphalt.roughnessMap=maps.roughnessMap;this.asphalt.normalScale.set(.65,.65);this.asphalt.roughness=cinematic?.95:1;this.asphalt.metalness=0;tex.anisotropy=4;}else if(this.detailed&&this.pavementFx){this.asphalt.bumpMap=roadDetailTextures(asphaltTextureCap(this.quality));this.asphalt.bumpScale=.035;}if(hqSurface()){this.asphalt.color.set(0xffffff);this.jointMaterial.map=hqTexture('expansion_joint',true,this.perfV8?128:256);this.jointMaterial.color.set(0xffffff);this.drainMaterial.map=hqTexture('drain',true,this.perfV8?128:256);this.drainMaterial.color.set(0xb0b0b0);}this.concrete.map=this.tunnelTexture(false);if(continuousLighting){this.asphalt.emissive.set(0xc9c9c9);this.asphalt.emissiveMap=this.openLightTexture();this.asphalt.emissiveIntensity=.10;}if(this.tunnelV2){this.tunnelAsphalt=this.asphalt.clone();this.tunnelAsphalt.emissiveMap=null;this.tunnelAsphalt.emissive.set(0x000000);this.tunnelAsphalt.emissiveIntensity=0;this.tunnelAsphalt.needsUpdate=true;}this.asphalt.needsUpdate=true;this.tunnelWall.map=this.tunnelTexture(false);this.tunnelRoof.map=this.tunnelTexture(true);if(this.baked&&!this.tunnelV2){this.bakedAsphalt=this.asphalt.clone();this.bakedAsphalt.emissive.set(0x000000);this.bakedAsphalt.emissiveMap=null;this.bakedAsphalt.emissiveIntensity=0;}if(this.wearEnabled){for(const m of [this.asphalt,this.bakedAsphalt]){if(!m)continue;m.vertexColors=true;m.needsUpdate=true;}}}
 private openLightTexture(){const n=roadTextureCap(128,this.quality),data=new Uint8Array(n*n*4);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=((x+.5)/n-.5)*11.6,s=((y+.5)/n-.5)*40;const v=Math.exp(-s*s/125)*(Math.exp(-((o-(STREET_POLE_OFFSET-STREET_EMITTER_INSET))**2)/18)+Math.exp(-((o+(STREET_POLE_OFFSET-STREET_EMITTER_INSET))**2)/18));const i=(y*n+x)*4;data[i]=data[i+1]=data[i+2]=Math.round(255*Math.min(1,.08+.92*v));data[i+3]=255;}const t=new T.DataTexture(data,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2/11.6,1/20);t.offset.set(.5,0);t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
 private tunnelLightTexture(){const canvas=document.createElement('canvas');canvas.width=32;canvas.height=256;const ctx=canvas.getContext('2d')!;const data=ctx.createImageData(32,256);for(let y=0;y<256;y++){const d=Math.abs(y/256-.5)*2;const light=Math.round(255*(.48+.52*Math.exp(-5*d*d)));for(let x=0;x<32;x++){const i=(y*32+x)*4;data.data[i]=data.data[i+1]=data.data[i+2]=light;data.data[i+3]=255;}}ctx.putImageData(data,0,0);const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1,1/8);return t;}
 private tunnelTexture(ceiling:boolean){const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const ctx=canvas.getContext('2d')!;const data=ctx.createImageData(256,256);let seed=12345;for(let y=0;y<256;y++)for(let x=0;x<256;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const noise=(seed>>>24)/255;const base=(ceiling?143:178)+noise*24-12;const i=(y*256+x)*4;data.data[i]=base;data.data[i+1]=base+2;data.data[i+2]=base+3;data.data[i+3]=255;}ctx.putImageData(data,0,0);ctx.fillStyle='#777b7b';ctx.fillRect(0,0,256,2);ctx.fillRect(0,0,2,256);if(!ceiling){ctx.fillStyle='#a1a5a4';ctx.fillRect(0,127,256,2);ctx.fillStyle='#777c7b';ctx.fillRect(0,253,256,3);}const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;}
 private *incrementalNormals(g:T.BufferGeometry,group:T.Group){const p=g.getAttribute('position'),idx=g.getIndex()!,n=new T.BufferAttribute(new Float32Array(p.count*3),3),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),cb=new T.Vector3(),ab=new T.Vector3(),v=new T.Vector3();g.setAttribute('normal',n);for(let i=0;i<idx.count;i+=3){const ia=idx.getX(i),ib=idx.getX(i+1),ic=idx.getX(i+2);a.fromBufferAttribute(p,ia);b.fromBufferAttribute(p,ib);c.fromBufferAttribute(p,ic);cb.subVectors(c,b);ab.subVectors(a,b);cb.cross(ab);for(const j of [ia,ib,ic]){v.fromBufferAttribute(n,j).add(cb);n.setXYZ(j,v.x,v.y,v.z);}if(i%3072===3069)yield group;}for(let i=0;i<n.count;i++){v.fromBufferAttribute(n,i).normalize();n.setXYZ(i,v.x,v.y,v.z);if(i%2048===2047)yield group;}n.needsUpdate=true;}
 private *asphaltStrip(start:number,end:number,a:number,b:number,ya:number,mat:T.Material,group:T.Group):Generator<T.Group,T.Mesh,unknown>{
 if(this.wearEnabled&&(mat as T.MeshStandardMaterial).vertexColors){
 const fixtures=this.hybridBake?[Math.floor(start/CHUNK)-1,Math.floor(start/CHUNK),Math.floor(start/CHUNK)+1].flatMap(id=>[...streetFixtureStations(id).map(f=>({s:f.s,o:f.side*(STREET_POLE_OFFSET-STREET_EMITTER_INSET),sourceY:STREET_EMITTER_HEIGHT})),...parkingFixtures(id),...parkingAmenityFixtures(id)]):[];
 const cols=Math.ceil((b-a)/.20),rows=Math.ceil((end-start)/.5),vertices=(cols+1)*(rows+1),positions=new Float32Array(vertices*3),uv=new Float32Array(vertices*2),colors=new Float32Array(vertices*3),indices=vertices>65535?new Uint32Array(cols*rows*6):new Uint16Array(cols*rows*6);let indexOffset=0;
 const hash=(x:number,y:number)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n);};
 for(let j=0;j<=rows;j++){const s=start+(end-start)*j/rows,red=wanganRedAmount(s),rowFixtures=fixtures.filter(f=>Math.abs(s-f.s)<=Math.max(2,f.sourceY*1.6)*4);for(let i=0;i<=cols;i++){const o=a+(b-a)*i/cols,p=point(s,o),lane=((o+1.625)%3.25+3.25)%3.25-1.625;
 const wear=Math.exp(-Math.pow((Math.abs(lane)-.78)/.24,2)),patch=hash(Math.floor(o/1.6),Math.floor(s/18))>.86?1:0,edge=T.MathUtils.smoothstep(Math.abs(o),4.65,5.75);
 const tone=(.94+.06*hash(Math.floor(o/.8),Math.floor(s/3)))*(1-.08*wear)*(1-.12*patch)*(1-.16*edge);
 const n=j*(cols+1)+i;positions[n*3]=p.x;positions[n*3+1]=p.y+ya;positions[n*3+2]=p.z;uv[n*2]=o/2;uv[n*2+1]=s/2;const tint=red*(1-T.MathUtils.smoothstep(Math.abs(o),MAIN_SECTION.edge-.15,MAIN_SECTION.edge+.15));const bake=this.hybridBake&&(mat===this.asphalt||mat===this.parkingMainAsphalt)&&!tunnel(s)?bakedLocalGain(s,o,rowFixtures):0;colors[n*3]=tone*(1+.55*tint)*(1+.12*bake);colors[n*3+1]=tone*(1-.38*tint)*(1+.09*bake);colors[n*3+2]=tone*(1-.48*tint)*(1+.05*bake);
 if(i&&j){const k=n-cols-1;indices[indexOffset++]=k-1;indices[indexOffset++]=k;indices[indexOffset++]=n-1;indices[indexOffset++]=n-1;indices[indexOffset++]=k;indices[indexOffset++]=n;}
 }if(j%8===7)yield group;}
 this.generatorStage='asphaltBuffers';const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(colors,3));g.setIndex(new T.BufferAttribute(indices,1));yield group;this.generatorStage='asphaltNormals';yield* this.incrementalNormals(g,group);return new T.Mesh(g,mat);
 }
 return this.strip(start,end,a,b,ya,ya,mat);}
 private strip(start:number,end:number,a:number,b:number,ya:number,yb:number,mat:T.Material){
 const data=stripData(start,end,a,b,ya,yb);const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(data.position,3));g.setAttribute('uv',new T.BufferAttribute(data.uv,2));g.setIndex(new T.BufferAttribute(data.index,1));g.setAttribute('normal',new T.BufferAttribute(data.normal,3));return new T.Mesh(g,mat);}

 private *make(id:number){this.generatorStage='asphaltVertices';const g=new T.Group(),a=id*CHUNK,b=a+CHUNK,inside=tunnel(a+1),cutting=cuttingChunk(id,this.detailed),w=HALF_WIDTH,paOffset=parkingSiteForRange(a,b),paNear=parkingSiteForRange(a-CHUNK,b+CHUNK);g.add(yield* this.asphaltStrip(a,b,-w,w,0,inside&&this.tunnelV2&&this.tunnelAsphalt?this.tunnelAsphalt:cutting?this.cuttingLightMaterial():parkingEnabled()&&paOffset!==undefined?this.parkingRoadMaterial():this.asphalt,g));yield g;this.generatorStage='barriersAndMarkings';if(cutting){g.add(new T.Mesh(cuttingBarriers(id,!!this.tunnelV2),this.concrete));yield g;}for(const side of [-1,1]){const o=side*w,ranges=side===-1&&!inside?parkingBarrierRanges(a,b):[[a,b]];if(!inside&&(cutting||this.smoothBarriers||this.noisePanels)){
 const profile=[[0,0],[0,.18],[.16,.52],[.23,1.05],[.45,1.05],[.52,.52],[.68,.18],[.68,0]];
 if(!cutting)for(let i=1;i<profile.length;i++){const [x,y]=profile[i-1],[u,v]=profile[i];for(const [start,end] of ranges)g.add(this.strip(start,end,o+side*x,o+side*u,y,v,this.concrete));yield g;}
 if(!cutting&&side===-1&&parkingEnabled()&&paOffset!==undefined)for(const s of [PARKING.start,PARKING.split,PARKING.join,PARKING.end].map(s=>s+paOffset))if(s>=a&&s<b)g.add(barrierEnd(s,o,side,this.concrete));
 if(!cutting&&this.noisePanels&&(((id%12)+12)%12<4||(parkingEnabled()&&paNear!==undefined))){
  // PA owns its outer/median screens only inside the site; mainline keeps the exact same module elsewhere.
  const segments=side===-1&&parkingEnabled()&&paOffset!==undefined?[[a,Math.min(b,PARKING.start+paOffset)],[Math.max(a,PARKING.end+paOffset),b]]:[[a,b]];
  for(const [start,end] of segments)if(end>start)yield* addWanganAcoustic(g,start,end,()=>o+side*.34,side,this.acousticV2,this.box,this.panelMaterial,this.steel);
 }
 for(const [start,end] of ranges)g.add(this.strip(start,end,side*MAIN_SECTION.edge-MARK_WIDTH/2,side*MAIN_SECTION.edge+MARK_WIDTH/2,.008,.008,this.paint));if(side===-1&&parkingEnabled()&&paOffset!==undefined)for(const [lo,hi] of parkingMainEdgeOpenings(paOffset))for(let s=Math.ceil(lo/8)*8;s<hi;s+=8){const from=Math.max(a,s),to=Math.min(b,hi,s+3);if(to>from)g.add(this.strip(from,to,side*MAIN_SECTION.edge-MARK_WIDTH/2,side*MAIN_SECTION.edge+MARK_WIDTH/2,.008,.008,this.paint));}
 }else if(inside&&this.tunnelV2)g.add(this.strip(a,b,side*MAIN_SECTION.edge-MARK_WIDTH/2,side*MAIN_SECTION.edge+MARK_WIDTH/2,.008,.008,this.paint));else for(const [start,end] of ranges)g.add(this.strip(start,end,inside?o+side*.7:o,inside?o+side*.7:o,inside?.48:0,inside?5.8:1.05,inside?this.tunnelWall:this.concrete),this.strip(start,end,inside?o+side*.7:o,inside?o+side*1.05:o+side*.35,inside?5.8:1.05,inside?5.8:1.05,this.concrete),this.strip(start,end,side*MAIN_SECTION.edge-MARK_WIDTH/2,side*MAIN_SECTION.edge+MARK_WIDTH/2,.008,.008,this.paint));}if(inside&&!this.tunnelV2)g.add(this.strip(a,b,-w-.7,w+.7,5.8,5.8,this.tunnelRoof));for(let s=Math.floor(a/24)*24;s<b;s+=24)if(s+7>a)for(const o of MAIN_SECTION.dividers)g.add(this.strip(Math.max(a,s),Math.min(b,s+7),o-MARK_WIDTH/2,o+MARK_WIDTH/2,.008,.008,this.paint));
 this.generatorStage='drainage';yield g;
 if(this.wearEnabled){
  if(!inside){for(let s=a+40;s<b;s+=80){g.add(this.strip(s-.045,s+.045,-w,w,.008,.008,this.jointMaterial));}}
  for(const side of [-1,1]){
   const o=side*(w-.24);
   if(!hqSurface())g.add(this.strip(a,b,o-.10,o+.10,.009,.009,this.drainChannel));
   if(hqSurface()){for(let s=a+10;s<b;s+=20){g.add(this.strip(s-.52,s+.52,o-.115,o+.115,.006,.006,this.drainChannel));const mesh=this.strip(s-.5,s+.5,o-.10,o+.10,.009,.009,this.drainMaterial);const uv=mesh.geometry.getAttribute('uv');for(let i=0;i<uv.count;i++){const u=(uv.getY(i)*2-(s-.5));const v=(uv.getX(i)*2-(o-.10))/.20;uv.setXY(i,u,v);}uv.needsUpdate=true;g.add(mesh);yield g;}continue;}
   const grates=new T.InstancedMesh(this.box,this.drainMaterial,Math.floor(CHUNK/20)*7),d=new T.Object3D();
   let k=0;
   for(let s=a+10;s<b;s+=20)for(let j=0;j<7;j++){
    const at=s+(j-3)*.075,p=point(at,o),q=point(at+.1,o);
    d.position.set(p.x,p.y+.014,p.z);d.rotation.set(0,Math.atan2(q.x-p.x,q.z-p.z),0);d.scale.set(.20,.012,.035);d.updateMatrix();grates.setMatrixAt(k++,d.matrix);
   }
   grates.count=k;grates.computeBoundingSphere();g.add(grates);
  }
 }
 yield g;
 this.generatorStage='streetLights';
 const stations=inside?Array.from({length:20},(_,i)=>({s:a+(Math.floor(i/2)+.5)*16,side:i%2?1:-1})):streetFixtureStations(id),count=stations.length;
 const lamps=new T.InstancedMesh(this.box,inside?this.tunnelLamp:this.lamp,count),posts=new T.InstancedMesh(this.box,this.steel,count),arms=inside?null:new T.InstancedMesh(this.box,this.steel,count),d=new T.Object3D();
 for(let i=0;i<count;i++){
  const {s,side}=stations[i],p=point(s,side*(inside?4.7:STREET_POLE_OFFSET));
  if(inside){d.position.set(p.x,p.y+5.5,p.z);d.rotation.set(0,0,0);}
  else{const emitter=streetLightAnchor(s,side);d.position.set(emitter.x,emitter.y+.08,emitter.z);d.rotation.set(0,Math.atan2(-(emitter.z-p.z),emitter.x-p.x),0);}
  d.scale.set(inside?.4:.8,.14,inside?1.5:.45);d.updateMatrix();lamps.setMatrixAt(i,d.matrix);
  if(arms){const emitter=streetLightAnchor(s,side);d.position.set((p.x+emitter.x)/2,p.y+STREET_EMITTER_HEIGHT+.15,(p.z+emitter.z)/2);d.scale.set(STREET_EMITTER_INSET,.12,.12);d.updateMatrix();arms.setMatrixAt(i,d.matrix);}
  d.position.set(p.x,p.y+(inside?5.65:4),p.z);d.rotation.set(0,0,0);d.scale.set(.13,inside?.25:8,.13);d.updateMatrix();posts.setMatrixAt(i,d.matrix);
 }
 if(inside){if(!this.tunnelV2)g.add(lamps,posts);else{lamps.dispose();posts.dispose();}}
 else if(this.detailed&&isUnderpassChunk(id)){lamps.dispose();posts.dispose();arms?.dispose();}
 else{const legacy=new T.Group();legacy.name='legacy-street-lights';legacy.add(lamps,posts);if(arms)legacy.add(arms);g.add(legacy);this.replaceStreetLights(id,g);}
 yield g;
 this.generatorStage='gantry';if(id%3===0){
 const station=a+80,p=point(station),q=point(station+1),yaw=Math.atan2(p.x-q.x,p.z-q.z);
 const gantry=new T.Group();gantry.position.set(p.x,p.y,p.z);gantry.rotation.y=yaw;g.add(gantry);
 const low=inside?4.8:5.2,h=inside?.65:1.2,top=low+h;
 this.generatorStage='gantryCanvas';yield g;const canvas=document.createElement('canvas');const designWidth=1536,designHeight=inside?256:384;canvas.width=roadTextureCap();canvas.height=Math.round(designHeight*canvas.width/designWidth);const ctx=canvas.getContext('2d')!;ctx.scale(canvas.width/designWidth,canvas.height/designHeight);
 ctx.fillStyle='#07583e';ctx.fillRect(0,0,designWidth,designHeight);if(this.gantryComposite&&this.signGreen.image){ctx.drawImage(this.signGreen.image,0,0,designWidth,designHeight);}ctx.strokeStyle='#e7eee8';ctx.lineWidth=8;ctx.strokeRect(12,12,designWidth-24,designHeight-24);
 ctx.fillStyle='#f0f3ed';ctx.font='600 82px Arial, sans-serif';ctx.fillText('B',65,111);ctx.strokeRect(42,30,104,104);yield g;this.generatorStage='gantryText';ctx.font='700 104px "Noto Sans JP", "Yu Gothic", sans-serif';ctx.fillText('湾岸線',190,111);ctx.font='600 68px Arial, sans-serif';ctx.fillText('Bayshore Route',190,181);
 ctx.font='600 44px Arial, sans-serif';ctx.fillText('KP '+(station/1000).toFixed(1)+' km',190,designHeight-30);ctx.save();ctx.translate(1370,designHeight*.5);ctx.strokeStyle='#f0f3ed';ctx.lineWidth=24;ctx.lineJoin='round';ctx.lineCap='square';ctx.beginPath();ctx.moveTo(0,65);ctx.lineTo(0,-65);ctx.moveTo(-48,-17);ctx.lineTo(0,-65);ctx.lineTo(48,-17);ctx.stroke();ctx.restore();
 yield g;this.generatorStage='gantryBackground';const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;const background=this.signGreen;const road=this;const applyBackground=function*(){if(!background.image)return;const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;const c=layer.getContext('2d')!;c.drawImage(background.image,0,0,layer.width,layer.height);yield g;road.generatorStage='gantryReadback';const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);yield g;const bg=c.getImageData(0,0,layer.width,layer.height);yield g;road.generatorStage='gantryPixels';for(let i=0;i<pixels.data.length;i+=4){if(pixels.data[i]===7&&pixels.data[i+1]===88&&pixels.data[i+2]===62){pixels.data[i]=bg.data[i];pixels.data[i+1]=bg.data[i+1];pixels.data[i+2]=bg.data[i+2];}if(i%131072===131068)yield g;}yield g;road.generatorStage='gantryWriteback';ctx.putImageData(pixels,0,0);tex.needsUpdate=true;};if(!this.gantryComposite)yield* applyBackground();yield g;this.generatorStage='gantryGeometry';
 const signMat=new T.MeshStandardMaterial({map:tex,roughness:.72,metalness:0,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.12});
 const sign=new T.Mesh(new T.PlaneGeometry(inside?4.8:5.4,h),signMat);sign.position.set(0,low+h/2,.095);gantry.add(sign);
 // Per-chunk sign resources are released with their geometry.
 sign.geometry.addEventListener('dispose',()=>{tex.dispose();signMat.dispose();});
 const boxGroups=new Map<T.Material,T.Matrix4[]>();const box=(x:number,y:number,z:number,sx:number,sy:number,sz:number,mat:T.Material=this.gantrySteel)=>{const m=new T.Matrix4().makeScale(sx,sy,sz).setPosition(x,y,z);const list=boxGroups.get(mat)??[];list.push(m);boxGroups.set(mat,list);};
 const width=inside?4.8:5.4;box(0,low+h/2,0,width+.08,h+.08,.14);
 const tubeGeometries:T.BufferGeometry[]=[];const tube=(from:T.Vector3,to:T.Vector3,radius:number)=>{const v=to.clone().sub(from),geometry=new T.CylinderGeometry(radius,radius,v.length(),12);geometry.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()));const center=from.clone().add(to).multiplyScalar(.5);geometry.translate(center.x,center.y,center.z);geometry.clearGroups();tubeGeometries.push(geometry);};
 if(inside){for(const x of [-1.6,1.6]){tube(new T.Vector3(x,top,0),new T.Vector3(x,this.tunnelV2?7.1:5.75,0),.045);box(x,this.tunnelV2?7.1:5.75,0,.24,.08,.24);}}
 else{const span=cutting?CUTTING.lampPost:w+1.05,beamY=top+.32;for(const side of [-1,1]){const x=side*span;const baseY=cutting?point(station,x).y-p.y+cuttingWallHeight(station):0;if(cutting){box(x,baseY+.055,0,.46,.19,.48,this.concrete);box(x,baseY+.17,0,.40,.08,.38);}else{box(x,.18,0,.75,.36,.75,this.concrete);box(x,.39,0,.55,.08,.55);}tube(new T.Vector3(x,baseY+(cutting?.17:.41),0),new T.Vector3(x,beamY,0),.18);tube(new T.Vector3(x,beamY-.8,0),new T.Vector3(x-side*.8,beamY,0),.075);}tube(new T.Vector3(-span,beamY,0),new T.Vector3(span,beamY,0),.18);for(const x of [-1.8,1.8])tube(new T.Vector3(x,top-.06,0),new T.Vector3(x,beamY,0),.055);}
 if(tubeGeometries.length){const merged=mergeGeometries(tubeGeometries);if(merged){gantry.add(new T.Mesh(merged,this.gantrySteel));tubeGeometries.forEach(geometry=>geometry.dispose());}else for(const geometry of tubeGeometries)gantry.add(new T.Mesh(geometry,this.gantrySteel));}
 for(const [mat,list] of boxGroups){const mesh=new T.InstancedMesh(this.box,mat,list.length);list.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.computeBoundingSphere();gantry.add(mesh);}
 }

 yield g;
 this.generatorStage='tunnelShell';if(inside&&this.tunnelV2){yield* this.tunnelV2.add(g,a,b);}else if(!inside&&this.tunnelV2&&!cutting){yield* this.tunnelV2.approach(g,a,b);}else if(inside){
 // Closed exterior shell.
 const shell=(o:number,y:number,width:number,h:number,start:number,end:number)=>{const count=Math.ceil((end-start)/4),mesh=new T.InstancedMesh(this.box,this.concrete,count);for(let i=0;i<count;i++){const len=(end-start)/count,s=start+(i+.5)*len,p=point(s,o),q=point(s+1,o);d.position.set(p.x,p.y+y,p.z);d.rotation.set(0,Math.atan2(q.x-p.x,q.z-p.z),0);d.scale.set(width,h,len+.15);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);}g.add(mesh);};
 if(this.stableShell){for(const side of [-1,1]){const inner=side*(w+.7),outer=side*(w+2);g.add(this.strip(a,b,outer,outer,0,6.7,this.concrete),this.strip(a,b,inner,outer,0,0,this.concrete));}g.add(this.strip(a,b,-w-2,w+2,6.7,6.7,this.concrete));}else{for(const side of [-1,1])shell(side*(w+1.35),2.9,1.3,5.8,a,b);shell(0,6.25,2*w+4,.9,a,b);}
 for(const s of [a,b])if(!tunnel(s===a?s-1:s+1)){for(const side of [-1,1])shell(side*(w+1.95),3.1,1.7,6.2,s-1,s+1);shell(0,6.35,2*w+4.8,1.1,s-1,s+1);}
 }
 if(inside&&!this.tunnelV2){for(const side of [-1,1]){const o=side*w,edge=side*(w+.7),base=side*(w+.12);g.add(this.strip(a,b,o,base,0,.12,this.concrete),this.strip(a,b,base,base,.12,.48,this.concrete),this.strip(a,b,base,edge,.48,.48,this.concrete),this.strip(a,b,side*(w+.18),side*(w+.18),.48,.57,this.steel));}}
 yield g;
 this.generatorStage='detail';if(this.detailed)yield* this.detail.add(g,id,inside,this.pavementFx,!!this.tunnelV2,this.quality);
 if(!inside&&this.detailed&&isUnderpassChunk(id)&&!cutting)this.fixturePools?.add(g,id,false,this.quality);
 yield g;
 if(parkingEnabled()){this.parking??=new ParkingArea(this.quality);yield* this.parking.add(g,id,this.asphalt,this.concrete,this.steel,this.box,this.panelMaterial,this.acousticV2,this.noisePanels);this.replaceStreetLights(id,g);yield g;}
  this.generatorStage='merge';const batches=new Map<T.Material,T.Mesh[]>();for(const obj of g.children){if(!(obj instanceof T.Mesh)||obj instanceof T.InstancedMesh||obj.userData.pendingAtlasSurface||obj.geometry===this.box||Array.isArray(obj.material)||obj.material===this.signMaterial)continue;const list=batches.get(obj.material)??[];list.push(obj);batches.set(obj.material,list);}for(const [mat,list] of batches){if(list.length<2)continue;const merged=mergeGeometries(list.map(m=>m.geometry));if(!merged)continue;for(const m of list){g.remove(m);m.geometry.dispose();}merged.computeBoundingSphere();g.add(new T.Mesh(merged,mat));yield g;}
 limitModelTextures(g,textureLimit(this.quality,'environment'),this.quality);if(this.perfV8){for(const obj of g.children){if(obj instanceof T.Mesh&&(obj.material===this.drainMaterial||obj.material===this.drainChannel||obj.material===this.jointMaterial))obj.userData.detailRange={start:a,end:b,limit:150};}g.traverse(o=>{o.updateMatrix();o.matrixAutoUpdate=false;});g.userData.detailObjects=g.children.filter(o=>o.userData.detailRange);}return g;}
 private releaseChunk(g:T.Group){g.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();else if(o instanceof T.Mesh&&o.geometry!==this.box)o.geometry.dispose();});}
 private cancelBuild(){const g=this.building?.group;if(g)g.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose();else if(o instanceof T.Mesh&&o.geometry!==this.box)o.geometry.dispose();});this.building=undefined;}
 get residency(){const groups=[...this.chunks.values(),...this.warmChunks.values(),...this.preloaded.values()];const buffers=new Set<ArrayBufferLike>();let instances=0;const add=(a:T.BufferAttribute|T.InterleavedBufferAttribute)=>buffers.add((a instanceof T.InterleavedBufferAttribute?a.data.array:a.array).buffer);for(const g of groups)g.traverse(o=>{if(o instanceof T.Mesh){for(const a of Object.values(o.geometry.attributes))if(a instanceof T.BufferAttribute||a instanceof T.InterleavedBufferAttribute)add(a);if(o.geometry.index)add(o.geometry.index);if(o instanceof T.InstancedMesh){instances+=o.count;add(o.instanceMatrix);if(o.instanceColor)add(o.instanceColor);}}});return {expected:this.startupPinned.size,missing:[...this.startupPinned].filter(id=>!this.chunks.has(id)&&!this.warmChunks.has(id)&&!this.preloaded.has(id)),bufferBytes:[...buffers].reduce((n,b)=>n+b.byteLength,0),instances};}
 get preloadIds(){return [...this.preloaded.keys(),...this.chunks.keys(),...this.warmChunks.keys()].sort((a,b)=>a-b);}
 private streetReady:Promise<void>;
 async preload(first:number,last:number,progress:(done:number,total:number)=>void){
  await Promise.all([this.streetReady,this.tunnelV2?.preload()]);this.cancelBuild();let done=0;const total=last-first+1;this.pinnedLimit=Math.max(this.pinnedLimit,total+2);
  if(parkingEnabled()){this.parking??=new ParkingArea(this.quality);await this.parking.preload();}
  for(let id=first;id<=last;id++){this.pinnedIds.add(id);this.startupPinned.add(id);
   if(!this.chunks.has(id)&&!this.warmChunks.has(id)&&!this.preloaded.has(id)){
    const job=this.make(id);let result=job.next();
    while(!result.done){await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));const deadline=performance.now()+6;do{result=job.next();}while(!result.done&&performance.now()<deadline);}
    this.preloaded.set(id,result.value);
   }
   progress(++done,total);await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));
  }
 }
 private pinnedLimit=8;private rolling=false;private rollingBuilds=0;private maxGeneratorStepMs=0;private maxDisposalStepMs=0;private disposalQueue:(T.BufferGeometry|T.InstancedMesh)[]=[];
 private deferRelease(g:T.Group){g.traverse(o=>{if(o instanceof T.InstancedMesh)this.disposalQueue.push(o);else if(o instanceof T.Mesh&&o.geometry!==this.box)this.disposalQueue.push(o.geometry);});}
 private drainDisposal(deadline:number){while(this.disposalQueue.length&&performance.now()<deadline){const start=performance.now();this.disposalQueue.pop()!.dispose();this.maxDisposalStepMs=Math.max(this.maxDisposalStepMs,performance.now()-start);}}
 private startupGeneratorMaxMs=0;private startupDisposalMaxMs=0;private generatorStage='begin';private stageMaxMs:Record<string,number>={};
 enableRollingCache(){this.startupGeneratorMaxMs=this.maxGeneratorStepMs;this.startupDisposalMaxMs=this.maxDisposalStepMs;this.maxGeneratorStepMs=0;this.maxDisposalStepMs=0;this.stageMaxMs={};this.runtimeBuilds=0;this.preloadHits=0;this.rollingBuilds=0;this.rolling=true;}
 update(s:number){if(this.disposed||!Number.isFinite(s)||Math.abs(s)>1e8)return;const c=Math.floor(s/CHUNK),initial=!Number.isFinite(this.center),jump=Math.abs(c-this.center)>1;this.center=c;
 const wanted=[c,c+1,c-1];
 for(const id of wanted){const cached=this.preloaded.get(id)??this.warmChunks.get(id);if(cached){if(this.preloaded.has(id))this.preloadHits++;this.preloaded.delete(id);this.warmChunks.delete(id);this.chunks.set(id,cached);this.root.add(cached);}}
 if(this.building&&(this.building.id<c-3||this.building.id>c+(this.rolling?12:5)||((initial||jump)&&this.building.id!==c)))this.cancelBuild();
 const deadline=performance.now()+2;let completed=0;
 while(completed<(initial||jump?3:1)){
 if(!this.building){const i=wanted.find(i=>!this.chunks.has(i));if(i===undefined){if(!this.rolling||wanted.every(id=>this.startupPinned.has(id))&&this.startupPinned.has(c+3))break;const next=Array.from({length:2},(_,j)=>c+2+j).find(id=>!this.chunks.has(id)&&!this.preloaded.has(id)&&!this.warmChunks.has(id));if(next===undefined)break;this.rollingBuilds++;this.building={id:next,job:this.make(next)};}else{this.runtimeBuilds++;this.building={id:i,job:this.make(i)};}}
 const build=this.building;
 do{const start=performance.now();const result=build.job.next();const elapsed=performance.now()-start;this.maxGeneratorStepMs=Math.max(this.maxGeneratorStepMs,elapsed);this.stageMaxMs[this.generatorStage]=Math.max(this.stageMaxMs[this.generatorStage]??0,elapsed);build.group=result.value;if(result.done){if(build.id>c+1){this.pinnedIds.add(build.id);this.preloaded.set(build.id,result.value);}else{this.chunks.set(build.id,result.value);this.root.add(result.value);}this.building=undefined;completed++;break;}}while(performance.now()<deadline);
 if(this.building||(!initial&&!jump&&performance.now()>=deadline))break;
 }
 for(const [i,g] of this.chunks)if(i<c-1||i>c+1){this.root.remove(g);this.chunks.delete(i);if(this.pinnedIds.has(i))this.preloaded.set(i,g);else this.warmChunks.set(i,g);}
 while(this.pinnedIds.size>this.pinnedLimit){const id=[...this.pinnedIds].filter(id=>!this.chunks.has(id)&&(!this.startupPinned.has(id)||!this.startupPinned.has(c))).sort((a,b)=>Math.abs(b-c)-Math.abs(a-c))[0];if(id===undefined)break;this.pinnedIds.delete(id);const g=this.preloaded.get(id);if(g){this.preloaded.delete(id);this.deferRelease(g);}}
 while(this.warmChunks.size>this.warmLimit){const first=this.warmChunks.keys().next();if(first.done)break;const g=this.warmChunks.get(first.value)!;this.warmChunks.delete(first.value);this.deferRelease(g);}
 this.hiddenDetails=0;if(this.perfV8)for(const g of this.chunks.values())for(const obj of (g.userData.detailObjects??[]) as T.Object3D[]){const {start,end,limit}=obj.userData.detailRange;obj.visible=detailVisible(s,start,end,limit,obj.visible);if(!obj.visible)this.hiddenDetails++;}
 this.drainDisposal(performance.now()+.25);
 }
}

