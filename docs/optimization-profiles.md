# Graphics profiles and optimization baseline

## Default cinematic

The default build is the optimized cinematic profile. It uses fixed scale, cooperative road/parking/city generation, shader warmup, adaptive shadow budgeting and 256-point shadow proxy geometry.

Launch:

`?map=expressway&parkingArea=1&quality=cinematic&fixedScale=1`

The default also enables simplified shadow and reflection quality while retaining the scene lighting, traffic, road markings and collision geometry.

## Performance mode

`perfMode=1` is an aggressive diagnostic mode. It disables most lighting, reflections, traffic models, contact effects, PBR layers and cinematic effects. It is not the visual reference build.

## Generation and frame budgets

Road, parking and detail generation yield between major stages. City chunks are queued and prewarmed before shader compilation. Tunnel generation already yields between shell, fixtures, cabling, fans and service elements. Geometry shadows use an adaptive budget and cached 256-point proxies.

## Validation

Use `npm test` and `npm run build`. For visual checks compare FPS, frame time percentiles, GPU time, shadow timings, shader program count and long-frame spikes at fixed scale.

## Handoff status

Current repository baseline is the optimized cinematic profile with fixed scale enabled by default.

Recent optimization commits:

- `d45863d` — optimized cinematic defaults;
- `68f066e` — low-resolution live reflection mode;
- `a1543e0` — centralized shadow and reflection budgets;

Before visual acceptance, run `npm test` and `npm run build`, then validate cinematic at fixed scale on open expressway, parking and tunnel scenes.

## Hybrid Baked Lighting — approved direction

Cinematic remains the reference profile. Keep `shadowSimple=1` as the default. The first candidate disables asphalt normal and roughness layers by default, preserving the existing albedo, vertex-color wear and red road tint, geometry, markings and existing baked/emissive light contribution. `pbrAsphalt=1` restores the previous PBR layers for comparison. No lighting counts or building lights are changed in this candidate.

Next stage: bake static road, tunnel, parking and city illumination while retaining fixture placement, visible emitters, halos, zone transitions and vehicle lighting. Reduce dynamic lighting only after visual comparison of static illumination and vehicle response. Validate at fixed scale in parking, open road and tunnels; measure CPU/GPU passes and frame percentiles. Do not treat the first asphalt candidate as completed hybrid lighting.

### Static light bake prototype

`hybridBake=1` enables an experimental station-anchored vertex-color contribution on ordinary open-road asphalt and modern tunnel shell surfaces. It is not a full lightmap or replacement for dynamic lights; fixture count, parking and city illumination remain unchanged. The contribution is intentionally small pending visual calibration. Periodicity and symmetry have unit-test coverage. Keep the candidate opt-in until comparison and build checks pass.

### Parking and light-budget experiment

The parking asphalt prototype samples actual parking and amenity fixture stations into vertex colors. `hybridBake=1&hybridLights=1` additionally requests six actual highway light slots instead of eighteen on the expressway. This is a diagnostic comparison, not a calibrated replacement: static materials still receive dynamic light and city illumination is unchanged. Default light count remains eighteen. Compare parking, tunnel and open road before promoting either switch.

### City facade material comparison

`hybridBake=1&hybridCity=1` selects an unlit facade material using the existing facade atlas and provisional cool tint. Building geometry, windows, beacon geometry, halo geometry, signs and placement are unchanged. This is a material-cost experiment, not a calibrated facade lightmap. Default facade material remains unchanged. Evaluate brightness and color against the original before enabling by default.

### Fixture alignment and diffuse tunnel materials

Open-road and parking-main asphalt now sample actual street and parking fixture stations rather than a fixed periodic approximation. `hybridBake=1&hybridMaterials=1` additionally compares Lambert materials on atlas-backed tunnel shell surfaces, retaining atlas UV mapping, color, fog and vertex colors. Fallback surfaces and equipment are unchanged. Lambert still receives dynamic lighting; this is not full static/dynamic isolation. All switches remain experimental.

### Infrastructure and generation cost

The optional diffuse material comparison now includes concrete barriers and acoustic panels. Their existing color and albedo remain, but bump detail is omitted in the trial. Road bake generation filters fixture candidates once per longitudinal row and ignores contributions beyond four Gaussian radii (individual omitted gain below exp(-16)). Geometry and light placement remain unchanged. No measured frame-time improvement is claimed.

