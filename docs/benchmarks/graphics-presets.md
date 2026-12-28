# PERF-07 graphics preset benchmark

Use the same Alpha build, browser, GPU, viewport, car, route, traffic setting and driving sequence. Keep the tab visible. Run each preset at least three times, at least 60 seconds after startup, with perfTrace=1 and quality=low, eco, full respectively. First compare adaptive defaults; repeat with fixedScale=1 separately. Do not mix GPU pass tracing with ordinary runs. Export console lines containing Wangan benchmark to separate text logs.

Run `node scripts/compare-performance.mjs low.log eco.log full.log`. First interval of each file is discarded as warmup. FPS is weighted by measured seconds. P95 and 1% low are worst interval values, not pooled percentiles. Calls and triangles are interval-end samples, not frame averages. Record GPU pass data from the original logs separately. Random traffic and driving differences remain confounders; repeat and report spread. No FPS result until actual browser runs are collected.

Each log must contain a single preset. The comparator rejects mixed presets, incompatible viewport/settings and invalid measured rows. NPR is exempt from geometry simplification; do not treat 6000 as a hard cap for NPR.

### Long-run resource stability
Use the same preset and route for at least 15 minutes after warmup. Record existing Wangan benchmark texture, geometry, program and city chunk counts every interval. Compare repeated visits to the same road section, not unrelated tunnel/open sections. Counts are resource objects, not VRAM bytes; persistent growth warrants investigation, but initial shader compilation and rolling cache growth are expected. Preserve BFCache on pagehide with persisted=true.

### Before/after optimization series
Compare baseline e01cbf0's parent (f184132 or the actual recorded pre-series revision) and optimized fcb3235 using identical settings. Name logs `baseline__full-1.log` and `optimized__full-1.log` (repeat 2 and 3). Run `node scripts/compare-performance.mjs --by-build baseline__full-1.log optimized__full-1.log` with all repetitions. Build labels are supplied by filenames, not independently verified. Keep at least 60 measured seconds per run; record actual revision, hardware and route separately. No browser measurements have been collected in this package.


## Approved graphics revision (partial implementation)
Eco uses Default postprocess and bokeh; Eco and Low share the Default 18-light budget. CI, performance and visual acceptance pending. Texture caps (256/512), Cinematic naming, fixture correction and original GLB geometry remain pending.

Cinematic is now exposed in the menu; legacy full/high selection migrates to cinematic. It currently uses Default rendering behavior. Street GLB synthetic emissive markers removed; tunnel housing connects to crown while diffuser position is unchanged. Visual acceptance pending.

Revised approved specification: exactly Eco, Low and Cinematic (default); legacy quality values normalize to Cinematic. Eco/Low retain equal existing LOD and 256 px textures; Cinematic targets original geometry and 512 px textures. Eco variant generation now requests 256 px; existing binaries and runtime caps remain pending.

Cinematic now forces original player and NPC GLB paths; NPC economy materials are restricted to Eco/Low. Existing NPC distance thresholds 35/100 m with 10 m hysteresis retained. Original NPC calibration and performance require runtime QA. Player economy LOD remains conditional on existing optimized model selection.

Runtime decoded vehicle material images are now resized to 256 px (Eco/Low) or 512 px (Cinematic), including player LOD and ordinary NPC loads. Compressed/data/cube textures and world assets are not covered by this change; CI and visual QA pending.

Texture budgets are independently configurable for player, NPC and environment. Initial track/city decoded mesh material textures use the environment budget; streamed assets and special texture types require further coverage. Source GLBs are unchanged.

Completed expressway chunks, streamed city chunks and asynchronous street-light GLB loads now apply the environment texture budget. Special texture types and other world paths remain pending; source assets unchanged.

Explicit player/NPC KTX2 overrides are temporarily disabled in favor of decoded texture paths until capped compressed variants are available. Oversized compressed/data/cube textures encountered during traversal emit warnings rather than being silently resized or corrupted. This is diagnostic coverage, not a universal hard cap.

Unsigned-byte RGBA DataTexture without custom mipmaps is now resized using channel-wise box filtering, avoiding canvas color conversion. Other data formats, cube maps and compressed textures remain diagnostic-only.

Production Eco/Low now automatically select the calibrated 240SX optimized model and existing body-only LOD path, without a model query override. Cinematic retains original geometry. Other player cars do not yet have verified body-only LOD assets; their existing binding path is retained to avoid changing wheel/physics calibration.

Imported player Eco/Low now report post-binding body LOD candidate/protected triangle counts. This audit does not modify geometry or certify candidates as visually safe. Wheels outside the body root are excluded; named optical, moving, transparent and skinned parts are conservatively protected.

GFX-GLB-01 WIP: reversible imported body geometry swap infrastructure added with tests; original bounds and mesh identity retained. Simplifier integration and visual validation pending; no runtime activation yet.

GFX-GLB-01 WIP: Meshopt index-only body simplifier added, target ratio 0.45 and error 0.01 with locked borders, preserving vertex attributes. Unit test added; runtime activation and per-car visual validation pending.

GFX-GLB-01 WIP: imported player Eco/Low activate Meshopt body index reduction after wheel, collision, light and exhaust binding. Logs report before/after candidate and protected triangle counts. Cinematic bypasses this path. Per-model visual acceptance and actual reduction remain unverified; unsupported meshes retain original geometry.

GFX-TEXTURE-01 WIP: ?textureAudit=1 logs loaded material texture dimensions by player/NPC/track/city at readiness and on F8. Includes direct shader uniforms and sprites/lines/points, deduplicates within each root and excludes render targets. Pending images and oversized textures are reported; scene background and standalone environment maps are not covered by this audit. Browser validation pending.

GFX-TEXTURE-01: fix TS2345 in texture audit test by using a real DataTexture instead of an invalid TexImageSource mock. Previous d7da505 CI/deployment failed at TypeScript build; fix verification pending.

GFX-TEXTURE-01: 8f03a91 CI and Alpha deployment passed. Extend opt-in texture audit to standalone scene background and environment textures, deduplicating within the environment report; render targets remain excluded. Added regression test. Actual sky budget compliance and browser verification pending.

GFX-FIXTURE-01 / GFX-GLB-01: user visual logs show suspended tunnel fixtures and five Cinematic NPC original GLB 404s. Compact housing now spans y=6.97–7.15, diffuser center y=6.935; existing lighting anchors unchanged. Cinematic NPC originals load from tracked public/vehicles/traffic instead of generated models. User logs also show immutable WebGL texture errors in all presets and no active live reflection; investigate separately. CI/deployment for 53b30aa passed. New visual/runtime verification pending.

GFX-PROFILE-01: experimental fxTest=a/b/c/d control disables new runtime texture resizing, player geometry LOD and NPC geometry LOD; fixed render scale and per-pass GPU tracing. A both effects, B bokeh only, C blur only, D neither; composite haze retained. Use quality=cinematic consistently. Dynamic texture residency and immutable texture root cause remain pending. 302a81a CI and deployment passed; new runtime verification pending.

WANGAN tunnel follow-up: remove legacy emissive road-side light bands from the TunnelV2 asphalt material, align ceiling diffuser tint and point-light color to the cool-white tunnel profile, and match point-light height to the flush-mounted diffuser. Add instanced emergency phone/fire/exit/distance wall sprites. Underpass viaduct detailing now uses tapered piers, footings, crossheads, bearings and four longitudinal girders under a continuous segmented deck. Runtime visual acceptance pending.
