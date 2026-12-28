# Approved Wangan atlas

Upload the corrected original as `wangan-tunnel-v1.png` (1536 × 1024 PNG). Do not resize or split. The build validates this exact asset separately from standalone texture caps. Missing file retains existing signs. UV registry: `src/world/WanganAtlas.ts`. Mipmaps disabled initially to avoid cross-region bleeding; visual distance filtering remains to be validated.

PNG is the retained source; production builds generate lossless WebP automatically. Runtime loads WebP. Both containers are validated separately from standalone texture caps.
