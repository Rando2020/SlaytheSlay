# Hollow Ascent skill rollout

These four original repository-local skills adapt upstream ideas to the existing browser game. They do not vendor upstream files, install plugins, run external scripts, or make network services mandatory.

| Priority | Upstream | Local skill | First acceptance target |
| --- | --- | --- | --- |
| P0 | [REA Games](https://github.com/erkamyaman/rea-games) | hollow-combat-regression | 12+ deterministic regression cases and replay evidence |
| P1 | [Scenario Skills](https://github.com/scenario-labs/skills) | hollow-asset-production | Asset manifest, ten-check enemy rig pilot |
| P1 | [Ponytail](https://github.com/DietrichGebert/ponytail) | hollow-code-simplicity | Evidence-backed duplication audit with risk and test plans |
| P2 | [Unslop Anything](https://github.com/Pacheche/unslop-anything) | hollow-interface-polish | Six matched before/after screenshots across three screens and two viewports |

## Existing infrastructure and known gaps

The README documents a static web game, Combat Lab, browser interaction suite, Map Lab, gallery, and enemy rig tools. Map/Threshold seeds already exist; combat/shop randomness is not fully seeded. Reuse these systems rather than replace them. README may lag behind the current game; inspect real registries and handlers before choosing fixture IDs and rules.

## Activation and safety

AGENTS.md routes contributors to local SKILL.md files. Agents with repository skill discovery can also load the .agents/skills folders; other hosts can explicitly read them. This is instruction-only integration. Full upstream installation, pinned revision/license and dependency inspection, external MCP authorization, and runtime validation are separate tasks. Scenario service use may cost credits; use the current local workflow by default. REA's upstream porting tooling is unnecessary for the initial native regression pilot. No global hooks or automatic third-party code execution.

## Status

- Local workflows and routing: added by this change.
- Deterministic suite, asset pilot, duplication audit and visual before/after captures: planned; not implemented or verified by this documentation-only change.
- Full upstream plugins: not installed.
- Game behavior: no intended changes; no deployment required.
- Other skills from the source list: excluded because their assigned projects are unrelated.
