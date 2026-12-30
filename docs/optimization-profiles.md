# Graphics profiles and optimization baseline

## Default cinematic

The default build is the optimized cinematic profile. It uses fixed scale, cooperative road/parking/city generation, shader warmup, adaptive shadow budgeting and 256-point shadow proxy geometry.

Launch:

`?map=expressway&parkingArea=1&quality=cinematic&fixedScale=1`

The default also enables simplified shadow and reflection quality while retaining the scene lighting, traffic, road markings and collision geometry.

## Arcade

The isolated arcade profile keeps the same road geometry, signs, markings and collisions while reducing secondary rendering cost.

Launch:

`?map=expressway&parkingArea=1&quality=arcade&profile=arcade`

Arcade disables PBR asphalt layers, secondary pavement detail, gantry compositing and film grain. It uses the eco texture budget and 40% secondary-effect density. Further toon/diffuse material work remains incremental.

## Performance mode

`perfMode=1` is an aggressive diagnostic mode. It disables most lighting, reflections, traffic models, contact effects, PBR layers and cinematic effects. It is not the visual reference build.

## Generation and frame budgets

Road, parking and detail generation yield between major stages. City chunks are queued and prewarmed before shader compilation. Tunnel generation already yields between shell, fixtures, cabling, fans and service elements. Geometry shadows use an adaptive budget and cached 256-point proxies.

## Validation

Use `npm test` and `npm run build`. For visual checks compare FPS, frame time percentiles, GPU time, shadow timings, shader program count and long-frame spikes at fixed scale.

## Handoff status

Current repository baseline is the optimized cinematic profile with fixed scale enabled by default. The isolated arcade profile is launched with `?quality=arcade&profile=arcade`.

Recent optimization commits:

- `d45863d` — optimized cinematic defaults;
- `68f066e` — low-resolution live reflection mode;
- `724468a` — compact tunnel detail spacing for arcade;
- `0c09922` — economical NPC LOD for arcade;
- `d2e3492` — compact city LOD for arcade;
- `ecb4553` — centralized arcade flags at startup;
- `a1543e0` — centralized city, shadow and reflection budgets;
- `dd140cf` — arcade profile regression coverage.

Before visual acceptance, run `npm test` and `npm run build`, then compare cinematic and arcade at fixed scale on open expressway, parking and tunnel scenes.

## Arcade material development (pending visual acceptance)

Arcade uses cached diffuse conversions for eligible NPC and parked-car surfaces, Lambert city facades without a roughness atlas, and Lambert road joints and drains. Tunnel fallback materials retain Standard identity and atlas compatibility while dropping secondary PBR maps. Shared texture generation is unchanged. Player materials, lighting and final visual acceptance remain pending. Run tests and build before merging the development branch.

Arcade tunnel textures now use a separate albedo-only cache, and the highway light pool is reduced from 18 to 12. Player optimization is restricted to named opaque rubber materials; body paint and light bindings are retained. These changes require visual acceptance.

Road concrete uses the Arcade diffuse factory. Asphalt remains Standard because parking and cutting variants depend on its material properties; the existing Arcade flags disable its PBR layers. NPC conversion excludes custom shader hooks, alpha maps, morph geometry and nested light assemblies. All development-branch changes remain pending build and visual acceptance.

## Arcade validation gate

Run `npm ci`, `npm test`, `npx tsc --noEmit`, and `npm run build` on the development branch before merging. Compare cinematic and arcade at identical fixed scale, vehicle, camera, traffic and route. Record open expressway, parking and tunnel FPS, p95 frame time, GPU time and shader program counts; verify lights, markings, signs, collisions and streaming. No performance gain is accepted without measurements.

The Arcade validation workflow runs TypeScript, unit tests and production build without deployment. A successful CI run is required before visual acceptance; it does not replace GPU measurements.

See [Arcade performance acceptance](arcade-acceptance.md) for the repeatable measurement protocol.

Arcade material safety: diffuse NPC conversion preserves baked light maps and excludes stencil, clipping, wireframe and nonstandard blending. Both vehicle paths exclude all morph channels and protected ancestor assemblies. Player rubber simplification clones eligible materials per vehicle instead of mutating shared source assets; materials shared with protected meshes are excluded. This is a static safety pass, pending runtime validation.

Arcade traffic LOD now uses dedicated 25 m / 70 m thresholds (previously shared Eco 35 m / 100 m), retaining 10 m hysteresis and existing generated assets. Other profiles are unchanged. Verify transition visibility and traffic geometry cost at fixed scale before acceptance. Material tests now cover clone isolation, baked lighting and protected render state.

Arcade city batches retain building placement, signs and both rooftop beacons. Empty beacon/halo batches are skipped, and static chunk transforms are frozen in Arcade independently of the world performance flag. Preserve rooftop beacon count and placement in future optimizations. Validate skyline visibility and chunk streaming before acceptance.

