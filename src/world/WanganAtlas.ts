import {atlasTextureBudget} from '../rendering/TextureLimit';
import * as T from 'three';
export const atlasWidth=1536,atlasHeight=1024;
export const atlasRegions={"exit":[9,763,206,843],"phone":[215,763,395,843],"fire":[405,763,580,843],"distance":[590,763,755,843],"exitDoor":[4,275,206,539],"equipmentDoor":[215,275,352,539],"electrical":[363,275,526,539],"fireCabinet":[536,276,776,539],"phoneCabinet":[787,276,896,527],"fan":[1129,278,1357,521],"grille":[1368,278,1530,522],"fixture":[7,554,263,666],"cables":[790,544,1104,666],"concrete":[4,4,353,269],"tile":[360,4,679,269],"ceiling":[687,4,1001,269],"asphalt":[1008,4,1226,269],"hatch":[1241,159,1526,269],"drain":[265,860,421,1015],"metalPlain":[930,875,1015,1000]} as const;
export type AtlasRegion=keyof typeof atlasRegions;
export function atlasRegionAspect(region:AtlasRegion){const [x0,y0,x1,y1]=atlasRegions[region];return (x1-x0)/(y1-y0);}
export function atlasInset(){return 512/atlasTextureBudget().tile;}
export function atlasUv(region:AtlasRegion,u:number,v:number):[number,number]{
 const [x0,y0,x1,y1]=atlasRegions[region],g=atlasInset();
 return [(x0+g+u*(x1-x0-2*g))/atlasWidth,1-(y1-g-v*(y1-y0-2*g))/atlasHeight];
}
export function atlasGeometry<G extends T.BufferGeometry>(g:G,region:AtlasRegion){
 const uv=g.getAttribute('uv');
 for(let i=0;i<uv.count;i++){const [u,v]=atlasUv(region,uv.getX(i),uv.getY(i));uv.setXY(i,u,v);}
 return g;
}
export function atlasPlane(region:AtlasRegion){return atlasGeometry(new T.PlaneGeometry(1,1),region);}
export function atlasBoxFace(region:AtlasRegion,face:number){if(!Number.isInteger(face)||face<0||face>5)throw RangeError('Invalid atlas box face');const g=new T.BoxGeometry(1,1,1);const uv=g.getAttribute('uv');for(let i=face*4;i<face*4+4;i++){const x=uv.getX(i),y=uv.getY(i);const [u,v]=atlasUv(region,region==='fixture'&&face===3?y:x,region==='fixture'&&face===3?1-x:y);uv.setXY(i,u,v);}const index=g.getIndex()!;const original=Array.from(index.array);const reordered:number[]=[];for(let i=0;i<6;i++)if(i!==face)reordered.push(...original.slice(i*6,i*6+6));reordered.push(...original.slice(face*6,face*6+6));g.setIndex(reordered);g.clearGroups();g.addGroup(0,30,0);g.addGroup(30,6,1);return g;}
export function loadWanganAtlas(ready:(map:T.Texture)=>void,failed:()=>void=()=>{}){
 const {tile,width,height}=atlasTextureBudget();
 new T.TextureLoader().load(import.meta.env.BASE_URL+'textures/atlases/wangan-tunnel-v2'+'-'+tile+'.webp?v=3',map=>{
 if(map.image.width!==width||map.image.height!==height){map.dispose();console.warn('Wangan atlas dimensions invalid');failed();return;}
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4;map.magFilter=T.LinearFilter;map.userData.wanganAtlas=true;map.userData.atlasTileSize=tile;ready(map);
 },undefined,()=>{console.info('Wangan atlas unavailable; retaining fallback');failed();});
}