### Hybrid acceptance protocol

Compare same-revision logs using `node scripts/compare-performance.mjs --by-build baseline__run1.log hybrid__run1.log` (labels denote configurations here). Baseline: `map=expressway&quality=cinematic&profile=cinematic&fixedScale=1&shadowSimple=1&pbrAsphalt=1&perfTrace=1`. Candidate: same settings with `pbrAsphalt=0&hybridBake=1&hybridLights=1&hybridCity=1&hybridMaterials=1`. Repeat three times per configuration with identical hardware, viewport, vehicle, camera and route, at least 60 measured seconds each after first interval. Collect parking, open road, tunnel and transitions separately; use structureTrace=1 for section metrics and separate runs for GPU pass tracing. Log actual commit and screenshots. Benchmark rows now include hybrid flags and actual light count; comparator accepts cinematic and rejects mixed lighting within a file. No runtime measurements collected yet. Static/dynamic isolation remains incomplete; do not promote the six-light candidate before visual acceptance.

### Loading-first baseline

Expressway startup now defaults to preloading chunks -3 through 56 (60 chunks, 9.6 km total), with `preloadWorld=0` as a diagnostic escape hatch. The pinned cache retains the requested capacity instead of immediately shrinking to eight chunks. The existing per-chunk render warmup runs by default; final parking camera and lighting are compiled and rendered before level readiness. Exhaust light objects remain visible with zero intensity when inactive, avoiding shader light-count changes from exhaust visibility. This does not guarantee all shader variants or NPC pools are ready; memory, startup duration and runtime program counts require browser acceptance. Infinite road generation remains bounded and incremental beyond the prepared range.

Loading-first follow-up: warm and retain one NPC instance for every supported paint/LOD key, with bounded spare capacity for released instances. Report actual texture upload and road warmup counts in the existing loading package UI, and record NPC/road cache state at vehicle readiness. Simultaneous duplicate NPC keys may still miss the pool; browser validation remains required.

The full NPC warmup now retains up to the configured traffic slot count per supported variant, including LOD and paint keys. Spare instances share template geometry and materials, with independent optics. Readiness logs capture the initial GPU/cache inventory and runtime shader diagnostics count previously unseen keys. This is a bounded but potentially memory-intensive pool; browser validation is required before merge. The readiness inventory is diagnostic, not proof of complete compilation.

City chunks now retain their instanced geometry and sign batches across the prepared road range (plus the city visibility margin). Startup prebuilds this bounded cache; normal visibility changes detach and reattach resident groups rather than rebuilding them. Outside the pinned range the existing streaming path remains. City runtime build counters include initial builds before preload; compare against readiness inventory. Memory and visual acceptance remain pending.

Exhaust flame and smoke geometry is explicitly rendered during startup with zero opacity and restored visibility/culling afterward. Disabled postprocess passes are no longer compiled or resized. Parking validation uses the spawn heading and the rolling-road counters start after final parking validation. These changes do not establish that all GPU variants are resident; verify in browser traces.

Road and city warmup renders temporarily bypass frustum culling for active world batches, restoring original culling immediately afterward. Road warmup follows the local road heading. Each reserve NPC instance is rendered once during preparation to initialize independent instance buffers. Startup cost increases; no runtime culling policy changes. GPU residency and performance require browser validation.

Parking atlas shader specialization now uses per-material uniforms for region offset, scale, atlas dimensions and safe gradient limit. Program keys depend on wrap mode rather than region name; Three.js still specializes for material features and lighting. Sampling math and atlas assets are unchanged. Visual comparison of adjacent materials sharing a program is required before merge.

Tunnel and viaduct/cutting atlas region transforms now use per-material uniforms and common custom program keys. Existing sampling and gradients are retained. Added a unit test for identical viaduct sampler source across regions. Browser visual validation remains necessary.

Road preload waits for street-light model and tunnel atlas settlement before generating pinned chunks. Exhaust warmup waits for its atlas load or failure. Texture upload progress includes the final partial batch. These barriers preserve existing fallback behavior on asset errors; they do not yet enforce strict success for all assets.

