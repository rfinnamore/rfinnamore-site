# One of these 5 villagers is lying
A 37 second mystery Short, 1080x1920, drawn in code at 270x480. **Status: concepts and storyboard, waiting for approval. Nothing is animated.**

`node boards.mjs c4 --out out/x.png` draws one picture, `node boards.mjs all --cols 5 --scale 1 --out out/all.png` all of them, `--safe` marks the Shorts buttons in red. `python3 sheet.py` lays out the storyboard. Pictures for approval are in `concepts/`.

- `art/cast.js` the villagers, `art/village.js` the outdoors, `art/rooms.js` the indoors, `art/hud.js` captions, names and countdown: all reusable. `art/shots.js` is this case only. `art/frames.js` poses the stills.
- `stage.js`, `canvas.js`, `text.js`, `font_data.js` are copied from `bedroom-nation`; `body.js` is its people code without its cast.
- **The rule of snow:** it stopped at midnight, so unbroken snow means nobody since. Every outdoor surface has snow, and every footprint is there on purpose.
- **One portrait lens** (`PORTRAIT`) and one look (`GUILTY`) for all five, so nobody is filmed as the liar.
- The boat's seat is the only pure white in its shot. The foot of the tower is never shown, because its snow would have to say who walked there.
- The countdown runs 30 to 0 between 2.9 s and 31 s, so one count is 0.94 s.
