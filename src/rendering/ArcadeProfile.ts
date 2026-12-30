export const ARCADE_PROFILE={
  textureProfile:'eco',
  secondaryEffectDensity:.4,
  cityBehind:2,
  cityAhead:4,
  cityBeaconOffsets:[0] as readonly number[],
  shadowProxyPoints:256,
  reflectionSize:32,
  highwayLights:12,
  trafficLodNear:25,
  trafficLodFar:70,
} as const;

export function applyArcadeFlags(params:URLSearchParams){
  for(const [key,value] of Object.entries({
    pbrAsphalt:'0',
    roadDetail:'0',
    pavementFx:'0',
    gantryComposite:'0',
    filmGrain:'0',
    contactShadows:'0',
    geometryShadows:'0',
    speedBlur:'0',
    liveReflection:'0',
  }))params.set(key,value);
}