Default strict readiness rejects missing required civilian NPC templates (when enabled) and an unavailable city manifest before gameplay. `strictReady=0` permits the previous degraded behavior for diagnosis. Optional atlas fallback behavior is unchanged. Readiness telemetry includes city cache and missing NPC template keys. This is a partial mandatory-resource gate, not a global network barrier.

Production optimized player LODs are now loaded, texture-shared and rendered before level readiness instead of being requested on camera-mode changes. The original-model cinematic path is unchanged. Missing optimized LODs now fail setup rather than silently triggering runtime fallback. Browser acceptance is pending.

City cache margins follow the actual profile ahead/behind distances. Cached chunks attach immediately rather than waiting for the incremental generation cursor. Strict readiness checks expected non-tunnel city chunks; telemetry reports missing chunks and instance attribute bytes (not total VRAM), and resets runtime build counters at readiness.

Road readiness checks pinned chunk coverage and reports deduplicated CPU backing-buffer bytes for geometry and instance attributes, plus instance counts. This is not a GPU memory measurement. Rolling-cache activation resets gameplay build/hit counters. Active loading rows show elapsed time at progress updates.

Readiness checks use the original requested road range, not the mutable rolling pin set. Startup pins are protected from rolling eviction while the player remains inside that range; lookahead generation is skipped when the next three chunks are already startup-pinned. Expressway loading-first pauses the normal frame loop even when shader warmup is explicitly disabled. Failed loading stages are marked and first-frame preparation reaches 100 percent.

### Loading-first acceptance checklist

Use cinematic profile B with fixedScale=1, shadowSimple=1, pbrAsphalt=0, perfTrace=1, preloadWorld=1, strictReady=1. Record a cold reload, complete loading stages, readiness JSON, and at least 120 seconds of driving from parking through tunnel and open road. Inspect adjacent atlas regions for visual correctness. Record runtime resource entries, shader variants, traffic pool misses, road and city builds, frame times and GPU timings. Acceptance targets: zero new programs, model/texture requests, pool misses and in-range builds; FPS >=59.5, 1% low >=50, p95 <=18ms, p99 <=22ms, zero frames >50ms. Compare against B at identical viewport and settings. Report startup duration, CPU buffer bytes and renderer object counts separately; these are not total VRAM. Repeat optimized profile with camera mode changes for player LODs. Browser execution is required; CI alone cannot establish these results.

Final static audit fixes: warm temporarily hidden distance-controlled detail meshes and city halos, restore visibility after rendering; reserve two additional rolling road slots for the startup boundary; log resource requests initiated after readiness via Resource Timing. Optional asset fallbacks and browser GPU eviction remain limitations.


### Loading-first acceptance correction package (2026-12-31)

Owner run `цы11.log`, 160.12 s, 7868 frames, 49.14 FPS, nine frames over 50 ms; readiness 41.72 s. All 60 road and 51 expected city chunks present; 285 NPC instances, 124 pool hits, zero misses. Runtime programs 179→185: four first at station 1475 m (1050.5 ms submission), two at 6285 m (98.2 ms). Renderer memory counters 481→483 textures, 1268→1369 geometries; these do not prove network loads or VRAM bytes. Mean GPU interval times 16.05–25.51 ms; full-frame timing does not identify individual passes. Last interval included resize.

Correction: exercise every NPC LOD/paint through the gameplay postprocess target; populate and warm actual spawn parking fleet plus dark civilian/boss template variants, including forced frustum visibility during warmup; pre-upload hidden sprite textures and collision tiles, render representative tire/collision particles with state restoration. Log post-ready resource counts, shader variants, actual drawing-buffer size, and bounded memory-counter changes with station/cache context. These changes do not assert that every runtime variant or GPU resource is now resident; no approved visual asset, LOD threshold, draw distance, postprocess or light count is changed.

Validation: rerun the original fixed-scale B URL for 120+ seconds without resize; then a separate identical route with `gpuPassTrace=1&renderTrace=1&structureTrace=1&frameTrace=1` for diagnosis (instrumentation adds overhead; do not compare this run directly to the primary FPS gate). Inspect scene vs blur/composite GPU timing and draw attribution before changing budgets. Resource observer counts only requests initiated after readiness and reported by Resource Timing, not in-flight requests or GPU uploads. Distinguish rolling lookahead outside the pinned range from in-range builds. Inspect parking and tunnel visual parity and record startup time and memory changes. No measured improvement or runtime acceptance claimed; browser log required.
