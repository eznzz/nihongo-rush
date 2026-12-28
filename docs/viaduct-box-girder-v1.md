# Wangan viaduct — twin box-girder pass (v1)

## Scope
This change replaces the four simplified longitudinal concrete beam blocks in the underpass/viaduct detail pass with two continuous steel box-girder assemblies beneath the existing reinforced-concrete deck. The existing road profile, collision envelope, deck width, tunnel V2, asphalt and fixture anchors are intentionally unchanged.

## Current generated section
- Deck: existing 15.6 m wide reinforced-concrete slab, centered at y=7.25 m, 0.65 m deep.
- Main girders: two symmetric steel box sections centered at lateral offsets -3.8 m and +3.8 m.
- Box width: 2.15 m; top and bottom flange plates are 0.18 m deep.
- Webs: two 0.18 m plates per girder, with web center offsets ±0.985 m; web depth 1.58 m.
- Cross diaphragms: steel transverse members at the existing globally phased 4 m stations.
- Support frames: existing 32 m pier rhythm retained. Bearing pedestals and steel bearing plates are now aligned with the two girder centerlines, rather than the pier-column centerlines.
- Existing tapered reinforced-concrete piers, cap beams, footings, fascia/parapets, cap rails and service fixtures are retained.

## Geometry and continuity
The flange/web plates are generated as road-following swept surfaces and merged by material per chunk. Plate edges overlap by design to avoid gaps at the deck soffit and between webs/flanges. The existing shared station phase and swept-section chunk-boundary continuity are preserved.

## Explicit non-goals
This is a real-time visual/game-environment model, not a construction-ready structural design. The dimensions are visual design parameters, not validated engineering calculations. This pass does not yet add detailed welded seams, bolted splice plates, internal access openings, bearing anchor bolts, expansion-joint assemblies, drainage downpipes or a dedicated viaduct texture atlas.

## Validation
The focused unit tests cover the symmetric girder layout and flange/web containment, plus the existing support-station, diaphragm-station, pier-normal/UV and swept chunk-boundary regressions. Browser visual acceptance and CI remain required before merging.
