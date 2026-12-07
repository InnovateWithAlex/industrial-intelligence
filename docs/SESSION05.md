# Session 05 — The economics of manufacturing

> Historical learning-session notes. Staged verification and release-status statements describe that phase, not the current review candidate. Use the main README for current setup.

Private learning exercise; fictional manufacturing facility, no real telemetry, no employer data, no production or investment advice. Session 01–04 source is preserved. No new dependencies. The financial engine is independent of Three.js.

## Assumptions and method
- Four ordered stations: intake, assembly, inspection, packaging. One input per cycle, a scheduled shift in whole minutes, availability and scrap in basis points. Available capacity = floor(shift seconds × availability / cycle seconds). Nominal capacity ignores availability. Each station output = floor(input × (1 − scrap)); its rejects are the remaining whole units. Fractional expected units are conservatively rounded down at each station. These are deterministic planning assumptions, not statistical forecasts.
- Maximise saleable output subject to every station's input capacity. Binary search finds maximum feasible initial input; a second monotone search selects the minimum initial input attaining the same maximum good output. This avoids extra input that cannot increase good output. For zero good output, no input is scheduled. Effective input-capacity limiter(s) are the station(s) violated by adding one initial input beyond the maximum feasible input, not necessarily every economic bottleneck. A nominal slowest station is determined by cycle time only. Multiple constraints and zero-capacity cases are supported.
- This is a steady-state aggregate model, not discrete-event simulation. No WIP, startup or transit losses, queueing, scheduling, rework, inventory, demand limit or changeover dynamics. All saleable units are assumed sold at the input price. It maximises output, not profit; the output-maximising plan may be loss-making. No capex, incremental implementation costs, financing, tax or inventory accounting. No actual savings or production readiness claims.
- Materials cost applies to initial inputs including rejects. Variable processing cost applies to each station's input, including its rejects. Paid labour is scheduled minutes × each station hourly rate, rounded half-up to cents per station, regardless of availability. Fixed overhead excludes the separately modelled labour and variable costs. Contribution = revenue − materials − variable processing; operating profit = contribution − scheduled labour − fixed overhead. Costs/revenue use integer cents; unit cost and percentages are presentation ratios; undefined ratios display a dash. Cost bridge uses signed effects on profit. No automated real GL posting.
- Baseline 480 minutes; €25 per good unit; €8 material per initial input; €8,000 fixed overhead. Intake/assembly/quality/packaging respectively: cycle 10/12/9/11 seconds; availability 95/90/95/95%; scrap 0/2/1/0%; processing €0.50/2/0.75/0.50 per input; paid hourly labour €50/80/55/45. All assumptions intentionally fictional, distinct from earlier conceptual one-cell examples.
- The new scene is a separate adapted copy of the validated Session 04 visual runtime; it uses the same station identities and Session 03 motion/IK. Selection synchronises the financial inspection panel by station ID. The demo remains a nominal 12-second animation with its own clock/counter, independent of financial scenario cycle durations and planned throughput. Do not equate demo cycles with production quantities. No interstation physical animation.

## Reference cases (EUR, per scheduled shift)
| Scenario | Gross | Saleable | Rejects | Revenue | Operating profit | Change vs baseline | Input capacity limiter |
|---|---:|---:|---:|---:|---:|---:|---|
| Baseline | 2160 | 2094 | 66 | 52350.00 | 17196.00 | 0.00 | Assembly |
| Assembly 10s | 2565 | 2487 | 78 | 62175.00 | 22274.25 | 5078.25 | Packaging |
| Assembly availability 70% | 1680 | 1629 | 51 | 40725.00 | 11196.00 | -6000.00 | Assembly |
| Zero scrap | 2160 | 2160 | 0 | 54000.00 | 18780.00 | 1584.00 | Assembly |
| Selling price €22.50 | 2160 | 2094 | 66 | 47115.00 | 11961.00 | -5235.00 | Assembly |
Baseline materials €17,280; processing €8,034; variable €25,314; labour €1,840; overhead €8,000; total €35,154. Revenue €52,350 less cost €35,154 = €17,196. No improvement investment or implementation cost included.

## Windows acceptance and learning
1. Use the complete local repository and locked dependencies; see the main README.
2. Run `npm.cmd run check` (47 tests) and `npm.cmd run build` (five pages). Launch Vite and manually open `http://127.0.0.1:5175/session05.html`.
3. Compare all five presets with table; restore baseline. Select each station by directory, scene and financial table; verify the financial inspection panel follows identity and shows scenario rather than live data. Verify camera, animation and shadow controls do not change financial KPIs. Verify custom input edits do not affect results until Apply; invalid input must preserve previous applied scenario. Try assembly availability zero (zero units, −€9,840 profit, no unit cost or revenue margin). Test narrower viewport and keyboard. Record any defects.
4. Performance: use Overview, Run demo, Measure 10s with shadows on/off, same viewport and camera; record FPS, p95 and resolution. A model edit is not part of this test. Browser cadence only. Prior numerical benchmark remains outstanding.
5. Personal coding: edit baseline assembly cycleSeconds 12 → 10 in src/session05-finance.js; save and reload, compare to reference faster assembly case (now a new temporary baseline). Restore 12. Change priceCents 2500 → 2250, observe, restore. Do not commit experiments. Re-run checks before private push.
6. Discuss: why does speeding up a non-bottleneck not necessarily increase output? Why do rejects cost money before being rejected? Why does paid labour remain on a downtime scenario? Why should the animation counter not determine production quantities? What is excluded when estimating implementation value?

## Verification limitations
47 automated tests: previous 29 plus 18 new tests, including independently specified expected results and a separate exhaustive integer/BigInt enumeration of 1,000 small deterministic scenarios. Syntax and source scans, not actual browser security/performance proof. Actual WebGL/UI acceptance and Windows build pending. No new dependencies or remote writes. No licensing/public release approval. Graphics optimisation and numerical benchmarks outstanding.
