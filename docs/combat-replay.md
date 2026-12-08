# Recorded combat replay validation

Adapted from REA Games' recorded-case method. No REA CLI or upstream game code is installed, and no production gameplay or RNG code changes in this PR.

## Twelve required areas

| Case | Independent rule checked |
| --- | --- |
| 01 Attack/Block | Strike pays one Energy; four Block absorbs four of six damage; one physical card enters discard. |
| 02 Enemy intent | Seven incoming damage consumes five personal Block before two HP; enemy phase/turn advances once. |
| 03 Status expiry | Three Poison costs three HP then decays; one Weak expires. |
| 04 Card conservation | Reshuffling 15 instances preserves every UID; drawing 20 stops at ten cards. |
| 05 Energy/draw budget | Unaffordable play changes no state; next turn restores three Energy and draws five. |
| 06 Divine Draw/return | A sworn Oathbound draws four ordinary cards plus one divine instance; played Penance returns to its Sanctum. |
| 07 Dual oath | Twin Covenant exposes both Sanctums without duplicating either physical instance. |
| 08 Temper/Salvage/Brittle | Block pays before debt, Cast Off transfers Brittle and exhausts; smith-upgraded Work Hammer combines Temper and target Brittle without upgrading the permanent deck. |
| 09 Co-op | Each hero acts before enemies; attacks respect separate HP/Block; the same base HP roll scales once with seat count. |
| 10 Rewards | Kill-gold evidence is retained; a card claim adds exactly one instance; repeating the claim has no effect. |
| 11 Lab save isolation | Actual save/load/wipe functions in Lab mode leave isolated storage unchanged and refuse player-save reads. |
| 12 Save roundtrip | Normal combat save/resume preserves forge, debt, suppression and enemy Resonance; unrelated storage survives. |

`tests/helpers/replay-game.cjs` runs the actual shipped script up to its browser-only bootstrap, following the existing co-op VM seam. Browser DOM, animation timers and storage are substituted; clock is fixed. Initial map/Threshold setup uses fixed randomness independently of the encounter stream. Each case then records gameplay RNG from a seeded LCG, ordered actions and state after each action. No player browser profile or real saves are used.

`tests/fixtures/replay-contracts.json` records twelve observed and independently asserted cases against gameplay base `ce997fc3bc35d0e7a2321113060108af634169b2`. Tests compare exact traces/tape consumption and run again with the recorded tape. A separate seed test requires different actual card order; a truncated tape must fail rather than generate replacement randomness. No test rewrites a fixture. Snapshot timing fields use a fixed synthetic clock, not real-time browser evidence.

The original six cases in `combat-replay.json` and their three in-memory mutations remain intact. The main branch's existing thirteen seeded checks also remain intact. Original six-case gameplay baseline: `2ad024f8d7f51f40aa2a54141577508ecfaa893f`.

## Execute

Run `node --test tests/*.cjs` for the full suite. Run `node --test tests/replay-contracts.test.cjs tests/combat-replay.test.cjs` for the new twelve-area contracts plus legacy recorded pilot/mutations. The December 8 local run passed 153 tests, including nineteen tests in those two replay files, with zero failures/skips.

`node tests/helpers/replay-cases.cjs` prints a candidate recording; capture it separately as UTF-8, compare every change against design intent and obtain reviewer acceptance before replacing a tracked fixture. Matching a freshly regenerated candidate to itself is not regression validation. Captured behavior is not owner-approved balance.

For a browser run, provide an installed Playwright module via `PLAYWRIGHT_PATH` (or normal module resolution), optionally `CHROME_PATH`, and an evidence directory via `QA_OUTPUT`, then run `node tools/verify-skill-browser.cjs`. It uses a fresh browser context, deterministic test seed, local server bound to loopback, reduced motion and blocked external requests. It runs the existing interaction suite and captures combat/rig states. No paid services are involved.

These are sampled cases, not every card/relic combination, every seed, long-run balance, real network co-op, performance, full visual animation or independent agent-effectiveness proof. Keep those claims separate. Exact validation results and remaining gates: [December 8 evidence](validation-2026-12-08.md).
