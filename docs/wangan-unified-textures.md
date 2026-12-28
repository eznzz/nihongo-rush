# Wangan unified texture standard

- Maximum size for every texture map: 512 × 512 px, independently per map/channel.
- PBR channels: Albedo (sRGB), Normal (linear), Roughness (linear), Metallic (linear), AO (linear); Emissive only where physically required.
- Shared surface families: concrete, painted concrete, galvanized steel, painted metal, rubber, service plastic and diffuser.
- Use tileable textures with consistent physical texel density; do not upscale small sources to pretend they contain more detail.
- Reuse shared maps/material families across chunks; do not create a new texture per streamed chunk. Runtime library caches generated maps by surface family and resolution.
- This standard applies to Wangan environment assets; it does not silently rewrite vehicle-specific texture policy.
- Current integration covers TunnelV2 lining, concrete shell, painted metal, service-plastic details, galvanized metal and ExpresswayDetail structural concrete and steel. Fixture-specific maps, road markings and existing imported source assets remain to be migrated and audited.
- AO maps are generated and retained in the library but are not bound to meshes until their geometries provide a UV2 channel.
- Acceptance gates: verify actual dimensions for all channels, visual seams at UV boundaries, correct color spaces, normal orientation, material response under CINEMATIC A lighting, GPU memory, draw calls, FPS and disposal.

## Approved atlas workflow (supersedes standalone cap for atlas containers)
One generated 1536 × 1024 PNG; each registered region is at most 512 px. Shared GPU map, geometry UVs, no cropped texture files. Initial integration covers four existing wall sign types with fallback until the PNG is uploaded. Other equipment and tiled surfaces remain pending; do not map directional signs to actual exits without route validation. No lighting/postprocess changes. Mipmaps disabled until padded atlas is available. Visual acceptance pending.

Corrected PNG uploaded and renamed to canonical path without modifying image bytes. Initial fallback-only build passed CI and deployment; atlas-enabled build pending.

Production atlas format: lossless WebP generated from retained PNG by scripts/build-wangan-atlas.mjs before asset processing. No UV or dimension changes; GPU decoded footprint unchanged. CI and visual validation pending.

WebP CI and deployment passed (2,971,312 to 1,913,018 bytes). Equipment face integration uses one shared standard material and selected box-face UV groups; other faces retain fallback material. Existing cabinet, door, fan grille and electrical housing positions and dimensions retained. Additional material groups can increase draw calls; benchmark pending. Phone cabinet, tiled walls and light fixtures not migrated yet; avoid baked glow and repeated-atlas bleeding.

Fix TS2741 by preserving geometry subtype and widening sprite mesh geometry type. Phone cabinet added beneath existing phone sign stations with atlas front face and fallback material. This adds equipment geometry, not changes to light anchors or road envelope. Visual verification pending.

Interior panels and ceiling now sample repeated subregions via material shader UV fract mapping, with inset and no mipmaps. Existing geometry UV frequency and emissive parameters retained; standalone normal/roughness/metalness maps disabled on these atlas-bound materials to avoid unrelated UV sampling. This is a visual change requiring acceptance; runtime shader compilation and performance not yet verified. c10b364 CI and deployment passed.

Geometry audit: fan end is now a circular face sampling the fan region; electrical cabinet is .80 m high and .50 m wide, phone face .68 x .295 m. Signs follow local road tangent. Upper wall concrete and crown use separate atlas regions and shader cache keys. Door recess, fixtures and cable details still need geometry review. Visual acceptance pending; source inspection only.

Geometry refinement: door face 2.20 x 1.68 m, frame jambs/header, shallow wall mounting; no traversable opening. Cable supports now include wall plate and two horizontal brackets. Fixture housing center restored to 7.06 m with end caps; diffuser and light anchors unchanged. Fixture and cable atlas mapping deferred until region subdivision is verified. Project dimensions are provisional, not surveyed tunnel measurements.

Geometry detail package: fixture side trims, fan grille bars clipped to circular diameter, fire cabinet side frames, phone backing, small wall-base service ventilation grilles. Grilles are surface-mounted visual details, not drainage holes. Added atlas aspect ratio tests for door, phone and electrical cabinet. Previous two packages passed CI and deployment. New geometry and placement require visual acceptance; no surveyed dimensions claimed.

Wall UV correction: vertical wall textures now use longitudinal U and height V instead of rotated cross-section U. Add service-channel strip and slotted covers at wall base, outside main road envelope; no physics or drainage simulation. Covers use fallback material until atlas region is pixel-verified. 7b1b646 CI/deployment passed; new package pending verification.

