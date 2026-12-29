// V8: optional visual-only optimization, without changing render scale or physics.
export function worldPerformanceEnabled(){return typeof location==='undefined'||new URLSearchParams(location.search).get('perfV8')!=='0';}
export function stationDistance(s:number,start:number,end:number){return Math.max(0,start-s,s-end);}
export function detailVisible(s:number,start:number,end:number,limit:number,visible:boolean){
 return stationDistance(s,start,end)<=limit+(visible?20:0);
}
export function secondaryTextureSize(enabled:boolean){return enabled?128:256;}
