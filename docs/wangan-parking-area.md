# Wangan parking area pilot
Enable with `?map=expressway&parkingArea=1`; omit parkingArea to restore the prior roadway. One site only, first open section, 1.32–1.80 km. The main 3 lanes remain unchanged.
- 100 m left entrance and 120 m merge; 260 m parallel section; nominal 3.5 m travel lane, 2.75 m median, 16 perpendicular 2.6 × 5.2 m spaces.
- Profile coordinates are shared by pavement, road boundary, camera, edge barrier openings, street-pole exclusions and parking fixtures. Player may drive the branch and stop in spaces; no NPC parking behavior or parked cars in V1.
- Shared asphalt textures (same approved profile), simple smooth concrete acoustic median, low curb and single P direction sign. Existing city setback is retained; no new city models or additional active lights. The parking lamp meshes and road paint are batched.
- Cutting lighting: exact wall and bridge diffuser anchors shared by geometry and light candidate generation. Real light is 1 cm below diffuser face; wall fixtures alternate every 20 m, bridge pairs at 80 m. Former fixed-phase cutting emissive map replaced with a low uniform fill to avoid false bright pools; unchanged light count.
- Check in all profiles: enter and exit without invisible barrier, do not cross median, drive bay, check camera and chunk seams, ensure support and sign are out of swept path, compare light pools under each wall/bridge fixture, compare frame time and draw calls with/without feature. No visual or FPS acceptance claimed until measured.

Open-road GLB calibration: source 3.30637 m inward from each pole and 7.32578 m above its base (1 cm below measured diffuser plane). Fallback arms reproduce the same offset; baked pool centers move inward rather than staying under poles.


## PA V3 — atlas and marking integration

The 25 uploaded V3 files reside directly in public/textures/parking, including uv_manifest.json (schema wangan-pa-atlas-v3). The loader selects eight maps per quality profile (surface PBR, object PBR + emission, transparent marking); uses bottom-left UV offsets, linear normal/ORM, and capped textureGrad footprints. Geometry uses actual face groups for machines, bin, doors, bollards and damper end caps; metric UVs for tiles, roof and wood; separate WC sign and tactile strip. The gore is clipped to its road-space boundaries, approaches the full median width and has a closed nose; parking bay paint is clamped inside the paved edge. Paint ribbons share one batch per chunk. The optional switch, shared asphalt, collision logic, and existing fixture/light bank are unchanged. Geometry and asset checks run locally; full CI/Alpha and visual/performance acceptance remain pending.


## V4 visual corrections

The mainline and PA now share WanganAcoustic: 1.05 m base, 2 m screen, 4 m post spacing, matching 4 m horizontal UV period, upper inward cant, and rails. Outer and median screens sit on the appropriate barrier. Mainline edge dashes stop outside the gore; paint is clipped analytically in station/lateral coordinates, including the complete variable-width truck exclusion strip before/between/after three accessible truck bays. White double U-dividers retain 35° parking legs and a 0.22 m nose radius. All new paint polygons are batched by chunk, with a small height/depth bias. Two shelter diffusers and nine bollard rings have shared explicit source anchors; nearest local candidates reuse existing fixed-size light bank, maximum three targets. Textures, route, collision and profile settings unchanged. Visual and performance acceptance pending.
