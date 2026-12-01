# Bellfounder readiness

Status: six-state animation preview. The playable hero registry currently contains Aetherwright and Oathbound only. A neutral card named Salvage already exists; it is not the Bellfounder's armor-risk mechanic. Do not reuse that card ID for a new class mechanic.

## Completed in this branch

- Original sheet preserved, eight alpha sprites, twelve articulated render layers.
- Idle, attack, block, hit, Temper gesture, and terminal death slump/fade.
- Equipment grips follow forearms, feet stay planted, coat and hair have secondary motion.
- Animation lab, timeline scrubber, contact cues, reduced motion, preview exports and regression checks.

## Next: make the character playable

1. **Lock the gameplay rules.** Specify Temper upgrade targets, per-battle lifetime and caps; Salvage armor debt and incoming damage behavior; Resonance triggers and multiplayer ownership. Define whether boss suppression suspends upgrades or removes them, and exactly when they return.
2. **Implement the class content.** Add a hero ID, starter deck, starter relic, card and relic definitions, rarity weights, and unlock requirements. Keep proposed balance values separate from tested values.
3. **Connect combat events.** Bind attacks, block gains, damage taken, Temper use and defeat to the rig. Combat owns damage and upgrade application; visual callbacks must never be required for game rules to run.
4. **Add character selection and persistence.** Portrait, class description, starting deck inspection, selection artwork, save/load, unlocks and multiplayer seats.
5. **Validate actual encounters.** Fast beatdown, long fights, armor-debt multi-hits, upgrade suppression/recovery, resonance between players, interrupted effects, save/reload and defeat.

## Final presentation pass

- Dedicated painted joint caps and cleaned hair edges; wrist and knee articulation if stronger motion needs them.
- Temper sparks/glow, shield contact effects, resonance pulses, and sound cues. Effects remain separate from character artwork.
- Victory/entrance animation is optional polish after the combat states work in game.

The death currently slumps and fades while keeping the lower-body rig planted. A full kneeling or ground-collapse death would need knee articulation and additional hidden-surface artwork.
