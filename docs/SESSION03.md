# Session 03 — Motion & mechanics

> Historical learning-session notes. Staged verification and release-status statements describe that phase, not the current review candidate. Use the main README for current setup.

Private learning exercise under the existing V05 mandate. Not a real factory, safety-certified robot, physics simulation, throughput forecast or financial model.

## Learning architecture
- `session03-settings.js`: nominal 12-second demo cycle, initial speed, easing and arm colour. Bounds: 6–30 seconds; speed 0.25–2x.
- `session03-motion.js`: pure elapsed-time phase model, part position, travel-driven roller angle and two-link planar inverse kinematics inside a yawing base. A forward-kinematics function independently reconciles the computed target position. No Three.js dependency in this file.
- `session03.js`: Three.js groups for base, shoulder, elbow and wrist; pose and workpiece sampled from the same clock. A wrist compensation angle keeps the tool vertical. The gripper is visually aligned; this is not physical gripping, collision avoidance, path planning, torque, robot calibration or machine safety validation.
- `setAnimationLoop` receives timestamps; ordinary frame deltas advance simulated elapsed seconds, multiplied by playback speed. Long stalls are capped at 0.1 seconds to avoid large visual jumps; hidden tabs automatically pause. Thus simulated time may lag wall time under severe stalls. Rendering is on demand when stopped/paused; frame count does not determine the sequence.
- Run resumes; Pause holds time; Step advances 0.5 simulated seconds when stopped/paused, regardless of playback speed; Stop returns to initial time/count; Reset additionally restores camera, shadows, default speed and easing. Initial state is stopped, including when reduced motion is preferred.
- Inbound feed (0–3s), approach (3–4s), lift (4–5s), transfer (5–7s), place (7–8s), retract (8–9s), dispatch (9–12s) at the nominal duration. Conveyor travel is linear, robot motion can use smoothstep or linear interpolation. One demo cycle counted on completion. The next workpiece appears at the entry when the old one exits; it is a teaching loop, not a physical recycling animation. All phases scale with cycleSeconds.
- The 10-second foreground measurement reports mean render-loop callback cadence, p95 callback interval, interval count, drawing buffer resolution, speed and shadows setting. It does not measure isolated GPU execution time or maximum GPU performance. Keep the camera and window still; compare on/off under the same conditions. Changing speed, easing, shadows, resizing, pausing or hiding the tab cancels an active measurement.

## Windows acceptance and learning
1. Use the complete local repository and locked dependencies; see the main README.
2. Stop only the V05 Vite process with Ctrl+C in its own terminal. If 5175 remains in use, do not kill unknown processes; identify the existing V05 terminal or report it. Existing dependencies suffice. `npm.cmd run check` (16 tests expected), `npm.cmd run build` (three entries), `npm.cmd run dev`. Open `http://127.0.0.1:5175/session03.html`. Verify earlier two pages still render.
3. Run and observe feed, approach, lift, transfer, place, retract and dispatch. Check that the part follows the gripper and is placed on the outbound conveyor. Observe the next workpiece appearing at the entry. Watch for visual intersections; collision safety is not tested. At nominal speed, completed cycle counter advances every 12 simulated seconds.
4. Pause mid-transfer, observe time and part freeze, Step +0.5s, resume, compare 0.5x and 2x, Stop, Reset. Test orbit/zoom and all camera buttons. Toggle smoothing and shadows. Check narrow viewport and keyboard controls. Confirm switching to another browser tab pauses motion; return and explicitly Run to resume.
5. At default speed and Overview, keep tab visible and camera still. Run Measure 10s with shadows on; record mean FPS, p95, resolution. Toggle shadows off and repeat. Restore shadows. Check Edge's `edge://gpu` WebGL2 status separately, reporting only acceleration status, not hardware identifiers or unrelated data. Screenshot results. No target FPS imposed until baseline measured.
6. Personal code experiments: edit `src/session03-settings.js` one at a time: `cycleSeconds: 12` to `18`, `defaultSpeed: 1` to `0.5`, `armColour: '#c78c4b'` to `'#2e8b8b'`. Save, reload if needed, Run after reload. Restore each before the next experiment and all defaults afterwards. Do not commit experiments. Report any browser/console errors.
7. Discuss: Why elapsed time instead of frames? Why hierarchical robot joints? What is easing? Why is the workpiece pose and completion count calculated from a shared model? How does shadow quality affect frame cadence? Why is this not real throughput or a robot controller?

## References
https://threejs.org/docs/pages/WebGLRenderer.html — render loop
https://threejs.org/docs/pages/Object3D.html — local transforms and hierarchy
https://threejs.org/manual/pages/fundamentals.html — timestamp-based movement

## Verification limits
Authoring environment: syntax and 16 dependency-free tests, including earlier five, elapsed-time comparisons, phase continuity, gripper alignment and 2,400 sampled inverse/forward kinematics cases. No actual WebGL render, browser tests, GPU profiling or collision testing in authoring environment. Windows build and acceptance remain required. No runtime external assets, new dependencies, original-source licensing grant or public publication.
