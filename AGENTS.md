# Hollow Ascent contributor instructions

Hollow Ascent is a static web roguelike deckbuilder. Preserve existing gameplay, saves, art identity and solo/co-op behavior unless a requested feature explicitly changes them.

## Project skill routing

Use the following repository-local skills when their task applies. These are Hollow Ascent-specific workflows, not copies of upstream plugins.

| Priority | Task | Read first |
| --- | --- | --- |
| P0 | Combat, cards, statuses, enemy intent, rewards, RNG, saves | [.agents/skills/hollow-combat-regression/SKILL.md](.agents/skills/hollow-combat-regression/SKILL.md) |
| P1 | Character, enemy, card, background, FX and rig production | [.agents/skills/hollow-asset-production/SKILL.md](.agents/skills/hollow-asset-production/SKILL.md) |
| P1 | Code changes, architectural review and duplication audit | [.agents/skills/hollow-code-simplicity/SKILL.md](.agents/skills/hollow-code-simplicity/SKILL.md) |
| P2 | Interface, visual polish and layout changes | [.agents/skills/hollow-interface-polish/SKILL.md](.agents/skills/hollow-interface-polish/SKILL.md) |

Use existing tests, Combat Lab, Map Lab, rig tools and reference gallery before adding new systems. Run `node --test tests/*.cjs` for relevant changes; use browser interactions and actual rendered game captures where applicable. Record exact commands, results, skipped checks and known limitations. Never report a test as passed without executing it. Preserve player-facing terminology and stable internal IDs.

Do not install third-party hooks, execute downloaded code, connect external paid services or purchase generation credits without appropriate review and authorization. See [skill rollout](docs/skills/hollow-ascent-rollout.md) for upstream references and first deliverables.
