# Wangan unified texture standard

- Maximum size for every texture map: 512 × 512 px, independently per map/channel.
- PBR channels: Albedo (sRGB), Normal (linear), Roughness (linear), Metallic (linear), AO (linear); Emissive only where physically required.
- Shared surface families: concrete, painted concrete, galvanized steel, painted metal, rubber, service plastic, diffuser.
- Use tileable textures with consistent physical texel density; do not upscale small sources to pretend they contain more detail.
- Reuse shared maps/material families across chunks; do not create a new texture per streamed chunk.
- This standard applies to Wangan environment assets; it does not silently rewrite vehicle-specific texture policy.
- Current integration covers TunnelV2 and ExpresswayDetail concrete/metal surfaces. Fixture, road, sign and existing imported source assets remain to be migrated and audited.
- Acceptance gates: verify actual dimensions for all channels, visual seams at UV boundaries, correct color spaces, normal orientation, material response under CINEMATIC A lighting, GPU memory, draw calls, FPS and disposal.
