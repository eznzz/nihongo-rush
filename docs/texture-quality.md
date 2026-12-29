# Texture quality profiles
| Preset | Asphalt | Environment | Player and NPC vehicles |
|---|---:|---:|---:|
| CINEMATIC | 256 | 256 | 512 |
| ECO | 256 | 128 | 512 |
| LOW | 128 | 64 | 256 |

Limits are maximum image dimension (pixels), no upscaling. Apply to decoded material maps including PBR and procedural textures across Expressway, Mountain and arena. Shared Wangan tunnel/viaduct atlases use tile budgets 256/128/64 and corresponding 768×512 / 384×256 / 192×128 sheets, preserving master region coordinates (the tunnel inset is adjusted to one output texel to reduce bleeding). Originals retained in source; build creates variants. Environment includes sky source; GPU-generated reflection/shadow and postprocess buffers use independent rendering settings. KTX2 experimental loading remains disabled until capped variants are available. Quality is selected on reload via ?quality=cinematic|eco|low. Physics and geometry LOD unchanged. Use ?textureAudit=1 and F8 to inspect loaded texture dimensions; visual acceptance and FPS measurement on target devices remain required.
