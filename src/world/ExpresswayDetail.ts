import {secondaryTextureSize,worldPerformanceEnabled} from './WorldPerformance';
import {parkingEnabled,parkingOpening} from './ParkingProfile';
import {asphaltTextureCap,roadTextureCap} from '../rendering/TextureLimit';
import {roadDetailQuality} from './RoadDetailQuality';
import {roadPaint,hqTexture} from './RoadPaint';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {fixtureHalo} from './FixtureDiffuser';
import {cuttingChunk,cuttingWallHeight,cuttingWallOffsets,cuttingWallEnd,CUTTING,legacyViaductEnabled,cuttingFixtures} from './CuttingProfile';
import {cuttingWalls,cuttingBridges,cuttingTerraces} from './CuttingGeometry';
import {applyCuttingAtlas} from './CuttingAtlas';
import {createWanganPbrMaps} from './WanganTextureLibrary';
import {applyViaductAtlas,loadViaductAtlas,viaductAtlasMode,type ViaductRegion} from './ViaductAtlas';
import {CHUNK,HALF_WIDTH,point,isUnderpassChunk,UNDERPASS_FIXTURE_SPACING,UNDERPASS_FIXTURE_OFFSET,UNDERPASS_FIXTURE_HEIGHT,UNDERPASS_DIFFUSER_THICKNESS,FIXTURE_HALO_GAP,wanganCurveWarning} from './ExpresswayProfile';
export function taperedPierGeometry(){const g=new T.BufferGeometry();const v=[-.5,-.5,-.5,.5,-.5,-.5,.5,-.5,.5,-.5,-.5,.5,-.36,.5,-.42,.36,.5,-.42,.36,.5,.42,-.36,.5,.42];const idx=[0,2,1,0,3,2,4,5,6,4,6,7,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7];g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);const flat=g.toNonIndexed();g.dispose();flat.computeVertexNormals();const pos=flat.getAttribute('position'),uv=[];for(let i=0;i<pos.count;i+=3){const n=flat.getAttribute('normal');const axis=Math.abs(n.getX(i))>.5?0:Math.abs(n.getY(i))>.5?1:2;for(let j=i;j<i+3;j++)uv.push((axis===0?pos.getZ(j):pos.getX(j))+.5,(axis===1?pos.getZ(j):pos.getY(j))+.5);}flat.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return flat;}
export const VIADUCT_BOX_GIRDER_CENTERS=[-3.8,3.8] as const;
export const VIADUCT_BOX_GIRDER_WIDTH=2.15;
export const VIADUCT_BOX_GIRDER_WEB_OFFSET=.985;
export function viaductSupportStations(a:number,b:number,spacing=32){const out:number[]=[];for(let s=Math.ceil((a-spacing/2)/spacing)*spacing+spacing/2;s<b;s+=spacing)out.push(s);return out;}
export function viaductDiaphragmStations(a:number,b:number,spacing=8){const out:number[]=[];for(let s=Math.ceil((a-spacing/2)/spacing)*spacing+spacing/2;s<b;s+=spacing)out.push(s);return out;}
export function viaductSpliceStations(a:number,b:number,spacing=32){const out:number[]=[];for(let s=Math.ceil((a-spacing/2)/spacing)*spacing+spacing/2;s<b;s+=spacing)out.push(s);return out;}
// Continuous swept rectangular section, with shared station coordinates at chunk boundaries.
export function viaductSweep(a:number,b:number,o:number,y:number,width:number,height:number,faces:readonly number[]=[0,1,2,3]){
 const positions:number[]=[],uv:number[]=[],indices:number[]=[];
 const corners=[[-width/2,-height/2],[width/2,-height/2],[width/2,height/2],[-width/2,height/2]];
 const stations=[a];for(let at=Math.floor(a/2)*2+2;at<b;at+=2)stations.push(at);stations.push(b);
 for(const face of faces){
  const base=positions.length/3;
  for(const at of stations)for(const k of [face,(face+1)%4]){
   const [x,h]=corners[k],p=point(at,o+x);positions.push(p.x,p.y+y+h,p.z);uv.push(k===face?0:1,at/4);
  }
  for(let i=0;i<stations.length-1;i++){const j=base+i*2;indices.push(j,j+2,j+1,j+1,j+2,j+3);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const normals=g.getAttribute('normal');for(let fi=0;fi<faces.length;fi++){const face=faces[fi],c=corners[face],d=corners[(face+1)%4];for(let i=0;i<stations.length;i++)for(let k=0;k<2;k++){const x=k?d[0]:c[0],at=stations[i],before=point(at-.1,o+x),after=point(at+.1,o+x),p=point(at,o+c[0]),q=point(at,o+d[0]);const tangent=new T.Vector3(after.x-before.x,after.y-before.y,after.z-before.z),edge=new T.Vector3(q.x-p.x,q.y-p.y+d[1]-c[1],q.z-p.z);const n=tangent.cross(edge).normalize();normals.setXYZ(fi*stations.length*2+i*2+k,n.x,n.y,n.z);}}return g;
}
export function viaductPipeSweep(a:number,b:number,o:number,y:number,radius:number,segments=8){
 const positions:number[]=[],uv:number[]=[],indices:number[]=[];
 const stations=[a];for(let at=Math.floor(a/2)*2+2;at<b;at+=2)stations.push(at);stations.push(b);
 for(const at of stations){
  const p=point(at,o),before=point(at-.1,o),after=point(at+.1,o),tx=after.x-before.x,tz=after.z-before.z,len=Math.hypot(tx,tz)||1;
  const sideX=tz/len,sideZ=-tx/len;
  for(let j=0;j<=segments;j++){
   const angle=j/segments*Math.PI*2,c=Math.cos(angle)*radius,up=Math.sin(angle)*radius;
   positions.push(p.x+sideX*c,p.y+y+up,p.z+sideZ*c);uv.push(j/segments,at/4);
  }
 }
 for(let i=0;i<stations.length-1;i++)for(let j=0;j<segments;j++){
  const n=i*(segments+1)+j,next=n+1,upper=n+segments+1,upperNext=upper+1;
  indices.push(n,next,upper,next,upperNext,upper);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();const normals=g.getAttribute('normal');for(let i=0;i<stations.length;i++){const before=point(stations[i]-.1,o),after=point(stations[i]+.1,o),tx=after.x-before.x,tz=after.z-before.z,len=Math.hypot(tx,tz)||1;for(let j=0;j<=segments;j++){const angle=j/segments*Math.PI*2;normals.setXYZ(i*(segments+1)+j,tz/len*Math.cos(angle),Math.sin(angle),-tx/len*Math.cos(angle));}}return g;
}
export function roadDetailTextures(n=asphaltTextureCap()){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=n;const ctx=canvas.getContext('2d')!;const data=ctx.createImageData(n,n);let seed=71;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=100+(seed>>>24)*.48;const i=(y*n+x)*4;data.data[i]=data.data[i+1]=data.data[i+2]=v;data.data[i+3]=255;}
 ctx.putImageData(data,0,0);const bump=new T.CanvasTexture(canvas);bump.userData.textureCategory='asphalt';bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(3,3);return bump;
}

// One shared sign atlas and one mesh per cutting chunk.
function cuttingSignMaterial(){
 const n=roadTextureCap(),canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d')!;ctx.scale(n/256,n/256);
 const labels=['速度注意','車間距離','追突注意','距離標'];
 for(let i=0;i<4;i++){
  const y=i*64;ctx.fillStyle=i===3?'#176447':'#e5c54c';ctx.fillRect(0,y,256,64);
  ctx.strokeStyle=i===3?'#fff':'#242827';ctx.lineWidth=2;ctx.strokeRect(4,y+4,248,56);
  ctx.fillStyle=i===3?'#fff':'#242827';ctx.font='bold 38px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(labels[i],128,y+32);
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.userData.textureCategory='environment';map.anisotropy=4;
 return new T.MeshStandardMaterial({map,roughness:.85,metalness:0,side:T.DoubleSide});
}
function cuttingSignGeometry(id:number,modern:boolean){
 const positions:number[]=[],uv:number[]=[],indices:number[]=[];
 const a=id*CHUNK,b=cuttingWallEnd(id,modern);
 for(let s=Math.ceil((a-24)/40)*40+24;s<b-3;s+=40){
  if(s<a+3||cuttingWallHeight(s)<2.8)continue;
  const k=((Math.floor(s/40)%4)+4)%4,side=k%2===0?-1:1;
  const u0=2/256,u1=254/256,v0=1-(k*64+62)/256,v1=1-(k*64+2)/256;
  // Fixed projecting sign facing approaching traffic (increasing station).
  const at=s+5,h0=2.15,h1=2.35;
  if(at<b-2&&cuttingWallHeight(at)>h1+.25){
   const o=cuttingWallOffsets(id,at,modern),j=positions.length/3;
   for(const [edge,h] of [[0,h0],[1,h0],[1,h1],[0,h1]]){
    const wall=o.inner+(o.topInner-o.inner)*(h+.18)/(cuttingWallHeight(at)+.18);
    const p=point(at,side*(wall-.025-edge*.48));
    positions.push(p.x,p.y+h,p.z);
   }
   const p0=point(at,side*o.inner),p1=point(at,side*(o.inner-.48)),before=point(at-1);
   const cross=(p1.x-p0.x)*(before.z-p0.z)-(p1.z-p0.z)*(before.x-p0.x);
   if(cross>0){uv.push(u0,v0,u1,v0,u1,v1,u0,v1);indices.push(j,j+1,j+2,j,j+2,j+3);}
   else{uv.push(u1,v0,u0,v0,u0,v1,u1,v1);indices.push(j,j+2,j+1,j,j+3,j+2);}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}


function wanganPavementMaterial(profile:string|null){
 const n=asphaltTextureCap(profile),canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d')!;ctx.scale(n/256,n/256);
 // Keep the existing glyph UV layout; repack the approved transparent master once.
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.userData.textureCategory='asphalt';map.anisotropy=4;
 const image=new Image();image.onload=()=>{
  const scale=image.width/627;
  const cells=[[239,8,56,52],[239,63,56,53],[239,117,56,52],[239,171,56,55],[12,7,59,53],[12,62,59,53],[12,116,59,53],[12,170,59,56]];
  for(let i=0;i<cells.length;i++){
   const [x,y,w,h]=cells[i];ctx.drawImage(image,x*scale,y*scale,w*scale,h*scale,(i%4)*64+5,Math.floor(i/4)*96+5,54,86);
  }
  ctx.drawImage(image,20*scale,377*scale,70*scale,5*scale,8,208,48,32);
  map.needsUpdate=true;
 };
 image.src=import.meta.env.BASE_URL+'textures/wangan-markings-v4-master.png?v=4';
 return new T.MeshStandardMaterial({map,roughness:.98,metalness:0,alphaTest:.3,polygonOffset:true,polygonOffsetFactor:-2});
}
function wanganPavementGeometry(id:number){
 const a=id*CHUNK,b=a+CHUNK,positions:number[]=[],uv:number[]=[],indices:number[]=[];
 const patch=(s:number,o:number,w:number,len:number,k:number)=>{
  const lo=Math.max(s,a),hi=Math.min(s+len,b);if(hi<=lo)return;
  const rows=Math.ceil((hi-lo)/.5),base=positions.length/3;
  const u0=(k%4*64+3)/256,u1=(k%4*64+61)/256,v0=1-(Math.floor(k/4)*96+93)/256,v1=1-(Math.floor(k/4)*96+3)/256;
  for(let j=0;j<=rows;j++)for(let i=0;i<2;i++){
   const at=lo+(hi-lo)*j/rows,p=point(at,o+(i-.5)*w);positions.push(p.x,p.y+.008,p.z);
   uv.push(k===8?.125:i?u1:u0,k===8?.125:v0+(v1-v0)*(at-s)/len);
  }
  for(let j=0;j<rows;j++){const q=base+j*2;indices.push(q,q+1,q+2,q+1,q+3,q+2);}
 };
 const word=(s:number,k:number)=>{for(const o of [-3.25,0,3.25])for(let j=0;j<4;j++)patch(s+j*2.7,o,1.65,2.4,k+j);};
 for(let s=Math.ceil((a-2)/6)*6;s<b;s+=6)if(wanganCurveWarning(s)){
  for(const o of [-3.25,0,3.25])for(const side of [-1,1])patch(s,o+side*1.28,.16,1.8,8);
 }
 // Scan across chunk edges so a warning is never lost at a streaming boundary.
 for(let s=Math.ceil((a-12+24)/2)*2;s<b+32;s+=2){
  if(wanganCurveWarning(s)&&!wanganCurveWarning(s-2))word(s-24,0);
 }
 for(let cycle=Math.floor((a-160)/(12*CHUNK));cycle<=Math.floor(b/(12*CHUNK));cycle++){
  const portal=cycle*12*CHUNK+5*CHUNK;word(portal-48,4);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}

export class ExpresswayDetail{
 private pavementSigns?:T.MeshStandardMaterial;
 private cuttingSigns?:T.MeshStandardMaterial;
 private cuttingConcrete=new T.MeshStandardMaterial({color:0x999b98,roughness:.95,metalness:0});
 private cuttingGround=new T.MeshStandardMaterial({color:0x414647,roughness:1,metalness:0});
 private cuttingMetal=new T.MeshStandardMaterial({color:0x626a6c,roughness:.8,metalness:.15});
 private cuttingEmitter=new T.MeshBasicMaterial({color:0xffefd9,toneMapped:false});
 private marking=roadPaint(true);
 private amberPanel=new T.MeshStandardMaterial({color:0x74716a,roughness:.82,emissive:0x5b3210,emissiveIntensity:.24});
 private amberLamp=new T.MeshBasicMaterial({color:0xffb35b,fog:false});
 private underConcreteMaps=createWanganPbrMaps('viaductConcrete');
 private underConcrete=new T.MeshStandardMaterial({map:this.underConcreteMaps.map,normalMap:this.underConcreteMaps.normalMap,roughnessMap:this.underConcreteMaps.roughnessMap,color:0x9a9da0,roughness:.94,metalness:0});
 private lampHousingMaps=createWanganPbrMaps('paintedMetal',secondaryTextureSize(worldPerformanceEnabled()));
 private lampHousing=new T.MeshStandardMaterial({map:this.lampHousingMaps.map,normalMap:this.lampHousingMaps.normalMap,roughnessMap:this.lampHousingMaps.roughnessMap,metalnessMap:this.lampHousingMaps.metalnessMap,roughness:.72,metalness:.25});
 private underHalo=fixtureHalo(0xc9f2d4);private underHaloGeometry=new T.PlaneGeometry(1,1);
 private diffuserMaps=createWanganPbrMaps('diffuser');
 private underLamp=new T.MeshBasicMaterial({color:0xc9f2d4,map:this.diffuserMaps.map,fog:false});
 private chevron= hqTexture('chevron_right');
 private leftSign=this.curveSign(true);private rightSign=this.curveSign(false);
 private curveSign(left:boolean){const map=this.chevron.clone();map.wrapS=map.wrapT=T.ClampToEdgeWrapping;if(left){map.repeat.x=-1;map.offset.x=1;}return new T.MeshStandardMaterial({map,roughness:.78,metalness:0});}
 private signBack=new T.MeshStandardMaterial({color:0x9ca3a6,roughness:.8,metalness:.45});
 private tunnelWhite=new T.MeshBasicMaterial({color:0xe8f2ff});
 private tunnelDarkMaps=createWanganPbrMaps('servicePlastic',secondaryTextureSize(worldPerformanceEnabled()));
 private tunnelDark=new T.MeshStandardMaterial({map:this.tunnelDarkMaps.map,normalMap:this.tunnelDarkMaps.normalMap,roughnessMap:this.tunnelDarkMaps.roughnessMap,metalnessMap:this.tunnelDarkMaps.metalnessMap,color:0x343e45,roughness:.85});
 private tunnelServiceMaps=createWanganPbrMaps('galvanizedSteel',secondaryTextureSize(worldPerformanceEnabled()));
 private tunnelService=new T.MeshStandardMaterial({map:this.tunnelServiceMaps.map,normalMap:this.tunnelServiceMaps.normalMap,roughnessMap:this.tunnelServiceMaps.roughnessMap,metalnessMap:this.tunnelServiceMaps.metalnessMap,color:0x65727b,roughness:.8,metalness:.25});
 private box=new T.BoxGeometry(1,1,1);private pierGeometry=taperedPierGeometry();
 private rubber=new T.MeshStandardMaterial({color:0x25282b,roughness:.96,transparent:true,opacity:.22,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});private bearingRubber=new T.MeshStandardMaterial({color:0x202326,roughness:.98,metalness:0});private expansionJoint=new T.MeshStandardMaterial({color:0x292d30,roughness:.94,metalness:.08});
 private seam=new T.MeshStandardMaterial({color:0x36383a,roughness:1});
 private steelMaps=createWanganPbrMaps('viaductSteel');
 private steel=new T.MeshStandardMaterial({map:this.steelMaps.map,normalMap:this.steelMaps.normalMap,roughnessMap:this.steelMaps.roughnessMap,metalnessMap:this.steelMaps.metalnessMap,color:0x828b91,metalness:.55,roughness:.65});
 private reflector=new T.MeshBasicMaterial({color:0xffd18a});
 private concreteMaps=createWanganPbrMaps('concrete');
 private concrete=new T.MeshStandardMaterial({map:this.concreteMaps.map,normalMap:this.concreteMaps.normalMap,roughnessMap:this.concreteMaps.roughnessMap,color:0x777b7e,roughness:.95});
 private atlasVariants=new Map<ViaductRegion,T.MeshStandardMaterial>();
 private stopAtlas?:()=>void;
 constructor(){
  const mode=viaductAtlasMode(typeof location==='undefined'?null:new URLSearchParams(location.search).get('viaductAtlas'));
  if(!legacyViaductEnabled()){
   this.stopAtlas=applyCuttingAtlas(this.cuttingConcrete);
   return;
  }
  if(!mode)return;
  const variants:Partial<Record<ViaductRegion,T.MeshStandardMaterial>>={pierConcrete:this.underConcrete,deckConcrete:this.underConcrete,girderSteel:this.steel,splicePlate:this.steel,drainPipe:this.steel,mountingHardware:this.steel,cableTray:this.steel,rubberJoint:this.expansionJoint,fixtureHousing:this.lampHousing};
  for(const [region,mat] of Object.entries(variants))this.atlasVariants.set(region as ViaductRegion,mat.clone());
  this.stopAtlas=loadViaductAtlas(mode==='compact',maps=>{for(const [region,mat] of this.atlasVariants)applyViaductAtlas(mat,region,maps);});
 }
 private viaductMaterial(region:ViaductRegion,fallback:T.MeshStandardMaterial){return this.atlasVariants.get(region)??fallback;}
 *add(g:T.Group,id:number,inside:boolean,pavementFx=false,tunnelV2=false,profile:string|null='full'){
 const quality=roadDetailQuality(profile);
 const pavement=wanganPavementGeometry(id);if(pavement.getAttribute('position').count){this.pavementSigns??=wanganPavementMaterial(profile);g.add(new T.Mesh(pavement,this.pavementSigns));}else pavement.dispose();
 yield g;
 const a=id*CHUNK,d=new T.Object3D();
 const params=new URLSearchParams(location.search),newPanels=params.get('noisePanels')!=='0',newBarriers=newPanels||params.get('smoothBarriers')!=='0';
 type Instance={s:number;o:number;y:number;x:number;h:number;z:number;angle?:number};const batches=new Map<T.Material,Instance[]>();
 const batch=(mat:T.Material,items:{s:number;o:number;y:number;x:number;h:number;z:number;angle?:number}[])=>{if(!items.length)return;const list=batches.get(mat)??[];for(const item of items)list.push(item);batches.set(mat,list);};
 const flush=()=>{for(const [mat,items] of batches){const mesh=new T.InstancedMesh(mat===this.underHalo?this.underHaloGeometry:this.box,mat,items.length);items.forEach((v,i)=>{const p=point(v.s,v.o),q=point(v.s+1,v.o);d.position.set(p.x,p.y+v.y,p.z);d.rotation.set(0,Math.atan2(p.x-q.x,p.z-q.z)+(v.angle??0),0);if(mat===this.underHalo)d.rotateX(Math.PI/2);d.scale.set(v.x,v.h,v.z);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);});mesh.computeBoundingSphere();if(mat===this.rubber||mat===this.seam||mat===this.bearingRubber||mat===spliceMat)mesh.userData.detailRange={start:a,end:a+CHUNK,limit:150};g.add(mesh);}};
 type Item={s:number;o:number;y:number;x:number;h:number;z:number;angle?:number};const tracks:Item[]=[],seams:Item[]=[],rails:Item[]=[],reflectors:Item[]=[],beams:Item[]=[],markings:Item[]=[],panels:Item[]=[],frames:Item[]=[],amberLights:Item[]=[];
 const zone=((id%12)+12)%12,amber=zone<=2,underpass=isUnderpassChunk(id);
 const urban=zone>=8;const gantry:Item[]=[],leftBoards:Item[]=[],rightBoards:Item[]=[],routeBoards:Item[]=[];
 if(urban&&!inside){for(let s=a+12;s<a+CHUNK-8;s+=16){const p=point(s),before=point(s-8),after=point(s+8),turn=after.x+before.x-2*p.x;const side=turn>0?-1:1;if(Math.abs(turn)>.035){if(side===-1&&parkingEnabled()&&parkingOpening(s))continue;const o=side*(HALF_WIDTH+.43);(turn>0?rightBoards:leftBoards).push({s,o,y:1.55,x:.45,h:.60,z:.025});gantry.push({s:s+.07,o,y:1.22,x:.065,h:.62,z:.065});}}}

 batch(this.steel,gantry);batch(this.leftSign,leftBoards);batch(this.rightSign,rightBoards);
 const piers:Item[]=[];const deck:Item[]=[],columns:Item[]=[],girders:Item[]=[],crossheads:Item[]=[],bearings:Item[]=[],bearingPlates:Item[]=[],utilities:Item[]=[],splicePlates:Item[]=[],drainBrackets:Item[]=[],trayBrackets:Item[]=[],jointSeals:Item[]=[],greenLights:Item[]=[],lampBodies:Item[]=[],lampTrims:Item[]=[],fascia:Item[]=[],parapets:Item[]=[],parapetCaps:Item[]=[],diaphragms:Item[]=[],footings:Item[]=[];
 const deckMat=this.viaductMaterial('deckConcrete',this.underConcrete),girderMat=this.viaductMaterial('girderSteel',this.steel),pipeMat=this.viaductMaterial('drainPipe',this.steel),trayMat=this.viaductMaterial('cableTray',this.steel),hardwareMat=this.viaductMaterial('mountingHardware',this.steel),spliceMat=this.viaductMaterial('splicePlate',this.steel),jointMat=this.viaductMaterial('rubberJoint',this.expansionJoint),housingMat=this.viaductMaterial('fixtureHousing',this.lampHousing),pierMat=this.viaductMaterial('pierConcrete',this.underConcrete);
 if(!inside&&cuttingChunk(id)){
  const walls=cuttingWalls(id,tunnelV2),bridges=cuttingBridges(id),merged=mergeGeometries([walls,bridges]);
  if(merged){walls.dispose();bridges.dispose();g.add(new T.Mesh(merged,this.cuttingConcrete));}
  else g.add(new T.Mesh(walls,this.cuttingConcrete),new T.Mesh(bridges,this.cuttingConcrete));
  g.add(new T.Mesh(cuttingTerraces(id,tunnelV2),this.cuttingGround));
  const signs=cuttingSignGeometry(id,tunnelV2);if(signs.getAttribute('position').count){this.cuttingSigns??=cuttingSignMaterial();g.add(new T.Mesh(signs,this.cuttingSigns));}else signs.dispose();
  // Geometry and light pool use the same diffuser anchors.
  for(const f of cuttingFixtures(id,tunnelV2)){
   const {s,side,wall,head,o,y}=f;
   if(f.kind==='wall') {
    batch(this.cuttingMetal,[{s,o:wall,y:head+.12,x:.12,h:.28,z:.38},{s,o:wall-side*.23,y:head+.08,x:.48,h:.12,z:.14},{s,o,y:head,x:.38,h:.16,z:.76}]);
    batch(this.cuttingEmitter,[{s,o,y,x:.34,h:.04,z:.68}]);
   }else{
    batch(this.cuttingMetal,[{s,o,y:head,x:.42,h:.18,z:1.15}]);
    batch(this.cuttingEmitter,[{s,o,y,x:.36,h:.04,z:1.05}]);
   }
  }
 }else if(underpass&&!inside){
 const swept=new Map<T.Material,T.BufferGeometry[]>();const sweep=(mat:T.Material,o:number,y:number,x:number,h:number,faces:readonly number[]=[0,1,2,3])=>{const list=swept.get(mat)??[];list.push(viaductSweep(a,a+CHUNK,o,y,x,h,faces));swept.set(mat,list);};
 // Reinforced-concrete deck slab; the two steel box girders sit directly below it.
 sweep(deckMat,0,7.25,15.6,.65);
 // Two closed-cell box girders. Each cell is assembled from continuous top/bottom flanges and twin webs.
 // The plate overlaps are intentional: they create a closed structural section rather than four isolated beams.
 for(const center of VIADUCT_BOX_GIRDER_CENTERS){
  sweep(girderMat,center,6.835,VIADUCT_BOX_GIRDER_WIDTH,.18,[0,1,3]);
  sweep(girderMat,center,5.105,VIADUCT_BOX_GIRDER_WIDTH,.18);
  for(const web of [-VIADUCT_BOX_GIRDER_WEB_OFFSET,VIADUCT_BOX_GIRDER_WEB_OFFSET]){const parts=swept.get(girderMat)!;parts.push(viaductSweep(a,a+CHUNK,center+web,5.97,.18,1.55,[web<0?3:1]));}
 }
 // Keep only silhouette-scale fabrication and service details; microdetail belongs in PBR maps.
 for(const center of VIADUCT_BOX_GIRDER_CENTERS){
  const side=Math.sign(center),outer=center+side*VIADUCT_BOX_GIRDER_WEB_OFFSET;
  if(quality.viaductSplices)for(const station of viaductSpliceStations(a,a+CHUNK))
   splicePlates.push({s:station,o:outer+side*.105,y:5.97,x:.04,h:1.42,z:.72});
  const pipeO=side*6.7,trayO=side*5.25;
  const parts=swept.get(pipeMat)??[];parts.push(viaductPipeSweep(a,a+CHUNK,pipeO,5.28,.06,quality.viaductPipeSegments));swept.set(pipeMat,parts);
  sweep(trayMat,trayO,5.34,.24,.10);
  for(const station of viaductSupportStations(a,a+CHUNK)){
   drainBrackets.push({s:station,o:pipeO+side*.56,y:2.65,x:.12,h:5.26,z:.12},{s:station,o:pipeO+side*.28,y:5.28,x:.68,h:.12,z:.12});
   trayBrackets.push({s:station,o:side*5.04,y:5.26,x:.68,h:.08,z:.16},{s:station,o:pipeO+side*.56,y:4.55,x:.22,h:.16,z:.20});
  }
 }
 for(const station of viaductSupportStations(a,a+CHUNK))jointSeals.push({s:station,o:0,y:7.60,x:15.0,h:.055,z:.16});
 // Continuous edge fascia, parapet stems and galvanized cap rails.
 for(const side of [-1,1]){
  sweep(deckMat,side*7.58,6.98,.42,.48);
  sweep(deckMat,side*7.62,7.78,.38,.92);
  sweep(girderMat,side*7.62,8.25,.46,.12);
 }
 for(const [mat,parts] of swept){const merged=mergeGeometries(parts);for(const part of parts)part.dispose();if(merged)g.add(new T.Mesh(merged,mat));}
 for(const at of viaductDiaphragmStations(a,a+CHUNK,quality.viaductDiaphragmSpacing))diaphragms.push({s:at,o:0,y:5.98,x:14.7,h:.34,z:.34});
 for(const s of viaductSupportStations(a,a+CHUNK)){
  crossheads.push({s,o:0,y:4.55,x:14.8,h:.55,z:1.55});
  for(const side of [-1,1]){
   const o=side*6.7;piers.push({s,o,y:2.15,x:.98,h:4.3,z:1.18});
   columns.push({s,o,y:.35,x:1.9,h:.7,z:2.1});const bearingO=side*3.8;bearings.push({s,o:bearingO,y:4.91,x:1.02,h:.17,z:1.42});bearingPlates.push({s,o:bearingO,y:5.015,x:.88,h:.04,z:1.24});footings.push({s,o,y:-.02,x:2.8,h:.42,z:2.8});
  }
 }
 for(let s=a+UNDERPASS_FIXTURE_SPACING/2;s<a+CHUNK;s+=UNDERPASS_FIXTURE_SPACING)for(const side of [-1,1]){
  lampBodies.push({s,o:side*UNDERPASS_FIXTURE_OFFSET,y:UNDERPASS_FIXTURE_HEIGHT+.15,x:.52,h:.18,z:2.25},{s,o:side*UNDERPASS_FIXTURE_OFFSET,y:6.48,x:.12,h:.22,z:.16});
  // Textured housing stays distinct from the luminous diffuser; metal end caps and rails expose the fixture construction.
  for(const end of [-1,1])lampTrims.push({s:s+end*.98,o:side*UNDERPASS_FIXTURE_OFFSET,y:UNDERPASS_FIXTURE_HEIGHT+.15,x:.56,h:.20,z:.12});
  for(const edge of [-1,1])lampTrims.push({s,o:side*UNDERPASS_FIXTURE_OFFSET+edge*.245,y:UNDERPASS_FIXTURE_HEIGHT+.25,x:.045,h:.055,z:2.25});
  lampTrims.push({s,o:side*UNDERPASS_FIXTURE_OFFSET,y:UNDERPASS_FIXTURE_HEIGHT+.32,x:.16,h:.22,z:.18});
  greenLights.push({s,o:side*UNDERPASS_FIXTURE_OFFSET,y:UNDERPASS_FIXTURE_HEIGHT,x:.42,h:UNDERPASS_DIFFUSER_THICKNESS,z:2.1});
 }
}
 if(piers.length){const mesh=new T.InstancedMesh(this.pierGeometry,pierMat,piers.length);piers.forEach((v,i)=>{const p=point(v.s,v.o),q=point(v.s+1,v.o);d.position.set(p.x,p.y+v.y,p.z);d.rotation.set(0,Math.atan2(p.x-q.x,p.z-q.z),0);d.scale.set(v.x,v.h,v.z);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);});mesh.computeBoundingSphere();g.add(mesh);}
 batch(deckMat,deck.concat(girders,fascia,parapets));batch(pierMat,columns.concat(crossheads,footings));batch(this.bearingRubber,bearings);batch(girderMat,utilities.concat(parapetCaps,diaphragms));batch(hardwareMat,lampTrims.concat(bearingPlates,drainBrackets,trayBrackets));batch(spliceMat,splicePlates);batch(jointMat,jointSeals);batch(housingMat,lampBodies);batch(this.underLamp,greenLights);if(quality.halos)batch(this.underHalo,greenLights.map(v=>({...v,y:v.y-v.h/2-FIXTURE_HALO_GAP,x:.62,h:2.55,z:1})));
 
 const arrowPositions:number[]=[],arrowIndices:number[]=[],arrowUV:number[]=[];
 for(let s=a+24;s<a+CHUNK-8;s+=80)for(const o of [-3.25,0,3.25]){
  const base=arrowPositions.length/3;
  for(const [x,z] of [[-.12,-1.7],[.12,-1.7],[.12,.45],[.55,.45],[0,1.7],[-.55,.45],[-.12,.45]]){
   const p=point(s+z,o+x);arrowPositions.push(p.x,p.y+.008,p.z);arrowUV.push((x+.55)/1.1,(z+1.7)/3.4);
  }
  for(const i of [0,1,2,0,2,6,3,4,5])arrowIndices.push(base+i);
 }
 const arrows=new T.BufferGeometry();arrows.setAttribute('position',new T.Float32BufferAttribute(arrowPositions,3));arrows.setAttribute('uv',new T.Float32BufferAttribute(arrowUV,2));arrows.setIndex(arrowIndices);arrows.computeVertexNormals();g.add(new T.Mesh(arrows,this.marking));
 if(amber&&!inside&&!newPanels){for(let s=a+1;s<a+CHUNK;s+=2)for(const side of [-1,1]){panels.push({s,o:side*(HALF_WIDTH+.20),y:2.65,x:.16,h:3.2,z:1.98});frames.push({s:s-1,o:side*(HALF_WIDTH+.12),y:2.65,x:.16,h:3.3,z:.09});}for(let s=a+4;s<a+CHUNK;s+=8)for(const side of [-1,1]){frames.push({s,o:side*(HALF_WIDTH+.1),y:4.25,x:.24,h:.15,z:7.96});amberLights.push({s,o:side*(HALF_WIDTH-.04),y:3.9,x:.18,h:.13,z:1.1});}}
 batch(this.marking,markings);batch(this.amberPanel,panels);batch(this.steel,frames);batch(this.amberLamp,amberLights);
 if(pavementFx&&quality.tracks)for(let s=a+2;s<a+CHUNK;s+=4){for(const lane of [-3.7,0,3.7])for(const side of [-1,1])tracks.push({s,o:lane+side*.78,y:.012,x:.22,h:.008,z:3.98});}
 for(let s=a+8;s<a+CHUNK;s+=16){seams.push({s,o:0,y:.016,x:HALF_WIDTH*2-.2,h:.012,z:.035});for(const side of [-1,1]){if(inside&&!tunnelV2)reflectors.push({s,o:side*(HALF_WIDTH-.13),y:1.12,x:.08,h:.09,z:.16});if(inside&&!tunnelV2)beams.push({s,o:side*(HALF_WIDTH-.13),y:2.9,x:.18,h:5.8,z:.28});}}
 if(!inside&&!newBarriers&&!cuttingChunk(id))for(let s=a+2;s<a+CHUNK;s+=4)for(const side of [-1,1])if(!(side===-1&&parkingEnabled()&&parkingOpening(s)))rails.push({s,o:side*(HALF_WIDTH-.04),y:.78,x:.13,h:.19,z:4.03});
 if(inside&&!tunnelV2)for(let s=a+8;s<a+CHUNK;s+=16)beams.push({s,o:0,y:5.55,x:HALF_WIDTH*2,h:.35,z:.42});
 const cable:Item[]=[],vents:Item[]=[],fixtures:Item[]=[],service:Item[]=[],recess:Item[]=[];
 if(inside&&!tunnelV2){for(let s=a+2;s<a+CHUNK;s+=4)for(const side of [-1,1]){cable.push({s,o:side*(HALF_WIDTH-.24),y:4.85,x:.13,h:.18,z:3.94},{s,o:side*(HALF_WIDTH-.24),y:4.53,x:.10,h:.10,z:3.94});}for(let s=a+4;s<a+CHUNK;s+=8)for(const side of [-1,1]){fixtures.push({s,o:side*2.7,y:5.48,x:.23,h:.08,z:2.5});service.push({s,o:side*2.7,y:5.57,x:.32,h:.10,z:2.7});}for(let s=a+12;s<a+CHUNK;s+=32){vents.push({s,o:0,y:5.38,x:2.0,h:.22,z:1.2});for(let j=0;j<7;j+=quality.ventStep)service.push({s:s-.45+j*.15,o:0,y:5.25,x:1.85,h:.045,z:.045});for(const side of [-1,1]){recess.push({s,o:side*(HALF_WIDTH+.48),y:1.35,x:.055,h:2.3,z:1.25});service.push({s,o:side*(HALF_WIDTH+.38),y:1.25,x:.08,h:1.8,z:.85});fixtures.push({s,o:side*(HALF_WIDTH+.30),y:2.65,x:.10,h:.12,z:.75});}}}
 yield g;
 batch(this.tunnelDark,vents.concat(recess));batch(this.tunnelService,cable.concat(service));batch(this.tunnelWhite,fixtures);
 if(pavementFx){batch(this.rubber,tracks);batch(this.seam,seams);}batch(this.steel,rails);batch(this.reflector,reflectors);batch(this.concrete,beams);flush();
 }
 dispose(){this.pavementSigns?.map?.dispose();this.pavementSigns?.dispose();this.cuttingSigns?.map?.dispose();this.cuttingSigns?.dispose();this.stopAtlas?.();for(const mat of this.atlasVariants.values())mat.dispose();this.atlasVariants.clear();this.underHaloGeometry.dispose();this.chevron.dispose();this.box.dispose();this.pierGeometry.dispose();for(const m of [this.cuttingConcrete,this.cuttingGround,this.cuttingMetal,this.cuttingEmitter,this.rubber,this.bearingRubber,this.expansionJoint,this.seam,this.steel,this.reflector,this.concrete,this.marking,this.amberPanel,this.amberLamp,this.underConcrete,this.lampHousing,this.underHalo,this.underLamp,this.leftSign,this.rightSign,this.signBack,this.tunnelWhite,this.tunnelDark,this.tunnelService]){m.dispose();}}
}
