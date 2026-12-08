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

## Reviewed reference and export checks

See [pinned Scenario source/license review](../../../docs/skills-radar-2026-12.md). No Scenario service or paid generation is installed or enabled.

Assign each reference one job: identity, pose, painterly texture, palette, light or composition. Record its source path and digest and state what must not transfer. Review every result for reference leakage (unwanted faces, props, logos or colors) and preserve approved proportions and faction identity.

Inspect cutout alpha against light and dark backgrounds for halos and joint gaps. Preserve the existing screen-blended FX convention: those images intentionally have black backgrounds and must not all be converted to transparent cutouts. Follow each asset class's current dimensions, crop, pivot, scale, facing and registry mapping, instead of imposing one export size across assets.

Validate anticipation, impact, recovery, grounding, draw order and loop seam in the appropriate rig lab at gameplay scale. Record unchecked poses and missing reference evidence. The December 8 local pilot sampled the knight's idle/attack/hit/death states, checked its 20 transparent WebPs, tested rig-edit persistence/reset and captured its live encounter. Frame-accurate combat impact synchronization and a continuous all-frame joint/grounding review remain open. See [validation evidence](../../../docs/validation-2026-12-08.md); do not infer production readiness from sampled images.