Texture budget consistency: direct Arcade texture-limit calls resolve to the existing Eco category matrix, including atlas sizing. Model texture traversal deduplicates shared materials per pass while preserving shader uniform handling. No light, sign or building counts are changed. Check atlas readability and texture sharpness before visual acceptance.

Traffic wheel preparation avoids unused axle fits for non-NPR cluster scoring, caches axle fits within one preparation pass, and selects the tallest wheel bounds in a linear scan instead of sorting. This shared loader optimization preserves wheel selection criteria and animation; validate all affected vehicle models before merging.

Traffic streaming now recognizes direct Arcade quality when selecting generated LOD assets and economy materials, independently of cinematic LOD. Template prioritization uses a linear nearest-entry selection rather than repeatedly sorting and rescoring the pending fleet. Frame-invariant timestep and impact decay are computed once per traffic update. Shared-path changes require regression checks in all profiles; no lighting counts are changed.

Traffic optics cleanup centralizes disposal of owned sprite materials and beam instances, including active and pooled models at teardown. Shared beam geometry/material and generated optical textures are disposed at teardown; source model geometry and textures are deliberately not disposed here. Warmup deduplicates material scans and optical camera caching distinguishes cameras within a frame. These shared-path changes preserve lamp counts and require lifecycle and multi-camera regression checks. Teardown must occur after asynchronous loading/warmup has finished.

City streaming allocates facade and sign atlases directly at the explicit city profile budget, avoiding repeated texture traversal of chunks that only reference already-sized shared textures. Chunk construction reuses temporary sign transforms, inverse matrices and beacon vectors; stored instance matrices remain independent. Both original rooftop beacons are retained. Halo visibility scans are skipped only when the profile already has no halos. Verify atlas readability and profile parity in visual acceptance.

Tunnel batches explicitly mark instance matrices for upload and freeze only their own static local transforms in Arcade. Emergency sprite station lists are reused within each build, and tunnel teardown is idempotent. NPC morph-channel protection tolerates absent attributes. No fixture spacing, geometry detail, or light counts are changed by this patch. Verify asynchronous atlas replacement and tunnel streaming in acceptance tests.

Texture CPU resize uses scalar RGBA accumulators instead of allocating an array per output pixel. HDR nearest-neighbor copies all four channels and calculates source coordinates once per pixel. Sampling and rounding rules are unchanged; odd-sized RGBA regression coverage is included.

Live reflection scheduling defers world-position and distance queries until the movement threshold is actually needed. The capture origin is refreshed when face zero starts, including timeout-triggered captures. Capture intervals, six-face order, resolution and reflection intensity are unchanged. This affects profiles with live reflections enabled, not the default Arcade configuration where they are disabled.

Frame loop shares the interpolated expressway tunnel blend across exposure, fog, audio and postprocess, reuses traffic footprint trigonometry, and skips reflection timing when no reflection capture is eligible. Physics-state projection remains separate from interpolated render position. No render passes, light sources or visual settings are removed. Validate audio transitions, fog and exposure parity.

Road streaming freezes static local matrices for Arcade independently of perfV8 detail culling. Gantry and shell instance buffers are explicitly marked dirty, shell bounds are computed during construction, acoustic panel texture generation avoids per-pixel arrays, and canceled builds reuse the existing chunk release path. No light count, detail visibility threshold or geometry spacing changes are introduced. Validate late street asset replacement and chunk reuse.

Lighting reuses parking and zone decisions per update and indexes occupied light keys without changing ranking, gain, positions or counts. Traffic skid marks reuse stored wheel vectors, upload only when a segment is written, and draw only initialized vertices until the ring fills. Shared-profile regression coverage is added.

Road projection reuses the centerline delta within each Newton iteration, and height queries evaluate elevation directly without constructing a second road point. Collision skid generation reuses four scratch wheel vectors and the already updated model world matrix. Skid storage copies coordinates, so scratch vectors are not retained. The skid test explicitly narrows the position attribute type. Validate numerical parity and skid placement across profiles.

Contact shadows select the nearest two eligible lights in one stable linear scan using a reusable array, preserving horizontal eligibility and three-dimensional ranking. Geometry shadow uploads reuse the attribute-name list. Shadow source counts, opacity, projection and geometry are unchanged. Verify equal-distance tie order and shadow parity in shared profiles.

Tire effects reuse smoke direction, calibration inverse matrix and existing wheel history vectors; exhaust smoke shares its outlet normalization per frame. Particle counts, random sampling, lifetimes and visual settings are unchanged. Added float HDR channel regression coverage for texture resizing.

Frame diagnostics reuse the existing road projection, avoid a temporary shader-key array and compute the slowest-one-percent mean without slicing. GPU profiler nested measurements no longer close a query owned by an outer measurement. Diagnostic metrics and render passes are retained; validate nested queries and trace parity.
