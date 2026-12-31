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
- **Moving shots:** `film.js` holds the timed shots, with the rest in `film-1.js` and `film-2.js` and the reused places in `sets.js` (`from`, `to` in film seconds). People step on twos (12 poses a second) and the picture runs at 24. The camera pans and cuts; it never scales, so pixels stay square.
- **Choices:** the narrator is ElevenLabs' Chris. Thumbnails C and D go to an A/B test (`t4`, `t5` in `shots.js`; the face is `portrait.js`).
- **Making the film**, from `film/`: `subs.py <voiced lines>` times the subtitles; `look.sh out.png f01@1.5 g05@2` previews moments; `node render.mjs <clips> [shots]` draws clips, all of them or only the shots named; `score.py <voiced lines> <from> <to> out.wav` writes music, effects and voice; `join.sh <clips> film out.wav out.mp4` joins them (`v` in place of `film` for the Short).
- **Sound:** everything but the voice is made from code. The music is gone before Asta speaks in year 117, and stays gone until the harvest fails.
- **The Short:** `short.js`, 270x480 at 4x, shots `v01` to `v11`. Year 117 framed again from nothing, with its own words, times and subtitles (`short.txt`, `short-timing.json`, `short-subs.srt`); words sit clear of the app's own buttons. Sound: `score.py … --short`.
- **Checked against the log:** every age, name and cause of death shown, and every spoken line, which is the AI's own wording.
