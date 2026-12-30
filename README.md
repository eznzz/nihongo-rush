# CRIMED SLIDE

Night driving simulator on wet asphalt after rain. Independent implementation using Three.js and TypeScript.

## Run

Node.js 22.12+ recommended.

```sh
npm install
npm run dev
npm test
npm run build
```

Playable alpha: eight player vehicles, Industrial Arena, Mountain Pass and Expressway Run. WASD/arrows to drive, Space handbrake, R reset, C camera, M mute, F2 setup. Approved audio baseline: Audio Performance V6 (`?audioPerf=1` for diagnostics). [Play alpha](https://eznzz.github.io/nihongo-rush/). Asset attribution and license verification remain release gates.

## Graphics profiles

The default build uses the optimized cinematic profile. The isolated `arcade` profile is available with `?quality=arcade&profile=arcade`. See [optimization profiles](docs/optimization-profiles.md) for runtime flags, LOD budgets and validation criteria.

## Architecture

Fixed 120 Hz simulation clock, separate physics and presentation. Surface parameters are provisional tuning values, not measured tire data. See [current implementation and validation status](docs/current.md) for the current Wangan V8 baseline. Older subsystem notes are historical unless explicitly reconciled there.

## Development roadmap

[Living roadmap — outstanding tasks, priorities and verification gates](ROADMAP.md). Update it alongside every development task.

## Current Wangan baseline — V8 (2026-12-29)

Runtime commit `c425135e0d05dd02ffeb35970975daeb662c79cf` (2026-12-29): [CI](https://github.com/eznzz/nihongo-rush/actions/runs/52608333777) and [Alpha deployment](https://github.com/eznzz/nihongo-rush/actions/runs/52608333955) passed, including full repository tests, production build and asset generation. Local TypeScript and 223 tests passed; asset-dependent checks excluded locally ran in CI. In-game visual acceptance and matched FPS/frame-time measurements remain pending.

- Cinematic NPC LOD0 original near models, LOD1 at 40 m and LOD2 at 90 m, 10 m hysteresis; NPR geometry exception retained. Eco/Low thresholds unchanged. Far-tier preload increases startup asset volume.
- Minor static detail culling at 120/150 m, decorative city halos at 350 m; secondary standalone textures capped at 128 px, compatible street-light parts batched, static matrices frozen and road projection reused. Road geometry, light anchors, traffic count, player graphics, MSAA and peripheral blur unchanged by V8.
- PA V6.8 layout visually accepted: 480 m pilot, 3.8 m circulation lane, twelve 35-degree passenger bays and three truck bays. Recurring sites, parked traffic and boss events implemented behind `parkingArea=1`; later stationary physics and boss-cache changes retained. Do not treat historical PA preview limitations as current. V8 regression acceptance remains pending.
- Canonical comparison: [Cinematic V8](https://eznzz.github.io/nihongo-rush/?map=expressway&parkingArea=1&quality=cinematic&fixedScale=1) versus [V8 disabled](https://eznzz.github.io/nihongo-rush/?map=expressway&parkingArea=1&quality=cinematic&fixedScale=1&perfV8=0). Same vehicle, route, viewport and device; fixedScale disables dynamic scaling, not necessarily native resolution. Record FPS, frame-time percentiles, draw calls, triangles, startup and LOD transitions. No measured improvement claimed.
- See [V8 technical notes](docs/wangan-v8-performance.md) for scope and rollback. Asset licensing remains a release gate.

## Historical PA development notes (V2 series)

The following entries are retained for history, not current acceptance status.

### Wangan PA V2 — geometry preview

Enable with `?map=expressway&parkingArea=1`. Pilot remains 1320–1800 m. Preview starts on the parking access lane; 6 m circulation lane, 32 angled 60-degree bays (2.8 m nominal width), 1.5 m raised sidewalk, 4.5 m parking screens using existing panel material, existing asphalt and light budget. Temporary crash cushion and vending cabinet geometry only. New texture atlas deferred until visual acceptance. Parked fleet, boss, knockable cones, final collision and sign/UV acceptance remain pending. Dimensions are design targets, not certified Japanese standards.

### PA V2.1 geometry corrections
75-degree bays, continuous outer concrete barrier using Wangan cross-section, acoustic panels above barriers, 5 m pedestrian rest apron behind sidewalk, segmented crash cushions and preliminary approach markings. City placement reserves parking envelope plus building radius and clearance. Visual acceptance, exact Japanese markings, fleet/boss and knockable cones remain pending.

### PA V2.2 — rest area geometry preview
At station 1520 m, a 7 × 3 m canopy with four posts, two beverage vending cabinets, two slatted benches, recycling bin, two emissive ceiling fixtures and protective bollards. A compact WC exterior at 1531 m has two door panels; no interior or final signage. All props are behind the clear 1.5 m sidewalk, within the 5 m rest apron. Shared box geometry and instanced materials; no new textures or dynamic lights. Final UV atlas, signage, baked illumination, pedestrian/prop collision and visual acceptance pending.

### PA V2.3
35-degree bays (24 nominal places to fit the existing row), corrected panel UV orientation and horizontal rails using the existing acoustic material, double-sided parking concrete barrier faces, extended right-hand standard screens, revised tapered crash cushion geometry and advance PA sign. Prototype geometry; exact Japanese sign and cushion certification and visual acceptance pending.

### PA V2.4
480 m site retained; entry 130 m, exit 150 m, 12 angled bays. Single central acoustic screen, existing median concrete edges retained. Parking lamps extend into approach tapers; cushion widened to cover median. Outer screen ends recessed 8 m. Visual portal transition and lighting acceptance pending.

### PA V2.5
Sidewalk and rest apron taper after the split; outer barrier meets the main edge at both ends. Bay markings use 5 m longitudinal vehicle length, 3 m perpendicular width and 35° angle. Continuous tapered cushion shell and reinforced terminal screen posts. Visual acceptance pending.

### PA V2.6 — geometry acceptance and texture preparation
V2.5 layout accepted by user except cushion visibility and lamp model. Cushion shell uses opaque double-sided surfaces, end caps and underside. Parking reuses street_light.glb with scaled emitter calibration; fallback retained until asset loads. Texture preparation: separate environment PBR, transparent road markings and signage atlases; reuse Wangan asphalt, concrete and acoustic panels. Final UV layout and texture assets pending. Profile tile budgets environment 256/128/64 and markings 256/256/128 (Cinematic/Eco/Low). No new dynamic lights.

### PA V2.7
Three empty parallel truck bays (13 x 3.5 m) along the right median barrier, 0.8 m painted safety buffer with access gaps and 40 m width transitions. Existing six-metre travel lane retained nominally by widening the outer footprint by up to 4.3 m. Paint batched per chunk. Truck spawning not added. Visual acceptance pending; future marking atlas may include 大型.

### PA V2.7.1
Nominal parking travel lane narrowed from 6 m to 3.8 m; truck bay dimensions, safety buffer and station lengths retained. Fixture regression expectation aligned with the calibrated 0.01 m emitter offset. Visual clearance pending acceptance.

### PA V2.8 — marking and material pass
Approved road geometry retained. Main-road opening dashes clipped to exact entrance/exit ranges, outer edge connected at endpoints, damper approach markings changed to outlined tapered islands. Initial shared procedural paint microtexture uses the existing profile cap (up to 128 px); asphalt unchanged. Final photographic atlas and visual acceptance pending. Design references: https://www.shutoko.co.jp/-/media/pdf/responsive/corporate/company/press/h24/6/0615ooipa.pdf and https://www.shutoko.jp/news/2024/12/23-kawaguchi/ .

### PA V2.8 — marking integration / texture preparation
Approved V2.7.1 physical geometry retained. Outer edge paint joins the main road at the exact MAIN_SECTION.edge and MARK_WIDTH, with a smooth 30 m transition. Opening dashes use a global station grid; gore hatching reverses at the exit. Texture master planned for paint, crash cushion, vending machines, shelter, bench and WC signage; existing asphalt and acoustic panels reused. References: https://www.shutoko.co.jp/activities/maintenance-operation-renewal/traffic-safety/Installation/ and https://www.shutoko.co.jp/activities/maintenance-operation-renewal/traffic/countermeasure/confluence/ . Visual acceptance pending.

### PA V2.9 — atlas integration phase 1
Loads active profile parking atlas maps with manifest dimension checks and fallback materials. Applies paving, WC, wood, cushion and vending sides; adds large-vehicle and straight-arrow decals. Existing procedural lines, sign and vending front geometry retained pending face-specific UV acceptance. Physical layout unchanged. Visual and CI acceptance pending.
