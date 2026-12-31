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

export function bakedLocalGain(station:number,offset:number,fixtures:readonly {s:number;o:number;sourceY:number}[]){
 let gain=0;for(const f of fixtures){const distance2=(station-f.s)**2+(offset-f.o)**2;const radius=Math.max(2,f.sourceY*1.6);if(distance2>=16*radius*radius)continue;gain+=Math.exp(-distance2/(radius*radius));}return Math.min(1,gain);
}
