# Industrial Intelligence

**See the constraint. Understand the economics.**

App Studio 05 — a local interactive 3D manufacturing decision studio and six-part creative engineering learning project. Version 1.0.0. Fictional data only.

## Business problem
Manufacturing and finance teams need to understand whether improving a single process increases whole-line saleable output and operating profit. Inspect four stations, vary cycle times, availability, scrap and costs, and see the resulting constraint and reconciled P&L. This is a transparent teaching and scenario-planning tool, not a live factory, production scheduler or investment appraisal.

| Per eight-hour shift | Baseline | Faster assembly |
|---|---:|---:|
| Assembly cycle | 12 s | 10 s |
| Saleable units | 2,094 | 2,487 |
| Revenue | €52,350.00 | €62,175.00 |
| Operating profit | €17,196.00 | €22,274.25 |
| Full cost per good unit | €16.79 | €16.04 |
| Effective input capacity constraint | Assembly | Packaging |

Illustrative improvement: 393 good units (+18.8%), €5,078.25 operating profit (+29.5%) per scheduled shift. All saleable units assumed sold; no capex or implementation costs. Not actual savings.

## Run locally
1. Install a supported Node.js LTS satisfying `package.json` (22.12 or later supported LTS recommended), npm and a WebGL 2 capable browser. The accepted Windows build used Node 26.14.0, npm 11.21.3; automated source checks also run under Node 22.16.0. Other environments are not independently validated.
2. Open a terminal in this repository. Run `npm ci` (`npm.cmd ci` in Windows PowerShell). Initial dependency retrieval requires network access. Do not disable install-script/security controls or silently change versions if installation fails. The Windows build succeeded without approving the reported esbuild install-script warning.
3. Run `npm run check` and `npm run build` (or `npm.cmd` instead of `npm` in PowerShell). Expect 58 tests and six compiled pages. A roughly 509 kB shared JavaScript chunk warning was observed; it is not a build failure.
4. Run `npm run dev`, then open `http://127.0.0.1:5175/session06.html` in your browser. The server is loopback-only; stop with Ctrl+C. Do not expose it publicly. If port 5175 is occupied, identify the existing process rather than killing an unrelated server.
5. Choose a preset or edit assumptions and Apply scenario. Inspect machines, use Overview/Top, guided tour, dark/light, Studio and full screen. Restore baseline when finished.

No external service, API key, account or paid AI model is required at runtime. No dependencies or compiled output are bundled; use the lockfile. `private: true` prevents accidental npm publication; it is not a GitHub visibility setting.

## Six learning sessions
| Session | Page | Subject |
|---|---|---|
| 01 | `/` | Geometry, materials, scene, camera |
| 02 | `/session02.html` | Lighting, surface roughness and metalness |
| 03 | `/session03.html` | Elapsed-time animation and inverse kinematics |
| 04 | `/session04.html` | Raycasting, selection and inspection |
| 05 | `/session05.html` | Capacity, yields and manufacturing economics |
| 06 | `/session06.html` | Integrated decision studio |

Lesson notes in `docs/` retain historical context; their original staged test counts and acceptance status are not the current release status. Use the install steps above for the complete application.

## Financial method and architecture
`src/session05-finance.js` is the authoritative dependency-free integer model. Available capacity = floor(scheduled seconds × availability / cycle seconds). At each station, output = floor(input × yield), and input = output + rejects. Binary searches maximise saleable output under all station capacity limits, then minimise initial inputs attaining that output. The effective limiter is the station(s) violated by adding one initial input beyond the maximum feasible input. Materials apply to initial inputs; processing costs apply to every station input; scheduled labour and fixed overhead are paid independently of actual output. Revenue less materials, processing, labour and overhead gives operating profit. Monetary calculations use integer cents. See [methodology and all five reference cases](docs/SESSION05.md).

```mermaid
flowchart LR
 A[Scenario assumptions] --> B[Independent finance model]
 B --> C[Capacity and P&L]
 B --> D[Planned capacity markers]
 E[Elapsed-time motion model] --> F[Three.js rendering]
 D --> F
```

The 12-second animated assembly demonstration is independent of the financial plan. Camera, graphics, frame cadence and playback cannot change calculated results. No physical interstation material flow, buffers, WIP, changeovers, startup losses, demand constraints, inventory accounting, financing, tax or capital investment are modelled. The model maximises output, not profit. The factory geometry is procedural and fictional. WebGL failure does not invalidate the pure financial model.

## Verification
58 automated model/static-wiring tests, including 1,000 independently enumerated small integer scenarios. Operator Windows build and 14 integrated acceptance checks passed on the accepted development version; the release retains its functional source and exact lockfile. Pure tests are not exhaustive browser, accessibility, security, physical or cross-platform assurance. Four Windows graphics samples and limitations are documented in [verification summary](docs/RELEASE_VERIFICATION.md).

## Licensing and contributions
Original source, tests, documentation and synthetic examples are offered under the owner-authorised MIT terms in `LICENSE`. Third-party dependencies retain their own licences; see [third-party notices](THIRD_PARTY_NOTICES.md). No private history, raw captures, media tools, video files, fonts or binaries are included. Promotional media is separately authorised, not part of this source licence. AI-assisted implementation and documentation were combined with operator learning, scenario review and automated checks; no live AI inference in the application. Contributions should include a reproducible test and preserve financial/visual independence. Do not supply real employer or personal data.
