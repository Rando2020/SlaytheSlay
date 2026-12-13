# Hollow Ascent UI + motion audit baseline

## Existing system, do not replace
The existing `hollow-interface-polish` SKILL.md is authoritative. Existing art direction: original painterly fantasy, dynamic card art, distinct class motifs, desktop and phone. Existing `assets/rigs/bellfounder.js` uses SVG part transforms and requestAnimationFrame, not a React motion library. Do not add an alternate design system.

## Design tokens to measure in browser
- Surface: class-select, combat-hand, merchant, rest, map. Capture colors/material textures from real screens, not invented palette values.
- Type scale: title, hand card, keyword popovers, action controls and combat intents. Verify at 390 and 1440 CSS pixels.
- Motion: rig attack timing, hover scale, card fan movement, merchant purchase confirmation and reduced-motion.

## Audit matrix
| Surface | Risk | Reproduction | Measure | Status |
|---|---|---|---|---|
| Combat hand | hover changes DOM geometry and hit target | hover each hand card | layout shifts and 60fps target | NOT MEASURED |
| Merchant | confirmation steals focus | buy a card then keyboard navigate | focus restore, click and touch | NOT MEASURED |
| Hero rig | oversized filter/compositing cost | Temper attack vs reduced motion | frame time and repaint regions | NOT MEASURED |
| Tooltips | mobile viewport clipping | 390px high-density hand | visible bounds and scroll | NOT MEASURED |

## Acceptance
Document matched screenshots and profiler traces, actual colors and sizes, then propose the smallest native CSS/SVG fixes. No data from live customers or deployments. Derived from Ibelick `create-design-md`, `improve-ui`, `fixing-motion-performance` (MIT): https://github.com/ibelick/skills .
