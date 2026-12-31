# CRIMED SLIDE — Living roadmap

Baseline: 2026-12-29, Wangan V8 (`c425135`). Current sprint supersedes historical entries.

Runtime commit `c425135e0d05dd02ffeb35970975daeb662c79cf` (2026-12-29): [CI](https://github.com/eznzz/nihongo-rush/actions/runs/52608333777) and [Alpha deployment](https://github.com/eznzz/nihongo-rush/actions/runs/52608333955) passed, including full repository tests, production build and asset generation. Local TypeScript and 223 tests passed; asset-dependent checks excluded locally ran in CI. In-game visual acceptance and matched FPS/frame-time measurements remain pending.

Current priorities: PERF-V8-01–04 VERIFY — matched benchmark and visual regression across PA, open road, tunnel and transitions; GFX-PARKING-01 — V6.8 layout accepted, later runtime regressions still to verify. Preserve render scale and approved tunnel/PA geometry. Further optimization requires measured bottlenecks.

## Maintenance rules
- Update this file in the same commit/package as every feature, fix or validation; add newly discovered unfinished work, retain stable task IDs and dependencies.
- Status: TODO, WIP, VERIFY (implemented but acceptance pending), BLOCKED, DONE. A passing build alone does not establish visual/audio acceptance.
- Record commit/test evidence and unresolved limitations when closing tasks. Never mark a task DONE merely because code was written.
- P0 = regression/stability; P1 = next playable improvements; P2 = subsequent refinement. Priorities are provisional.
- Preserve approved Audio Performance V6 baseline, original-model default, approved night sky and 1000 PS limit. Do not reintroduce removed vehicles. Keep experimental features reversible.
- For each development session: inspect current main and CI, implement coherent tasks, run available tests, update roadmap and subsystem docs, verify deployment when available. Report blockers rather than inventing results.

## Wangan viaduct — unified atlas

- GFX-VIADUCT-ATLAS-01 BLOCKED (legacy visual rejection; archived for optional reuse): three lossless WebP uploads present in main at 9ecd13e; full/compact atlas build, texture cap exemption, named UV registry and opt-in shared PBR binding implemented. Verified all three WebP Git blob IDs against the delivered files and all RGBA pixels against the supplied original PNGs (1536×1024); build pins verified SHA-256. PNG originals are not committed. Weld region binding, mip bleed, shader/GPU cost, CI and visual A/B acceptance remain pending. Procedural default and tunnel/road baselines retained. [Specification](docs/viaduct-atlas-spec.md).
- GFX-VIADUCT-GEOM-02 BLOCKED (legacy geometry rejected; rollback only): twin steel box girders, longitudinal fillet-weld geometry, web splice plates, bolt heads, stiffeners, elastomer bearing pads, bearing anchor bolts, chunk-end expansion seals, curved cylindrical drainage with vertical drops/clamps, and open U-section cable trays with supports are implemented. Unit tests and CI/build passed at `ea01e374`; browser visual acceptance (curves, chunk seams, clearances, moving camera, GPU cost) remains required before DONE.

## Wangan parking pilot and fixture alignment

- GFX-PARKING-01 VERIFY: opt-in `parkingArea=1` introduces one left parallel 480 m PA on open chunks 8–11, 3.5 m bypass, 16 marked bays, 100/120 m tapers, acoustic median, entrance sign, road-conforming geometry and camera/vehicle collision envelopes. Street poles and curve boards excluded from openings. Parking emitters reuse the fixed-size real-light bank. NPC parking routing/parked props, visual acceptance and FPS comparison remain pending. [Spec](docs/wangan-parking-area.md).
- GFX-FIXTURE-02 VERIFY: baseline c9bb1f3 CI #1406 and Alpha #1093 passed; diagnosed sunken wall/soffit geometry using different anchors from the real-light bank. Shared diffuser layout now drives both geometry and PointLight positioning; remove misregistered periodic cutting pools, retain low uniform fill, use 30 m local range and unchanged pool count. Regression tests added; GLB emitter audit: `Cube_Material_0` sits 3.30637 m inward and 7.33578 m above the pole base at 8 m model scale. Align procedural fallback, real sources and baked open-road pool centers to that calibration. Browser evaluation remains pending.

## Wangan urban cutting replacement

- GFX-CUTTING-01 VERIFY: V1/V2 visually rejected/partial; V3 `a924676` CI #1380 (214 tests) and Alpha #1067 passed. User screenshots 2026-12-28 accept overall sunken alignment and lighting direction; junction corrections requested (bridge/wall, parapet transitions, tunnel mouth). V4 removes local wall humps, embeds abutments into the constant-height wall and terrace, aligns the final 16 m Jersey transition with the tunnel shoulder, embeds the wall 0.20 m into the modern portal ring, and mounts gantry feet on wall crests. Retains approved tunnel interior, road geometry, lamp count, legacy flag; added closed-shell, actual soffit raycast, curb/profile and seam/budget regressions. V4 CI/deployment and visual/FPS acceptance pending.
- GFX-CUTTING-02 TODO: after V4 splice acceptance, refine concrete panel joints, cap/drain detail and materials; verify atlas UV scale, actual Low/Default/Cinematic frame times/draw calls, and city footing/terrain continuity. No new light or atlas budget without evidence. Evaluate acoustic zoning separately without changing approved DSP.

## Graphics revision — approved

- GFX-TEXTURE-01 VERIFY: prior 0409a66 CI #1389 and Alpha #1076 passed. Superseding matrix (Cinematic/Eco/Low): asphalt 256/256/128, environment 256/128/64, player/NPC 512/512/256. Profile-specific Wangan atlas sheets 768×512, 384×256, 192×128; preserve source and UVs. Apply to streamed, asynchronous, procedural, arena and mountain material textures, parked fleet and sky source. Build and runtime audit updated. cc647e8 Alpha #1077: 221/221 tests passed, atlas/asset pipeline completed (1687 checked, 298 resized), TypeScript failed TS2367 on redundant economy profile comparison. Remove redundant comparison without changing behavior; rerun CI/deployment. Visual/FPS acceptance pending.

- GFX-PROFILE-01 VERIFY: Eco enables Default postprocess and bokeh; Eco/Low use Default 18-light budget. CI and Alpha deployment passed at f31c7a5; visual acceptance pending.
- GFX-TEXTURE-01 WIP: independent player/NPC/environment runtime texture budgets (256/256/512 by profile); initial track and city material traversal added. Original files retained. Completed expressway chunks, streamed city chunks and asynchronously loaded street-light GLB now apply the environment budget. Explicit vehicle KTX2 overrides disabled until capped variants exist; oversized unsupported texture types emit warnings. Unsigned-byte RGBA DataTexture without custom mipmaps now uses channel-wise box filtering. Other data formats, cube textures, other world paths and runtime verification remain pending.
- GFX-FIXTURE-01 VERIFY: removed synthetic street lamp emissive markers on loaded GLB; tunnel housing extends to crown, diffuser and light position unchanged. Visual verification of actual GLB emitter alignment and housing fit pending.
- GFX-NAME-01 VERIFY: exactly three menu profiles, Eco/Low/Cinematic; missing and legacy quality values normalize to Cinematic, including benchmark labels. CI/deployment passed at ee27f7f.
- GFX-GLB-01 VERIFY: Cinematic forces original player and NPC source GLB, disables optimized player override and NPC economy materials; Eco/Low retain existing identical NPC LOD thresholds and player model selection. Original NPC calibration, player economy LOD coverage and visual/performance acceptance pending.

## Current sprint — V16.10

- VEH-STOCK-FD VERIFY: CI fix: MotorV8 finite-sample coverage includes all entries; distinct timbre assertion excludes catalog-only stock-fd until separate audio profile is explicitly approved.  register uploaded 2002 Mazda RX-7 Spirit R Type A in stock selector (13 stock / 8 custom). Generic provisional import defaults only; orientation, wheel binding, optics, physics, audio, optimization and attribution review deferred. No visual or driving acceptance yet.

- OPT-23 VERIFY: V16.8.2 user-approved visual baseline; proxy now default, original reversible via cityProxy=0. Final runtime QA pending.
- CITY-SIGN-01 VERIFY: nine approved short Japanese labels plus three existing phrases; six formats, shared instanced atlas, unchanged placement probability. Visual/GPU acceptance pending.
- CITY-ASSET-01 VERIFY: build-time geometry-only GLTFLoader extraction, shared envelope algorithm, compact JSON default in proxy mode with GLB fallback and cityAsset=0 reference. CI and runtime equivalence pending.
- CITY-LIGHT-01 VERIFY: optional cityLights=1 reduces sphere segments from 8x6 to 6x4, preserves radii/materials/placement; default unchanged pending visual and GPU acceptance.
- OPT-17 VERIFY: further exact shadow projection/hull optimization pending.

## Planned sprint — V17.0 NIHONGO RUSH / Visual Identity

User-approved specification; implementation pending completion of V16.x.
- UI-01 TODO: rename visible project branding to NIHONGO RUSH; preserve repository and existing URLs.
- UI-02 TODO: vertical sliding selector, three visible cards, four entries (Expressway Run, Arena Playground, Mountain Pass, locked); central active card.
- UI-03 TODO: reference-inspired muted graphite/olive background, condensed bold typography, solid first line and outlined second line, mission-specific English description.
- UI-04 TODO: static WebP previews captured from actual game locations; no parallel world rendering.
- UI-05 TODO: NIHONGO RUSH // INFO / SETTINGS / CREDITS navigation.
- UI-06 TODO: single wide PLAY button, locked entry cannot launch; preserve existing mission routing.
- UI-07 TODO: responsive layout, wheel/swipe/keyboard/gamepad, 250–350 ms slide, reduced-motion support.
- UI-08 TODO: lightweight HTML/CSS/TypeScript interface, no additional Three.js scene; measure startup and gameplay regression.
- UI-09 TODO: matching loading screen with mission preview, title, description and visual identity.
- UI-10 TODO: smooth menu-to-loading-to-gameplay transition, automatic start after readiness, no artificial delay.
- UI-11 TODO: actual asset/world/shader preparation progress; do not fabricate percentages.
- V17.1: interface acceptance and regression fixes. Preserve approved HUD, driving physics, world graphics and audio.

## Previous sprint — V16.8

- OPT-23 VERIFY: experimental bounds-derived city proxy (`cityProxy=1`), shared procedural window atlas, 12–36 triangles per building body, original placement and roof lights/neon retained. Original mode remains default. This is a silhouette approximation, not an exact facade bake. CI, visual comparison and runtime acceptance pending. Three-band vertex-derived envelope with conservative fallback implemented; unit tests added, not run. Next: source-derived facade baking, city chunk pooling, exact shadow optimization and gantry readback elimination.
- V16.7.1 diagnostic runs (anonymous vehicle profiles): 220.2 s / 48.36 FPS and 130.17 s / 47.16 FPS reported; different traffic and route coverage, not controlled A/B. QA-07 not accepted.

## Previous sprint — V16.7.1

- OPT-16 DONE (test scope): dual topology warmup, 157→157 programs, zero slow frames over 130 s, ready 26.43 s. [Evidence](docs/benchmarks/wangan-v16-4-4.md).
- OPT-17 VERIFY: exact hull sorted-order fast path, unchanged comparator and hull predicate.
- OPT-18 VERIFY: bounded rolling road cache, enabled after warmup with preloadWorld=1; 60 pinned segments, forward generation outside active range.
- V16.5 benchmark: [400 s / 15.23 km](docs/benchmarks/wangan-v16-5.md). Forward rolling cache verified (49 builds, no additional demand builds after startup, 60 pinned); shader count stable at 166. Full acceptance failed: 58.65 FPS, 9 slow frames, max 82.6 ms, shadow 5.46 ms, road max 64.5 ms. Prioritize generator-step/disposal timing and bounded work; reverse/reset pending. Shadow speedup unproven.
- OPT-20 VERIFY: asphalt vertex generation yields every eight rows; exact geometry and normals retained. Deferred eviction disposal with 0.5 ms cooperative budget. Lifetime max generator/disposal step and pending disposal counters. Remaining indivisible operations (normal calculation, merge, sign canvas, detail) require profiling; no hard real-time guarantee.
- V16.5.1 benchmark: [150 s](docs/benchmarks/wangan-v16-5-1.md). V16.5.1: 150.1677 s, 7.362 km, weighted FPS 59.4136, 9/15 passing, zero slow frames, max frame 49.8 ms, max road 48.3 ms, programs 157→157, scale 1. Ready 18.8012 s; CPU/GPU interval means 12.64/12.36 ms, shadow 5.23 ms, hull 2.80 ms. Pinned 60, rollingBuilds 2, runtimeBuilds 12 after first interval. Lifetime generator max 261.1 ms already present at ready; disposal max 0.1 ms, pending zero at samples. Runtime generator max masked by startup; separate counters and stage profiling needed. Test too short to validate long-distance eviction; uncontrolled comparison. Full acceptance pending.
- OPT-21 VERIFY: separate startup/runtime generator maxima at rolling activation; coarse stage maxima (last stage executed per generator step), typed asphalt buffers with unchanged vertex/index order and native normals. Normal calculation isolated by yield; merge and normals remain indivisible. No visual changes intended; benchmark pending.
- V16.5.2 benchmark: [190 s / 10.13 km](docs/benchmarks/wangan-v16-5-2.md). V16.5.2: bundle index-DRrv29Kd.js, 19 intervals, 10.133 km, 6 slow frames, max frame 149.1 ms, max road 51.4 ms, programs 157 stable, scale 1, ready 18.654 s. Runtime generator max 50.5 ms (gantry), startup 251.4 ms (gantry); normals 13.8 ms, vertices 0.7 ms, buffers 0.2 ms, disposal 0.1 ms, pending zero at samples. Rolling builds 17, demand builds 12 unchanged after first interval, pinned 60. Final interval FPS 54.17, CPU 17.48 ms, GPU 14.29 ms, submission 10.89 ms, shadow 5.44 ms. Stage labels cover entire generator steps, not isolated operations. Prioritize gantry substage profiling and exact sign resource reuse, incremental normals, frame pacing and shadow optimization. Full acceptance failed; test shorter than 300 s.
- OPT-22 VERIFY: V16.6 incremental indexed normal accumulation and normalization, preserving Three.js triangle order and Float32 accumulation; gantry canvas/text/readback/pixel/writeback/geometry split with cooperative yields. Unique KP and original pixel replacement retained. Individual canvas calls remain synchronous; texture/geometry cache and shadow work pending.
- V16.6 benchmark: [160 s / 6.32 km](docs/benchmarks/wangan-v16-6.md). V16.6 benchmark: bundle index-CgSXkWqS.js, 16 intervals ~160 s, max distance 6.320 km, weighted FPS ~55.72, 4/16 passing, 8 slow frames, max frame 266.6 ms, ready 14.328 s, programs 193 stable (previous run 157; cause unverified), scale 1. Startup gantryReadback 40 ms, normals 0.9 ms; runtime generator max 0.6 ms, normals 0.3 ms, max road 2.3 ms first interval then <=0.4 ms. Rolling builds zero, demand builds 11 stable, pinned 60. Final stationary interval max frame 266.6 ms despite max road 0.1 ms; cause unknown. Peak sampled calls 1049 and triangles 3.183M; GPU interval mean up to 17.72 ms. Prioritize canvas readback elimination/cache, investigate draw submission/geometry load and shader topology differences, long-frame attribution, exact shadow optimization. No long-distance rolling validation or full acceptance.
- OPT-19 VERIFY (V16.7 first package): optional frameTrace=1 previous-callback CPU snapshot and frame IDs for intervals >33.3 ms; separate QA-07 overrun count, legacy >50 ms count unchanged. V16.7 CI passed and runtime diagnostic records observed; QA-07 not accepted. V16.7.1 first package bounds detailed long-frame logs to nine initial records plus worst per interval; CI/runtime verification pending. V16.7.1 adds optional renderTrace=1 sampled actual renderer counter deltas by scene ancestry on the interval boundary frame; CI/runtime verification pending. GPU pass attribution, memory byte accounting, NPC material audit and exact shadow projection optimization remain TODO.
- QA-07 TODO: 300 s reference run, >=59.5 FPS, zero new shaders/slow frames, max frame <=33.3 ms, shadow CPU <=2 ms, scale 1. Repeat on UHD730 and MacBook; control cache and route.
- Approved scope: Wangan graphics, roughness, traffic, physics and HUD frozen; Playground shares driving reference with F2, Wangan without F2. Eight custom and twelve stock player entries; five NPC models, 19 variants. No exits/junctions or donor GLB barriers; historical tasks proposing these are blocked by user decision. Live reflection disabled in measured reference runs.

## Historical sprint — V14.5 (superseded)
- [ ] EXP-13 P0: Fix imported wheel node recognition, four-corner calibration, Vellfire eccentricity and caliper separation; verify all five NPCs.
- [ ] EXP-14 P1: Profile-conforming contact shadows for player and NPCs; localized road lamp and vehicle-light reflections.
- [ ] EXP-15 P1: Asphalt PBR microstructure, normal/roughness maps, wetness, tire wear and filtering.
- [ ] OPT-05 P0: Remaining startup shader variants, reflection warmup and cold/reload A/B. V14.4 observed 194→277 programs, 796 ms slow submission; nine subsequent 10 s windows had no >50 ms frames.
- [ ] EXP-16 VERIFY: V14.3 stable tunnel shell; stationary visual test still pending. Exact NPC lamp anchors/masks remain TODO.
- [ ] EXP-17 TODO: V15 continuous road geometry, after V14.5 acceptance; see docs/wangan-v15-road-geometry.md.

## P0 — stability and verification
- [ ] QA-01 VERIFY: Confirm current Expressway and audio builds/deployment; inspect failures and fix regressions. CI 50745529806 and Alpha 50745529612 failed: Elf fitted radius. Truck-specific radius limit adjusted; rerun pending.
- [ ] QA-02 TODO: Browser smoke tests across all eight player cars and three maps; steering, reverse, reset, camera modes, F2, audio unlock/mute, loading and cache updates.
- [ ] QA-03 TODO: Verify GT3 plate remains static while wheels spin; confirm regression test covers actual GLB hierarchy and all wheel orientations.
- [ ] QA-04 TODO: Audit active source, docs and assets for remnants of removed vehicle; do not rewrite history without approval.
- [ ] QA-05 TODO: Measure FPS, p95, 1% low, draw calls, triangles, GPU memory, load time and audio CPU on target hardware; compare traffic on/off, original/optimized and v7/v8.
- [ ] QA-06 TODO: Verify asset attribution and redistribution terms, especially AE86 noncommercial/share-alike and legacy audio assets, before broader release.

## P1 — Expressway Run / Living Wangan
- [ ] EXP-01 VERIFY: Existing endless highway, tunnel streaming, up to eight active NPC models, illuminated windows, signage and recycled lights; test chunk transitions, reset, long sessions and performance.
- [ ] EXP-02 TODO: Traffic following, safe gaps, variable speeds, braking, lane changes, overtaking and player avoidance; deterministic bounded spawn/recycle without visible teleport or overlaps.
- [ ] EXP-03 TODO: Player/NPC collision geometry, impulse response, damage-free recovery, brake lights and collision audio; fixed-step tests.
- [ ] EXP-04 TODO: Spatial NPC engine/road sounds, distance attenuation, Doppler, voice budget and tunnel integration (depends on EXP-02).
- [ ] EXP-05 TODO: Traffic density settings, varied vehicle silhouettes, wheel motion and vehicle LOD.
- [ ] EXP-06 TODO: Tunnel portals, continuous lighting, ceiling/camera obstruction, emergency niches, lane markings and reflectors.
- [ ] EXP-07 TODO: Roadside architecture, bridge supports, ground/water, port/industrial districts, skyline variety and Japanese directional signage.
- [ ] EXP-08 TODO: Junctions, ramps, multilevel interchanges and bridges; route-aware collision and navigation.
- [ ] EXP-09 TODO: Geometrically closed ring or explicit loop topology; preserve endless mode, decide route design before implementation.
- [ ] EXP-10 TODO: Batch lane dashes and repeated geometry, stable light pooling, chunk disposal and long-run memory regression.
- [ ] EXP-11 TODO: PBR road/concrete materials, dynamic reflections and lighting continuity; validate night readability.

## P1 — Audio Engine
- [ ] AUD-01 VERIFY: v8.0–8.3 synthesis, nine profiles, stems, runners, tire channels and tunnel convolution; listen in browser and check current CI.
- [ ] AUD-02 TODO: v8.4 independent in-game mixer for engine stems, turbo, tires, road, wind, transmission, effects, NPC and reverb; per-car presets, validated import/export, persistence and reset.
- [ ] AUD-03 TODO: v8.5 acoustic calibration against authorized references; firing order, rotary pulse model, manifold lengths, load/RPM spectra, exhaust/intake balance and transients; offline renders and listening acceptance.
- [ ] AUD-04 TODO: World-space source positions, camera listener, distance attenuation and optional HRTF; cockpit occlusion, tunnel transitions, arena and mountain acoustics.
- [ ] AUD-05 TODO: Independent noise sources for tires, wheelspin at low vehicle speed, surface transitions, spray, gearbox and turbo pressure behavior; improve limiter/backfire and impact dynamics.
- [ ] AUD-06 TODO: Audio graph lifecycle, mute/fallback behavior, clipping, DC, aliasing, sample-rate and CPU regression; compare v7/v8 before any default change.

## P1 — Fleet and physics
- [ ] CAR-05 BLOCKED: Historical removed-player fleet work; outside current approved eight-car scope. Do not restore without approval.
- [ ] EXP-12 VERIFY: Approved five-model traffic, 26 paint variants, 32% empty slots; pooled instances, shared geometry and exact material allowlists. Missing assets leave empty slots. Wheel animation, LOD, draw-call budget, paint visual verification and runtime validation remain.
- [ ] CAR-01 VERIFY: Eight-car integration, geometry, axes, mass, drivetrain, camera and 1000 PS limit; validate each car visually and dynamically.
- [ ] CAR-02 TODO: per-car emissive/headlight tests; separate exhaust outlets and flame origins; preserve approved 240SX.
- [ ] CAR-03 TODO: Per-car final drive, shift thresholds, inertia, brake balance, tire and suspension defaults; validate setup constraints and power/torque curves.
- [ ] CAR-04 TODO: AWD front/rear shaft behavior and torque distribution for R34; replace fixed split with calibrated model.
- [ ] PHY-01 TODO: Vehicle footprint-aware road barriers and collision tests; avoid body penetration.
- [ ] PHY-02 TODO: Suspension heave/unsprung response, bumps, per-car yaw inertia and load transfer; tune dry/wet handling without regressing approved drift feel.
- [ ] PHY-03 TODO: Cache power-scale and clutch limits outside fixed-step hot path; profile road projection.
- [ ] UI-01 TODO: Suppress driving keys while editing F2 controls; validate imported setup cross-field constraints.

## P2 — Mountain Pass and arena
- [ ] MAP-01 TODO: Continuous mountain terrain beyond ribbons, varied nonrepeating switchbacks, elevation and route-aware projection.
- [ ] MAP-02 TODO: Guardrails, roadside detail, terrain LOD and camera obstruction; long-run visual and physics validation.
- [ ] MAP-03 TODO: Arena PBR/reflection refinement, wet/dry visual consistency, water spray integration and parked-car collision; preserve approved night sky.
- [ ] MAP-04 TODO: Shared road surface visual/physics/audio consistency across all maps.

## P2 — Rendering, assets and infrastructure
- [ ] OPT-01 TODO: Measure optimized fleet size and visual quality; per-car body LOD, protected wheel/light geometry, material batching and texture deduplication.
- [ ] OPT-02 TODO: Validate optional KTX2 pipeline and fallback; avoid requesting nonexistent optimized variants.
- [ ] OPT-03 TODO: Benchmark streaming, adaptive resolution, GPU/CPU budgets and cache invalidation; keep original models default until accepted.
- [ ] OPT-04 TODO: Audit unused legacy assets, repository size and production payload; preserve licensed originals as needed.
- [ ] INF-01 TODO: Browser integration tests and repeatable performance/audio benchmark; document reproducible acceptance procedure.
- [ ] INF-02 TODO: Refresh stale subsystem docs and reconcile historical limitations with current implementation.
- [ ] INF-03 TODO: Evaluate gamepad/touch input and replay/telemetry as future scope, subject to user priorities.

## Completed baseline (implementation, not blanket acceptance)
- Fixed 120 Hz physics, four-wheel dynamics, F2 setup, historical thirteen-car selection, 1000 PS cap, three maps, night rendering, optional optimized assets, v7 audio and experimental v8.0–8.3.
- v8.2 CI #187 and Alpha #128 succeeded. Subsequent versions require their own verification.
- Living Wangan initial implementation: 67a6328. Audio v8.3: 618c67a.

## Change log
- 2026-12-21: Consolidated outstanding work and verification gates from development history and subsystem documentation. No gameplay changes in this roadmap commit. Backlog is a living inventory, not a claim of exhaustive source audit.

- [ ] CAR-05 / CI 50746407554: Elf rear axle armature applies an extra rotation/translation to already positioned wheel vertices; normalize rear wheel mesh transforms before fitting. Verify real geometry and browser skinning. Traffic probability test passed (78/79 total before fix).

- [ ] QA-01: CI 50746651208 / 50746651098 reached TypeScript build after Elf fix; remove extra closing brace in ExpresswayRoad.make. Full CI and deployment verification pending.

- [ ] EXP-03 / EXP-12 VERIFY: user reported four civilian NPCs reversed (AE86 correct), no contacts or lights. Traffic-only yaw correction, SAT player/NPC contacts at physics tick, visible front/rear markers and one nearest-NPC road spotlight implemented. Verify visual lamp placement, orientation, FPS and CI; reciprocal NPC dynamics, native lamp meshes and per-NPC lighting remain pending.

- [ ] EXP-12 / OPT-04 VERIFY: versioned GLB persistent cache, stale-version cleanup, single-flight traffic templates, skeleton-safe clones, bounded idle pool (2 per variant), uniform initial slot spacing, one recycle per update and spawn clearance. Paint exact allowlist unit tests added; actual GLB coverage and neutral base texture/color visual acceptance remain open. NPC following/overlap during motion, runtime memory and FPS soak test pending.

## V14.5.1 wheel fix — verification pending
Imported Object3D wheel pivots and suffixed spin names accepted; spin metadata persisted in GLB. Candidate clusters constrained by physical corner, four distinct corners required before attaching, largest candidate vertical bounds used as provisional hub Y/Z. No measured per-model hub fit or caliper separation yet. Rebuild NPC assets and verify four animated wheels per model, no wobble or body motion; invalid calibration must remain static rather than rotate incorrect geometry.

## V14.5.1a — targeted axle fit (VERIFY)
User visual acceptance: GTO, Impreza, Aristo rotate correctly; Altezza and Vellfire rotate with wobble. Altezza front wheels are pre-steered in source. Added referenced-vertex covariance axis estimation and oriented bounds center/radius for these two models only, neutralized fitted Altezza front steering, persisted axle metadata. Fit is heuristic, not circle regression; rejected fits retain prior behavior. Exact hub measurements, caliper separation, asset rebuild and 360-degree visual validation remain pending.

## V14.5.2 — asphalt microstructure (VERIFY)
V14.5.1a user visual acceptance: all five NPC models now rotate correctly across the two test rounds; caliper separation and automated geometry checks remain open. V14.5.2 adds deterministic 256² tileable normal and roughness textures, approximately 8 mm aggregate cell spacing, 0.5 m repeat, mipmaps, anisotropy 4 and dielectric metalness 0. Existing albedo retained. Default on; pbrAsphalt=0 restores previous material. Macro wetness, tire wear refinement and localized lighting remain pending. Compare identical route/camera with pbrAsphalt=0/1; inspect close-up and distant shimmer, GPU and startup timings. No CI or visual acceptance yet.

## V14.5.3a — anchored lamps and contact decals (VERIFY)
User accepted V14.5.2 asphalt; reported persistent moving left light pool and missing player shadow. Default zone lighting now selects two fixed lamp positions matching road fixture spacing; distance fade, but nearest-pair switches can still pop. Contact decals double-sided, raised to 0.10 m, enlarged, render order 5; active NPC slots 40+ rebuilt each frame. Planar tangent approximation remains, not full profile-conforming mesh. No global shadow maps. Widths approximate. Localized wet reflections and vehicle light projections pending. CI and visual acceptance pending.

## V14.5.3b — hybrid shadow diagnostic (VERIFY)
V14.5.3a visual rejection: missing shadows and late lamp activation. New rounded rectangular opacity texture, width multiplier 2.2, length 1.45, corrected pitch sign, magenta contactShadowDebug=1, up to two approximate directional decals per vehicle using active lamp positions. Six dynamic lamps instead of two, range 48 m, distance fade 32–64 m. Still planar decals and approximate vehicle dimensions; no static 160–240 m lighting, no exact silhouettes or seamless lamp reassignment. GPU cost may increase; CI and visual tests pending.

## V14.5.3c — geometry-derived shadow prototype (VERIFY)
V14.5.3b debug screenshots confirm player/NPC decals visible but oversized and independent. New default Wangan batch uses cached root-local sampled mesh vertices (max 1024 per root), convex hull of vertical and lamp projections, one dynamic vertex-color mesh, max 65536 vertices. Frame-time EMA adjusts directional count 0–2 every 60 frames; player retains at least one candidate. Debug magenta contact/cyan cast; geometryShadows=0 legacy. Convex hull is not exact silhouette, cached wheels do not articulate, hard edges and overlapping alpha remain; road height sampled at hull vertices only. Static far lighting pending. CI and runtime performance unverified.

## V14.5.3d — unified vehicle shadow mask (VERIFY)
PR42 remains open; extend it rather than stack a dependent PR. Per-vehicle contact and light-projected convex contours are rasterized into scanline coverage with max alpha, emitted as non-overlapping runs in the existing batch. Player grid 0.10 m; NPC 0.14/0.24 m depending on adaptive budget, bounded 256x256 and 65536 batch vertices. Unified magenta debug. No double alpha within a vehicle; overlap between vehicles remains. Grid edges, convex approximation, hard alpha transitions, CPU cost and buffer exhaustion need validation. Static distant lighting pending. CI/runtime unverified.

## V14.5.4 — shadow smoothing and camera corridor (VERIFY)
User confirms unified shadows work. Filter combined max-alpha mask with separable tent and linear texture filtering, 512x512 RGBA atlas, 16 slots, player 128px, NPC 96/64px adaptive, road grid <=1.5m nominal, one batch. Camera boom sampled every 0.25m against road corridor, lateral margin .45m, tunnel ceiling 5.25m, all modes, cameraCollision=0 A/B. Existing arena raycast retained. Corridor is conservative analytic approximation, not arbitrary mesh or NPC collision; invalid anchor and near-plane clipping require tests. Atlas upload and CPU filter cost unmeasured; CI/runtime pending. Continuous distant road lighting remains pending.

### Wangan canonical environment and camera
User-approved city GLB `super_low-poly_background_buildings.glb` is the sole Wangan building source, default enabled; procedural box buildings removed from ExpresswayRoad, no fallback on asset failure. City base offset -5m, partial recognized templates accepted. Canonical Wangan camera: RaceCamera mode 3 default, free lag enabled by default independently of cinematic, existing pullback and speed lens retained, corridor protection enabled; hood mode 4 adds subtle speed-dependent vibration. User designates this camera family as reference for Wangan; new collision and vibration changes require runtime regression testing. Legacy freeCamera=0 and cameraCollision=0 remain diagnostic switches. CI and asset visibility pending verification.

### Continuous lighting and performance audit (VERIFY)
Open road asphalt uses persistent emissive lamp footprints at 40m spacing, streamed with road chunks; tunnel baked lighting retained. Six dynamic lights remain, forward-biased selection, 64m range, lamp-local zone color. Pool reassignment still possible; baked footprints are not physical reflections. continuousLighting=0 disables new behavior. perfTrace adds meanShadowCpuMs/maxShadowCpuMs and last reflectionCaptureMs. Compare 120s after warmup on identical route/car/resolution with full features, shadows off, live reflection off, continuous lighting off, camera collision off; record cold startup separately. Targets 59.5fps+, 1% low >=50, P95 <=18ms, P99 <=22ms, no >50ms frames. Runtime and CI not verified.

### V14.5.5a — FULL shader pipeline stabilization (VERIFY)
FULL is the sole acceptance configuration; STANDARD/MINIMAL deferred. Benchmark showed 208→331 programs, 9.89s render stall, reflection capture 1.83s, 100% scale. Warm actual cube/HDR/postprocess targets and sample four road zones with relocated car/camera and zone lighting. No quality reductions. Startup may increase; runtime compilation not guaranteed eliminated, NPC variants and program eviction remain to investigate. Incremental cube capture is next. CI/runtime pending.

### V14.5.5b — Shadow Atlas CPU optimization (VERIFY)
FULL benchmark: mean shadow CPU per interval 2.75–9.50ms, peak 17.3ms. Reuse world/projected vertex buffers, initialize invariant colors once, sample unique road grid vertices rather than each triangle corner, upload only used position/UV ranges. Preserve existing mask resolution, filtering, alpha union and adaptive budget. Full RGBA atlas upload and hull sorting remain. Target mean <=1.5ms, peak <=3ms, not measured yet. Next: incremental reflection capture and residual shader stalls. FULL only; STANDARD/MINIMAL deferred.

### V14.5.5c — Incremental reflections (VERIFY)
User confirms PBR asphalt visible; preserve material. FULL only. Runtime cube capture uses one face per frame, fixed probe origin per cycle, two 64px HalfFloat cube targets, publish only after six faces with mipmaps and PMREM refresh. Startup warmup remains synchronous. Log face count, pending face, cycle CPU time and graphics configuration (flags, not material validation). Tradeoffs: additional cube memory, temporal mismatch between faces, final PMREM cost; residual shader stalls not solved. CI and runtime pending.

### V14.5.5c-hotfix — Restore FULL baseline (VERIFY)
V14.5.5c failed runtime acceptance: 1/14 passing intervals, worst frame 3917.3ms, GPU interval mean up to 32.33ms. Restore V14.5.5b single-target synchronous CubeCamera capture, retain FULL configuration and cycle telemetry; reflectionCaptureMode=synchronous, facesRendered counts six per completed capture including warmup, pendingFace=-1. No quality changes. Root cause unconfirmed; differing scene complexity and cache state preclude controlled attribution. CI and 120s FULL benchmark required before further optimization.

### V14.5.5d — Frame Pacing (VERIFY)
Hotfix restored GPU interval means 8.87–8.95ms and three fully passing 10s intervals; 50s sample incomplete, worst frame 3166.9ms, +49 programs in a slow render. Preserve synchronous FULL reflections. Warm representative painted NPC materials through HDR/cube pipeline and execute actual zone render passes before gameplay. Slow-render telemetry separates current-frame reflection CPU and net program growth from main pipeline, rather than relying on stale last-capture timing. Program counts are net changes, not exact compilation timings. Extra startup cost possible; no guarantee all variants are covered. CI and 120s FULL benchmark pending; shadow CPU optimization and V15 deferred.

### V14.5.5e — Shadow CPU Optimization (VERIFY)
V14.5.5d: 160s FULL, six passing windows, shadow peak 18ms, final CPU 24.03ms. Replace all-edge-per-row scanning with edge row ranges and reusable intersection buffers; preserve exact intersection predicate, coverage, max union, tent filter, atlas format/resolution, existing adaptive budget and road mesh. Remove temporary flattened bounds arrays. Report mean projection/raster/filter/mesh CPU stages. Full atlas upload unchanged; no quality reductions. CI, visual comparison and 120s FULL benchmark pending. Target shadow mean <=1.5ms, peak <=3ms, not guaranteed. V15 deferred.

### V14.5.5e.1 — Geometry Projection (BASELINE)
V14.5.5e benchmark: 110s, 8/11 passing, projection dominates shadow CPU. Reuse monotone-chain sort/chain/output workspaces and mask records; skip projections below existing alpha threshold and beyond existing atlas capacity; reuse updated root matrix for center. Preserve all sampled vertices, exact projection formula, hull predicate, mask resolution and filter. Transform and hull substage telemetry added; projection also includes light selection and bounds. No cross-instance proxy sharing or approximate hull caching. CI, contour equivalence and 180s FULL runtime pending. Target projection <=1ms, not measured. V15 deferred.

### Frozen Wangan FULL baseline — 2026-12-22
Canonical runtime baseline: V14.5.5e.1, PR #50, commit 8fbc645a4d9fda160599995e3e4eb47932480d4e, branch `baseline/wangan-v14-5-5e-1`, bundle `index-DH08fH6Z.js`. User requested freeze. Runtime: 17 intervals (~170s), 16 consecutive passing intervals (~160s), three slow frames in first interval only, 733.4ms worst frame, +52 main-pipeline programs, GPU interval means 8.81–9.94ms, scale 1, physics ~120Hz after first interval. All FULL flags true, synchronous reflections. Preserve visual systems and existing adaptive shadow budget. This is a stable gameplay baseline, not full acceptance: 180s test and visual equivalence pending; shadow CPU target unmet, startup shader stall and favicon 404 remain. Defer V14.5.5e.2 convex hull and V14.5.5f submission optimization to technical backlog; V15 requires separate scope approval. No runtime changes in this freeze.

### V15.1a — Shared cross section and graph foundation (VERIFY)
User approved V15 including rare junctions, topology-linked 3/2 lane transitions, purposeful sustained curves (no gratuitous zigzags), worn red anti-skid surface, advance warnings, red-white chevrons, banking, hatched shoulders and anticipatory NPC braking. Shared 3.25m lanes, .925m shoulders, .15m markings and 11.6m deck; traffic centers and render/strip markings aligned. Added pure 2/3-lane taper and directed segment/link validation helpers with unit tests. Runtime remains single three-lane legacy profile: no active branches, lane transitions or alignment reconstruction yet; these require coordinated physics, traffic, camera and streaming migration. FULL baseline untouched. CI and runtime verification pending.

### V15 — Expanded road reconstruction scope (PLANNED)
See docs/wangan-v15-road-geometry.md: realistic pavement and markings, shoulders, swept barriers, deterministic endless road graph, selectable exits, multi-level junctions and topology-aware signs. Prototype diverge/rejoin before complex interchanges; preserve frozen FULL baseline. Runtime implementation pending.

### Variable lane count and rare mainline curves
Support 3-to-2 and 2-to-3 mainline lane transitions with continuous width tapers, lane connectivity, advance signs and worn merge arrows; NPCs anticipate exit-only lanes and yield, with no teleportation. Road surface, collision, camera, shadows, barriers and shoulders follow local cross-section. Include occasional sustained high-curvature mainline bends inspired by the latest user photo: smooth curvature/grade transitions, localized red anti-skid material, chevrons, advance curve warnings, reflectors and hatched shoulders where appropriate. Mainline remains predominantly fast and flowing; complex exits and multi-level interchanges are rare, deterministic and spaced apart. Frequency and radii to be tuned during prototype, not regulatory claims. Validate both lane transitions and bends at representative speeds, including NPC merges and FULL performance. No runtime changes in this planning PR.

### Lane topology and alignment correction (user requirement)
Mandatory invariant, without exceptions: 3-to-2 only when the removed lane physically diverges into a connected onward exit; 2-to-3 after an entering lane joins, or after an exit where the downstream layout warrants widening. Do not generate arbitrary periodic lane drops/additions independent of junctions. Keep lane continuity and taper geometry consistent with actual connections. Mainline alignment uses long straights and purposeful single-direction sustained curves with smooth curvature transitions; no decorative alternating S-curves, repetitive sinusoidal zigzags or gratuitous bends. Curves must be justified by route alignment, urban obstacles, elevation or junction geometry. Rare complex exits remain rare. Supersedes any earlier independent lane-change interval or zigzag illustration.

- V16.7.1 OPT-19 VERIFY: optional gpuPassTrace=1 labels asynchronous queries for scene, blur, bokeh, composite and reflection instead of whole-frame timing; renderTrace adds static NPC template geometry audit. CI/runtime pending; no model or shader changes.

- OPT-23 VERIFY (V16.8.1): user rejected proxy brightness; darken facade atlas and replace constant unlit body shading with non-emissive light-reactive material. Preserve original default, geometry, roof lights and signs. Visual and performance regression pending.

- OPT-23 VERIFY (V16.8.2): user reports windows lost after night correction. Preserve dark facade, restore neutral window contrast and separate roughness atlas (matte walls, smoother glass), no new geometry or emissive windows. Visual and GPU regression pending.

- CITY-SIGN-01 VERIFY (V16.9.1): user requests larger signs; proxy short labels +300% (4x linear dimensions), legacy long phrases +20% (1.2x), applied after roof width fit. Original mode unchanged. Larger overhang and visibility require visual acceptance; no new material or geometry topology.

- CITY-BASELINE-01 APPROVED / VERIFY: user approves Super Low Poly City V2 as sole Wangan visual baseline and authorizes removal of original city GLB and legacy display mode. Export exact eight-template manifest from CI, commit it, then remove source GLB and build/runtime dependencies in a subsequent atomic change. Historical attribution requirement superseded by owner's authorization in V17.0.8. Compact lights remain optional pending visual acceptance. Control benchmark: 140 s, 13/14 intervals pass, 17 frames >33.3 ms, 2 >50 ms, max 166.1 ms, 151 stable programs, scale 1; QA-07 remains open.

- CITY-BASELINE-01 VERIFY (V16.10.1): exact eight-template manifest exported by successful CI 51406085090 is checked in; original GLB, generator and runtime legacy city mode removed. Visual parity and new CI pending. Compact lights remain optional.

- V16.11 SHADOW-CPU-01 VERIFY: bounded stable insertion repair of temporal hull order with native-sort fallback, and clear only active atlas scratch rows. Preserve projection, sampled vertices, hull predicate, resolution, alpha, adaptive budget and full texture upload. Default enabled; shadowOptimize=0 restores previous path. Unit test compares stable ordering including fallback and ties. Target <=2 ms shadow CPU versus 4.80 ms control; runtime and CI pending. Main CI passed; separate Engine Sim WASM probe failed, unrelated cause not investigated. CITY-BASELINE-01 removal confirmed in main 14d1f1a; deployment/visual parity pending.

- AUDIO-WASM-01 DEFERRED: Engine Sim WASM probe manual-only (workflow_dispatch); automatic main push trigger removed by user approval. Duplicate symbols constants::pi, R, root_2, e observed in run 51410061683. No audio runtime or regular CI test changes. Re-enable automatic probe after upstream linkage correction and successful manual validation.

- V16.11.1 QA-07 / SHADOW-CPU-01 VERIFY: log actual shadowOptimize flag in configuration and benchmark; record fullscreenchange, resize and visibilitychange with monotonic time/frame ID and viewport state; report event counts since previous emitted interval and long frames within 1s after latest event. Correlation only, no exclusion or causal attribution. Existing hidden-tab reset behavior unchanged. User reported fullscreen exit at end of 80s run (7/8 intervals pass, first 70s no >33.3ms, max 99ms overall); A/B flag unknown. Main CI and deployment successful at 83c6aa0. 300s controlled A/B pending.

- V16.12 GANTRY-01..05 VERIFY: optional gantryComposite=1 draws existing sign_green texture before original border/text/KP/arrow, bypassing legacy readback/pixel replacement/writeback. Default legacy retained pending visual acceptance (antialiased edges may differ). No geometry/material/resolution changes. Runtime and rolling cache benchmark pending; QA-07 remains open. V16.11 tested, isolated A/B deferred until final acceptance.

- V16.12 GANTRY-01..03 APPROVED: user accepted visual candidate and default promotion. Main 6cb0ca9 CI and Alpha deployment passed. test(2).log: gantryComposite=true, 80.083s/4797 frames, 59.90 FPS, first six intervals no long frames, startup generator max 5ms, runtime max 0.6ms, no gantryReadback/Pixels/Writeback recorded, ready 11.016s, 172 stable programs, scale 1. Two long frames adjacent to browser events; causality unproven. Default direct composition; gantryComposite=0 retains legacy. GANTRY-04/05 and QA-07 remain VERIFY (rolling generation, dedicated regression coverage, 300s, shadow budget). V17.0 UI-01..11 next; approved menu/loading scope unchanged.

- V17.0 UI-01/02/03/05/06/07/08/09/10/11 IMPLEMENTED PARTIAL / VERIFY: DOM mission menu, four entries with locked route, original vehicle selection and direct URLs, settings/audio, info/credits, keyboard/wheel/swipe, matching loading identity and existing stage progress. UI-04 real gameplay WebP previews pending (no screenshots in repository); placeholder film strips explicitly temporary. Gamepad, true sliding animation, complete attribution panel and browser visual acceptance pending. Existing stage percentages are weighted milestones, not byte progress. No world/physics/HUD changes. Main e63c05d CI queued/deployment in progress at inspection.

- V17.0.1 UI-03/UI-09 APPROVED DESIGN / VERIFY: user replaces olive palette with realistic black matte asphalt for menu and loading. Reuse existing Wangan asphalt albedo WebP through static CSS dark vignette; neutral controls, warm-white typography, no road material changes or additional asset. Actual appearance/browser validation pending. UI-04 screenshots, full slide motion and gamepad remain open. Main a383f0f CI and deployment queued at inspection.

- V17.0.3 UI-04/UI-09 VERIFY: user-uploaded cinematic artwork (not verified engine screenshots), expressway/arena/mountain WebP confirmed in main 101ebb8, total 294090 bytes. Shared preview mapping for menu and loading, relative Vite base, locked placeholder retained. No capture mode or gameplay changes. PR71 carousel not present in inspected main; preserve as separate pending package and reconcile on merge. CI in progress, deployment pending at inspection; browser acceptance pending.

- V17.0.4 UI-03/UI-06/UI-07 VERIFY: approved graphite native vehicle select, dark options, custom chevron, solid warm-white PLAY with same heading font and responsive oversized text, hover inversion, visible focus and disabled LOCKED. CSS only; native picker appearance may vary by OS. Main 101ebb8 CI success, deployment pending; PR71/72 not present at inspection, reconcile append-only CSS/docs changes when merging. Browser acceptance pending.

V17.0.4 refinement: heading font stack, weight 900 and uppercase for vehicle label, selected value and native options; OS picker may override styling. Reconciled with main c92b1b4 including artwork. CI not yet reported for inspected main.

- V17.0.2 UI-02/UI-07 VERIFY: five-slot cyclic reel with three visible, 280ms vertical translation, reduced-motion bypass, standard gamepad D-pad/left stick and A/B, document keyboard selection. UI-04 actual gameplay previews still pending capture; no fabricated screenshots. Repository renamed nihongo-rush; Vite relative base confirmed, full rename audit pending. Main 71cc721 CI/deployment in progress at inspection. Browser/controller verification pending.

PR71 reconciliation: merged main c92b1b4 artwork mapping into five-slot carousel, retained artwork loading identity and both test sets. Main CI success; combined CI and browser/gamepad acceptance pending. PR73 remains separate.

PR71 second reconciliation: main cc22688 includes V17.0.4 controls; retain all control CSS and carousel additions. Main CI success, combined CI pending.

- V17.0.5 UI-03/UI-05/UI-07/UI-10 VERIFY: shared heading typography, asphalt dialogs, animated modal open/close/backdrop, quality disclosure dropdown with native keyboard activation, monochrome audio checkbox, mission text motion, button press, loading entrance without delaying navigation. Native vehicle picker unchanged; full cross-document transition and animated vehicle picker deferred. Browser/gamepad/accessibility acceptance pending; main de06f3c CI running at inspection.

- V17.0.6 UI-05/UI-06/UI-07/UI-10 VERIFY: replace native vehicle select with shared disclosure style, full catalog labels, keyboard arrows/Escape, click selection, preserve selected ID and URL flags. Cross-document View Transition progressive enhancement for same-origin menu→loading, 300ms shared mission artwork; unsupported browsers retain normal navigation/loading entrance, no artificial wait. Main 69f7352 CI running at inspection; browser/controller and cross-document verification pending.

- UI-04 VERIFY: user reports missing card artwork despite all three WebP assets present in main. Resolve runtime CSS custom-property URLs against document.baseURI rather than relative bundled stylesheet location; regression test project subpath. Browser confirmation pending.

- V17.0.6 UI-04/UI-05 VERIFY: user reports missing card artwork; existing three WebP blobs confirmed on main. PR75 resolves artwork URLs against document.baseURI (relative Vite base), with regression test. Navigation buttons share PLAY palette and typeface, existing padding and font size retained. Browser rendering and deployment verification pending.

- V17.0.7 UI-03/UI-04: user approved V17 interface visual baseline and locked artwork; continuous 1px card/loading frames replace perforation. Locked route remains unavailable. VERIFY: upload locked.webp and verify deployment; QA-07 and DOC-BRAND-01 remain open. Main cedae33 CI and Alpha successful.

- V17.0.8 UI-01/UI-05 VERIFY: user-approved single-line filled NIHONGO / outlined RUSH header wordmark; remove city-specific credit from menu, remove obsolete city attribution on owner's authorization. V17.0.7 visual baseline otherwise frozen; main 0267a63 CI and Alpha successful.

- V17.0.8 UI-02: remove visible arrow controls and SELECT MISSION label at user request; retain card click, wheel, swipe, keyboard and gamepad navigation. VERIFY in browser.

- CITY-BASELINE-01 / V17.0.8: owner confirms rights to current city geometry and authorizes removal of obsolete city credits. Remove unused source extraction and envelope generation; validate manifest only. Approved manifest, facade, placement and lights unchanged. VERIFY CI; historical benchmark records preserved.

- V18.0 SHADOW-08/09/10 VERIFY: separate atlas gutter writes from interior filter loop, preserve Float32 intermediates and rounding, skip texture upload on empty shadow frames. Reference path retained via shadowOptimize=0. Byte parity tests at 64/96/128; CI and runtime pending. SHADOW-06/07 and full QA-07 remain open. V17.0.8 UI approved/frozen.

- V18.1 SHADOW-06/07/10 VERIFY: reuse hull comparator/cross functions, refresh only cached contact contour vertices on exact linear-transform cache hits, retain full refresh on misses and rollback. Temporal hull coordinate parity test across 40 projections. No change to point-light projection, raster resolution or budget. CI/runtime pending; QA-07 and DOC-BRAND-01 open.

- V18.2 SHADOW-12 VERIFY: conservative inscribed quadrilateral interior rejection before hull sorting, unchanged boundary predicate, fallback for degenerate quadrilateral, reference shadowOptimize=0. SHADER-01 VERIFY: extend non-preloaded expressway warmup to observed late-variant positions, shaderWarmup=0 rollback. This is a coverage attempt, not proven shader elimination; QA-07 pending. Final optimization package before acceptance; no further speculative micro-optimization.

## V18.3 — Frozen system baseline
Owner decision: end experimental optimization. Restore V18.1 runtime behavior from 9cd554cf2b24f18fa8f0d47efa9a9a679cf33e3f (revert V18.2 hull candidate rejection and extended shader warmup). Retain approved visual assets, UI, audio, physics, road and traffic. Shared system baseline applies to all levels without overriding level-specific settings. Wangan measurements support a practical baseline choice, not controlled cross-level acceptance. SHADOW-12 and SHADER-01 deferred; QA-07 remains open, non-blocking for content development. No further speculative optimization; reopen only for critical defects or release acceptance. V18.3 implementation and CI verification pending.

## VEH-FD-01 — Spirit R Type A integration (VERIFY)
Asset JSON audit: 29 materials; painted mirrors, spoiler and headlight covers use mazdaM_CarPaint_Max_018, main paint variant mazdaM_CarPaintNormal_Max1. Match paint parameters, preserve mirror glass and trim. Original rim main linear RGB .194132 each, metallic .796955, roughness .400763; retain dark metallic finish, no unverified factory recolor. Tire texture retained, rubber metallic 0 roughness .85. Correct yaw by PI before wheel calibration. Bind exact clear front and red rear lens meshes, exclude painted covers and reflectors; brake response via existing rear material update. Visual verification of lamp positions, pop-up geometry and wheel finish pending. No changes to other cars or frozen engine.

## VEH-LIGHT-01 / VEH-POPUP-01 (VERIFY / OPEN)
L toggles player front beams, bound emissive front materials and rear running lights; default enabled, brake independent. GLB audit: all six assets have zero animation clips. Spirit R separate L/R five-part assemblies with common per-side transforms; NSX-R separate L/R groups and rotated parent transforms; custom AE86 SK_Light_F group six parts, side split not verified; 240SX/180SX two named headlight meshes, independent pivots not verified; stock AE86 no explicit headlight node names, MAT_Lights materials require geometry audit. Mechanical motion remains OPEN pending pivot and geometry calibration; no arbitrary rotation or claim of open default geometry. Existing frozen system retained.

## CTRL-01 / CTRL-02 (VERIFY)
R recovers in place, preserving x/z/yaw and resetting drivetrain, suspension, wheel dynamics and interpolation; no route restart or frame clock reset. Q runtime economy toggle removed; initial quality profile unchanged. HUD replaces Q with L LIGHTS, R RECOVER and current branding. Mechanical popup calibration remains open.

## V18.4 / VEH-POPUP-01 — FD first implementation (VERIFY)
Spirit R uses ten source transform nodes, validated as two five-part assemblies with shared local origins. Candidate open angle -60 degrees about source X; 700 ms smoothstep, initial open, beams bound at open pose and enabled only when fully open. No source GLB edits. Visual calibration required; remaining five models OPEN. No engine optimization.

## V18.4.1 / VEH-POPUP-01 (VERIFY)
Extend source-node popup controller to NSX-R (existing open 24.5-degree transforms), custom AE86 (six shared meshes), 240SX and 180SX (misc_a group). Candidate common-axis pivots and angles require visual validation; protect moving descendants from rigid batching. Shared-mesh front anchors approximate paired positions. Stock GT-Apex remains OPEN: generic Object_50/Object_63 lamp geometry identified, moving covers not isolated. No GLB edits or engine optimization.

## V18.5 / CTRL-03 / PHYS-REV-01 (VERIFY)
R recovers 75 m behind current route projection, centered and tangent-aligned; arena origin fallback. Reverse uses S/brake near standstill, W/throttle brakes reverse, capped 25 km/h; isolated low-speed kinematic branch shared by both physics paths, signed wheel rotation and R HUD. Traffic-safe recovery remains OPEN; reverse lamps and dedicated reverse audio OUT OF SCOPE; no forward tuning changes. VEH-FD-02 remains OPEN: rear lens, cabin red elements and panel seams require material audit. Savanna FC3S joins popup audit alongside GT-Apex.

## V18.5.1 / VEH-FD-02 (VERIFY)
Preserve source tint and opacity on non-headlight clear lenses, including rear outer cover; red inner lens opacity .45 and roughness .18 candidate. FD black plastic trim only: metalness 0, roughness at least .55; original paint unchanged. Source interior materials have no emissive factor; red cabin elements remain OPEN pending texture/visual audit. Reverse lamps and dedicated reverse audio explicitly OUT OF SCOPE by owner decision. FC3S and GT-Apex popup geometry remains OPEN.

## V18.5.2 / VEH-FD-02 (VERIFY)
Owner reports red reflective artifacts near headrests/doors persist with L off. Candidate dielectric calibration for three exact FD interior material names: metalness 0, roughness >= .8, remove metalness map only; preserve base color textures, chrome, geometry and global lighting. Exact offending mesh not established; visual comparison required. Regression test added. FC3S/GT-Apex popup audit remains OPEN.

## V18.5.3 / VEH-FD-02 (VERIFY)
Owner confirmed seat-related artifact in rear view. Candidate depth fix scoped to Interior5_Mesh_007 with exact Interior_Max1 material: alpha cutout .5 rather than BLEND, depth write/test enabled, double-sided. Shared atlas and original color retained; doors and glass unaffected by this depth change. Exact seat submesh and atlas alpha distribution not verified; visual acceptance required. Combined with pending V18.5.2 PR87 rather than conflicting PR.

## V18.5.4 / VEH-FD-02 (VERIFY panel gaps)
Owner visual acceptance: seat artifacts resolved by V18.5.3; rear lamp glass corrected by V18.5.1. Freeze both. White panel gaps persist. Source audit: Engine_Max1 BLEND, metalness .7055, roughness .419; used on inner front fender strips and chassis. Window surround material metalness .7177, roughness 0. Candidate: exact inner fender/chassis engine meshes use alpha cutout .5, depth write/test, metalness 0 and roughness >= .75; exact window surround dielectric roughness .8. Exterior paint, seats, lamp glass and global lighting unchanged. Actual gap cause and alpha distribution not yet confirmed; visual acceptance pending. Regression test added.

## V18.6 / QA-SUITE-01 — Test suite cleanup (VERIFY)
Owner approved removal of 11 test files following the suite audit, except audio: src/world/JunctionAlignment.test.ts, src/world/JunctionDeck.test.ts, src/world/JunctionFurniture.test.ts, src/world/JunctionMeshData.test.ts, src/world/JunctionStripData.test.ts, src/world/RoadGraph.test.ts, tests/VehicleLod.test.ts, tests/VehicleTexturePool.test.ts, tests/OptimizeBody.test.ts, tests/CabinVisibility.test.ts, tests/RealFleetGeometry.test.ts. All audio tests including MotorV8 and FleetLimiter remain mandatory. Expected 41 of 52 test files remain on this base. Runtime code, asset audits, build and CI commands unchanged. Removed tests remain recoverable from Git history. QA-07 remains nonblocking; comparative optimization runs are deferred. CI and timing verification pending.

## V18.6.1 / QA-SUITE-02 (VERIFY)
Baseline main CI: 52 files / 141 tests, Vitest 14.27s, MotorV8 13.386s, ShadowTile 5.553s. Optimize test harness only: MotorV8 reuses cleared output buffers and parameters, caches redline and checks every sample directly; ShadowTile compares all atlas bytes with native Buffer.compare; SpatialAudio retains independent impulse generation and exact element comparison; PowerLimit retains every RPM check with direct failure. No runtime changes or reduced audio coverage. CI comparison pending. npm cache and worker tuning deferred until isolated timing is available.

## V18.6.2 / QA-SUITE-03 (VERIFY)
Owner supersedes earlier audio-test retention decision: remove audio test files introduced before 2026-12-23 UTC. Git history identifies all five audio-specific files as introduced 2026-12-21: tests/MotorV8.test.ts, tests/Synthesis.test.ts, tests/EngineBank.test.ts, tests/SpatialAudio.test.ts, tests/FleetLimiter.test.ts. EngineProfile and PowerLimit retained because they validate mechanical engine output, not audio. 36 test files expected; audio runtime unchanged. Removed tests recoverable in Git history. V18.6.1 ShadowTile and PowerLimit optimizations retained; removed audio harness optimizations superseded. CI pending.

## V19.0 / TUNNEL-01 (VERIFY)
Owner-approved tunnel redesign candidate: default TunnelV2, rollback tunnelV2=0. Existing 160 m chunks, road width, 480 m tunnel cadence, traffic and physics unchanged. New 7.15 m crown, curved shoulders, panel/concrete textures, portal rings, instanced static fans, cabinets, cable runs and neutral LED fixtures. No additional dynamic lights or external assets. Visual acceptance, portal clearance and performance verification pending; frozen V18.6.2 legacy tunnel remains reversible. References: https://www.e-nexco.co.jp/en/activity/word_data/wording/tunnel/ and https://www.shutoko.jp/ss/shutoeco/en/kankyo/teitanso.html . Not a replica of a real tunnel.

### V19.0.1 / TUNNEL-01
Fix CI TS2345 by explicitly accepting BufferGeometry for instanced engineering elements. Texture budget target: 1024² shared concrete and lining, 512² engineering materials; Tokyo urban expressway aesthetic, no additional dynamic lights. Generated texture assets and visual acceptance pending.

## V19.1 / TUNNEL-02 (VERIFY)
Shared deterministic Tokyo-inspired lining and concrete albedo 1024², relief 512², exit sign 512×256. Bump maps instead of separate normal/roughness maps; scalar roughness retained. Approx. 14 MiB RGBA texture storage including mipmaps, no external texture downloads. Correct side-facing exit sign plane and dispose shared resources. Procedural materials are not image-generated photographic assets; visual and GPU validation pending.

## V19.2 / TUNNEL-03 (VERIFY)
Add shared 512² procedural metal albedo, deepened portal collars with inner and outer returns, closed lower shell edges, fan mounting plates and static camera-like housings. Extend tunnel gantry suspension to new crown height; legacy height preserved with tunnelV2=0. No new dynamic lights or external assets. Portal approaches/retaining walls and visual lighting calibration remain pending. Main V19.1 CI/deployment still running at branch creation; visual acceptance not established.

## V19.3 / TUNNEL-04 (VERIFY)
Add tapered 24 m approach retaining walls in adjacent open chunks, outside the existing barrier envelope, only at tunnel boundaries. Geometry follows road point() and is streamed/disposed with chunks. No new materials, lights, textures or road/physics changes. V19.2 CI passed before this update; V19.3 CI and visual acceptance pending. Inspect approach overlap with existing underpass/urban assets before accepting.

## V19.4 / TUNNEL-05 (VERIFY)
User reports FPS drops, bright asphalt portal discontinuity and stepped engineering joints. Remove tunnel bump maps and emissive map samples, reduce constant lining emission, replace segmented cable boxes with continuous road-following rectangular strips, align dynamic tunnel light candidates with LED positions and reduce their intensity/range. Preserve asphalt material, outside lighting profiles, physics and legacy tunnelV2=0 lighting. FPS recovery and visual continuity require in-game measurement; root cause not yet profiled.

## V19.5 / TUNNEL-06 (VERIFY)
Match V2 tunnel fixtures, lining emission and dynamic light hue to the existing open-road street-light color #ffdfad. Double fixture spacing from 8 to 16 m in both geometry and light candidate layout (60 rather than 120 fixtures per 480 m tunnel). Preserve two rows, existing intensity/range and legacy tunnelV2=0. Spacing is a visual design choice, not a verified Tokyo engineering standard. FPS regression remains open; no performance recovery claim.

## V19.6 / TUNNEL-07 (VERIFY)
Share fixture spacing, lateral offset and height between tunnel/underpass geometry and dynamic light candidates. Underpass candidates now follow green ceiling fixtures at 8 m, ±3.8 m, 6.14 m; suppress redundant street poles only when roadDetail is enabled. Preserve tunnel 16 m layout, legacy rollback, green hue and existing dynamic light pool size. Active lights remain a subset of visible fixtures. Visual and GPU validation pending.

## V19.7 / TUNNEL-08 (VERIFY)
First fixture integration pass: neutral procedural 128² diffuser texture, expanded tunnel housing and underpass housing/mount, PointLight anchors immediately below diffuser bottom. Retain pool and spacing. Generated concept is visual reference only; production atlas, directional road masks and actual directional lighting remain pending. PointLights are omnidirectional. No FPS claim.

## V19.8 / TUNNEL-09 (VERIFY)
Add procedural 128² soft road light mask, one road-conforming additive batch per covered chunk, aligned with fixture rows and spacing. Reduce covered PointLight intensity by 35% with masks enabled; no new dynamic lights. Rollback fixturePools=0. PointLights remain omnidirectional; ceiling spill is reduced, not eliminated. Production artistic atlas and fixture halo remain pending. GPU/visual validation required.

## V19.9 / TUNNEL-10 (VERIFY)
Procedural 512² neutral housing texture for both covered zones, 128² soft additive downward-facing tunnel halo, shared instanced geometry. No light pool or intensity changes. This is procedural art, not the generated concept atlas; underpass halo and visual matching remain pending. GPU/visual validation required.

## V19.10 / TUNNEL-11 (VERIFY)
Underpass downward-facing green halo uses one instanced plane batch per chunk; both zones share diffuser thickness and source/halo gap constants. Source 10 mm below emitting face, halo 15 mm below. No new dynamic lights or spacing changes. Acceptance: inspect fixture attachment, road mask alignment, portal transitions, ceiling spill and compare identical route/hardware with fixturePools=0 and tunnelV2=0. Procedural textures remain; generated reference atlas not integrated. Visual and GPU acceptance pending.

## V19.11 / TUNNEL-12 (VERIFY)
Covered fixture forward activation envelope x3 by default, x4 via fixtureForward=4, x1 via fixtureForward=1. Extend candidate search in travel direction and filter by actual activation envelope before existing nearest/forward-biased pool ranking. Rear envelope, individual light range, intensity settings and pool size unchanged. This extends eligibility, not guaranteed illuminated distance: dense rows and fixed pool may still limit visible benefit. Compare identical route and hardware; verify reverse direction, transitions, FPS and visible reach.

## V19.12 / TUNNEL-13 (VERIFY)
Actual Expressway pool is six PointLights. Covered zones with static masks and extended activation reserve four nearest ranked lights and one complete forward fixture pair at 32–96 m (target 48 m), falling back to original ranking if no pair. Distant streamed chunks retain static masks and luminous diffusers; no extra lights or streaming range changes. Rollback fixtureTiers=0. This does not guarantee 3–4x visible reach; test near-field brightness, pair switching, shadow behavior and FPS. No measured improvement yet.

## V19.13 / TUNNEL-14 (VERIFY)
Visual rejection of V19.12: abrupt near-field activation and unchanged apparent fixture locations. Preserve six lights, retain matching slot identities, fade out over 350 ms before reassignment and fade in over 600 ms. Reset on large route jumps. Move both fixture rows inward (tunnel 2.65 m, underpass 2.85 m); raise tunnel diffuser to 6.35 m, adjust housing and mount, widen diffusers. Shared anchors update masks and dynamic lights. Strengthen overlapping static road masks (opacity .22, half-length .85 spacing). Candidate visual correction, not verified; check brightness, mounting, streaming, FPS and transitions. No new lights.

## V19.14 / TUNNEL-15 (VERIFY) — Midnight covered lighting distribution
A targeted covered-road photometry candidate reduces underpass ceiling fixture row spacing from 8 m to 24 m (40 to approximately 14 physical luminaires per 160 m chunk; 2 rows), keeping tunnel 16 m layout. Underpass support-pier placements follow the adjusted indices rather than an 8 m modulus; no physical standards compliance is claimed. Shared spacing drives both visible fixtures and active spotlight candidates. Narrow the covered dynamic SpotLight half-cone to 36° and the open-road half-cone to 57.6° from the earlier 72°/79.2°, increase soft penumbra, shorten covered light cutoff, reduce covered multiplier, and reduce static additive road-pool opacity/footprint overlap. The `SpotLight.target` is positioned on the road, aimed inward under the emitting surface, rather than into ceiling space. Existing tunnelV2=0, fixturePools=0, roadDetail=0 remain experimental comparison switches. This is a visual approximation, **not** an IES photometric calculation or proof of JIS/MLIT compliance; exact spacing must be verified via luminance, glare and uniformity simulations. Inspect screenshots in both travel directions, portal approaches, fixture/diffuser/pool alignment, road shadows, reverse-drive eligibility and P95/P99 FPS. Main branch CI was in progress at inspection; no game runtime or benchmark verification performed in this package.

## V19.15 / TUNNEL-16 (VERIFY) — historical lighting baseline
Restore six PointLights and pre-V19.0 selection, color, intensity and attenuation from 80a6aaf, adapting anchors to current geometry. Disable additive fixture pools by default (opt-in fixturePools=1). Underpass spacing 16 m, one pier pair per row; geometry otherwise retained. Removes experimental tiering and slot fades; abrupt switching may recur. Audio test exclusion retained. CI and visual acceptance pending; no merge before review.

## V19.16 / TUNNEL-17 (VERIFY) — bounded forward light bank
Keep six PointLights and V19.15 photometry. Stable fixture identities, 350 ms fade-out before relocation, 600 ms fade-in; reset on initial placement or >100 m jump. In covered sections reserve four local slots and one forward pair targeting 48 m (three 16 m fixture intervals), expand forward candidate search threefold. This is not a threefold measured illumination distance: physical cutoff remains 64/100 m. Check near-field gaps, reverse driving, portal transitions and FPS. No new dependencies or audio changes. CI and visual acceptance pending.

### V19.16.1 — 800 m visible fixture target
Expressway camera far plane 1000 m (other maps unchanged); existing forward streaming covers at least 800 route metres after chunks finish building. Emitting diffuser materials bypass scene fog; GLTF street poles receive small instanced luminous markers at nominal head anchors. No new PointLights, road masks or intensity changes. This is a visibility candidate, not measured 800 m line of sight; curves, occlusion, fog contrast and pixel size require runtime checks. Reverse streaming remains shorter. Verify marker alignment and FPS.

### V19.16.2 — expanded dynamic bank
User requested 3x dynamic capacity: 18 PointLights (12 local, 6 forward in covered zones, fallback to nearest when pairs unavailable). Retain per-light photometry and fades, 800 m visible fixture target. Overlap and GPU cost may increase materially; validate exposure and frame times before merge. No new dependencies.


### World Audio V1 — revised scope
- [ ] Replace legacy audio runtime with a unified recording-based system; no procedural road noise or synthesized engine fallback.
- [ ] Integrate uploaded environment and tire recordings, shared tunnel acoustics and mixer.
- [ ] Traffic Audio: recorded NPC pass-by sounds, spatial positioning, distance attenuation, relative-speed Doppler where not baked into recordings, bounded voices. Sources: `audio-import/traffic/`.
- [ ] Validate World Audio V1 by listening before building a single reference vehicle profile from replacement libraries in `audio-import/vehicles/`.
- Legacy vehicle banks removed from working branch; runtime migration and CI verification pending.

- World Audio V1 initial runtime: recorded ambience/skid loops and bounded NPC pass-by one-shots, shared tunnel send, no active vehicle engine or generated road noise. Pending CI, listening, sprite boundaries and continuous traffic tracking refinement.

- World Audio V1: replace tire recording with `Screechingtires.wav`; remove previous source and runtime copies. Listening and loop validation pending.

Initial World Audio mix (linear gains): master .75, environment .20, tires .35 (slip-modulated), traffic .30 per pass-by (recorded envelope), tunnel wet send .30 and dry .75 at full blend; road, engine, collisions and exhaust disabled. Environment loop enabled with .3 s gain time constant; no seam crossfade yet. Listening and level calibration pending.

- AUD-INSTANT-01 VERIFY: supersedes earlier synthetic prototype; merge current main lighting changes into audio branch, preserve recorded-only runtime. CI and listening pending.

- World Audio V1 CI maintenance (2026-12-25): retire six legacy SR20 / stock-4cyl archive import, inspection and staging workflows after deletion of their source archives. These workflows are incompatible with the recorded-only architecture; prevent failed push runs and accidental reintroduction of removed engine banks. Main CI and Alpha deployment passed on merge commit 211a1542. Future vehicle recording analysis requires new workflows for `audio-import/vehicles/`.

- Traffic Audio V2 VERIFY: new car-passing-by.wav, provisional RMS-selected crossfaded loop, four nearest NPC slot voices, continuous distance gain and pan relative to player position; no additional Doppler until source review. Listening and loop calibration pending.

## V19.17 (VERIFY) — upper-center bokeh isolation
Mask radial color and radial-buffer glow together: zero radial contribution at |uv.x-.5| <= .20 and uv.y >= .52, feather toward side/lower regions. Preserve existing depth bokeh, peripheral speed blur, grain, lighting and render pass count. Verify at speed in Midnight, including tunnel portals. CI and visual acceptance pending.

- Traffic V3 VERIFY: remove repeating traffic loop; one original pass recording per encounter, estimated closest approach and exit from relative position history, adaptive playback rate and continuous spatial gain/pan. Peak estimated from RMS; rate changes pitch; listening and CI pending.

- Traffic V4 experimental: user approved synthetic reference WAV timbre; replace pass-by playback with four continuous motor/noise voices, relative radial Doppler, distance gain and pan. Reference recordings retained; exact timbre match and listening/CI pending.

- Traffic V5 experiment: model-linked HRTF emitters, source tone driven by NPC absolute speed and vehicle class, remove relative-motion pitch modulation; ambience independent of driving-active gate and raised .20 to .45. Verify listening and CI; actual ambience silence cause not confirmed.

### World Audio V5 — accepted baseline
- [x] User accepted environment and NPC passing audio; preserve current runtime and mix as baseline (26722fab).
- [ ] Road & Tire Audio: continuous wheel-contact rolling noise driven by speed, surface and load; continuous slip tone driven by wheel slip, speed and load, with spatial wheel sources. Preserve Screechingtires.wav as reference; audition before acceptance. No changes to accepted ambience or traffic.

- Road & Tire V1 candidate: four independent continuous wheel-contact voices; speed/load/roughness rolling noise and slip/load-dependent filtered noise plus tone; stereo left/right placement. Road gain .35, tire gain unchanged .35; no recorded skid loop. Accepted ambience/traffic untouched. CI and listening pending.

- Road & Tire V2: road gain .35 -> .07, centered road bed independent of individual wheel load; skid removes sine oscillator and uses continuous shaped noise with spectral calibration from original tire WAV. No sample playback. Listening and CI pending; turn dropout cause not confirmed.

- Road & Tire V3: single mono road bed duplicated to stereo, planar velocity magnitude instead of telemetry speed; traffic .30 -> .36 by user request, other accepted parameters unchanged. Original skid WAV restored as overlapping 180 ms grains selected from energetic windows, four independent wheel envelopes. CI/listening pending.

### Tire Contact & Launch V1 — revised scope
- [x] User accepted V3 gain staging: master .75, environment .45, traffic .36, tires .35, tunnel wet .30, road .07; preserve.
- [ ] Remove audible periodicity from tire grains; support low-speed driven-wheel slip.
- [ ] Burnout: longitudinal slip drives smoke, moving tire marks and audio; launch after stationary handbrake/full throttle release, grip recovery based on tire forces.
- [ ] Moving clutch kick: handbrake + full throttle near limiter disengages clutch and brakes rear wheels; release handbrake with throttle held rapidly reengages clutch, transfers engine torque to driven wheels and permits traction breakaway according to available grip. No artificial yaw or velocity impulse. Shared tire slip drives audio/smoke/marks. Validate RWD/FWD/AWD, stationary launch, moving release, low throttle cancellation and normal handbrake behavior. Preserve accepted high-speed handling outside activation.

- Tire Contact & Launch V1 candidate: randomized 208–320 ms tire grains (asset length permitting), low-speed wheelspin audio, longitudinal slip smoke and marks, near-limiter handbrake release arms highway kick until slip recovers or throttle drops. Existing launch transient retained; no artificial yaw impulse. Gains unchanged. CI and driving audition pending.

- Tire Contact V2: moving clutch reengages progressively, highway acceleration ramp 350 ms and reduced/ramped kick wheel target; stationary launch unchanged. Tire V5 variable grains up to 480 ms, recent-window exclusion, slip-speed playback rate .78–1.40 plus small variation. Gains unchanged; CI and audition pending.

### Collision Audio V1 — audition candidate
- [ ] Audition synthesized boom + metalgong impact, tomb granular scrape, provisional collision gain .32. Road tangent speed drives scrape; NPC collision speed proxy; arena impact only. Existing gains preserved. CI and audition pending.

- Collision V1 CI fix: previous silent-impact policy superseded by approved audible collision experiment. CI 51779535708: 90 passed, 1 obsolete policy assertion failed; build skipped. Replacement verifies active routing and packaged WAV headers. Revalidation pending.

### Collision V2 — audition candidate
- [ ] Layered body/crack/boom with damped gong; filtered friction noise with tomb grains. Collision gain unchanged. Road contact pooled sparks and transient light, toggle collisionFx=0. NPC/arena visual contact geometry and material-specific dust deferred. CI and audition pending.

- Collision V3 candidate: scrape layers reduced ~7–8 dB and ducked on impact; stronger bass/body, gong onset and peak compensation; streak sparks from oriented collision-box support point, not road station center. Actual mesh contact height remains approximate. CI/audition pending.

- Collision V4 candidate: procedural per-impact composite PCM buffer with aligned gong, minimal dynamic scrape and 550ms ducking; procedural RGBA spark and contact flash textures. Removed floating tunnel halo planes while retaining physical LEDs and lighting. Full atlas, streak orientation, debris/dust and exact mesh contact deferred. CI and audition pending.

- Collision FX V5 candidate: uploaded 4x4 RGBA atlas, pooled textured sprites, animated impact/scrape, debris/dust. Contact footprint unchanged. CI and visual audition pending.

- Collision Sample Engine V6.0 candidate: removed runtime PCM synthesis and synthetic friction; preloads optional 12 impact recordings, gong fallback, tomb quiet scrape, max four impact events. V5 CI passed; Alpha pending at inspection. Missing impact recordings, contact identity, material routing and profiling remain open. V6 CI/audition pending.

- Approved next package: Exhaust Backfire V1. Recorded predecoded limiter and throttle-lift pop/bang sprites; RPM/load-driven event timing; synchronized pooled exhaust flame atlas (4 rows x 8 frames), per-vehicle exhaust anchors. Preserve Collision Sample Engine V6.0 and approved world audio. Await source recording and atlas upload; implementation and verification pending.

- Exhaust Flame V1 candidate: silent atlas animation, limiter and throttle-lift events, existing exhaust anchor, electric excluded. Collision audio simplified to fixed gong and quiet tomb, no bank/pitch/synthesis. CI and visual audition pending.

- Exhaust Flame V1.1: increase transverse flame scale .18 to .42 and reduce longitudinal range .25–.55 to .32–.48; visual calibration pending. Handbrake source import directory prepared; rights and recordings pending. Backfire audio remains disabled pending recording.

- Exhaust Backfire V1 audio: existing single-shot.mp3 copied to runtime; predecoded once, shared flame event, six voice cap, fixed bus .35 and modest randomized rate. CI and audition pending.

- Exhaust Backfire V1.2: single-shot_low.wav replaces MP3 at unity playback rate; age existing flame before triggering new event, preserve first frame and prevent overlapping flashes with 25ms minimum dark interval. Audio/visual audition and CI pending.

- Collision Audio V7: 18 recorded impacts, three per direction/severity, fixed rate, 4 voices, 250ms gate, recorded scrape, old assets fallback. Road direction uses local normal projection; NPC/arena default frontal. LFE excluded. CI/audition pending; asset redistribution rights must be verified before public release.

- Audio audition balance: collision gain .32 -> .20; exhaust bus .35 -> .55. No event or sample changes. In-game audition pending.

- Approved reference exhaust recording: single_shot_low.mp3 only; obsolete exhaust recordings removed from current tree. Existing gain and event synchronization retained. CI/audition pending.

- Exhaust FX: six pooled subtle smoke sprites, 320ms decay, first-frame opacity ramp and final-quarter fade; audio event and gain unchanged. Visual audition/CI pending.

- Audio performance V1: mission preload overlaps vehicle loading; await decoded recordings before READY, context resume remains gesture-driven, shared per-context promise cache with four concurrent loads and fetch timeout; NPC spatial updates capped at 30Hz. CI and profiling pending.

- Audio balance audition: collision .20 -> .10, exhaust .55 -> .85 to reverse perceived loudness hierarchy. In-game verification pending.

- Audio Performance V2: deduplicate identical AudioParam targets, reuse meter arrays, avoid temporary grain-selection arrays, report decoded cache PCM bytes and hit/failure counts. Previous main CI and Alpha successful; V2 validation pending.

- Audio Performance V3: fixed four-slot nearest NPC selection (no full sort), squared-distance rejection, exact traffic parameter deduplication, six reusable exhaust gain nodes and shared linear impact gain. V2 CI/Alpha passed; V3 pending. Persistent disk cache and adaptive voice reduction deferred to profiling.

- Audio Performance V4: persistent Cache Storage for encoded audio, Git blob revision keys, network fallback, per-path obsolete revision cleanup and disk/network counters. Manifest must be refreshed when audio assets change. V4 validation pending.

- Audio Performance V5: per-NPC control LOD 30/15/10Hz nominal at <25/25–45/45–60m, immediate assignment and promotion, nearest-four scan remains 30Hz. HRTF and gains unchanged. V4 CI/Alpha passed; V5 pending.

- Audio Performance V6: opt-in ?audioPerf=1 console reports every 2s, preparation wall time, cache PCM and disk/network counts, main-thread update/traffic mean/max, assigned NPC LOD and transient voices. DSP CPU not measured. V5 CI/Alpha in progress at implementation; V6 pending.

- Approved audio baseline: Audio Performance V6 at 1efa3eb7319630fffb97b5e1f751d917b081edf4. Remove legacy audio source, import duplicates, experimental recordings, archived audio docs and obsolete WASM deployment steps. Preserve vehicle physics and current runtime recordings. Cleanup CI pending; historical roadmap entries are not active alternatives.

- Audio Reference V1.0 cleanup CI 51796290967: npm test passed; build failed TS2307 SpatialAudio legacy Synthesis import. Inline identical clamp helper without restoring legacy module. Revalidation pending.

- Vehicle Lighting & Exhaust Calibration V1 VERIFY: custom rear glints use independent measured side anchors and lens surface depth; custom exhaust terminal vertex clustering in body-local space with multi-outlet flame planes and existing single audio event. Stock unchanged. Prior audio cleanup CI/Alpha passed. Per-model visual acceptance pending.

- Vehicle Lighting & Exhaust V2–V4 package VERIFY: V1 CI/Alpha passed. Material-group-aware outlet detection, independent terminal depth, diameter-based flame width, distributed flash lights, measured rear glint dimensions and opt-in vehicleCal console diagnostics. Synthetic geometry tests added; actual eight-model audit and axis fitting pending. Audio untouched.

- Custom Fleet Calibration V5 audit: CI enumerates eight original custom GLBs and exports named lamp/exhaust primitive bounds in approximate aligned ground-relative coordinates. Artifact custom-calibration; inspect before approving per-car overrides. V2–V4 CI was still running when started. No audio or runtime changes.

- Custom Fleet Calibration V6–V8 infrastructure: body-local override schema, directional exhaust planes, opt-in colored attachment markers (magenta fallback). No unverified profiles populated. V2–V4 CI passed, V5 audit pending. Audio untouched.

- Custom Fleet Calibration V9: V5 audit and V6–V8 CI/Alpha passed. Audit-confirmed custom lamp bindings, split bilateral meshes by local vertex side, reject wrong-end lamps (S15 tail material and GT3RS rear headlight LED), restrict AE86 exhaust to SK_Exhaust and RWB exhaust to actual exhaust material. No unverified absolute coordinates. RX7 exhaust unresolved. Visual validation pending.

- Custom Fleet Calibration V10: conservative terminal-plane direction estimator with residual/conditioning guards and synthetic tilted-ring test. Existing +Z fallback retained. V9 CI pending at start; real model outlet directions and RX7 identification remain unverified.

- Custom Fleet Calibration V11: per-outlet pooled smoke, directional drift and independent origins; opacity scaled by inverse square root of outlet count, single audio event unchanged. V9 CI passed, V10 pending at start. RX7 outlet and actual visual acceptance unresolved.

- V12 calibration acceptance preparation: V10 CI passed (Alpha cancelled), V11 CI pending at start. Custom lamp bounds now body-local under world rotation; R34 packed rear candidates narrowed to audited lamp meshes, front candidate Object_68 added. Synthetic local bounds test. No visual acceptance claimed; RX7 exhaust remains unresolved.

- Stock calibration audit S1: V12 CI and Alpha passed. Add inventory of all 13 stock GLBs (including FD), front/rear lamp and exhaust candidate bounds; upload report in CI. Stock runtime unchanged pending evidence; legacy single exhaust and 12 mirrored rear UV profiles identified. No visual acceptance.

- Stock S2–S4 partial: S1 CI/Alpha passed. Enable audited stock exhaust candidates for Evo VI, FD, BRZ; preserve legacy fallback on other stock cars. Enable stock diagnostic markers, retain existing rear UV profiles. Extend stock audit to unnamed rear-low meshes. Actual outlet count and visual alignment pending.

- Stock S5–S7 partial: previous CI passed. Add exact S15 Object_225 and M3 Object_122 nickel bindings; Z432/S13/NSX remain unverified candidates. Extend audit with rear-low vertex cell distributions for merged underbody primitives. Seven stock models still lack accepted binding; no lamp UV changes or visual acceptance.

- Stock S8–S10 partial: S5–S7 CI passed. Terminal audit supports trial bindings Z432 Object_84, S13 Object_256, NSX Object_141. M3 terminal gap split restricted to audited mesh, not confirmed four outlets. FC3S/STI remain candidates; AE86/R34/Abarth unresolved. Five stock models retain legacy fallback. No lamp UV changes; visual acceptance pending.

- Stock S11–S13 partial: S8–S10 CI passed. Trial FC3S/STI rear-kit exact material bindings; merged geometry may still fall back. Fix rear override precedence over stock UV and report source in diagnostics. AE86/R34/Abarth unresolved; no visual acceptance or verified M3 outlet count.

- VeilSide RX-7 user correction: mirror exhaust local X and direction X, including fallback, preserving Y/Z and all audio/FX parameters. Fix S11–S13 TS2304 stock diagnostic scope (CI/Alpha failed). New CI and visual acceptance pending.

- Stock S14–S16 partial: trial exact AE86 Object_44 and R34 Object_29 bindings from terminal audit. Abarth merged coloured geometry remains unresolved; preserve fallback. Runtime exhaust diagnostics report actual count, source, fallback position and RX7 mirror flag. No visual acceptance or lamp coordinate changes.

- Stock S17–S19 partial: S14–S16 CI passed. Add real-source GLB stock outlet extraction integration test with per-car counts and positions. Source alignment approximates runtime; no visual acceptance. Abarth remains fallback pending evidence; stock UV unchanged.

- Stock S20–S22 partial: source GLB audit CI/Alpha passed; M3 four outlets confirmed. FC3S/R34/STI/BRZ false positives filtered with model-specific normalized lateral windows from measured output; count assertions for 11 stock cars. AE86/Abarth zero extraction remain unresolved. Runtime/visual validation pending.

- S23–S25 partial: S20–S22 CI/Alpha passed, all 11 stock count assertions passed. Add custom source GLB extraction integration audit for eight cars. AE86/Abarth stock remain unresolved; no guessed anchors. VeilSide mirror preserved, visual validation pending.

- S26–S28 partial: custom audit CI/Alpha passed. Six custom count assertions added; GT3 RS terminal-gap split trial (not yet confirmed). Extend custom terminal audit to identify unnamed VeilSide exhaust; preserve right-side fallback. Stock AE86/Abarth and optics remain open.

- S29–S31 partial: S26–S28 CI/Alpha passed; GT3 RS two tips confirmed (78.5 mm). VeilSide Object_108/material audited at positive X, trial exact binding; mirror fallback only to avoid double mirror of measured right-side geometry. Assert GT3 RS and RX7 counts/right side. AE86/Abarth stock and optics open. CI/visual pending.

- S32–S34 partial: VeilSide source count/right-X assertion passed, all 8 custom counts passed. Abarth exact base material lateral-window trial; targeted terminal slice diagnostics for AE86/Abarth. No guessed manual anchors; CI and visual acceptance pending. Optics unchanged.

- S35–S37 partial: prior CI/Alpha passed; unresolved audit identified AE86 Object_43 asymmetric terminal patch and Abarth coloured material symmetric patches. Trial pre-group normalized terminal windows, not confirmed pipe topology. Keep visual gate and 19/21 confirmed count until CI. Optics pending.

- S38–S40 partial: Alpha source audit found AE86 1 (80.95 mm), Abarth 2 (75.18 mm), but stale AE86 predicate unit test failed (105/106). Update predicate regression and lock both stock counts. All 21 source counts now observed; visual acceptance and CI pending, optics next.

- S41–S43 partial: extend stock optics UV audit to catalog-driven 13 models including FD, front neutral-color candidates and rear red candidates, upload stock-optics report. Heuristic only; no runtime anchor changes. Exhaust regression CI pending at start.

- S44–S46 partial: CI/Alpha 414e1b1 passed; all 13 stock front/rear sides have UV candidates. Trial normalized front anchors for six fixed-headlamp models, preserve popup handling and existing rear profiles; correct diagnostic measured flags. Visual validation and CI pending.

- S47–S49 partial: previous CI/Alpha passed. Trial fixed front UV anchors Z432/Abarth/BRZ and rear-facing FD red cluster; retain animated FD/NSX and defer stock AE86/FC3S front anchors (source neutral clusters may be bumper lamps). No popup animation changes. CI/visual pending.

- S50–S52 partial: add source popup assembly inventory for stock AE86/FC3S and reference NSX/FD: parent/child hierarchy, local TRS, aligned origin, materials and front bounds. No speculative hinge changes; prior CI/Alpha running at start. Runtime animation and tests pending evidence.

- S53–S55 partial: popup hierarchy CI passed; AE86 Object_63 and FC3S frontkit materials share origins and span both sides. Add welded triangle connected-component inventory to isolate candidate moving pieces. No whole-mesh rotation or speculative hinge. Runtime animation/tests pending component evidence.

- S56–S58 partial: CI/Alpha 048af59 passed; AE86 85 and FC3S 48 front components. Add mirrored compact component pairing with 25 mm tolerance and trial rear-edge pivot candidates for inspection only. No runtime hinge until moving body panels and closed/open state are identified.

- S59–S61 partial: CI/Alpha ec3c0c1 passed; mirrored pairs AE86 21 (max 1 mm), FC3S 9 (rounded zero). Add standalone conservative triangle partition utility and synthetic tests; not wired into runtime. Moving lid identification and optimized asset compatibility pending.

- S62–S64 partial: CI 601ed0d passed. Add real indexed source GLB partition audit for AE86/FC3S with candidate regions and triangle conservation assertions; rejection is diagnostic, not failure. Runtime and paint lid identification pending; optimized asset parity not yet tested.

- S65–S67 partial: CI 4a15105 passed; AE86 8/8 region partitions accepted, FC3S 0/8. Add opt-in welded connected-component partition mode, preserve whole components and test FC3S source audit with it. Runtime hinge not enabled; lid membership unresolved.

- S68–S70 partial: CI/Alpha 37e2840 passed. FC3S connected partition accepted 6/8 (orange glass rejected), 931 triangles per side. Add experimental aligned X-axis pivot matrix and source pose bounds at +/-15/30/45 degrees; synthetic axis invariance tests. No collision or lid proof; no runtime activation.

- S71–S73 partial: CI/Alpha 15d29b1 passed. Sweep confirms positive X angle raises lamp candidates, negative lowers. Add opt-in static popupTrial URL pose before CG translation, atomic partition rejection and no default changes. Not animation; optimized mesh names may reject; lid and collision unverified.

- Camera inspection: B toggles fixed exterior front view and restores prior camera; C exits inspection and cycles normal presets. Front view uses 48-degree FOV, follows vehicle yaw, no speed shake; synthetic camera test. CI/visual verification pending.

- Camera inspection correction: B is hold-to-view, keyup/blur/hidden restores previous mode; C ignored during hold. Replaces toggle behavior. CI and visual verification pending.

- Camera B crash correction: keep existing camera mode index for HUD/audio; hold B rotates current camera local position and target by 180 degrees around Y, preserving preset height/distance/FOV. Release restores normal pose. Regression test added; CI pending.

- Stock AE86 visual feedback: Savanna OK, AE86 no movement. Fix sequential partition when second side consumes all remaining triangles; prepare two AE86 hinges before CG shift, connect L via PopupHeadlights (source open, -45 degree closed trial). Savanna unchanged. Camera 2876752 CI/Alpha passed. AE86 CI/visual pending.

- AE86 screenshot feedback: source pose is closed, moving internals descend and painted lids stay fixed; front markers at bumper. Correct source pose and positive 45-degree opening; painted lid and optical anchor audit still required. Savanna untouched.

- AE86 lid audit: Object_62 paint is one connected hood component (1184 vertices); do not rotate whole mesh. Log aligned paint vertices near lid for precise partition. Provisional open-pose beam anchor (.495,.68,-1.89) ground-relative, only when AE86 popup binds. CI/visual pending.

- AE86 lid vertices audit passed CI 51829452840. Object_62 contains paired lid perimeter near x .365–.627, y .643–.751, z -1.977–-1.784; nearby fixed hood vertices overlap simple box. Audit original index connectivity before selecting paint; no speculative cut applied.

- AE86 index audit CI 51829660898 passed; lid clusters at x .3617–.6272 y .6434–.7541 z -1.97995–-1.7844. Trial paint partition selects complete triangles only inside narrow bounds, leaves crossing triangles fixed, attaches both paint pieces to existing hinges. Visual seam/clearance pending; no Savanna change.

- AE86 user visual acceptance: popup geometry correct, beam zones correct, visible front emission missing. Bind only moving Object_63 MAT_Lights.191 emissive and moving Object_60 MAT_Glass.210 transparent lens; preserve beam anchors, hinges, Savanna. CI/visual pending.

- Stock AE86 visual acceptance complete (user confirmed all works): popup lids, direction, animation, beam zones and visible reflector emission. Preserve implementation at bafa4d7 as approved optics baseline; Savanna prior visual acceptance retained. Documentation only.

- S89–S91: user accepted NSX popup geometry, reported missing front emission and high rear sprites; bind moving Light_SetA_D explicitly, lower rear anchor 0.0443 m. FD user reported excessive opening: trial 60→45 degrees, closed pose unchanged. AE86/Savanna untouched. Visual acceptance pending.

- S92–S94: NSX screenshot shows bright rectangular backing and dark circular projectors; trial inverse luminance emissive mask on moving Light_SetA_D only. FD opening trial 45→30 degrees. Shader runtime and visual mask require browser acceptance; preserve closed poses and rear settings.

- FD rear screenshot shows red glints on lower bumper. Trial rear anchor normalized x .1493→.137, y .1178→.188, z unchanged; sprite .22×.12 m. Visual acceptance pending; other cars unchanged.

- Fleet front glints: user requested white highlights for every car with working headlights. Two additive depth-tested white sprites per player car, .18×.13 m, opacity .65, using existing front anchors and shared radial texture; gated by L and popup readiness. No changes to beam power, rear optics, hinge angles or audio. Per-car placement pending visual acceptance.

- FC3S regression report: default previously did not invoke opt-in popup preview. Enable measured static +30-degree preview by default, bind separated reflector and lens, explicit main lamp anchor ±.527,.65,-1.84 (aligned metres). L controls emission/beam/glint; dynamic hinge and painted lid separation not yet implemented for FC3S. Visual validation pending.

- Fleet correction: white glints no longer reuse road beam anchors. Derive separate side-specific bounds from explicitly emissive front meshes, no fallback when none are identified. Preserve road beam and rear settings. This is a conservative fleet-wide code change, not visual acceptance of all 21; packed materials without explicit emission may have no glint pending UV-specific audit.

- FC3S dynamic hinge binding replaces static preview: partition audited three materials, local -30 degrees compensates holder yaw PI, L gates animation and emission. Painted lid geometry not independently verified. Fleet beams and white glints now share exact origin when emissive geometry is identified; existing fallback beam retained if no glint. Visual acceptance pending.

- FLEET-FRONT-01 VERIFY: shared beam/glint origin prioritizes explicit calibration, existing AE86/FC3S popup anchors and audited stock UV candidates over emissive bounds. Honor front sprite size overrides; diagnostics report actual beam position and glint presence. Generic fallback remains beam-only; packed custom optics and all per-car visual checks remain open. No hinge, rear or NPC changes. CI pending.

- FLEET-FRONT-02 VERIFY: previous FLEET-FRONT-01 CI passed (51949777824). Exact audited packed front mesh/material candidates for custom RWB and R34 now qualify for shared glint/beam bounds only when no emissive geometry is available; atlas emission unchanged. FC3S explicit glint anchor requires successful popup binding. Add synthetic production VehicleLights tests for shared origins, override/size, packed candidate rejection, L and popup readiness. CI and actual GLB/visual acceptance pending; unidentified S15/other candidates remain open. No rear, NPC or hinge changes.

- FLEET-FRONT-03 VERIFY: FLEET-FRONT-02 CI/Alpha passed (51950011636/51950011576). Extend custom source audit with front terminal XYZ cells for unnamed and packed geometry, including unresolved S15. Reject explicit FC3S popup beam coordinates when hinge binding fails; add regression test. No speculative S15 anchors, rear or hinge changes. CI and visual acceptance pending.

- FLEET-FRONT-04 VERIFY: FLEET-FRONT-03 CI passed (51950411779). Custom S15 Object_64/tail symmetric front cells support a restricted geometry trial (absolute x .60–.70, y .45–.50, z -1.90–-1.84 m relative to aligned holder). Shared glint/beam only on qualifying vertices; no atlas emission. Synthetic regression added. UV emitter identity and visual placement remain unverified; CI pending.

- FLEET-FRONT-05 VERIFY: add all-21 source GLB front coverage audit with hierarchy and indexed geometry, stock popup preparation and production VehicleLights binding. Assert shared white glint/beam origins; report missing glints rather than claiming coverage. Source reconstruction omits textures and full rig/wheel processing; CI and visual acceptance pending.

- FLEET-FRONT-06 VERIFY: FRONT-04 tests passed but build failed TS2741 (51950623567). Widen S15 synthetic mesh geometry type to BufferGeometry; no runtime changes. FRONT-05 source fleet audit results pending. CI pending.

- FLEET-FRONT-07 VERIFY: FRONT-05 source audit reported 20/21 paired glints; custom S15 missing. Audit incorrectly stored alignment translation on holder instead of inner pivot, unlike production. Use production alignParkedVehicle and yaw correction; rerun all 21 before changing runtime calibration. CI pending.

- FLEET-FRONT-08 VERIFY: FRONT-06 CI/Alpha passed (51950831621/51950831626); FRONT-07 CI passed (51950961463), source coverage 21/21, 42 white glints paired with 42 beams, AE86/FC3S preparation true. Promote source coverage to mandatory assertions: two glints per car, opposite sides, one-to-one origin, forward/down aim, successful prepared partitions. FRONT-07 Alpha waiting at check. Visual acceptance remains open; no runtime changes. New CI pending.

- FLEET-FRONT-09 VERIFY: extend all-21 source audit with deterministic toggle cycles, 700 ms popup readiness, midpoint darkness, and reversal during closing. Seven expected popup models must gate beam/glint; fixed lamps switch immediately. No runtime changes. CI pending; input key routing and textured emission still require separate verification.

- FLEET-FRONT-10 VERIFY: extract existing KeyL guard into tested predicate, preserve repeat/modifier/editable filtering and main toggle dispatch. Node tests use an HTMLElement stub, not browser integration. FRONT-09 CI pending at check; no optics changes.

- FLEET-FRONT-11 FIX: FRONT-09 CI failed on stock-fd popup gating (120/121 tests passed). Source reconstruction created extra named groups for single-primitive leaf meshes, doubling FD hinge candidates. Source audit confirms five actual parent assemblies per side. Reconstruct FD leaf meshes directly under their source parent as GLTFLoader does; retain strict seven-popup lifecycle assertions. No runtime changes; CI pending.

- FLEET-FRONT-12 VERIFY: FRONT-11 CI and Alpha passed (51951686244/51951686260). Extend source lifecycle audit to track active warm-white/white emissive materials and assert their switching alongside beams/glints; report emitter counts, including zero for packed-only candidates. No speculative atlas emission or runtime changes. CI pending; textured visual acceptance remains open.

- FLEET-FRONT-13 VERIFY: FRONT-12 CI passed (51952041284); source audit reports 10/21 active white emitter models, 11 without. Restore source emissive/base-color texture presence via placeholder textures, emissive factor and alpha mode in reconstruction to exercise native-map and lens branches. No pixel data, atlas emission or runtime changes. Alpha not yet confirmed by connector at check; new CI pending.

- FLEET-FRONT-14 FIX: FRONT-13 CI/Alpha failed on custom AE86 emission (122/123 passed). Exclude unchanged source material identities from controlled white emitter classification; preserve source metadata and strict lifecycle assertions for newly cloned white emitters. No runtime changes. CI pending.

- FLEET-FRONT-15 VERIFY: FRONT-14 CI/Alpha passed (51952471193/51952471151); controlled emission 12/21, including newly detected stock STI/BRZ. For nine zero-emitter models, report source mesh/material candidates within 18 cm of either shared beam origin, with texture-presence metadata and per-side vertex counts. Geometry proximity is not emitter qualification. No runtime changes; CI pending.

- FLEET-FRONT-16 VERIFY: FRONT-15 CI passed (51952793890). Candidate audit identified separate stock S15 Object_152/160 M_Light_Max and stock M3 Object_184/190 M_LightBucket_Max; custom R34 chrome maps and 911 packed candidates require texture qualification. Add full mesh XYZ/UV bounds and total vertex counts to distinguish localized meshes from broad atlases before enabling emission. No runtime changes; CI pending.

- FLEET-FRONT-17 VERIFY: FRONT-16 CI/Alpha passed (51953592384/51953592373). S15 and M3 meshes are front-only but UV spans almost full texture width (M3 both axes); whole-mesh emission not qualified. Add per-side UV bounds within 10 cm of optical origin to evaluate localized mask candidates. Runtime unchanged; CI pending.

- FLEET-FRONT-18 IMPLEMENT: FRONT-17 CI/Alpha passed (51953934603/51953934521). UV neighborhoods too broad for rectangular masks. Trial body-local radial emissive mask on exact stock S15 Object_152/160 and M3 Object_184/190 meshes only; smooth falloff 3.5–10 cm, base texture modulates emission, existing shared origins unchanged. Assert two controlled emitters per model. CI and shader/visual acceptance pending.

- FLEET-FRONT-19 IMPLEMENT: FRONT-18 CI/Alpha passed (52031600155/52031600143), controlled emitters 14/21. Extend exact-mesh radial mask to RWB 911 left/right comet_lights, 82 nearby vertices per side, retaining packed atlas guard and shared anchors. Require two controlled emitters. Remaining shared bilateral meshes need a two-center mask; CI and visual acceptance pending.

- FLEET-FRONT-20 IMPLEMENT: FRONT-19 CI/Alpha passed (52032250108/52032250115). Apply two-center radial mask once per qualified mesh after both beam origins exist; require a vertex within 10 cm of either origin. Trial custom S15 Object_64 and R34 Object_68 only; retain existing single-side trials and packed guards. Assert one controlled emitter each. CI and visual acceptance pending.

- FLEET-FRONT-21 FIX: FRONT-20 CI/Alpha failed on obsolete synthetic S15 zero-emissive assertion; fleet source audit confirmed both new models. Replace assertion with shader injection, both optical center uniforms and toggle checks. No runtime changes; CI pending.

- FLEET-FRONT-22 VERIFY: FRONT-21 CI/Alpha passed (52032943471/52032943578). Candidate review: Z432 Object_53 Vehicle_Exterior_mm_lights; S13 Object_184 Headlight_G_IN.001 / Object_244 Headlight_G; stock R34 Object_41 LightA. Other nearby meshes include body/window/engine geometry and must not be emissive. Add conservative candidate qualification report (bilateral proximity, bounded mesh size and sane UV extents); do not change runtime until per-model evidence is reviewed. Abarth candidate still requires separate confirmation. CI pending.

- FLEET-FRONT-23 VERIFY: FRONT-22 CI/Alpha passed (52035149390/52035149351). Source geometry candidates: Z432 Object_53 Vehicle_Exterior_mm_lights; S13 Object_244 Headlight_G (Object_184 UV invalid); R34 Object_41 LightA (large mesh); nearby body/window/trim are false positives. Add exact-name source audit assertions and report Abarth emitter/glint state; no runtime changes until Abarth's actual catalog ID and optical mesh are verified. CI pending.

- FLEET-FRONT-24 IMPLEMENT: FRONT-23 CI/Alpha passed (52035569192/52035569234). Add exact-mesh radial masks for stock Z432 Object_53 Vehicle_Exterior_mm_lights, stock S13 Object_244 Headlight_G, and stock R34 Object_41 LightA. Preserve dual-center mask and shared anchors. Do not qualify Abarth without confirmed optical mesh. CI and visual acceptance pending.

- FLEET-FRONT-25 FIX: FRONT-24 CI/Alpha failed stock Z432 emitter count. Correct case-normalized exact mesh matching for all three new stock models and full R34 material name. Remove obsolete final-four candidate assertions (candidate report only runs for zero emitters); retain strict emitter and lifecycle checks. CI pending.

- PERF-TEX-01 IMPLEMENT: hard 1024 px maximum on either texture axis in all graphics tiers. Build-stage public raster/GLB resize with geometry digest verification; HDR/EXR and embedded KTX2 oversize rejection. Environment fallback requests 1k. Original repository binary assets are not yet rewritten; deployment output is capped if build passes. CI and visual acceptance pending.

- PERF-TEX-02 IMPLEMENT: one-shot source migration workflow runs texture cap on clean checkout, tests, and commits only tracked public asset changes with non-force push. Source migration not verified until workflow succeeds; GitHub token push does not automatically trigger normal CI, so subsequent explicit validation is required.

- PERF-TEX-03 VERIFY: source migration workflow 52052244095 succeeded; checked 1060 textures, resized 16, committed tracked public assets at 53c252e83ab299623a66860d388be969ec3b014f. Migration npm test passed. Trigger fresh CI/Alpha on migrated source via this documentation commit. Visual acceptance and generated build audit pending.

- PERF-01 IMPLEMENT: existing low/eco/full quality query now controls render ceilings .65/.85/1; adaptive scaling enabled by default on expressway (fixedScale=1 retains explicit benchmark override). Low disables optional live reflection and peripheral blur; static environment and vehicle optics unchanged. Live reflection was already opt-in, so no claimed default reflection gain. CI and GPU benchmarks pending.

- PERF-02 IMPLEMENT: opt-in live reflections capture one cube face per gameplay frame, double buffer publishes only complete cube, synchronous loading warmup retained, original envMap intensity restored on disposal. Scheduler tests added. PERF-01 CI/Alpha passed. GPU visual verification pending; no default-mode FPS claim.

- PERF-03 IMPLEMENT: geometry shadow presets cap proxy vertices 256/512/1024, projected streetlight shadows 0/1/2, player raster 64/96/128, NPC raster 32/64/96 (adaptive budget can reduce further). Contact silhouettes remain on every tier; high retains original algorithm. PERF-02 CI/Alpha passed. New CI and visual/performance measurements pending.

- PERF-04 IMPLEMENT: fixed expressway point-light bank 6/12/18 by low/eco/full graphics profile; preserve existing spatial selection, paired forward reserve, fades, ambient and all vehicle optics. Diagnostics expose actual bank size. PERF-03 CI/Alpha passed. New CI, tunnel coverage visual acceptance and GPU benchmark pending.

- PERF-05 IMPLEMENT: tire smoke, water spray and collision particle pool/emission density .25/.5/1 by preset. Preserve skid marks, collision flash/light, exhaust, audio and vehicle optics. PERF-04 CI/Alpha still running at start of package. New CI and visual/performance verification pending.

- PERF-06 IMPLEMENT: generate NPC LOD1/2 target 12k/6k triangles and 512 textures, preserve named geometry and wheel calibration; low/eco select by distance with hysteresis and LOD0 fallback, high retains original LOD0 only. Player unchanged. PERF-04/05 CI and Alpha passed. New build, actual triangle budgets, switching visuals and GPU benchmarks pending.

- PERF-06A: CI 52060179136 / Alpha 52060179181 passed; all 15 variants calibrated four wheels. LOD totals 76213/53729/33594 triangles; five simplified variants exceeded targets (largest NPR LOD2 8865/6000). Add bounded simplification retries before wheel calibration, preserve LOD0. Recheck generated report and visual wheel/paint integrity; budgets remain targets, not hard guarantees. PERF-07 pending.

- PERF-07A IMPLEMENT: add preset/viewport/car/fixed-scale/light-bank metadata to existing Wangan benchmark; offline comparison script and repeatable measurement protocol. PERF-06A workflows still in progress when checked; generated report pending. No measured FPS yet.

- PERF-07B: PERF-06A CI 52105221889 and Alpha 52105221958 passed. 14/15 budgets met, all four wheels calibrated per variant; NPR LOD2 7357 retained as explicit exception pending visual review. LOD totals 76213/52100/30829. Add comparator validation and regression tests; actual browser/GPU measurements remain pending. PERF-07A CI in progress at check.

- PERF-07C: PERF-07A CI 52105393425 passed; Alpha and PERF-07B pending at inspection. Audit confirms traffic LOD and particle density wiring. Fix high alias texture profile and low expressway adaptive floor from .65 to .5; fixedScale remains explicit opt-out. Actual GPU and visual acceptance pending.

- PERF-TEX-03 / PERF-07D: add non-mutating source texture ceiling check to CI before build, including standalone KTX2 dimensions. PERF-07B CI 52105566710 passed (Alpha cancelled); PERF-07C CI 52105665564 passed, Alpha running at inspection. New check pending CI. No GPU measurements yet.

- PERF-08A IMPLEMENT: city proxy streaming range Low 2 behind/4 ahead, Medium/High original 3/5; compact beacon geometry Low/Medium, omit decorative city halo batches Low only. Preserve building placement, signs, beacon cores, road and vehicle optics. PERF-TEX-03 CI 52105864301 passed, Alpha running. New CI, skyline pop-in and GPU measurements pending.

- PERF-08B IMPLEMENT: PERF-08A CI 52106139730 and Alpha 52106139628 passed. Scale ExpresswayDetail decorative underpass halos and optional pavement rubber tracks off on Low; reduce legacy ventilation grille bars 7 to 4 on Low/Medium; avoid building unused track instance arrays when pavementFx disabled. High baseline, road shell, collision, markings, fixture cores and vehicle optics unchanged. CI and visual acceptance pending.

- PERF-08C IMPLEMENT: runtime gantry sign canvas width 1536 -> 1024 with scaled design coordinates and preserved aspect ratio; merge transformed gantry tube geometries into one material batch with fallback. Existing road material batching retained. PERF-08B CI/Alpha running at inspection. New CI, sign legibility and actual draw-call measurements pending. Runtime texture audit beyond gantry remains open.

- PERF-08E1 IMPLEMENT: PERF-08B CI 52107340617/Alpha 52107340482 and PERF-08C CI 52107438625/Alpha 52107438631 passed; 60 test files, source 1060 and generated 1669 textures checked, zero resized. Found runtime CitySigns canvas 2048 square; reduce to 1024 square, preserve normalized UV layout and scale canvas drawing/shadow blur. New CI and neon readability pending. Broader runtime audit and transparency optimization remain open.

- PERF-08E2 IMPLEMENT: PERF-08E1 CI 52108162341 passed; Alpha 52108162424 running at inspection. Procedural NightSky 2048x1024 reduced to 1024x512, preserving spherical noise algorithm and aspect; regression dimension test. Runtime audit incomplete due to connector call limit. Screen-sized framebuffer targets are distinct from source art textures and not changed here. New CI, sky appearance and GPU timings pending.

- PERF-08F1 IMPLEMENT: PERF-08E1 CI 52108162341 and Alpha 52108162424 passed; PERF-08E2 CI 52108400060 passed (141 tests / 61 files, 1060 source and 1669 generated textures, zero resized), Alpha 52108400047 running. Medium bokeh shader compile-time sample count 32 -> 16, High unchanged, Low postprocess already disabled. Preserve depth weighting and sample radius. New CI, WebGL shader compile and visual/GPU measurements pending.

- PERF-08F2 IMPLEMENT: PERF-08E2 CI 52108400060/Alpha 52108400047 and PERF-08F1 CI 52108616744/Alpha 52108616671 passed (142 tests / 62 files; texture checks 1060/1669 zero resized). Medium bokeh render target scale .5 -> .375 per axis, High .5 unchanged, Low postprocess disabled. Preserve source-pixel sampling radius, depth and composite resolution. Bokeh target pixels reduced 43.75% at same render resolution. CI and visual/GPU verification pending.

- PERF-08D1 IMPLEMENT: PERF-08F2 CI 52109844191 and Alpha 52109844217 running at inspection. Set forceSinglePass on double-sided transparent flat city sign and road-conforming additive fixture pool materials to avoid redundant front/back draw submissions. Preserve DoubleSide, blend, opacity, depth and all vehicle optics. All tiers; visual and actual draw-call verification pending, as is new CI.

- PERF-08D2 IMPLEMENT: PERF-08F2 CI 52109844191/Alpha 52109844217 and PERF-08D1 CI 52109952277/Alpha 52109952341 passed. Scale road-conforming decorative fixture pool tessellation Low 4x2, Medium 6x4, High 8x4 unchanged; preserve all pools, UV, extent, opacity, road offset and real lights. Triangles per pool 16/48/64. This reduces geometry not necessarily fragment overdraw. Visual road conformity on slopes/curves, CI and measured performance pending.

- PERF-08E3A IMPLEMENT: PERF-08D2 CI 52112817953 and Alpha 52112817973 passed (144 tests / 63 files; 1060 source and 1669 generated textures checked, zero resized). Audit found procedural AsphaltMaterial 2048 square; reduce to 1024, preserve world-space paint coordinates and independent 512 bump. Seeded decorative pattern changes because random stream consumes fewer base pixels; visual review pending. Exhaust atlas 2048 constants are normalized design UVs, not allocations. Runtime audit still incomplete; new CI pending.

- PERF-08E3B IMPLEMENT: PERF-08E3A CI 52114539223 and Alpha 52114539292 passed. Add CI source scan for oversized literal canvas dimensions and createImageData dimensions; deliberately excludes screen render targets and normalized atlas UV design constants. This is a partial static guard, not proof of all computed runtime dimensions. New CI pending.

- PERF-08G1A IMPLEMENT: PERF-08E3B CI 52114955108 passed; Alpha 52114955153 running. VehicleTexturePool caches decoded pixel digest by Three Source identity, retains full per-texture sampling-state key and existing retirement behavior. Avoid repeat canvas readback/hash for cloned textures sharing immutable imported source; no change to texture dimensions or optics. New CI and startup timing pending.

- PERF-08G1B IMPLEMENT: PERF-08G1A CI 52115130562 and Alpha 52115130575 passed. WanganCity now releases chunk instances and unique owned proxy geometry/material/texture resources on shape replacement, resets streaming center, and exposes idempotent dispose including sign atlas and beacon resources. Normal chunk eviction reuses helper. No main lifecycle integration added yet; no claim of runtime memory improvement. CI pending.

- PERF-08G1C IMPLEMENT: PERF-08G1B CI 52115636715 passed; Alpha 52115636730 running. Connect city disposal to existing non-persisted pagehide lifecycle, preserve BFCache. Document 15-minute repeated-route resource stability protocol using existing benchmark counters; no measured memory result yet. New CI pending.

- PERF-08G2A IMPLEMENT: PERF-08G1C CI 52115821356 passed, Alpha 52115821449 running. Scale default road shader warmup positions by graphics tier (Low 2, Medium 3, High 4 unchanged). Explicit preloadWorld path remains exhaustive. Preserve initial scene compilation, NPC warmup and audio readiness. Potential deferred shader compilation/first encounter stutters require benchmark; no startup time measured. New CI pending.

- PERF-08G2B IMPLEMENT: PERF-08G2A CI 52116094111 and Alpha 52116094063 passed. Start driver GLB load after loader setup and cache readiness, before city manifest/road/reflection preparation. Reuse same promise at existing binding stage; attach early rejection observer without swallowing original rejection. Preserve fallback order, vehicle binding and shader warmup. Startup timing and contention pending measurement; new CI pending.

- NPC-MOTION-01 IMPLEMENT: audit confirms lane following, overtaking, emergency braking, reciprocal mass contacts, wheel spin and lateral steering already present. Add road-curvature steering using wrapped heading delta and approximate wheelbase, plus lane-change contribution; all active LODs. No full tire/suspension simulation or visual acceptance. Next: verify steering sign in game, body load transfer and optimized startup. CI pending.

- NPC-MOTION-02 IMPLEMENT: previous NPC-MOTION-01 CI passed, Alpha running. Avoidance planning requires >=3 m/s, commanded lateral speed scales with forward speed and stops below 1 m/s, heading contribution bounded to 0.14 rad and shared by visual/contact pose and steering. Preserve collision recovery impulses and existing safe lane checks. Added regression helper test; visual and CI pending. No claim of full bicycle dynamics.

- NPC-MOTION-03 IMPLEMENT: NPC-MOTION-02 CI 52117170058 passed; Alpha 52117169945 running. Prevent new lane-change decisions until centered, abort unsafe maneuvers only before midpoint and when origin is safe, impose 3s retry cooldown, brake when destination becomes unsafe, bound lateral approach speed by remaining stopping distance. Add three AI scenario tests. Full trajectory/bicycle model and visual validation pending; CI pending.

- NPC-COLLISION-01 IMPLEMENT: restitution reduced to .06; friction cap .24; inverse-mass impulse split; yaw response based on rectangular inertia; positional slop 1.5cm and 80% correction. Main player collider width synchronized to 1.9m road-boundary estimate. Unit tests cover energy dissipation, momentum conservation, separating bodies, and overlap. CI pending.

- NPC-COLLISION-01 VERIFY: CI 52119454123 and Alpha 52119453995 passed on 0b614fd after contact-arm/test corrections and numeric collider type fix. Runtime collision feel remains unverified.
- PERF-06B IMPLEMENT: targeted far Isuzu NPR simplification retries at higher error tolerance, preserving named meshes and existing wheel calibration; near and medium LOD unchanged. Previous far LOD 7357 triangles versus 6000 target. New triangle count, wheel calibration, CI and visual silhouette pending verification.

- PERF-06C IMPLEMENT: enforce every generated NPC LOD triangle budget as a hard build gate and upload npc-lod-report.json from CI/Alpha even when build fails. Prior success did not prove the 6000-triangle NPR far LOD was within budget because the optimizer only reported budgetMet without failing. New Actions will reveal exact model/tier counts; no visual acceptance implied.

- PERF-06D IMPLEMENT: previous strict LOD gate exposed Isuzu NPR far LOD at 7252/6000; all other NPC LODs meet budgets and all four wheels calibrate. Increased NPR far-only simplification retries with progressively higher error tolerances and lower target ratios; near/mid tiers unchanged. CI must confirm budget and calibration; visual silhouette review remains required.

- PERF-06E IMPLEMENT: CI confirmed Isuzu NPR far LOD still exceeds budget at 7234/6000 after prior retries; all other NPC LODs pass. Increase only NPR far-tier simplifier tolerance and lower target ratio with five aggressive retries. Preserve near/mid tiers. If simplifier still stalls, next step is per-primitive diagnosis and selective far-tier detail removal rather than weakening the budget gate.

- PERF-06F IMPLEMENT: user elected to skip further NPR geometry reduction. NPR meshes now bypass all Meshopt simplify passes at every LOD; preserve source geometry while retaining texture compression, dedup/weld/join/prune/material optimization. Report marks geometryReductionSkipped and rawBudgetMet separately; strict triangle gate remains for other NPCs. NPR LOD2 may exceed raw triangle budget by design.
- PERF-07 IMPLEMENT: NPC optical-glint facing now transforms camera position into model-local space once per renderer frame per vehicle, reusing it for all four lamp sprites. Removes repeated per-sprite world-position and quaternion queries; requires visual QA for head/rear lamp facing and profiling for measured benefit.

- PERF-TRAFFIC-CPU-01 VERIFY: CI 52164532859 and Alpha 52164532870 passed on f184132. Reuse identical lead queries within a driver step; refresh obstacle records once before the fleet update and after each active driver step, preserving sequential visibility and newly attached models. Skip empty retired-material collection. No geometry, physics constants or rendering quality changes. CI and runtime CPU benchmark pending.

- PERF-TRAFFIC-CPU-02 VERIFY: previous e01cbf0 CI 52170259440 and Alpha 52170259508 succeeded. Cache lane safety per driver step using bit masks (no cross-frame cache); avoid duplicate braking calculations for identical obstacle references. Preserve all safety thresholds and motion constants. Added regression for obstacle appearing between steps. Spatial broadphase deferred until a conservative bound can be proven; CI and runtime benchmark pending.

- PERF-TRAFFIC-CPU-03 VERIFY: 9d36d4a CI 52170733785 and Alpha 52170733738 succeeded. Apply exact longitudinal rejection before lateral occupancy checks in lane safety, emergency braking and nearest-lead search. No fixed distance cutoff; retain fast rear-approach detection and nearest-lead ordering. Add fast rear vehicle regression. No geometry changes. CI and runtime profiling pending.

- PERF-TRAFFIC-GPU-01 VERIFY: c22f429 CI 52171062053 and Alpha 52171062101 succeeded. Batch each NPC's two additive ground headlight planes into one InstancedMesh with identical shared geometry, material, transforms and UVs. Dispose instance-owned buffers on pool overflow; preserve shared geometry/material. Expected one fewer ground-beam draw per visible NPC per pass, up to eight in the main pass; actual renderer counts and visual comparison pending. No vehicle geometry reduction.

- PERF-SHADOW-01 VERIFY: 8e41eb26 CI 52172342468 and Alpha 52172342425 succeeded. Single-pass rendering for transparent double-sided ground shadow meshes (flat/non-overlapping surface triangles); skip empty geometry buffer uploads; reuse contact shadow light-sort center vector. Preserve shadow atlas, resolution, projection and opacity. Visual comparison on curved road and GPU/CPU profiling pending; single-pass ordering may differ for overlapping projected surfaces.

- PERF-LIGHT-GPU-01 VERIFY: 2649cf90 CI 52172832855 and Alpha 52172832706 passed. Cache static fixture world positions and identity strings per candidate bank; compute ranking once per candidate per update instead of in sort comparator. Preserve exact ranking, light count, fade, colors and intensity. This reduces CPU lighting preparation, not shader complexity; GPU gains not claimed. CI and runtime benchmark pending.

- PERF-STARTUP-01 VERIFY: 9c866d92 CI 52173282347 passed; Alpha 52173282396 queued at check. Deduplicate explicit texture initialization by texture identity within NPC warmup; skip redundant bounding-box traversal for subsequent LODs when collision dimensions already exist. Preserve every color variant compile/render and pipeline warmup, texture quality and geometry. Startup timing and CI pending.

- PERF-MEMORY-01 VERIFY: 26eebbf CI 52173577318 passed; Alpha 52173577314 in progress at check. Apply existing 24-variant soft cache limit after warmup and fleet updates, not only on fresh attachments. Protect active and pooled variants; retire only existing paint-owned materials, preserve shared geometry/textures. Long-run resource counts and CI pending; no measured VRAM savings claimed.

- PERF-BENCHMARK-01 IMPLEMENT: fcb3235 CI 52173774731 and Alpha 52173774705 succeeded; 26eebbf Alpha 52173577314 succeeded. Extend comparator to group logs by explicit build label and preset, document before/after protocol. Actual FPS, visual regression and long-run memory verification remain OPEN pending real browser logs. No measured improvement claimed.

- PERF-BENCHMARK-02 IMPLEMENT: CI 52174702060 passed for f0f6b37; Alpha 52174702129 still building at check. Added comparator validation requiring distinct baseline/optimized labels and tests for per-build grouping. Runtime browser measurements still pending; benchmark harness correctness now has targeted tests.


## User acceptance package — graphics, RWB optics and traffic collision response
- GFX-PRESET-01 WIP: Default adopts former Full quality and removes Full from menu. Eco adopts Low feature budgets at render scale 1, with adaptive resolution floor locked to 1; Low remains reduced-resolution. Verify all quality helpers, texture selection, NPC LOD and startup warmup.
- RWB-OPTICS-01 WIP: broaden RWB front lamp mesh/material identity matching to tolerate Blender numeric suffixes; retain front-only mesh mask and add suffix regression test. Actual GLB visual acceptance required.
- TRAFFIC-CONTACT-02 WIP: rigid-body collision effective mass includes rotational inertia at both contact arms; add four-wheel NPC collision skid ribbons on asphalt, active during post-impact lateral slide. Verify trajectories, tire mark placement, no static ghost marks and momentum/energy tests.

- GFX-PRESET-01 VERIFY: Default maps to former Full budgets; menu removes Full. Eco maps to Low lighting/effects/shadows/road/city/fixture/NPC LOD and low texture variant, but locks adaptive render scale at 1. Low retains .65 render scale. Legacy `full`/`high` query values resolve to Default-equivalent feature budgets. Automated preset tests added; browser/menu acceptance pending.
- RWB-OPTICS-01 VERIFY: RWB front lamp mesh/material matching normalizes Blender `.001`/`_001` suffixes; added regression. Actual RWB GLB naming/visual alignment still needs browser acceptance.
- TRAFFIC-CONTACT-02 VERIFY: collision impulse denominator now includes rotational inertia at both contact points; friction impulse uses its own rotational effective mass. Added unequal-mass and off-centre tests. New NPC tire mark ribbons are generated at all four wheel contact points during post-impact lateral slide and cleared when slide ends. Visual placement/fade/road-surface alignment and browser collision acceptance pending.

- TRAFFIC-CONTACT-02 refinement: NPC curb-mass estimate for Isuzu NPR corrected from 4200 kg (near-GVWR, too heavy for an unloaded vehicle) to 2400 kg; TownAce estimate 1400 kg. Player collision solver now receives the configured selected-vehicle mass from VehiclePhysics rather than a hard-coded 1500 kg. CI and handling validation pending.

- TRAFFIC-CONTACT-03 WIP: prevent abrupt lateral-velocity clamp when post-impact recovery timer expires. Continue damping lateral momentum until it falls within the normal speed-dependent lateral envelope; test continuity and recovery. This addresses a trajectory discontinuity separate from rigid-body impulse. CI pending.

- GFX-GLB-01 WIP: production Eco/Low automatically select the existing calibrated 240SX optimized body and offline LOD path; Cinematic retains original geometry. Other player cars lack verified body-only LOD assets and remain pending. Runtime calibration and visual acceptance pending.

- GFX-GLB-01 WIP: imported player body audit runs after wheel binding in Eco/Low, reporting candidate and protected triangle counts. No imported geometry simplification enabled yet; per-model optical and body protection validation required.

GFX-GLB-01 WIP: reversible imported body geometry swap infrastructure added with tests; original bounds and mesh identity retained. Simplifier integration and visual validation pending; no runtime activation yet.

GFX-GLB-01 WIP: Meshopt index-only body simplifier added, target ratio 0.45 and error 0.01 with locked borders, preserving vertex attributes. Unit test added; runtime activation and per-car visual validation pending.

GFX-GLB-01 WIP: imported player Eco/Low activate Meshopt body index reduction after wheel, collision, light and exhaust binding. Logs report before/after candidate and protected triangle counts. Cinematic bypasses this path. Per-model visual acceptance and actual reduction remain unverified; unsupported meshes retain original geometry.

GFX-TEXTURE-01 WIP: ?textureAudit=1 logs loaded material texture dimensions by player/NPC/track/city at readiness and on F8. Includes direct shader uniforms and sprites/lines/points, deduplicates within each root and excludes render targets. Pending images and oversized textures are reported; scene background and standalone environment maps are not covered by this audit. Browser validation pending.

GFX-TEXTURE-01: fix TS2345 in texture audit test by using a real DataTexture instead of an invalid TexImageSource mock. Previous d7da505 CI/deployment failed at TypeScript build; fix verification pending.

GFX-TEXTURE-01: 8f03a91 CI and Alpha deployment passed. Extend opt-in texture audit to standalone scene background and environment textures, deduplicating within the environment report; render targets remain excluded. Added regression test. Actual sky budget compliance and browser verification pending.

GFX-FIXTURE-01 / GFX-GLB-01: user visual logs show suspended tunnel fixtures and five Cinematic NPC original GLB 404s. Compact housing now spans y=6.97–7.15, diffuser center y=6.935; existing lighting anchors unchanged. Cinematic NPC originals load from tracked public/vehicles/traffic instead of generated models. User logs also show immutable WebGL texture errors in all presets and no active live reflection; investigate separately. CI/deployment for 53b30aa passed. New visual/runtime verification pending.

GFX-PROFILE-01: experimental fxTest=a/b/c/d control disables new runtime texture resizing, player geometry LOD and NPC geometry LOD; fixed render scale and per-pass GPU tracing. A both effects, B bokeh only, C blur only, D neither; composite haze retained. Use quality=cinematic consistently. Dynamic texture residency and immutable texture root cause remain pending. 302a81a CI and deployment passed; new runtime verification pending.

WANGAN tunnel follow-up: remove legacy emissive road-side light bands from the TunnelV2 asphalt material, align ceiling diffuser tint and point-light color to the cool-white tunnel profile, and match point-light height to the flush-mounted diffuser. Add instanced emergency phone/fire/exit/distance wall sprites. Underpass viaduct detailing now uses tapered piers, footings, crossheads, bearings and four longitudinal girders under a continuous segmented deck. Runtime visual acceptance pending.

GFX-TEXTURE-01 WIP: approved Wangan generated atlas container 1536x1024, per-region <=512, UV registry and four wall sign bindings with fallback. Manual PNG upload pending; remaining equipment integration and visual acceptance pending. Fix observed CI TS2300 duplicate import and TS2304 missing STREET_LIGHT_COLOR import. CI/deploy verification pending.

GFX-TEXTURE-01: f088368 CI and Alpha deployment passed. User uploaded corrected atlas; rename original blob to canonical runtime path without changing bytes. New build and visual acceptance pending.

GFX-TEXTURE-01 WIP: generate lossless WebP from retained PNG at build start, preserve 1536x1024 and UVs, validate both formats separately, runtime uses WebP. CI/deploy and visual verification pending.

GFX-TEXTURE-01 WIP: c9582d1 CI/deploy passed, lossless WebP 2971312 -> 1913018 bytes. Extend shared atlas to inward fire cabinet and exit door faces, fan grille and electrical housing faces; retain original box geometry dimensions and fallback materials. Lighting/diffusers and repeating structural surfaces unchanged pending dedicated UV/visual review. CI and visual acceptance pending.

GFX-TEXTURE-01 WIP: fix TS2741 in 752b48a (both workflows failed), preserve geometry subtype in atlas UV helper, explicit sprite mesh geometry type, add phone cabinet at existing phone sign stations, validate face index. CI and visual acceptance pending. Fixtures and repeated surfaces remain pending.

GFX-TEXTURE-01 WIP: c10b364 CI and deployment passed. Add repeated atlas UV sampling for interior wall panels and ceiling, retain geometry, light anchors and fallback. Remove incompatible standalone PBR auxiliary maps on atlas-bound surfaces. Fixtures, road and cable atlas migration pending. Shader runtime and visual acceptance pending.

GFX-TEXTURE-01 WIP geometry audit: square fan end replaced by circular atlas face, electrical cabinet enlarged to match atlas proportions, sign orientation follows road tangent, concrete upper wall separated from ceiling region. Door recess, fixture housing, cable geometry and atlas pixel verification remain open. No changes to light anchors or driving envelope. CI and visual acceptance pending.

GFX-FIXTURE-01 / GFX-TEXTURE-01 WIP: restore housing center 7.06 m, preserve diffuser and source anchors, add end caps; revise exit door proportions to atlas and add jambs/header, cable support brackets. Door remains surface-mounted (no actual wall opening); no road or collision change. Cable/fixture atlas images not applied because baked lighting and multiple objects in region require verified UV subdivision. CI and visual acceptance pending.

GFX-TEXTURE-01 / GFX-FIXTURE-01 WIP: 5137ada and 1408667 CI/deploy passed. Add fixture edge trims without baked emission, circular fan grille bar lengths, cabinet frames and phone backing, wall-base service ventilation grilles using existing grille region, aspect-ratio regression tests. No collision/road/light changes. New grille placement is provisional; not a drainage opening. CI and visual acceptance pending.

GFX-TEXTURE-01 WIP: 7b1b646 CI/deploy passed. Correct wall atlas UV orientation (horizontal along road, vertical by height); add shallow service-channel strip and raised slotted covers outside road envelope. Covers are visual geometry, not functional drainage. Actual door openings, fixture/cable UV regions, asphalt and visual acceptance remain open. CI pending.

GFX-TEXTURE-01 WIP: reduce atlas box face groups from six to two, preserve triangles and UVs, clear pending mesh references after atlas success/failure and avoid retaining newly streamed chunks. Regression tests added. No visual or lighting changes intended. CI pending. Actual atlas pixel inspection and remaining geometry/UV tasks open.

GFX-TEXTURE-01 WIP: split inner left wall around emergency door and recess door leaf behind wall plane, retain outer shell and collision envelope. Closed decorative recess, not traversable exit. CI and visual acceptance pending.

GFX-TEXTURE-01 WIP: 7203b77 CI/deploy passed. Match fire cabinet and wall grille geometry to registered atlas aspect ratios; preserve sign aspect ratios and align recessed door header. Pixel verification and remaining fixture/cable/asphalt UV work pending. CI pending.

GFX-TEXTURE-01 WIP: bind existing cables atlas region to inward-facing upper cable channel surface only; retain other faces and supports. Region coordinates remain provisional, visual verification required. CI pending.

GFX-TEXTURE-01 WIP: bbc6a03 CI/deploy passed. Bind fixture atlas to underside of housing only, rotate UV along long axis; preserve independent emissive diffuser and light anchors. Remove unrelated exit sprite stations (actual door sign retained), normalize negative station modulo. Fixture UV provisional; drain/hatch/asphalt pixel inspection still pending. CI pending.

GFX-TEXTURE-01 WIP: opt-in tunnel asphalt atlas A/B via atlasAsphalt=1, preserve baseline asphalt by default and normal/roughness maps. Prevent merging pending atlas surfaces before async binding; separate valid shared atlas from ordinary texture cap audit. Drain/hatch UV unverified and deferred. CI pending.

GFX-TEXTURE-01 visual rejection 2026-12-28: airborne halos, concrete stripes, detached signs, excessive cabinets, distant tile aliasing. Reduce fire/electrical cabinet density from 8 to 1 per 160m chunk each, alternate sides; phone one per chunk with smaller adjacent sign, remove blank green marker and move exit sign to wall. Enable atlas mipmaps/anisotropy as trial (bleeding risk). Light halos and concrete correction pending diagnosis; 256 atlas variant pending. CI pending.

GFX-TEXTURE-01 WIP: generate optional compact 768x512 atlas (half source dimensions, every registered region <=256), atlas256=1 runtime trial, validate build and audit exemption. Use ceiling concrete region for narrow upper wall strips as provisional visual correction. Lighting halo diagnosis remains open; CI pending.

GFX-TEXTURE-01 approved requirement: one asphalt surface material texture set throughout Wangan, open road and tunnels. Remove tunnel-only atlasAsphalt experiment; preserve existing common albedo and PBR maps, tunnel-specific lighting clone without emissive map. Final common asphalt appearance remains subject to visual acceptance. CI pending.

GFX-TEXTURE-01 / GFX-FIXTURE-01 WIP: dcce706 CI/deploy passed. Default to existing procedural concrete PBR on wall and crown (tunnelConcrete=atlas restores previous atlas concrete); reduce fan pairs to one per 160m, service grilles to 80m and covers to 40m. Reversible tunnelLightTrial=1 reduces tunnel point light range to 24m and intensity to 55%, keeps source anchors and postprocess. Cause of airborne halo unverified. CI pending.

GFX-FIX-02 visual review: screenshot shows ceiling/wall moire and legacy warm orange zones. Remove emissive contribution from V2 tunnel panel/concrete and legacy wall/roof; legacy fallback tunnel lamps now neutral white. Remove baked orange emissive tunnel light map; preserve real dynamic lights and diffuser. Reduce procedural PBR normal amplitude/frequency for concrete and painted concrete to limit shimmer. This is targeted, not a geometry overlap fix; investigate residual Z-fighting if visible after rebuild. CI pending.

GFX-FIX-03 visual rejection: remove legacy shoulder reflectors from modern TunnelV2; do not generate old additive road-light pools inside modern tunnel (retain underpass pools only). Replace per-chunk averaged normals on tunnel longitudinal surfaces with analytic shared tangent normals so tile/concrete surfaces have identical normals at chunk boundaries; UV phase remains world-distance based. This addresses chunk-boundary shading seams, not arbitrary duplicate meshes; verify residual z-fighting visually. CI pending.

GFX-FIX-04 visual regression from b0b7244: fix analytic TunnelV2 normal orientation (the generated normal was opposite to the mesh winding, causing DoubleSide lighting to flip it into the wrong hemisphere and black out tunnel surfaces). Also prevent legacy ExpresswayRoad curb/edge strips from being generated alongside TunnelV2's own curb geometry; this was a confirmed coplanar overlap/Z-fighting source. Dynamic ceiling lights, V2 materials/atlas, and modern shell remain enabled. CI pending.

GFX-LIGHT-HEADLIGHT-01: shared player and traffic headlight glints/ground beams increased substantially; front-only, rear lamps unchanged. Player SpotLight intensity 950→1350 (V14 480→680), range 65→78, cone .32→.42; front flare opacity .65→.95 and sprite size x2. NPC front flare opacity .88→1, size .34x.23→.58x.39; ground beam opacity .48→.68 and footprint 3.2x16→4.8x20. Test and visual acceptance pending.

GFX-FIX-05: restore concrete PBR material on TunnelV2 longitudinal shoulder/guard strips; leave outer shell/portal material, geometry and UVs unchanged. User accepted other visual changes. CI/deploy pending.

GFX-EST-STRUCT-01: underpass/viaduct structural pass adds concrete fascia/parapets, cap rails, transverse diaphragms at 4m intervals and pier footings; existing shared PBR materials reused. GFX-LAMP-DETAIL-01: add housing endcaps/edge trims/mount detail to underpass fixtures; preserve diffuser map and light anchors. PERF-POST-01: full bokeh 32→12 taps, target scale .50→.375; Low/Eco 8 taps/.25; peripheral blur 8→6 taps; film grain amplitude reduced. CI and visual/performance acceptance pending.

GFX-TEXTURE-01: 23bab000 CI/deploy passed; regenerated concrete atlas default, visual acceptance pending. GFX-EST-STRUCT-01 / GFX-LAMP-DETAIL-01: correct swapped longitudinal/transverse dimensions of fascia, parapets, caps, diaphragms and fixture trims; batch tapered piers per chunk and supply flat normals and UVs. Global station phase preserved across chunk boundaries. Curved deck continuity and dedicated viaduct atlas pending. No changes to tunnel, physics or light anchors. CI and visual acceptance pending.

GFX-FIX-05 / GFX-TEXTURE-01: screenshot rejects prior tunnel fix. Route crown and upper walls to regenerated concrete region (previously ceiling); bind visible underside diffuser to fixture atlas; restore road-facing shoulder riser and top with textured concrete and mild ambient visibility. No light anchor or road physics changes. CI and visual acceptance pending.

GFX-TEXTURE-01: activate uploaded V2 atlas, validate PNG/WebP decoded pixel identity, exempt V2 from standalone caps, generate compact V2 only. No procedural source rewrite or UV changes. CI/deploy and visual acceptance pending.

GFX-FIX-05: V2 screenshot confirms uniform concrete, visible fixture textures and shoulder faces; remaining shoulder top flicker traced to coplanar service strip and degenerate transverse UV. Raise strip and covers, use arc-length transverse UV for shoulder only; replace rectangular communication runs with round conduits using plain metal atlas region; add batched additive fixture halo. Visual and GPU acceptance pending.

GFX-FIX-05: user visually accepted tunnel V2 concrete, tile, shoulders, conduits, ventilation and fixture geometry; only fixture optical glare remains open. Increase shared additive halo and add vertical viewing-angle lobe in same instance batch; no changes to lights or postprocess. CI and glare visual acceptance pending.

GFX-FIX-05 / GFX-TEXTURE-01: tunnel V2 final visual acceptance by user including glare; baseline d90320ce211ecbdc7fb579f1aab13840eba67d66 CI and Alpha deployment success. Freeze tunnel. GFX-EST-STRUCT-01: replace straight 16m deck/girder/fascia/parapet/utility boxes with continuous road-following swept sections, merged by material per chunk. Boundary regression test added. Dedicated viaduct atlas integration and visual acceptance pending.


GFX-PARKING-01 / PA V3 (VERIFY): uploaded 25/25 files match generated Git blob hashes at 5a8e7e9; root path retained. Load surfaces/objects/markings with profile-specific regions and guarded mip sampling. Face-local vending, WC, bin, bollard and damper materials; metric wall/roof/wood UV, tactile strip and PA signs. Full-width gore bounds and clipped bay paint, merged paint per chunk; no route collision/light-bank changes. Local asset validation PASS (24 WebP); 1,043 pure station/edge checks PASS; Vitest/TypeScript build and Alpha deployment pending CI, in-game screenshot/FPS acceptance pending. Existing V2 atlas files preserved but root manifest is V3.

GFX-PARKING-01: consolidate equal face material groups into one indexed draw group, and explicitly release cloned UV/index buffers on InstancedMesh disposal during chunk streaming. CI pending.


GFX-PARKING-01 — visual review V4 (VERIFY): user flagged gore/dashed-edge mismatch, inconsistent acoustic screens, uncovered truck exclusion areas, unlit amenity fixtures, and single angled bay stripes. Transfer the existing 3.05 m Wangan screen profile/UVs/posts to a shared module, retain mainline outside the pilot. Suppress dashed edge within gore, align edge & close nose; clip full-width diagonal paint polygons to gore/truck exclusion boundaries, leave three truck bays accessible, batch paint once per chunk; double round-ended 35-degree passenger separators. Two shelter and nine bollard diffuser anchors share nominal geometry and fixed PointLight bank (at most three local targets; no additional light allocation). V3 commit b562a725 CI and Alpha deployment PASS. V4 local pure geometry checks PASS (3,333 clipping/angle/anchor samples); V4 CI, visual and FPS acceptance pending. No new texture files or collision/route changes.


PERF-06 / PERF-STARTUP-01 / PERF-V8-01–04 (VERIFY): approved baseline 5babb1c0 CI 52606275658 and Alpha 52606275561 passed. Enable existing generated NPC LOD1/2 for Cinematic (40/90 m, 10 m hysteresis), keep original near models and 512 px cap; NPR exception stays. Prewarm far variants selectively. Cull minor static detail with interval hysteresis; preserve all road, collision and local lighting; cull decorative city halos beyond 350 m but retain beacon cores. Cap standalone secondary textures at 128, batch compatible street-lamp geometry and freeze static local matrices, reuse per-frame road projection. Reversible perfV8=0; fixed scale, blur and player graphics unchanged. See docs/wangan-v8-performance.md. Full CI/build and deployment PASS; actual FPS and visual acceptance pending.
Local verification: TypeScript `tsc --noEmit` PASS with recovered source tree; Vitest 76 files / 222 tests PASS, plus BodyLodAudit 1/1 PASS. Four asset-dependent GLB audits and ImpactPolicy audio-file test excluded locally (binary assets not materialized); standard EnvironmentAcoustics exclusion retained. Full repository CI and Alpha PASS for c425135; visual and performance acceptance remain pending.


### Loading-first owner acceptance — correction package
- P0: owner run `цы11.log` failed runtime gates (49.14 FPS, 6 new programs, 9 frames >50 ms); readiness coverage and NPC pool passed. Retain the loading-first architecture.
- IMPLEMENT/VERIFY: warm all NPC LODs in the real render-target pipeline, dark parked vehicles and parked boss candidates, particle materials/texture tiles. Add resource counts, drawing-buffer resolution and bounded memory-change diagnostics. CI and fresh browser acceptance pending.
- NEXT: profile GPU passes and visible geometry at unchanged cinematic B settings; select targeted optimizations only after attribution. Compare identical route and viewport; no lowering approved graphics as a substitute for acceptance.


### PS2 candidate fleet — transition
- IMPLEMENT: staged ten immutable owner-supplied candidate GLBs; preserved complete legacy fleet via archive/legacy-vehicle-fleet. Candidate audit computes decode/geometry/material/texture/rig-region evidence in a dedicated CI job.
- NEXT: use the audit results to calibrate the candidate fleet and disconnect the old player selection and parking bosses without removing required legacy fixtures. Keep NPC traffic, profile B and Loading-first unchanged. No candidate has yet passed visual or performance acceptance.

- IMPLEMENT/VERIFY: generate review-only calibration records from admission audit; retain source hashes, region candidates and explicit unresolved activation gates. CI and manual calibration pending; no runtime catalog change.

- IMPLEMENT/VERIFY: review-only named tire AABB estimates, normalized radius, track and wheelbase; incomplete regions explicitly reported. Hub fitting, axes, orientation and physical scale remain OPEN. No runtime changes.
