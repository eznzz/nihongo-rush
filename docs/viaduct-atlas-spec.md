# Viaduct atlas — performance-first trial

Three aligned 1536×1024 lossless WebP sources: BaseColor (sRGB), Normal (+Y, linear), ORM (R AO, G roughness, B metalness, linear). Source PNG comparison runs if the originals are present; their absence is reported. Compact copies are generated at build (768×512, normal vectors renormalized). Per-region dimensions are at most 512×512 or 256×256 compact; the full container is exempt from ordinary texture size limits.

The named top-left, exclusive-max UV registry is in `src/world/ViaductAtlas.ts`: pierConcrete, deckConcrete, girderSteel, weldSeam, splicePlate, drainPipe, mountingHardware, cableTray, rubberJoint, fixtureHousing. Every region uses 8 source-pixel gutters (4 compact). The experimental material binding uses shared textures and local UV repetition with explicit gradients. This is not a guarantee of mip-safe sampling at very distant LODs; inspect bleeding and shader cost in motion.

Default remains procedural. `viaductAtlas=1` enables compact, `viaductAtlas=full` enables full. All maps must load and match dimensions or procedural fallback remains. Existing geometry and light anchors are unchanged; weldSeam is registered but not independently bound because the current geometry has no isolated weld surface, and bearing pads keep their original material. No tunnel, road, or sign atlas changes. Distinct material regions can add batches; measure before enabling by default.

Acceptance: compare identical route, speed, camera and graphics settings, including straight/curved chunk seams, 1% low FPS, frame time, draw calls, triangles and texture memory. Inspect normal orientation, material coloration, tiling, distant mip bleed and fixtures. Actual GPU and visual acceptance pending.
