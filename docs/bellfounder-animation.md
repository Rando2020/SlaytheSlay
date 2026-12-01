# Bellfounder animation first pass

Open `bellfounder-lab.html` or use **Bellfounder Animation Lab** on the title screen. This is a character art preview, not a playable class or combat integration.

## Assets

- `art/source/bellfounder/parts-sheet.png`: exact original, preserved unchanged. Library source: `Armored heroine animation parts sheet.png`, version 0, supplied in this project.
- `assets/characters/bellfounder/`: eight transparent PNG cutouts, authored locally with polygon silhouettes. Head, torso, two complete arms, two complete legs, shield, hammer.
- `assets/rigs/bellfounder-data.js`: source masks, placement, joint pivots, equipment parents, timing.
- `assets/rigs/bellfounder.js`: shared SVG rig and deterministic animation sampling.
- `output/bellfounder/`: pose evidence and animated previews.

| Clip | Length | Behavior |
| --- | --- | --- |
| Idle | 2800 ms | Seamless upper-body breathing and counter-motion; planted feet |
| Attack | 820 ms | Windup, forward hammer sweep, recovery; contact at 459 ms |
| Block | 720 ms | Raise shield, absorb contact, lower; contact at 302 ms |
| Hit | 300 ms | Brief backward recoil and recovery |

Equipment inherits the entire arm transform, so the grips remain connected. Head and arms inherit the torso. Legs remain outside the torso hierarchy. Attack lifts the hammer and hammer arm above the shield in draw order for readability. Single shots return to idle. Reduced-motion mode holds the rest pose while still issuing contact callbacks.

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

The browser check requires `playwright-core`, with `NODE_PATH` pointing at its containing `node_modules` directory and `CHROME_PATH` pointing at Chromium. Run `node tools/rigs/bellfounder-check.cjs`. It exports the eight PNGs locally, captures four poses, verifies contact callbacks and idle recovery, tests scrubbing and mobile width, and checks browser errors. Set `BELLFOUNDER_FRAMES` to a scratch directory to capture frames for animated previews. Re-export sprites after editing the silhouette masks.

## Remaining art work

This is a reviewable first pass, not a production-approved rig. Hand-authored masks have simplified flyaway hair and some hard clothing edges. The eight-piece sheet supports rigid shoulder and hip pivots only; separate elbow, wrist, knee, hair, and coat pieces are needed for more expressive animation. The portrait is three-quarter right-facing, suitable for the player's side of combat. Combat integration and final in-game validation remain separate work once the Bellfounder class exists.
