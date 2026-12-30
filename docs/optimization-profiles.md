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
