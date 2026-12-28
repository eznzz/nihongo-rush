# Viaduct surface audit — performance-first revision

Static code audit only; moving-camera acceptance and FPS measurement remain pending.

Retain existing shared concrete and steel PBR maps as fallback. Keep deck, girder silhouette, piers, bearings, major splice plates and service runs in geometry. Weld beads, small fasteners, minor clamps and surface wear belong in normal/basecolor/roughness textures. Low/eco profiles omit splice plates and reduce pipe and diaphragm density. Rubber bearings and expansion joints can retain inexpensive flat materials.

Consolidate concrete and steel surface families before adding new materials. Avoid separate textures for every fitting. Use globally phased physical UVs and verify curved sections, chunk seams, mip bleed and moving-camera readability before final artwork. No new texture pixels have been authored.
