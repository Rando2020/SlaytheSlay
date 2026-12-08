# December 8 validation evidence

This supersedes the unrun-pilot status recorded on December 7. Changes remain in a draft PR; no merges, paid services, trading or deployments.

## Native replay validation

Current gameplay base: `ce997fc3bc35d0e7a2321113060108af634169b2`. Production `index.html`, artwork and save format are unchanged by this PR. The main branch's thirteen seeded checks are preserved.

The twelve required areas now have recorded action/state traces, exact RNG consumption, tape playback and independent rule assertions: attack/Block, enemy intent, status expiry, card conservation, Energy/draw limits, Divine Draw/Sanctum return, dual oath, upgraded Temper/Salvage/Brittle, co-op phase/scaling, rewards, Lab save isolation and save roundtrip. Different seeds must change card order; truncated RNG tapes fail. The legacy six cases and three state-changing mutations remain.

`node --test tests/*.cjs`: exit 0, **153 passed, 0 failed, 0 skipped**, on Node 26.13.0 locally. The two recorded replay test files account for nineteen tests. The existing GitHub workflow targets Node 22; local Node 26 results alone are not a claim about a completed CI run.

Fixtures were observed from the real engine and checked against explicit outcomes, not invented from expected output. They are sampled contracts, not exhaustive balance proof. Reviewer acceptance of deliberate baseline changes is still required. See [case matrix and commands](combat-replay.md).

## Real browser interactions

`node tools/verify-skill-browser.cjs` with installed Playwright 1.62.1 and local Chrome: exit 0, **37 interaction assertions**, **23 captures**, no page errors and no failed local assets. The test uses a fresh browser context, deterministic seed and localhost server; external requests are blocked. Initial unseeded exploratory runs were inconsistent; they are not counted as passes. Temporary diagnostic edits were removed.

Checks include targeting, Energy/Block, stale-action rejection, rewards, Unsworn and all four Oathbound forms, Divine Draw/Sanctum return, desktop/mobile combat, knight encounter wiring and rig-edit persistence/reset. External fonts are blocked, so screenshots use available fallback fonts. Mobile horizontal overflow was checked; this is not a complete accessibility or device audit.

## Knight asset and sampled visual validation

All twenty runtime WebPs were decoded, dimensioned and hashed; every asset has alpha extrema 0 and 255. No approved artwork was replaced. A manifest is in [knight assets](qa/knight-assets-2026-12-08.json).

Browser captures sample idle, attack, hit and death at 0/25/50/75/100 percent. Contact-sheet inspection shows a left-facing knight, consistent identity/equipment, a matching sampled idle seam, a readable mid-attack extension and a faded terminal death state. No obvious joint separation appears in the inspected frames. A fresh in-combat knight capture confirms encounter wiring.

These samples do not establish continuous all-frame joint/grounding correctness or frame-accurate damage/impact synchronization. Those release-quality gates remain open. Local captures and browser-report JSON are delivered with the chat; rerun the browser command to regenerate evidence rather than relying on old images.

## Keyless skill validation

SkillEvaluator 1.3.1 runs in an isolated task environment with bundled Python 3.12.16. Version 1.4.0 was not published on the available package index. The 1.3.1 release's instructions, dependency manifest and Apache license were inspected at upstream commit `1b2782b7f5acfac434f92b5790c9dd9ec3049b16`. No global install or provider configuration was changed.

The ten integrated skills pass selected static checks: schema, PII, license, Unicode, quality and harness compatibility, with `--no-llm`. Quality/configuration warnings remain advisory. This is partial Tier 1 evidence, not a full security gate or skill-effectiveness score. A deliberately invalid fixture failed the schema gate; the corrected fixture passed. Python dependency consistency check passed.

The release's managed Gitleaks provisioning has no pinned Windows binary; Semgrep is absent. SkillSpector/full security/code-integrity checks were not provisioned. All publication statuses remain incomplete. Harness compatibility uses packaged profiles (Codex 0.166.0 / Claude Code 2.1.316, verified November 1), not an observed live skill activation in the installed desktop agent. No LLM rubric, Tier 2 or Tier 3 run occurred.

## Other remaining limits

Alpha Swarm main still contains only its README, so application verification remains blocked by missing implementation. Career matching needs a supplied CV/JD; meaningful tutor assessment needs learner answers; demand research needs a concrete market question. No synthetic result is presented as real user performance. Skill Distill's bypass adapter remains excluded and no approved free student harness/model was specified.