Atlas runtime optimization: reorder box indices into two material groups (30 fallback indices, six atlas indices), preserving triangles and face UVs. Pending asynchronous mesh lists are cleared on load success or failure; later chunks bind directly or retain fallback. Regression tests cover all six faces. Runtime memory and draw-call improvement not yet measured.

Emergency door recess: inner wall segments split at door station, upper lintel retained, door leaf behind inner wall plane and deeper jambs. Outer tunnel shell remains intact; no new collision or traversable route. Visual verification pending.

Aspect correction: fire cabinet face 1.00 x 1.10 m, service grille .20 x .30 m, sign widths derived from registered atlas rectangles. Door header depth matches jambs. Dimensions based on registered UV bounds, not surveyed equipment or pixel-verified atlas. 7203b77 CI/deploy passed.

Cable channel: inward-facing upper channel surface samples existing cables atlas region; other faces retain original materials. This is provisional UV integration, not pixel-verified. Lighting and collision unchanged.

Fixture housing underside uses shared fixture atlas with rotated UV along longitudinal axis; emissive diffuser remains separate and light placement unchanged. Exit signage retained at actual door stations rather than arbitrary sprite stations. Negative station modulo normalized. Atlas region still provisional pending visual review.

Experimental tunnel asphalt: atlasAsphalt=1 binds the shared atlas albedo to existing tunnel pavement only; normal/roughness maps, geometry, markings and physics unchanged. Default retains approved asphalt. Pending atlas surface meshes are excluded from chunk merge until binding resolves. Texture audit reports valid 1536x1024 shared atlas separately. Drain/hatch region inspection remains open.

Visual review correction: one fire cabinet and one electrical cabinet per 160m chunk (alternating sides), one phone with adjacent smaller sign, remove blank green marker, move exit sign to wall. Spacing is a design trial, not a regulatory claim. Enable mipmaps and anisotropy to reduce distant tile aliasing; inspect for atlas bleeding. Concrete and light halo corrections and 256 variant remain open.

Compact atlas trial: atlas256=1 selects 768x512 WebP generated from original PNG, identical normalized UVs, per-region maximum <=256. Default remains 1536x1024. Build and audit validate both sizes. Upper wall strip uses ceiling concrete region provisionally. Visual verification and halo diagnosis pending.

Approved: Wangan uses one asphalt texture set throughout its entire length, including tunnels. Tunnel-only atlasAsphalt trial removed. Existing shared asphalt albedo, normal and roughness maps retained; tunnel material clone differs only in lighting-related emissive settings. No physics or marking changes. Final visual acceptance pending.

Visual review package: procedural concrete PBR replaces atlas concrete by default to avoid baked seams/stripes; tunnelConcrete=atlas restores previous appearance for comparison. Tile and equipment atlas retained. Fan pairs 160m, service grilles 80m, covers 40m are provisional design spacings. tunnelLightTrial=1 reduces tunnel point-light range and intensity only, leaving postprocess and fixture positions unchanged. This is diagnostic, not a confirmed halo fix. Shared asphalt remains unchanged.

Screenshot correction package: zero emissive on V2 panel/concrete and legacy tunnel wall/roof; disable old baked orange tunnel glow map; legacy fallback tunnel lamps use neutral white while open-road lamps retain warm color. Reduce concrete/painted-concrete procedural normal detail and low-frequency stains to reduce specular aliasing. Actual overlapping coplanar geometry has not been proven; residual flicker after rebuild requires mesh-level diagnosis. Dynamic fixture light and diffuser remain intact.

Modern TunnelV2 cleanup: legacy shoulder reflectors disabled for tunnelV2; old additive FixturePools road overlays are no longer created inside modern tunnel, but remain for underpasses. Tunnel longitudinal surfaces now compute normals from road tangent and cross-section tangent, avoiding per-chunk edge-normal discontinuity. Existing surface UV phase preserved. This does not yet prove all overlapping geometry removed; inspect side barrier and tile joints after deployment.

Regression correction: TunnelV2 analytic normals had sign opposite to index winding. DoubleSide rendering therefore flipped normals into the wrong hemisphere; corrected by reversing analytic normals to match triangle winding. Removed the duplicate legacy road curb strips when TunnelV2 is active; the V2 curb remains authoritative. This addresses black/unlit tunnel surfaces and one confirmed side-edge Z-fighting source. CI and visual validation pending.


Asphalt finish adjustment: raise procedural roughness map from 0.35–0.83 to 0.55–0.81 and set the CINEMATIC A scalar roughness to 0.95 (0.90 when PBR maps are disabled). Metallic remains zero. This reduces broad specular sheen while retaining wet-road lighting response, normal microstructure, albedo, wear and road lighting. Visual acceptance pending.


