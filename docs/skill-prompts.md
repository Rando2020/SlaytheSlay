# Hollow Ascent skill prompts

Use these against the head of draft PR #54 in Rando2020/SlaytheSlay. The skills are project-local instructions; no upstream REA or Scenario runtime is installed. Keep changes on a feature branch and in draft PRs. No merges, paid services or deployments.

## Validate a combat change

In Rando2020/SlaytheSlay, check out the head of draft PR #54. Read AGENTS.md and .agents/skills/hollow-combat-regression/SKILL.md. Review my proposed combat change against the twelve recorded replay cases and existing tests. Run the relevant replay checks and full Node suite. Report the first divergent action/state, exact results and uncovered behavior. Do not regenerate a baseline just to make tests pass. Keep any fixes in a draft PR; no merges, paid services or deployments.

## Audit an enemy's art and animation

In Rando2020/SlaytheSlay, use draft PR #54's head. Read .agents/skills/hollow-asset-production/SKILL.md and inspect the Fallen Cathedral Knight's existing source art, runtime assets and rig. Produce a manifest and inspect idle, attack, hit and death in the browser. Check identity, facing, alpha, joints, ground contact, loop seam and impact readability. Report pass/fail/not tested with actual evidence. Preserve approved art. No paid generation, merges or deployments; proposed fixes stay in a draft PR.

## Review complexity before expansion

In Rando2020/SlaytheSlay, read AGENTS.md and .agents/skills/hollow-code-simplicity/SKILL.md from draft PR #54's head. Audit the combat change I provide for duplication, unnecessary abstractions and missing callers/tests. Reuse existing handlers and registries. Return concrete findings with paths and the smallest complete fixes, plus checks not run. Keep changes in draft PRs; no merges, paid services or deployments.
