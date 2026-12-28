# Wangan viaduct — unified texture atlas specification

## Decision
The viaduct uses one unified texture atlas, following the accepted Wangan tunnel-atlas workflow. Do not create one image per beam, pier, bearing or utility object. All viaduct mesh UVs address named regions in the shared atlas.

## Source and delivery
- Master canvas: 1536 × 1024 px.
- Runtime delivery: lossless WebP; retain a PNG master for deterministic pixel verification and future editing.
- Maximum intended size of an individual material region: 512 × 512 px.
- Use explicit named rectangles in a checked-in atlas manifest. UVs must be derived from that manifest; never hand-copy approximate coordinates.
- Keep a protected gutter between regions and validate padding/edge bleed under mipmapping.
- No whole-atlas regeneration after approval. Future changes replace only the requested region; all other source pixels must remain identical.
- The atlas is a texture source, not a baked replacement for structural geometry. Bolts, plates, bearing blocks, drainage and cable trays remain actual mesh geometry where they affect silhouette or cast shadows.

## Planned material regions
1. concrete_uniform: clean, restrained structural concrete for deck soffit and broad concrete faces.
2. concrete_weathered: subtle weathering for piers, crossheads and exposed concrete.
3. steel_weathered: restrained weathered structural steel for box girders.
4. steel_galvanized: galvanized steel for service trays, rails and brackets.
5. steel_plate: darker steel for splice/end plates and bearing plates.
6. rubber_bearing: elastomeric bearing surface.
7. drainage_metal: drainage pipes and fittings.
8. cable_tray: cable-tray surface; tray geometry and supports remain separate.
9. reflective_safety: restrained reflective markings and barrier reflectors.
10. expansion_joint: dark elastomer/steel expansion-joint surface.

## Material rules
- Concrete: high roughness, low/no metallic response; no baked shadows, seams or fake geometry.
- Structural steel: restrained roughness and metallic response; avoid mirror-like finish.
- Galvanized parts: finer metallic response, visually distinct from painted box girders.
- Rubber: near-zero metalness and high roughness.
- Reflectors: use actual geometry/material response; do not bake light emission into the atlas.
- Keep all regions tileable where they are repeated across long swept surfaces.

## UV and validation contract
- Existing road, tunnel V2 and asphalt assets are out of scope and must not change.
- Add a manifest with region names, pixel rectangles, intended material and UV orientation.
- Validate atlas dimensions, rectangle bounds, non-overlap, gutters, decoded PNG/WebP pixel identity and that every referenced region exists.
- Generate compact/profile variants only from the approved master. Never rewrite the master during build.
- Check for mipmap bleeding, texture stretching, mirrored grain direction and discontinuities at chunk boundaries.
- Visual acceptance must include straight sections, curves, support frames, close-up bearing details and moving-camera inspection.

## Current status
Specification approved by the project owner. Atlas image generation, manifest, runtime integration and visual acceptance are pending. The existing procedural createWanganPbrMaps() materials are temporary fallbacks until atlas regions are integrated.
