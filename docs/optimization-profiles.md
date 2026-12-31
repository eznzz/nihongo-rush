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
