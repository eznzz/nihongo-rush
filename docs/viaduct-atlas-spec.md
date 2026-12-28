# Wangan viaduct — unified texture atlas technical specification

## 1. Decision and scope

Use one shared, named-region atlas layout for the viaduct. Do not create a separate image for each beam, pier, bearing or utility object. All viaduct material UVs must resolve through a checked-in manifest.

The surface audit is complete: [post-geometry surface texture audit](viaduct-surface-texture-audit.md). This specification is the production brief for the atlas source artwork and its runtime integration. It does not claim that atlas images have already been generated.

Structural geometry remains real mesh wherever it affects silhouette, parallax, clearances or cast shadows. The atlas supplies only surface color and PBR microstructure.

## 2. Deliverables

Create three synchronized master atlases, each exactly 1536 × 1024 px:

| Map | Master | Runtime | Color-space / channel contract |
|---|---|---|---|
| BaseColor | `wangan-viaduct-v1-basecolor.png` | lossless WebP | sRGB; opaque; no baked light/shadow |
| Normal | `wangan-viaduct-v1-normal.png` | lossless WebP | Linear tangent-space OpenGL normal (+Y green channel) |
| ORM | `wangan-viaduct-v1-orm.png` | lossless WebP | Linear; R = AO, G = roughness, B = metalness |

Keep PNG masters for editing and deterministic pixel verification. Runtime WebP files must decode pixel-identically to their PNG source for each map. Do not pack normal or ORM data into the BaseColor color channels.

Also deliver:

- `wangan-viaduct-v1.regions.json`: named region rectangles, inner content rectangles, material class, UV orientation and physical repeat size.
- A validation script/test for dimensions, region bounds, overlap, padding, required names and PNG/WebP decoded pixel identity.
- A runtime loader/material binding that consumes the manifest. Do not hand-copy approximate UV coordinates into mesh code.

## 3. Atlas layout and exact region rectangles

Coordinate origin is the top-left pixel. Each 512 × 256 cell contains a 496 × 240 packed rectangle with an 8 px edge-dilated border around a 480 × 224 content tile. The clear gap between neighboring packed rectangles is 16 px. The final row has two reserved cells for future approved additions.

| Region | Packed rect [x, y, w, h] | Content rect [x, y, w, h] | Intended use |
|---|---:|---:|---|
| `concrete_uniform` | [8, 8, 496, 240] | [16, 16, 480, 224] | Deck soffit, broad concrete faces, fascia |
| `concrete_weathered` | [520, 8, 496, 240] | [528, 16, 480, 224] | Exposed piers and crossheads |
| `steel_weathered` | [1032, 8, 496, 240] | [1040, 16, 480, 224] | Main box-girder webs and flanges |
| `steel_galvanized` | [8, 264, 496, 240] | [16, 272, 480, 224] | Cap rails, clamps and galvanized brackets |
| `steel_plate` | [520, 264, 496, 240] | [528, 272, 480, 224] | Splice/end plates, stiffeners, bolts and bearing plates |
| `rubber_bearing` | [1032, 264, 496, 240] | [1040, 272, 480, 224] | Elastomeric bearing pads |
| `drainage_metal` | [8, 520, 496, 240] | [16, 528, 480, 224] | Longitudinal drains, vertical drops and fittings |
| `cable_tray` | [520, 520, 496, 240] | [528, 528, 480, 224] | U-section trays and sheet-metal covers |
| `reflective_safety` | [1032, 520, 496, 240] | [1040, 528, 480, 224] | Reflectors and safety markers |
| `expansion_joint` | [8, 776, 496, 240] | [16, 784, 480, 224] | Elastomer joint seal and restrained metal-edge surface |

The remaining cells [520, 776, 496, 240] and [1032, 776, 496, 240] are reserved and must remain unchanged unless explicitly approved. No region may exceed 512 × 512 px. Packed rectangles must not overlap.

## 4. Material authoring brief

