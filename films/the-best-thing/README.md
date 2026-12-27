# What was the best thing you ever did?
A follow-up to `../what-rain-sounds-like`: same spirit, angel, Heaven, words and stage (imported from there, not copied). 38 s, 1080x1920, drawn at 270x480.

`node boards.mjs all --cols 5 --scale 1 --out out/all.png` draws every concept and storyboard frame; `node boards.mjs s08 --out x.png` draws one. `concepts/` holds the approved round 1.

To make the film: `node film/voices.mjs` (takes to levelled lines), `node film/render.mjs --out out/silent.mp4`, `sh film/master.sh` (score, mix, final file). Checks: `node film/check.mjs` (subtitle bounds and holds), `python3 film/voicemix.py out/film.wav`, `python3 film/levels.py out/film.wav`.

- `film/script.js` the words and every time. `film/film.js` the ten rows as shots. `film/score.mjs` the sound, on the first film's instruments.

- `art/street.js` the bus, the crossing, daylight. `art/people.js` the kid, the driver, passengers. `art/car.js` inside the car. `art/book.js` the book. `art/frames.js` every picture.
- **The living world is daylight,** honey and green, never purple. It starts in the bus's shade; the bus leaves and the sun gets in when someone waves back.
- **The driver is the spirit:** same head, curl, eyes and blue. His mirror shows no face until he answers.
- **Thirty-one passengers** are really there, all looking down.
