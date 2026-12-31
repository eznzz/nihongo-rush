# Candidate fleet transition

Ten owner-supplied GLB candidates are staged in assets/vehicles/candidates. Exact uploaded blob hashes are recorded in the manifest. The complete legacy fleet is preserved on archive/legacy-vehicle-fleet. Civilian traffic stays independent.

## Package 1 — admission gate
- Decode every original GLB and inventory unique and instanced triangles, primitive submissions (including a double-sided transparent estimate), materials, textures, animation/skin and bounding boxes.
- Report quantitative budget warnings rather than silently simplify; identify wheel, optics and exhaust regions in normalized coordinates. Forward sign is not inferred from filenames. Wheel/optics candidates are not final calibration.
- Save machine-readable reports even when individual assets fail. Licensing, visual parity, wheel fit, braking/steering and actual frame timing remain separate gates.

## Package 2 — candidate activation and retirement
- Build verified candidate source and packed visual templates; calibrate four wheel mounts, orientation, dimensions, optics, exhaust and provisional chassis settings before allowing normal drive. Keep source GLBs untouched.
- Keep the 240SX master and legacy calibration fixtures for regression audit until build dependencies are decoupled. Use the existing archive ref to restore the previous catalog. Exclude old player cars (not civilian traffic) from active selection and parking boss pool; remove stale legacy assets from release output once dependencies are replaced.
- Compare Loading-first with the same graphics profile B and fixed viewport. Zero runtime resource requests, shader variants and NPC misses; 120+ sec visual/performance check. Do not equate asset triangle count with runtime submitted triangles.
- Do not publish unverified replacement as the default until candidate audit/calibration checks pass.
