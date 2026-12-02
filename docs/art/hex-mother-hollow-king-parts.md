# Parts sheets: Hex Mother and the Hollow King

Both enemies have painted idle, attack and hurt poses in `assets/enemies/`, but no cut-out rig, so they hold still between strikes while every other enemy breathes and sways. A rig needs a **parts sheet**: every moving piece painted separately on one flat background. Once you have a sheet, follow [Enemy rig authoring](../../tools/rigs/README.md) (`cutsheet.py`, a layout in `tools/rigs/layouts/`, `compose2.py`, `export.py`).

Attach the matching idle image from `art/source/enemies/` as reference for every prompt, so the palette and shapes match what's in the game.

## Rules for both sheets

- Same style as the existing sheets (see `juggernaut-parts-sheet.png`): painted, Final Fantasy meets Arcane, visible brush texture, light from the upper left.
- Flat mid-grey background (#7f7f7f), pieces well apart with no overlaps or shared edges, nothing cropped by the frame.
- Paint every piece **complete**, including the parts normally hidden behind other pieces. Rotating pieces show the hidden area.
- Same scale as the idle pose. About 1450 × 1090 px or larger.
- The finished enemy faces **left**. If the generator paints it facing right, mirror the sheet before cutting (or set `mirror` in the layout).

## Hex Mother

> Parts sheet for a 2D cut-out rig of the Hex Mother, a floating witch made of tattered crimson-rose cloth. Reference attached. Paint each piece separately on a flat mid-grey background, well spaced, nothing overlapping: (1) the bone antler-crown mask, face-on, with the hollow eye sockets; (2) the hood, empty inside, deep shadow where the face sits; (3) the round bronze brooch with its two hanging gold chains as one piece; (4) the upper mantle across the shoulders, edges torn; (5) the middle cloak layer; (6) the lowest, longest cloak layer with long trailing tatters; (7) three loose tatter strips, each a different length, for streaming behind her; (8) the curved bone sickle-claw hand, extended; (9) a second claw hand, curled inward. Painted, Arcane meets Final Fantasy, brush texture visible, light from the upper left, palette of crimson, rose, bone and dull gold.

Suggested motion once rigged: cloak layers on slow cloth sway at different phases, tatter strips on hair motion, a gentle float bob on the root, the mask tilting a few degrees, claws swinging on attack.

## The Hollow King

> Parts sheet for a 2D cut-out rig of the Hollow King, a tall robed king with no visible face. Reference attached. Paint each piece separately on a flat mid-grey background, well spaced, nothing overlapping: (1) the tall gold crown; (2) the same crown cracked through, one point broken off and floating beside it, faint violet aether light leaking from the crack; (3) the hood with two glowing red eyes in the dark; (4) the robe body, front, with the vertical gold trim line; (5) the long flowing cape panel behind him; (6) the near sleeve, wide and hanging; (7) the far sleeve; (8) the dark armored gauntlet, gripping, empty; (9) the gold scepter with the red orb, straight, full length; (10) the robe hem as a separate strip for sway. Painted, Arcane meets Final Fantasy, brush texture visible, light from the upper left, deep crimson and dull gold, violet aether only on the cracked crown.

Suggested motion once rigged: cape and hem on cloth sway, a slow breathing scale on the robe body, the orb pulsing, the scepter raising on Crown of Thorns and Decree. **Phase 2:** swap the crown attachment to the cracked crown (piece 2) when `e.ph2` is set. The combat state already flags the moment the crown cracks.

## Optional: phase 2 pose

> The Hollow King from the reference, same framing and scale, after his crown has cracked: crown split with violet aether leaking out, hood thrown slightly back, eyes blazing brighter, scepter raised overhead in both hands. Plain flat background, facing right, painted in the same style.

Cut it out with `tools/cut_flat_background.py`, save it as `assets/enemies/hollowking/cracked.webp`, and it can replace `idle` while `e.ph2` is set.
