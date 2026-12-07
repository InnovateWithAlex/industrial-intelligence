# Session 02 — Material & light

> Historical learning-session notes. Staged verification and release-status statements describe that phase, not the current review candidate. Use the main README for current setup.

Private learning exercise. The original Session 01 remains available at `/`; the new lesson is at `/session02.html`. Both pages are included in the production build. No new dependencies, imported models, external textures, financial calculations or animation are introduced.

## Windows acceptance
1. Save all editor changes. Complete any outstanding Session 01 experiments and restore the original `src/settings.js` values. Stop Vite with Ctrl+C. Keep the existing package-lock.json; do not delete or regenerate it unnecessarily. Check `git status --short` and `git diff -- src/settings.js`. The expected state is only the untracked lockfile. Stop on unexpected changes.
2. Use the complete local repository and locked dependencies; see the main README.
3. Run `npm.cmd run check` (five Node tests plus syntax checks) and `npm.cmd run build` (both HTML entries). Launch `npm.cmd run dev`, then open `http://127.0.0.1:5175/session02.html` manually. Confirm the original page still works.
4. Check camera orbit/zoom, machine detail, overview and reset. Switch all three lighting presets; vary key intensity; toggle shadows and environment reflections; switch material presets; vary roughness and metalness independently. Verify that only the test sphere changes material, not its geometry. Check keyboard navigation and a narrower browser window. Report console errors, rendering problems or sluggishness. Last-frame counters are not an FPS benchmark. Inspect `edge://gpu` for hardware acceleration status, without sharing unrelated system information.
5. Edit `src/session02-settings.js` one value at a time: `housingColour` from `#e5e0d4` to `#8b9b9e`; `sampleRoughness` from 0.25 to 0.85; `keyIntensity` from 3.2 to 0.8. Save after each change and inspect the scene. The starting preset uses the edited values; named presets use their defined values. Restore starting settings after collecting evidence. Do not commit experiments yet.
6. Record screenshot of overview and machine detail, lighting/material comparisons and test/build output. Once baseline is restored and checks pass, commit only the existing generated package-lock.json if untracked. No publication or licence grant is implied.

## Theory
Geometry is the shape. A mesh combines geometry and material and has separate position, rotation and scale. Metalness describes the exposed surface (paint is not bare metal); roughness controls reflection spread. The environment is generated using Three.js RoomEnvironment/PMREM, with no imported HDRI. Direct shadows and environmental reflections can be switched independently. Tone mapping compresses scene brightness to display range. This is a stylised fictional static production cell, not a safety-certified machine or process simulation.

## References
- https://threejs.org/docs/pages/MeshStandardMaterial.html
- https://threejs.org/docs/pages/WebGLRenderer.html
- https://threejs.org/manual/pages/materials.html
- https://threejs.org/docs/pages/RoomEnvironment.html

## Verification limits
Authoring runner: original bundle restored; syntax checks and five dependency-free tests passed. npm registry resolution remains unavailable in the runner; actual Vite build, real WebGL rendering, interactions and graphics performance must be verified on Windows. The tests cover configuration ranges, literal DOM references and absence of external URLs/fetch calls in the new runtime source, not a full security or visual test. No dependency or licence changes. No public release authorised.
