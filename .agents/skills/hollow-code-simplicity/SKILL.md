---
name: hollow-code-simplicity
description: Review Hollow Ascent code for duplication, unnecessary complexity, risky changes and needless dependencies; prefer small verified changes using existing game systems.
---

# Hollow Ascent code simplicity (P1)

Inspired by [Ponytail](https://github.com/DietrichGebert/ponytail). Apply to implementation and review, not creative direction.

- Trace the complete affected call flow in index.html, src/, tools/ and tests before editing. Look for existing handlers, registries and helpers first. Prefer a shared root-cause fix to repeated patches.
- Prefer platform/standard-library capabilities and existing dependencies. Add no speculative abstraction, framework, duplicate engine or dependency merely for style.
- Preserve intentional class-specific mechanics, solo/co-op differences, stable card IDs, saves, validation, accessibility, performance and regression coverage. Do not conflate shorter code with correctness.
- For a duplication audit, identify exact file/function locations, evidence of duplicate behavior, proposed consolidation, affected callers, risk and the smallest test that would catch a regression. Separate findings from approved implementation.
- Use existing tests and relevant browser checks; disclose checks not run. Keep diffs focused; no broad index.html rewrite or mechanical deletion campaign.

## First measurable deliverable

Produce a read-only code-complexity and duplication audit of combat handlers, card effects, registry logic and UI event/rendering paths. Rank at least five evidence-backed candidates if present (fewer if evidence does not support five). Include before/after LOC estimates, duplicate sites, expected benefit, risk, tests and a recommendation for each. Record baseline and actual post-change metrics only after an approved, tested implementation. Do not claim savings from estimates.
