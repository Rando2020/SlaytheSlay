# Bellfounder articulated animation preview

Open `bellfounder-lab.html` or use **Bellfounder Animation Lab** on the title screen. This is a character art preview, not a playable class or combat integration.

## Assets

- `art/source/heroes/bellfounder/parts-sheet.png`: exact original, preserved unchanged. Library source: `Armored heroine animation parts sheet.png`, version 0, supplied in this project.
- `assets/heroes/bellfounder/`: eight transparent PNG cutouts, authored locally with polygon silhouettes. Head, torso, two complete arms, two complete legs, shield, hammer.
- `assets/rigs/bellfounder-data.js`: source masks, placement, joint pivots, equipment parents, timing.
- `assets/rigs/bellfounder.js`: shared SVG rig and deterministic animation sampling.
- `output/bellfounder/`: pose evidence and animated previews.

| Clip | Length | Behavior |
| --- | --- | --- |
| Idle | 2800 ms | Restrained breathing with delayed hair and coat sway; planted feet |
| Attack | 820 ms | Held anticipation, fast swing, 33 ms contact hold, follow-through and recovery; contact at 459 ms |
| Block | 720 ms | Shield ready before contact, brief compression after impact, guarded hold, lower; contact at 302 ms |
| Hit | 300 ms | Fast recoil, delayed head reaction, small counter-motion and recovery |
| Temper | 1100 ms | Look toward the shield, bring hammer inward, make a short working strike, recover; contact at 550 ms |
| Death | 1050 ms | Slump and fade; terminal state holds until explicitly reset |

The eight source sprites render as twelve layers: both arms split into upper arms and forearms, the coat separates below the waist, and the rear hair moves independently. These are local rendering subdivisions of the original painting, not replacement artwork. Overlapping cuts cover elbow and waist joints. Equipment inherits the forearm transform, so grips remain connected through elbow bends. Head and arms inherit the torso. Legs remain outside the torso hierarchy. Attack lifts the hammer and hammer arm above the shield for readability and extends the hammer beyond the shield at contact. The viewport accommodates the full backswing.

Coat and hair lag behind attack and hit motion, then settle into the rest pose. Nonterminal single shots return to idle. Death stays in its faded final state and stops scheduling frames. Reduced-motion mode holds the rest pose while still issuing contact callbacks; death becomes hidden at completion. Interrupted attacks cancel their pending contact cue. Destroyed renderers cannot restart playback.

## Renderer API

```js
const actor = BellfounderRig.mount(svg, {onImpact: state => visualImpact(state)});
actor.play('attack');
actor.sample('block', 0.42); // pauses at shield contact
actor.destroy(); // cancels playback and releases the SVG
```

Load `bellfounder-data.js` before `bellfounder.js`. Paths default to the repository root; pass `assetRoot` when mounting elsewhere. Contact callbacks are visual hooks only. Combat damage must continue to be owned by the combat engine, especially under reduced motion or background-tab throttling.

## Validation and reproduction

Run `node --test tests/bellfounder-rig.test.cjs tests/enemy-rigs.test.cjs`.

The browser check requires `playwright-core`, with `NODE_PATH` pointing at its containing `node_modules` directory and `CHROME_PATH` pointing at Chromium. Run `node tools/rigs/bellfounder-check.cjs`. It verifies eight source sprites and twelve layers, captures six poses, verifies contact callbacks, idle recovery, terminal death, explicit replay, interruption, reduced motion and destruction, tests scrubbing and mobile width, and checks browser errors. Set `BELLFOUNDER_FRAMES` to a scratch directory to capture frames for animated previews. Set `BELLFOUNDER_EXPORT=1` only to re-export the PNGs after editing the silhouette masks. Routine checks leave source sprites untouched.

For animated exports, run `python tools/rigs/bellfounder-previews.py <frames-directory>` after browser capture. This requires Pillow and writes six individual WebP loops plus `output/bellfounder/six-animations.webp`, a labeled 3.2-second comparison. The comparison plays each action once after a brief rest; death stays hidden until the preview loop restarts. The live renderer remains the authoritative timing source. See `bellfounder-readiness.md` for the remaining gameplay and presentation work.

## Remaining art work

This is a reviewable articulated preview, not a production-approved rig. Hand-authored masks have simplified flyaway hair and some hard clothing edges. Overlapping source cuts support modest elbow bends, but a final art pass should paint dedicated joint caps and hidden cloth surfaces for stronger articulation. Wrist and knee articulation are still absent. The portrait is three-quarter right-facing, suitable for the player's side of combat. The rig now mounts in live Bellfounder combat, with contact timing owned by the game engine. Desktop and mobile browser checks cover selection and live actions. Dedicated art cleanup remains.
