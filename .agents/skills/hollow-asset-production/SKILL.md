---
name: hollow-asset-production
description: Produce and validate consistent Hollow Ascent character, enemy, card, relic, arena, and animation assets with reference sheets, stable IDs, and game-ready quality gates.
---

# Hollow Ascent asset production (P1)

Inspired by [Scenario Skills](https://github.com/scenario-labs/skills). Use the current repository art and approved concept sheets as the visual source of truth: painterly, deliberate brushwork, coherent world, original characters, clear silhouettes, no stray jagged marks or generic AI texture.

1. Read README.md, docs/DEVLOG.md, tools/rigs/README.md and relevant registries. Identify asset ID, intended use, visual reference, scale, framing, palette, and runtime path before generation.
2. For characters/enemies, maintain model and parts sheets, matching proportions, costumes, joints and palette across poses. Enemies face left; heroes face right. Preserve original lossless masters and use existing runtime WebP/cutout conventions. Use transparent components; avoid baked backgrounds in rigs.
3. Produce idle, attack, hurt and death motions where relevant; block/cast/power as required. Maintain consistent ground contact, no visible joint gaps, readable anticipation and impact timing aligned with combat. Use existing rig registry and Animation Lab.
4. For card art, design for effect/theme, vary composition and perspective, avoid recognizable third-party characters, and map artwork to actual card IDs rather than filenames guessed from names. Test readability in the real card crop.
5. For arenas, preserve side-view battle space, calm character areas, progression landmarks and painterly finish. Test mobile and wide-screen cropping. No text or UI baked into backgrounds.
6. Validate in game and gallery. Record source path, runtime path, ID, dimensions, transparency, rig/pose list, review status and any known defect. Reject placeholder-looking or broken assets; do not silently replace approved masters.

## First measurable deliverable

Publish one reusable asset manifest and QA checklist; pilot it on one existing enemy with source art, parts, idle/attack/hurt/death checks, registry mapping and in-game capture. Record pass/fail/not tested for original preservation, orientation, alpha, joints, loop, anticipation, impact, ground, death and combat validation. Require all applicable checks before marking production-ready.

Optional upstream modules: scenario-game-assets, scenario-sprite-animation, scenario-multi-reference, scenario-consistency, scenario-asset-analysis, scenario-quality-gate. Scenario MCP is required for upstream service generation; do not require it for the existing local art workflow or incur costs without approval.


## Live2D-methods pilot: original-art only (2026-12-13)

Inspired by LangCore's *ideas* of layered deformation, secondary-motion lag, draw-order control and pose checks. **Do not import LangCore source code (AGPL-3.0) or artwork (CC BY-NC-ND), clone its UI, call Nano Banana, or introduce a Live2D runtime.** Keep existing original art and `BellfounderRig` renderer. For Temper's Bellfounder attack, compare torso/head/hammer kinematics, coat/hair secondary keyframe lag and rest-to-rest closure. Preserve the authored hammer timing and every original source sprite. Evaluate at t=0,.30,.38,.56,.70,.88,1 and take matching browser captures before declaring the rig visually improved. The proposed follow-through edit lives in `assets/rigs/bellfounder.js`; mathematical pose sampling is not visual approval.