Headlight optical boost across player and NPC fleets: increase front beam intensity/range and widen SpotLight cone, enlarge and brighten front optical sprites, and expand NPC ground-beam footprint/opacity. Rear lamps unchanged. This is a shared lighting effect, not a per-car texture change. Verify brightness under CINEMATIC A and avoid excessive clipping/bloom; visual acceptance pending.


Visual acceptance 2026-12-28: tunnel presentation otherwise accepted by user; side shoulder/guard surfaces were missing their concrete texture. Keep outer shell and portal material unchanged, but bind the two longitudinal inner shoulder barrier strips to the existing textured concrete PBR material (albedo/normal/roughness), avoiding the darker outer-shell material. No geometry, UV scale, lighting, asphalt, vehicle or CINEMATIC A changes. Final check pending.


## Tunnel concrete source-of-truth and fixture atlas binding (2026-12-28)
TunnelV2 concrete has two explicit modes. Default remains procedural shared PBR `createWanganPbrMaps('concrete')` because the atlas concrete region previously showed incorrect/baked striping during visual review; `?tunnelConcrete=atlas` is the diagnostic atlas comparison mode. The procedural generator is deterministic, tileable CanvasTexture output cached by surface kind/resolution (512px default): albedo, normal, roughness, metallic and AO. AO is not bound without UV2. This is a synthetic material, not scanned/photo concrete. Do not silently switch default to atlas until the concrete region's pixel content, UV repeat, mip bleed and in-game appearance are visually accepted. TunnelV2 luminaire housing now uses the atlas `fixture` region on its designated front face through the existing atlasBoxFace/applyEquipment pipeline; non-atlas faces use a neutral metallic fallback, not a second generated painted-metal texture. The diffuser remains an untextured neutral emissive surface, because the visible glow is produced by the actual light/postprocess rather than baked into the atlas. Fixture geometry, light anchors, color and intensity are unchanged. CI and Alpha visual verification pending.


## Uniform tunnel concrete atlas regeneration (2026-12-28)
The atlas build now deterministically regenerates only the registered `concrete` rectangle [4,4,353,269] in the canonical 1536x1024 RGBA atlas. The replacement is a neutral, low-contrast, seamless concrete microtexture generated from periodic multi-frequency fields; it removes directional bands and large stains while retaining subtle aggregate variation. Every pixel outside this rectangle is copied unchanged from the source buffer. The same generated atlas feeds the lossless production WebP and 768x512 compact WebP. CI regression test verifies deterministic output and pixel identity outside the concrete rectangle. This is a generated material texture, not a scanned concrete photograph. Fixture region and all other atlas regions are retained unchanged.


## Atlas concrete approved as TunnelV2 default (2026-12-28)
After deterministic regeneration of the concrete region, TunnelV2 now samples the atlas `concrete` region by default. The shared procedural PBR concrete remains available only as an explicit comparison/fallback with `?tunnelConcrete=procedural`. The atlas concrete uses the existing tunnel shader region repeat and scalar roughness; it does not bind unrelated procedural normal/roughness maps. CI regression test verifies the default and explicit override. Visual acceptance under CINEMATIC A remains required before closing the tunnel phase.

Visual regression correction: all interior upper shell surfaces sample regenerated concrete, not the untouched ceiling rectangle. Visible diffuser bottom face samples fixture atlas using existing rotated UV geometry; actual light sources unchanged. Road-facing shoulder riser and top restored between road edge + .12 and wall, with concrete atlas and mild emissive floor to prevent black appearance. Atlas URL version bumped. Original atlas ceiling rectangle preserved but no longer used on interior shell. Visual validation pending.

V2 uploaded atlas is now canonical at runtime. Build verifies decoded PNG/WebP identity and generates only compact derivative; V1 and V2 originals remain untouched. Existing UV registry unchanged. CI and visual acceptance pending.

V2 visual follow-up: shoulder top service strip separated vertically from concrete and transverse UV uses section arc length for shoulder only. Two communication runs represented as round conduits (artistic assumption, not surveyed infrastructure), with plain metal atlas region [930,875,1015,1000] rather than repeating baked cable rack brackets. Existing supports retained. Shared additive halo instanced below each fixture; no new light sources or postprocess passes. Visual/GPU review pending.

User accepted tunnel geometry and materials; remaining optical glare only. Shared halo opacity .85, tone mapping disabled, horizontal footprint 1.65 x 4.8 m plus vertical 1.45 x .85 m lobe for forward viewing. Existing atlas, lighting and geometry unchanged. GPU and visual validation pending.

Tunnel V2 final visual acceptance confirmed by user, including fixture glare. Frozen baseline d90320c (CI and Alpha deployment successful). Viaduct development must not modify tunnel atlas or materials.
