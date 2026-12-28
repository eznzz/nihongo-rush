# Viaduct atlas — provisional performance-first brief

Status: provisional, supersedes the earlier 1536 × 1024 ten-region design. Final dimensions and artwork are blocked on geometry visual acceptance and baseline performance measurements.

Prefer two reusable surface families: concrete and weathered/galvanized steel. Bake restrained welds, small fasteners and wear into surface maps where appropriate; keep major silhouette and support geometry. Reuse existing procedural PBR maps until replacement is validated. Flat rubber materials need no dedicated tile. Avoid extra draw calls and per-object textures.

Evaluate 512 or 1024 square power-of-two maps, shared BaseColor (sRGB), Normal (linear +Y), and packed ORM (linear). Choose actual resolution using screen coverage and GPU memory measurements. A repeating atlas subregion requires correct local wrapping and mip-safe sampling; do not introduce custom shader complexity without benchmarking against separate shared tileable maps. Preserve road and tunnel assets.

Acceptance: same route, camera, speed and graphics settings; compare frame time, 1% low FPS, draw calls, triangles and texture memory. Check straight/curved geometry and chunk seams first. No atlas generation or integration is claimed.
