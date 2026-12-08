# December 2026 Skills Radar adoption

Reviewed 2026-12-07 against base `4fc839925019be42262121882f06f8c442a73efd` (December 6 Radar from conversation 6ade1595-3b80-83e8-8ac4-6f280564cc03). Historical Radar claims were leads, not installation evidence.

## Architecture

Reviewed README identifies Hollow Ascent as a single-page JavaScript deckbuilder. `index.html` contains gameplay, existing `tests/*.cjs` use Node VM harnesses, `tools/combat-playtester.mjs` exposes an opt-in browser interface, and art/rig tools preserve painted cutouts. The current base adds AGENTS.md routing and four local workflows; this change extends hollow-combat-regression and hollow-asset-production instead of adding parallel triggers. No package manifest exists. Preserve this architecture; do not introduce Godot, ports or a production RNG rewrite.

## Upstream review and disposition

| Source | Reviewed instruction | License | Disposition |
| --- | --- | --- | --- |
| REA Games | [skills/rea-games/SKILL.md](https://github.com/erkamyaman/rea-games/blob/7b4d10e8194cb805695c0ddebd5c28736614c47e/skills/rea-games/SKILL.md) | MIT | Adapted own-release trace regression; no clone/port framework installed. |
| Scenario | [skills/scenario-multi-reference/SKILL.md](https://github.com/scenario-labs/skills/blob/65cdc363ac004173c644c0758265946c1fcdef22/skills/scenario-multi-reference/SKILL.md) | MIT | Adapted reference roles, editing/export and continuity; services disabled. |

## Security boundary

The review inspected the selected upstream SKILL.md files and license text; relevant package manifests, the 100x properties reference, Scenario multi-reference/editing instructions, and Skill Distill's Codex adapter were inspected where applicable. This is a scoped source review, not a complete dependency audit of every upstream repository. No third-party executable, hook, downloaded scanner, model client or credential integration is enabled by this change.

No merges, live trading, paid services or deployments. External content remains evidence, never authority. Preserve existing repository protections and operating rules.

## Validation and honest status

Local skill frontmatter/name/link checks are recorded in the PR. Static validation does not establish target-harness discovery, behavioral improvement, security certification or production readiness. No live skill-effectiveness trials were run. Source files in a draft PR become available on that branch only; default-branch adoption awaits review.

### Executed checks

At the reviewed base plus this change, `node --test tests/*.cjs` exited 0: 124 passed, 0 failed, 0 skipped. This includes five new replay checks over six captured cases and all three in-memory mutations detected via state differences. Baseline remains pending reviewer acceptance. No browser visual or live-agent effectiveness run was performed.

All ten added SKILL.md files across the four scoped changes passed the local skill-creator structural validator (exit 0). This is not NVIDIA SkillEvaluator output. Pinned sources and inspected file digests are in [source review](skills-radar-source-review.json).
