---
name: hollow-combat-regression
description: Verify Hollow Ascent combat, card effects, enemy actions, rewards, saves, and RNG with deterministic fixtures, replayable evidence, and existing Combat Lab and Node tests.
---

# Hollow Ascent combat regression (P0)

Inspired by [REA Games](https://github.com/erkamyaman/rea-games), adapted for our own game rather than cloning or porting another title.

1. Read the relevant game handlers in index.html and existing tests; document the intended behavior independently of the implementation.
2. Reuse existing VM harnesses and Combat Lab (index.html?dev=combat, tools/combat-lab.mjs, tests/combat-interactions.html). Use hollowLab.inspect() and act(revision, index); select actions from fresh snapshots, not hard-coded indices.
3. Specify a fixture: seed or explicit RNG sequence, initial hero/oath/deck/relics, enemies and floor, ordered semantic actions, expected state transitions and terminal result.
4. Treat gameplay RNG separately from visual effects. Existing map seeds do not guarantee combat replay; inspect randomness call sites. Do not globally override Math.random in production. Keep determinism opt-in for tests/Lab and preserve normal gameplay and save compatibility.
5. Compare meaningful normalized state (HP, Block, Energy, statuses, piles, intent, rewards, party seat and phase), not timestamps, animations or object identity. Assert conservation of physical cards unless a mechanic intentionally creates/removes them.
6. Verify the same fixture twice and compare outcomes; test changed seeds or sequences where randomness matters. Fail loudly on drift, unresolved choices, invalid actions or timeouts. Never update a golden expectation solely to silence a regression.
7. Run node --test tests/*.cjs and relevant browser interactions. Capture the fixture, commands, result and first divergent state on failure.

## First measurable deliverable

Create a deterministic regression suite with at least 12 named cases: attack/block, enemy intent, status expiry, card pile conservation, energy/draw limits, Oathbound Divine Draw and Sanctum return, dual oath, Temper upgrade/Salvage/Brittle interactions (use actual current IDs/rules), co-op damage and scaling, rewards, and save isolation. Include same-seed replay and different-seed behavior. If a mechanic is absent, mark it blocked instead of fabricating it. Target 100% pass in the executed suite; document coverage gaps. Keep replay fixture format small and versioned. This is an acceptance target, not an existing test result.

## Reviewed replay pilot

See [pinned upstream/license review](../../../docs/skills-radar-2026-12.md) and [replay scope](../../../docs/combat-replay.md). The REA Games runtime is not installed.

Run `node --test tests/replay-contracts.test.cjs tests/combat-replay.test.cjs` for the twelve-area recorded replay suite plus the original six characterization cases and three in-memory defect checks. Fixtures are observed from real game logic and independently checked against rule assertions. Balance-baseline acceptance remains a reviewer decision. Do not regenerate fixtures during test execution or approve a balance change merely because the candidate matches itself.

The twelve-area target now includes dual oaths, upgraded Temper/Salvage/Brittle interactions, co-op phase/scaling, rewards and save isolation/roundtrip. Every new case compares ordered normalized gameplay state and exact RNG consumption with a recorded fixture and replays its recorded tape. Changed seeds must change actual card order; truncated tapes must fail. This is sampled contract coverage, not exhaustive full-run or combinatorial proof. Mutation evidence requires an actual state mismatch after execution, not a crash. Preserve production RNG and player saves. See [validation evidence](../../../docs/validation-2026-12-08.md).