| Region | Visual direction | PBR target |
|---|---|---|
| `concrete_uniform` | Neutral structural concrete; fine pores, subtle aggregate and restrained formwork grain | Metalness 0; roughness 0.88–0.98 |
| `concrete_weathered` | Same concrete family with vertical rain streaks, mild dirt/efflorescence and localized tonal variation | Metalness 0; roughness 0.90–0.99 |
| `steel_weathered` | Dark grey-blue structural steel, restrained coating wear and localized oxidation; no dramatic rust patches | Metalness 0.45–0.70; roughness 0.55–0.78 |
| `steel_galvanized` | Fine zinc spangle, cool grey finish and subtle edge wear | Metalness 0.70–0.90; roughness 0.48–0.72 |
| `steel_plate` | Slightly darker rolled plate steel; restrained machining/rolling direction | Metalness 0.65–0.85; roughness 0.55–0.78 |
| `rubber_bearing` | Dense charcoal elastomer, matte with only subtle compression sheen | Metalness 0; roughness 0.92–0.99 |
| `drainage_metal` | Galvanized/coated pipe surface with fine water streaking; no baked droplets | Metalness 0.65–0.85; roughness 0.50–0.75 |
| `cable_tray` | Galvanized folded sheet metal, subtle zinc grain and dust accumulation | Metalness 0.70–0.90; roughness 0.50–0.75 |
| `reflective_safety` | Restrained retroreflective microprism appearance; avoid painted emissive glow | Metalness 0; roughness 0.25–0.48 |
| `expansion_joint` | Dark rubber with restrained metal-edge variation; joint profile itself remains geometry | Rubber portion metalness 0 / roughness 0.92–0.99; metal edge uses steel response |

Values are starting ranges, not hardcoded shader overrides. Runtime materials must retain physically plausible response under the existing lighting pipeline.

## 5. Tile scale, UV orientation and padding

The content tile aspect ratio is 480:224 (2.142857:1). Use the following repeat dimensions to preserve that ratio and avoid stretching:

| Region family | Physical repeat size (long axis × short axis) | Direction |
|---|---:|---|
| Concrete regions | 4.286 m × 2.0 m | Formwork grain follows the dominant casting direction; pier weathering vertical |
| Main girder / plate steel | 4.286 m × 2.0 m | Grain and coating variation follow the girder axis |
| Galvanized steel / drainage / cable tray | 2.143 m × 1.0 m | Grain follows pipe/tray axis |
| Rubber / expansion joint / reflective safety | 1.071 m × 0.5 m | No visible directional stretch; use region-specific orientation |

- Sample only the inner content rectangle; the 8 px border is edge extrusion for mip safety.
- Generate mip levels per region with edge extrusion repeated at every level. Do not generate a global mip chain that downsamples neighboring regions into one another.
- Preserve at least 16 px clear separation between packed rectangles at master resolution.
- Use anisotropic filtering appropriate to long swept surfaces; verify at oblique camera angles.
- Manifest UV orientation must explicitly state image origin, V flip and longitudinal grain direction.
- UVs must repeat by physical scale. Never map an entire 32/64 m chunk to one texture tile.

## 6. Geometry/material separation rules

Do not bake any of the following into the atlas: bolts, anchor bolts, weld beads, splice-plate thickness, stiffeners, bearing blocks, diaphragms, drainage pipe profiles, clamps, cable-tray lips/supports, expansion gaps, shadows or AO baked from the scene. These remain actual geometry and receive the appropriate material region.

Do not change existing road, asphalt or Tunnel V2 texture assets as part of this atlas task. Existing tunnel-atlas regions and pixel data are protected.

## 7. Build, integration and validation gates

1. Author all three PNG masters from the same region layout; preserve reserved cells and all previously approved pixels.
2. Create lossless WebP runtime copies and verify decoded pixel identity against PNG masters.
3. Generate the region manifest and validate dimensions, bounds, overlap, edge padding, names and UV orientation.
4. Integrate the atlas only into viaduct materials; retain the current procedural PBR maps as a reversible fallback until visual acceptance.
5. Validate normal-map handedness, roughness/metalness response, texture scale, mip bleed, grain direction and seams across adjacent chunks.
6. Inspect straight and curved viaduct sections, support frames, close-up splice/bearing/drainage details and a moving-camera pass.
7. Measure draw calls, texture memory and frame time against the procedural fallback. Do not claim performance equivalence without measured evidence.

## 8. Status

Technical specification is ready. Surface audit is complete. Atlas artwork, manifest, build validation, runtime integration and visual acceptance are pending. The existing `createWanganPbrMaps()` materials remain the fallback until those gates pass.
