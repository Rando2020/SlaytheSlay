# Enemy Design v1

Every enemy is strong at one thing and weak to another. Normal enemies have big, obvious weak spots; elites have narrow ones that need setup; the Hollow King is only weak in short windows. Hitting a weak spot usually leaves the enemy **Exposed** (takes 50% more damage until the enemies next act).

Each normal enemy also has a **partner ability** that does nothing alone and covers a teammate's weak spot. Encounter pools only pair enemies whose abilities interact.

The full write-up with per-hero counterplay lives in the Claude doc "Hollow Ascent: Enemy Design v1". This file is the reference for what the code implements.

## Statuses

| Status | On | Rule |
| --- | --- | --- |
| Exposed | Enemy | Takes 50% more damage until the enemies next act |
| Charged | Enemy | Next attack deals +4 per stack. A single hit of 8+ damage Staggers it (skips its next action) and Exposes it |
| Veiled | Enemy | The first attack each turn deals half damage and pops the Veil, Exposing it. Non-attack damage ignores it |
| Riposte | Enemy | The next attack hit is blocked completely and strikes back for 5 (never lethal). A hit of 3 or less breaks its stance instead: Exposed |
| Spore Sac | Sporeling | Bursts into that much Poison on every hero at death. Three separate hits in one turn pop it |
| Overclock | Scrapclaw | At 3 it Overheats: skips its next turn, Exposed |
| Momentum | Juggernaut, Hollow King phase 3 | +3 damage per stack. A hit fully blocked by any hero resets it |
| Frail | Hero | Block from cards is 25% lower |
| Hex | Status card | Unplayable. Held at end of turn: lose 2 HP, the Hex Mother gains 1 Strength. Exhausting it, or discarding it with a card, deals 4 to her (Backlash) |

Anointed prevents Frail, Armor Debt, Hex cards and the Tithe like any other debuff.

## Roster

| Enemy | Strong at | Weak to | With a partner | Pattern |
| --- | --- | --- | --- | --- |
| Sporeling | Long fights: Spore Sac grows on non-attack turns (max 4) | Multi-hits pop the Sac (Soft Cap) | Heals each partner 3 HP each turn (Mend: +5) | Spore Cloud (Poison 2) → Headbutt 6 → Mend |
| Aether Tick | One huge Lunge | One 8+ hit while Charged | Gains 1 Charged when a partner takes an attack hit | Charge (Block 4, Charged 2) → Lunge 6 → Siphon 4 |
| Scrapclaw | Scaling multi-hits | Weak (Twin Claws hits once) and time (Overheat) | Scavenger: takes a fallen partner's Block, +2 Strength | Overclock (Str 2, Block 6) → Twin Claws 4×2 → Scrap Grab 6 + Weak |
| Rustjaw | Bloodscent burst at half HP, Armor Debt | Reckless after Bloodscent: no Hunker, takes 25% more | Pack Hunter: +3 damage to Weak, Vulnerable or Frail heroes | Gnash 6 + Armor Debt 2 → Maul 11 → Hunker |
| Veil Mask | Dodging attacks, debuffs | Popping the Veil Exposes it; non-attack damage | Shroud: Phase Veils the lowest-HP partner instead | Hex Gaze (Weak, Frail) → Wail 8 → Phase (Block 6, Veiled 2) |
| Stone Warden (elite) | Bulwark Block, Shield Slam | Crack: 12+ unblocked on the turn after Shield Slam | Escort: Sporeling | Fortify 14 → Shield Slam 6 + Block → Tremor 5×2 + Frail |
| Juggernaut (elite) | Momentum, Overpressure (+2 Str, 10 Block, Charged 1 at half) | Cooling: no Block and Exposed after Vent | Escort: Aether Tick | Crushing Fist 12 → Hammerfall 6×2 + Vuln → Vent (Str 2, Armor Debt 2) |
| Hex Mother (elite) | Hex cards and Coven Strength | Backlash from Exhausted or discarded Hexes | Escort: Veil Mask | Hexblade 8 + Vuln → Dark Rite (2 Hexes, Block 8) → Thousand Cuts 4×3 |
| Cathedral Knight (elite) | Riposte; Oathbreaker (+1 Block per card buff) | Broken Stance from a tiny hit | Escort: Rustjaw | Spear Thrust 10 → Twin Lances 7×2 → Set Guard (Block 10, Riposte) |

## The Hollow King

Tithe: Decree takes 1 stack of Strength, Dexterity, Temper, Bloodlust and Resolve from every hero and gives him 1 Strength per 2 stacks taken (at least 1). Each phase change costs him a turn: Hollowed, Exposed now and through your next turn.

| Phase | HP | Rules | Pattern |
| --- | --- | --- | --- |
| Crown | 100% to 67% | Bulwark. Decree spends all his Block | Crown of Thorns (Block 10, Str 2) → Twin Edicts 7×2 → Decree + Weak |
| Court | 67% to 33% | Summons a Sporeling and an Aether Tick; keeps Bulwark only while one lives | Hollow Verdict 18 → Decree → Twin Edicts 7×2 |
| Verdict | 33% to 0 | Veiled each turn, Momentum | Hollow Verdict 18 → Twin Edicts 7×2 → Decree + Vulnerable 2 |

## Encounters

| Pool | Floors | Encounters |
| --- | --- | --- |
| EASY | 1 to 3 | Sporeling; Scrapclaw; Veil Mask; Aether Tick ×2 |
| HARD | 4+ | Scrapclaw + Sporeling; Aether Tick + Scrapclaw; Rustjaw + Sporeling; Sporeling ×2 |
| HARD3 | 6+ | Veil Mask + Aether Tick; Veil Mask + Rustjaw |
| ELITE | up to 7 | Stone Warden; Hex Mother; Juggernaut; Cathedral Knight |
| ESCORT | 8+ | Warden + Sporeling; Juggernaut + Tick; Hex Mother + Veil Mask; Knight + Rustjaw |

Tests: `tests/enemy-design.test.cjs` checks every weak spot and partner ability, and plays a round of every encounter in solo (all three heroes) and four-player co-op.
