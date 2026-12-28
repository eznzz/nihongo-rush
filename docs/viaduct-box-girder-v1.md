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
This is a real-time visual/game-environment model, not a construction-ready structural design. The dimensions are visual design parameters, not validated engineering calculations. This visual-detail pass adds repeated web splice plates, visible weld-bead geometry, bolt heads, web stiffeners, bearing elastomer pads and anchor bolts, chunk-end expansion-joint seals, road-following cylindrical drainage runs, vertical drops at support frames with clamps, and open U-section cable trays with periodic supports. Internal access openings and a dedicated viaduct texture atlas remain out of scope for this geometry pass.

## Validation
The focused unit tests cover the symmetric girder layout and flange/web containment, support and diaphragm stations, globally phased field-splice stations, pier normals/UVs, swept-section chunk boundaries and cylindrical drainage-pipe ring continuity. CI, unit tests and production build passed at commit `ea01e3740b38f5b9c74949f26a1bf5dbf0ce8728`. Browser visual acceptance remains mandatory for weld scale, bolt visibility, curve transitions, drainage clearances, chunk seams, moving-camera aliasing and GPU cost. This is a real-time visual/game-environment model, not a construction-ready structural design.
