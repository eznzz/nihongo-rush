# Wangan viaduct — post-geometry surface texture audit

## Scope and method

This audit was performed after the box-girder fabrication and service-geometry pass. It maps the current generated meshes and material assignments in `src/world/ExpresswayDetail.ts` and the available PBR material library in `src/world/WanganTextureLibrary.ts` to the surfaces that actually need image detail.

The viaduct is a real-time scene. Texture work must add surface response and material variation; it must not replace structural geometry, seams, fasteners, drainage profiles or cast-shadow silhouettes.

## Findings

The current runtime creates 512 px procedural PBR maps for generic concrete, painted concrete, galvanized steel, painted metal, rubber and service plastic. The viaduct reuses a single galvanized-steel material for several different steel assemblies. The newly added bearing elastomer and expansion-joint seal currently use flat color materials. There is no viaduct-specific named UV/material-region manifest or dedicated weathered-steel/concrete-wear treatment.

That is sufficient as a fallback, but not for final material separation: concrete, main-girder steel, galvanized service hardware, plate steel, elastomer and reflective safety parts need distinct surface signatures.

## Surface-to-texture assignment

| Surface / element | Geometry remains real? | Texture region | Required surface information |
|---|---:|---|---|
| Deck soffit, fascia and broad concrete faces | Yes | `concrete_uniform` | Fine formwork grain, subtle aggregate and low-contrast pores |
| Exposed piers and crossheads | Yes | `concrete_weathered` | Vertical rain streaks, restrained dirt/efflorescence and localized tone variation |
| Main box-girder webs and flanges | Yes | `steel_weathered` | Structural-steel micrograin, restrained oxidation and paint/coating variation; no baked welds |
| Splice plates, stiffeners, bearing plates, bolts and weld beads | Yes | `steel_plate` | Darker plate-steel finish and subtle machining/rolled texture; fasteners and weld profiles stay geometry |
| Cap rails, drain clamps and tray brackets | Yes | `steel_galvanized` | Fine zinc spangle, restrained roughness and edge wear |
| Longitudinal drains and vertical downpipes | Yes | `drainage_metal` | Galvanized/coated metal with subtle water streaks; pipe cross-section and clamps stay geometry |
| Open U-section cable trays | Yes | `cable_tray` | Galvanized sheet-metal grain and restrained dirt accumulation; tray lips and supports stay geometry |
| Elastomer bearing pads | Yes | `rubber_bearing` | Dense matte rubber, compression sheen kept subtle, near-zero metalness |
| Chunk-end expansion-joint seals | Yes | `expansion_joint` | Dark elastomer with a restrained metal-edge response; seal gap/profile stays geometry |
| Reflectors and safety markers | Yes | `reflective_safety` | Reflective microprism/retroreflective appearance; actual light response and reflector shape stay geometry/material-driven |

## What should not become a texture

- Box-girder silhouette, flange/web overlap, diaphragms, stiffeners and splice-plate thickness.
- Bolt heads, anchor bolts, weld beads, bearing blocks and support interfaces.
- Drainage pipes, elbows/drops, clamps, cable-tray channel lips and brackets.
- Expansion-joint gaps, parapet edges and reflective-marker silhouettes.
- Baked shadows, ambient occlusion, fake cracks that change silhouette, or painted-on hardware.

These elements affect parallax, silhouette or shadows and must remain mesh geometry. Textures should only provide microstructure, color variation and roughness/normal response.

## Material-map requirements

The final atlas should use synchronized maps:

- BaseColor: sRGB.
- Normal: linear tangent-space OpenGL convention (+Y green channel).
- ORM: linear packed channels — R = AO, G = roughness, B = metalness.
- Opaque alpha; no baked lighting or emissive content.

The current generic procedural material maps do not provide the required distinct weathered-concrete, weathered-girder-steel, plate-steel, drainage and cable-tray looks. Those are the reason for the dedicated atlas regions.

## Texture scale and orientation

Use physical UV scale, not one stretched image across an entire chunk. Keep steel grain aligned with the girder/drain/tray longitudinal axis. Concrete weathering should read vertically on piers and crossheads. Keep repeated patterns tileable and avoid obvious repetition at support stations or chunk seams.

The packed region content aspect ratio is 480:224 (approximately 2.14:1). Recommended physical repeat sizes are specified in the atlas document. UV scale must compensate for the region aspect ratio; do not distort a 1:1 material feature to fill the rectangle.

## Acceptance gates before atlas integration

1. Confirm the geometry in straight and curved sections, at support frames and across adjacent chunks.
2. Inspect welds, bolt heads, bearing pads, drain clamps, vertical drops and cable-tray supports at close range.
3. Inspect the full structure with a moving camera for texture stretching, mirrored grain, popping and chunk-boundary discontinuities.
4. Check mip-level bleed, normal-map orientation, roughness response and material separation under day/night lighting.
5. Check draw calls, GPU texture memory and frame-time impact against the current procedural fallback.
6. Preserve all road, asphalt and Tunnel V2 assets and pixels outside explicitly approved atlas regions.

## Status

Surface audit complete. This document feeds `docs/viaduct-atlas-spec.md`. No atlas image has been generated or integrated yet.
