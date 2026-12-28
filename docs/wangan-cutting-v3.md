# Wangan urban cutting V3 — geometry acceptance

Replaces only zone 3 and 4 (320 m per repeating 12-chunk cycle) when road detail is enabled. `legacyViaduct=1` restores rejected viaduct geometry and its original lighting/placement. `roadDetail=0` restores simplified open-road behavior. The road coordinate function, width, collision, asphalt and tunnel interior are unchanged.

- Reinforced concrete retaining walls outside the 5.8 m half-width; gradual 48 m entry taper, nominal 4.8 m wall, local wall height 5.51 m under each bridge. The last wall ends at the modern portal's exterior plane 0.75 m before tunnel start.
- Two 8 m transverse bridges per 160 m chunk, 80 m spacing, 5.35 m nominal soffit and 6.25 m deck top measured above the local road reference. Continuous raised wall supports penetrate the soffit 0.16 m; integral outer approach wings and parapets. No pier or footing inside the driving envelope.
- Raised side terraces and existing city proxy instances, not new building assets. City row placement only changes in this zone. No repeated sound screens or former green fixture pools. Two warm lights per station, 40 m apart, shared anchors between hardware and existing pooled PointLights. No new dynamic light count.
- Metric local UV coordinates, indexed face-wise mesh, explicit winding, stable chunk seam stations and normals, merged concrete geometry, two instanced light-material batches. Neutral materials until geometry acceptance; no atlas sampling or new textures.
- Caveats: no claim of real civil engineering compliance; terrain at open/tunnel boundaries, camera clearance, visibility, actual shader/lighting, FPS and acoustic mixing must be reviewed in a browser. City base is a provisional embed on grade. The existing acoustic DSP and zone logic are untouched in this package.

## V4 junction correction (2026-12-28)

V3 CI #1380 and Alpha #1067 succeeded; screenshots show the cutting scene is usable but expose wall humps at bridge seats, dark intersections and abrupt Jersey ends at the portal. V4 retains the zone, curvature and lighting layout and addresses junctions before architectural detailing:

- Continuous 1.05–4.8 m entry grade and 4.2 m end grade; no local lift beneath bridges. The closed transverse deck section has integral stepped abutments just behind the wall crest, with a nominal 0.32 m embed (in world height, taking crossfall into account); outer approach wings are buried below terrace grade. Keep clear 5.35 m soffit over both shoulders and all lanes.
- Walls and terraces use the same terminal station and 2 m global stations. At the modern portal, wall ends extend 0.20 m into the existing 0.75 m ring, entirely outside the opening. The Jersey profile transitions over 16 m into the tunnel's existing 0.48 m shoulder profile; its terminal crest and outer offset match the shoulder. No change to TunnelV2 surfaces or materials. For `tunnelV2=0`, preserve the full-height Jersey and standard wall termination.
- The cutting gantry footplates now sit on the wall crests, with side-specific crossfall correction. Road asphalt, collision, markings, tunnel fixture anchors, and number of dynamic lights are unchanged.
- Same concrete/terrain material batches and same Jersey triangle count as before; no added draw-call class, texture, or point light. Regression tests check the geometry's actual raycast clearance, welded deck edge incidence, bridge/abutment contact, portal ring containment, nondegenerate faces and exact internal seams. The wall/bridge/terrace triangle limit stays below 2,200/chunk, separate from existing Jersey triangles.
- Actual browser acceptance and comparative FPS still required. The planned next pass is lightweight architectural detailing and UV/material acceptance.
