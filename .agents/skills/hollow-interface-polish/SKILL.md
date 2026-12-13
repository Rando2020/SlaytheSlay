---
name: hollow-interface-polish
description: Audit and polish Hollow Ascent game screens and interaction states with before/after evidence, original painterly art direction, responsive readability, and functional checks.
---

# Hollow Ascent interface polish (P2)

Inspired by [Unslop Anything](https://github.com/Pacheche/unslop-anything). Preserve the game's established painterly fantasy identity, not a generic dashboard aesthetic.

1. Capture current title, class selection, combat/hand, map, reward, merchant and rest screens at representative desktop and mobile viewports. Include 4K where the layout changes; use comparable conditions for before/after screenshots.
2. Identify specific problems: hierarchy, legibility, repetitive ornament, inconsistent frames/icons, generic gradients, muddy art, distracting AI artifacts, cramped card text, tooltip clipping, hit targets, targeting and feedback clarity.
3. Score each issue for severity (blocking, major, minor), evidence, affected screen, suggested change and interaction/accessibility risk. Do not remove functional affordances just because they are visually dense.
4. Derive color, material, shape and typography decisions from existing approved art. Change in focused passes; preserve intentional class motifs and combat clarity. Verify hover, focus, touch, keyboard, reduced motion where applicable and overlays.
5. Re-render and compare. Record original and revised captures, issues resolved, open issues, viewport and functional test result. No claims of polish based on a mockup alone.

## First measurable deliverable

Before/after audit for class selection, combat and merchant at desktop and phone sizes: at least six matched screen pairs after actual changes, severity-ranked findings, readable card/tooltip states, no unintended clipping or blocked input, and documented keyboard/touch checks. Mark untested states explicitly. Extend to other screens only after the pilot.


## Ibelick design and motion-performance overlay (2026-12-13)

Borrow the **audit process**, not competing UI primitives: first create a `DESIGN.md` from actual colors, materials, font sizes, bevels and spacing, then use `improve-ui` and `fixing-motion-performance` principles on the existing screens. Prefer transforms/opacity over per-frame layout updates, avoid expensive full-screen blur on mobile, respect reduced-motion, and measure frame budget using the browser's profiler. Observe card hitboxes, focus, overlays, character rig performance and merchant transitions. Preserve painterly identity. Do not install UI dependencies or claim frame rates without measuring.
