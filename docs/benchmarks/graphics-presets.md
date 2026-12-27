# PERF-07 graphics preset benchmark

Use the same Alpha build, browser, GPU, viewport, car, route, traffic setting and driving sequence. Keep the tab visible. Run each preset at least three times, at least 60 seconds after startup, with perfTrace=1 and quality=low, eco, full respectively. First compare adaptive defaults; repeat with fixedScale=1 separately. Do not mix GPU pass tracing with ordinary runs. Export console lines containing Wangan benchmark to separate text logs.

Run `node scripts/compare-performance.mjs low.log eco.log full.log`. First interval of each file is discarded as warmup. FPS is weighted by measured seconds. P95 and 1% low are worst interval values, not pooled percentiles. Calls and triangles are interval-end samples, not frame averages. Record GPU pass data from the original logs separately. Random traffic and driving differences remain confounders; repeat and report spread. No FPS result until actual browser runs are collected.

Each log must contain a single preset. The comparator rejects mixed presets, incompatible viewport/settings and invalid measured rows. NPR LOD2 retains 7357 triangles pending visual review; do not treat 6000 as a hard cap.

### Long-run resource stability
Use the same preset and route for at least 15 minutes after warmup. Record existing Wangan benchmark texture, geometry, program and city chunk counts every interval. Compare repeated visits to the same road section, not unrelated tunnel/open sections. Counts are resource objects, not VRAM bytes; persistent growth warrants investigation, but initial shader compilation and rolling cache growth are expected. Preserve BFCache on pagehide with persisted=true.
