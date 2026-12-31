/** Station-anchored, deterministic static light contribution. Candidate only. */
export function bakedFixtureGain(station:number,spacing:number,width:number){
 const phase=((station%spacing)+spacing)%spacing-spacing*.5;
 return Math.exp(-(phase*phase)/(width*width));
}
export function bakedRoadGain(station:number,offset:number,spacing:number,fixtureOffset:number){
 const longitudinal=bakedFixtureGain(station,spacing,spacing*.28);
 const lateral=Math.exp(-((offset-fixtureOffset)**2)/18)+Math.exp(-((offset+fixtureOffset)**2)/18);
 return Math.min(1,longitudinal*lateral);
}
