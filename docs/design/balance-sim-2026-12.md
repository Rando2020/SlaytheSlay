# Balance simulation, December 2026

Raw numbers: [`output/balance/report.md`](../../output/balance/report.md) (1,315 fights) and `output/balance/fights.jsonl`. Rerun with `node tools/sim/balance.mjs`.

**Setup.** Every hero, every god under both Sanctum rules, against all 15 encounters, 8 fights each. Each fight is a fresh run with the starter deck at floor 3 (fights), 6 (elites) or 13 (boss). One simple heuristic bot plays every setup: block when an attack is coming, play powers, focus the weakest enemy. Treat the numbers as comparisons between rows, not as how often a person would win. A full run with rewards and upgrades would shift everything.

The simulator compresses the game's animation pauses 10x. I checked that against normal speed on the same setups: win rates, turns and HP lost matched within noise.

## Findings

**1. The audit's cycle rule (B01) barely changes starter-deck fights.** Sanctum cards per turn drop from about 0.79 to 0.64, and win rates move by a few points either way. A 10-card starter deck reshuffles about every two turns, and each reshuffle refreshes the Sanctum, so the cycle rule rarely bites. B01 is a mid-run problem: it matters once the ordinary deck is 12 to 16 cards and the Sanctum holds one strong card. To judge it, the simulator needs runs with grown decks (a natural next step: let Combat Lab start with a saved deck).

**2. The four gods are close to each other, and to Unsworn, early on.** All sworn setups land within a few points of Unsworn (79 to 85% overall, 50 to 69% against elites). Swearing an oath gives little immediate power with a starter deck. That fits a "the god grows on you" design, but it means the shrine choice won't feel strong on floor 1. Varran under the cycle rule was the best Oathbound setup at 69% against elites.

**3. The Oathbound's starter deck is the slowest and takes the most damage.** He needs about 10 turns per fight (Varran under 8) and loses about 29 HP, against 7 turns and 19 HP for the Aetherwright and 6 turns and 16 HP for the Bellfounder. His higher max HP (80) absorbs some of that.

**4. The Bellfounder is clearly strongest with starter decks:** 100% against every elite, fewest turns, least HP lost.

**5. Elite difficulty varies wildly.**

| Elite | Win rate | Avg turns |
|---|---|---|
| Stone Warden | 100% | 20.0 |
| Fallen Cathedral Knight | 100% | 13.3 |
| Juggernaut | 19% | 13.0 |
| Hex Mother | 13% | 7.9 |

The Warden never threatens the bot but takes 20 turns, which is likely tedious to play. Hex Mother kills fast: everyone except the Bellfounder lost almost every fight. The Oathbound went 0 for 8 in every setup but one (Varran under the cycle rule, 2 for 8).

**6. Hex Mother with the PR #44 kit** (Dark Rite adds Hex curses, Weak 2 to 1, Strength 3 to 2): win rate across the seven live-rule setups rises from 16% to 38%. The Aetherwright goes from 12% to 50%. She becomes easier, not equally hard.

**7. The Hollow King is unbeatable with starter decks (0%),** as expected for a floor 13 boss. This setup can't say anything about his tuning.

## Suggested next steps

- Give Combat Lab a way to start from a saved or seeded mid-run deck, then rerun B01 and the boss with realistic decks.
- Look at the Stone Warden's fight length and the Hex Mother and Juggernaut spike against the other two elites.
- Look at why the Oathbound's starter deck is so slow (Guard and Sword Stroke dominate his plays).
