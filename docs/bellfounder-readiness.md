# Bellfounder readiness

Status: playable prototype on the animation branch. Gameplay values are provisional.

## Implemented

- Selectable 74 HP hero, transparent portrait, ten-card starter deck, starter relic, Threshold flow and combat save/load.
- Fifteen cards: five starter definitions, four common, three uncommon and three rare. Three class relics. Rewards and shops use the class pool; colorless cards remain available.
- Eight source sprites and twelve articulated layers. Idle, attack, block, hit, Temper and terminal death are connected to combat. Game rules own impact timing and do not depend on renderer callbacks.
- Co-op seats share enemies and Resonance, while Temper and Armor Debt remain personal. The co-op server serves the new rig scripts.
- Gallery class labels and status tooltips. Current card and relic visuals use shared icons or text placeholders.

## Provisional rules

| Mechanic | Behavior |
| --- | --- |
| Temper | Adds the stated multiplier to Equipment damage or Block. Battle-only, cap 6; Deep Crucible raises cap to 8. |
| Salvage | Spend existing Block, then gain Armor Debt for any shortfall. Debt caps at 12. Reject the card before payment when it would exceed the cap or Temper is full. |
| Armor Debt | Adds its value to every incoming hit. New Block repays debt before creating positive Block; repair cards can remove it directly. |
| Resonance | Enemy stacks, cap 6. The next Attack hit from any player consumes all stacks for +2 damage each. Owner attacks with the rare mallet get +3 each. Direct damage does not consume stacks. |
| Quenched | Temporarily suppresses Bellfounder smith upgrades and Temper bonuses without erasing them. Counts down at that player's end turn. The enemy intent hook exists; no current boss applies it. |
| Living Forge | Each played copy gains its immediate Temper and adds 1 Temper at future turn starts. Copies stack, still respecting the cap. |

The starter relic grants 3 Block on the first actual Temper gain each turn, including debt repayment. This deliberately makes early small Salvage payments less punishing; test larger and repeated Salvage investments before calling the risk balanced.

## Validation

92 focused checks pass across Bellfounder mechanics, rigs, class selection, co-op, colorless cards, Oathbound and Threshold. Eleven are Bellfounder gameplay tests, including all 15 cards at both smith levels, suppression/recovery, multi-hit debt, save/load and cross-seat Resonance.

Nine deterministic starter-deck smoke fights use seeds 1, 7 and 29 and a deliberately simple first-playable-card policy:

| Encounter | Outcomes | Remaining HP |
| --- | --- | --- |
| Two Aether Ticks | 3 wins | 74, 63, 71 |
| Scrapper | 3 wins | 50, 63, 55 |
| King | 3 losses | 0, 0, 0 |

All terminate without invalid numeric state or locked actions. This is a functional baseline, not a win-rate or balance certification. The boss runs use an undeveloped starter deck.

`node tools/bellfounder-gameplay-check.cjs` uses Playwright and Chromium to verify portrait generation, selection, starting deck, Threshold, live combat, desktop/mobile rendering and browser errors against the actual co-op server. Set NODE_PATH to the directory containing playwright-core and CHROME_PATH to Chromium. Evidence is in `output/bellfounder/gameplay/`.

## Still needed

1. Balance with upgraded decks, different card/relic combinations, fast multi-hit enemies, elites and full runs. Tune debt and early starter-relic protection from those results.
2. Author a boss that applies Quenched and communicates suppression in its intent. The hook alone is not finished encounter content.
3. Dedicated card/relic artwork, class selection backdrop, card back, Temper sparks, Resonance pulses and sound cues.
4. Paint joint caps and hidden cloth surfaces for stronger bends. Current death slumps/fades with planted legs; a ground collapse needs knee articulation and additional artwork.
5. Full remote multiplayer end-to-end validation and class progression/unlock design. Shared simulation rules are tested; remote play has not been certified for this class.

Victory and entrance animations are optional after these essentials.
