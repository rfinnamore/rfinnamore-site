# Get a Cat

A 50 second vertical Short: a creeper blows up your house, so you get a cat, and it goes downhill from there until the creeper comes back. The last frame cuts straight to the first.

Everything is drawn by code on a 270 x 480 stage and shown four times larger. The characters, blocks and textures are original.

- `art/blocks.js`: blocks, jointed box figures, the camera and the sky
- `art/cast.js`: you, the cat, the villagers, the creeper, the golem
- `art/sets.js`: the house, the village, the furniture
- `art/frames.js`: the stills
- `concepts/`: the stills as pictures

Draw them again with `node boards.mjs all --cols 4 --scale 2 --out out/all.png`. Add `--safe` to see where the Shorts buttons sit.

## The film

- `film/script.js`: the one timetable. Every line, caption, cut and event, shared by the picture and the sound
- `film/film.js`, `film/fx.js`, `film/act.js`: the ten shots, the effects, the movement
- `film/score.mjs`: all of the music and sound effects, made from chip voices
- `film/voices/`: the narration. `guide` is a stand-in read by Kokoro-82M (Apache-2.0), to be replaced
- `film/check.mjs`, `motion.py`, `mixcheck.py`, `levels.py`: checks for captions, stillness, narrator against music, and loudness

Build it with `node film/render.mjs --out out/silent.mp4 --jobs 4`, then `sh film/master.sh`. The result is `out/get-a-cat.mp4`.

To change the narrator, put a new take in `film/voices/raw/`, run `python3 film/voices/cut.py <take>`, and adjust the start times in `film/script.js`. The take needs a real pause between phrases: the script only cuts in silence, and names any place where it can't.

This is a fan-style parody. It is not an official Minecraft product and is not approved by or associated with Mojang or Microsoft.
