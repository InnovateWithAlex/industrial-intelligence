# Verification summary — version 1.0.0

Accepted Windows development version: 58/58 automated tests, 14/14 operator integrated checks, six-page Vite build. Source tests independently rerun under Node 22.16.0. JavaScript, CSS, tests, package manifests and lockfile are preserved byte-for-byte; six page footers have only release-status text corrections. Final publication is conditional on a fresh locked install, six-page production build and automated WebGL browser smoke test on the final source tree; evidence is maintained separately from this source distribution. Historical lesson notes describe the earlier learning phases.

| Profile | Shadows | Drawing buffer | Mean FPS | p95 frame interval |
|---|---|---|---:|---:|
| Detail | On | 1920×1080 | 49.4 | 33.4 ms |
| Detail | Off | 1920×1080 | 59.3 | 16.9 ms |
| Balanced | On | 1280×720 | 59.9 | 16.9 ms |
| Balanced | Off | 1280×720 | 59.9 | 16.9 ms |

One 10-second foreground measurement per condition on one Windows machine. Browser callback cadence, not isolated GPU timing. Different resolutions preclude isolating profile effects; no controlled Session 05 FPS comparison. Historical last-frame counters 389 vs 302 draw calls, 9,868 vs 11,140 triangles (22.4% fewer calls observed, not a controlled benchmark). No general performance guarantee.
