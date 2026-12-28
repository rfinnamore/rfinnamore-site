# Bedroom Nation
A 60 second Short, drawn in code at 270x480 and shown at 1080x1920. **Status: concept stills, waiting for approval. Nothing is animated.**

`node boards.mjs all --cols 5 --scale 1 --out out/all.png` draws every still, `node boards.mjs nation --out x.png` one of them, `--safe` marks the Shorts interface in red. Approved pictures go in `concepts/`.

- `art/house.js` the one set: a house cut open. Each law is an object with a switch (`flag`, `pillows`, `post`, `ballot`, `door`, `closet`). `art/people.js` the cast. `art/frames.js` the stills and the captions.
- `art/stage.js`, `canvas.js`, `text.js`, `font_data.js` are copied from `what-rain-sounds-like`; the stage gained `contour` and painted balls.
- **Red is your nation, green is his.** The dog's bandana is red because he works for you.
- **First and last shot are one shot:** same lens, distance, pole and pose (`PLANT`), another room.
- Captions sit between y 38 and 95, over the sky. Nothing the story needs is below y 382 or, right of x 232, below y 200, in the wide shot.
