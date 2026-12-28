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
