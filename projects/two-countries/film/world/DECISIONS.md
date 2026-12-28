# Decisions for the film's world

- **Frame:** 480x270, scaled 4x with no smoothing to 1920x1080. Every shot is a row of data in `shots.js`, drawn by `main.js` from the parts in `kit.js`; words on the picture are in `overlay.js`.
- **View:** 2.5D, a high slant view (turn 24, slant .5) with hills on layers behind. Rooms have one flat back wall. The map is the same view from higher up.
- **Ostrel:** teal scale roofs, identical timber homes, one round storehouse. Clothes teal, sea green, deep blue, cream.
- **Calder:** rust tile roofs, plaster and stone homes that never match, private barns, fences, chimneys. Clothes rust, ochre, wine, crimson, cream.
- **After the merger** the two sets stand side by side and mix.
- **Moods:** day, dawn, dusk, night, drought, bleak, rain, room. The drought takes the green out of the world; it only comes back with the rain.
- **People:** one body kit, each lead with their own outline (hood, hat and pack, long robe, cloak, apron) and one main colour.
- **Drawing a shot:** `node ~/.claude/skills/pixelcore/scripts/preview.mjs main.js --params shot=s01 --t 1 --out shots/s01.png`
- **Engine:** `engine/` is pixelcore 0.4.0 (MIT, see `engine/LICENSE`). It has its own renderer and camera, so PixiJS isn't used.
