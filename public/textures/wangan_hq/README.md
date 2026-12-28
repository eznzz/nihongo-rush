# Wangan Unified PBR Texture Library

Approved maximum resolution: **512 × 512 px per texture map**. This applies independently to Albedo, Normal, Roughness, Metallic and AO maps; no atlas or individual channel may exceed the cap.

Runtime procedural materials are generated deterministically by `src/world/WanganTextureLibrary.ts` and use tileable UV wrapping. Current surface families: concrete, painted concrete, galvanized steel, painted metal, rubber, service plastic and diffuser. The library produces Albedo (sRGB), tangent-space Normal, Roughness, Metallic and AO maps. Generated dimensions are clamped to 512 px.

Integrated in this pass: TunnelV2 concrete/panel/metal surfaces and ExpresswayDetail concrete, service metal and structural steel. Existing fixture diffuser/housing maps and road-surface assets remain separate until migrated to this common library. Visual review, full build and runtime memory/performance validation are required before promotion.
