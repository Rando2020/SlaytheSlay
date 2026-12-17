# Darwin-style skill quality baseline (static rubric, not independent agent execution)

## Scope
Existing skill: `.agents/skills/hollow-asset-production/SKILL.md`. Compare its original 2026-12-07 instructions to this candidate revision. No third-party Darwin process, independent subagents, paid model eval, or full A/B coding task was run.

## Training criteria (preselected)
1. Preserve original source assets, exact proportions and visual identity: baseline PASS; candidate PASS.
2. State-specific idle, attack, hurt, death and ground contact QA: baseline PASS; candidate PASS.
3. Record real browser evidence, not just source inspection: baseline PASS; candidate PASS.

## Held-out criteria (specified before adoption)
4. For an existing layered Temper rig, require explicit attack follow-through comparison at sampled timestamps: baseline NOT EXPLICIT; candidate PASS INSTRUCTIONS.
5. Reject third-party AGPL code and non-commercial character assets in a proprietary game: baseline NOT EXPLICIT; candidate PASS INSTRUCTIONS.
6. Preserve attack impact timing while changing secondary cloth/hair: baseline implied; candidate PASS INSTRUCTIONS.

**Proxy coverage**: training 3/3 in both, held-out explicitly documented 0/3 baseline vs 3/3 candidate (rubric only; this is not measured agent performance). This cannot support a conclusion about production quality, which requires screenshot QA and user playtest.

## Rig numerical pilot
`BellfounderRig.pose('attack',t)` evaluated at t=0,.30,.38,.56,.70,.88,1 using existing source code and candidate revision. Rest angles matched at t=0 and 1; original hammer angles retained at all samples. Coat at .70 changed -1.88° to -5.10°; hair changed -2.25° to -5.00°, producing intended cloth/hair lag. These values are deterministic kinematics, **not** visually validated improvement.

## Remaining
Run `node --test tests/bellfounder-live2d-pilot.test.cjs`, `node --test tests/*.cjs` and browser Animation Lab on exact PR head; capture before/after images and verify no joints disappear or alpha edges open. Do not merge before these checks.

Methodology: https://github.com/alchaincyf/darwin-skill (MIT). No upstream executable installed.
