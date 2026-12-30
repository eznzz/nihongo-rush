# Arcade performance acceptance

Use the same browser, device, viewport, vehicle, camera, traffic settings and fixed render scale. Confirm the HUD scale is identical; fixedScale alone does not guarantee identical profile ceilings.

Cinematic: `?map=expressway&parkingArea=1&quality=cinematic&fixedScale=1`
Arcade: `?map=expressway&parkingArea=1&quality=arcade&profile=arcade&fixedScale=1`

Warm both profiles before recording. Repeat each scene three times for at least 60 seconds, alternating profile order. Record the actual route, speed and weather/lighting settings. Avoid background tabs and distinguish cold startup from steady-state driving.

| Scene | Profile | Run | Scale | FPS | p95 ms | 1% low FPS | Draw calls | Triangles | Textures | Geometries |
|---|---|---|---|---|---|---|---|---|---|---|
| Expressway / parking / tunnel | | | | | | | | | | |

The existing HUD exposes these counters. Record periodic HUD samples, not just a single final reading. Its p95 is a rolling 240-frame statistic; do not treat averaged rolling p95 as a whole-run percentile. GPU time and shader program counts require separate instrumentation or browser profiling; mark unavailable metrics as N/A.

Check lane markings, signs, tunnel atlas, headlights, brake lights, player paint, parked cars, collision boundaries and streaming transitions. Compare screenshots at matching positions. Record any missing assets or console errors. No merge until CI passes and visual acceptance is recorded.

## Interim visual acceptance — package 28

Freeze feature changes at the acceptance preparation commit on `arcade/materials-npc`. The Arcade validation workflow uploads `arcade-visual-preview-<sha>` only after TypeScript, tests and production build succeed. Download and extract the artifact, then serve the extracted directory over HTTP (for example `python -m http.server 8080` from that directory). If the Vite base requires `/nihongo-rush/`, place the extracted contents in a `nihongo-rush` subdirectory of the server root. Use the profile query strings above. Do not dispatch Alpha deployment from this branch: that workflow targets the shared GitHub Pages environment.

Visual gate: compare rooftop beacon count and placement, building windows, street and tunnel lights, road signs, asphalt, traffic LOD transitions, parked vehicles, reflections, contact shadows, smoke and skid marks. Record screenshots and defects before resuming optimization. Keep main unchanged until validation and approval.
