# What Rain Sounds Like

A 60 second pixel art Short, drawn in code. `DECISIONS.md` holds the look and the rules.

The engine is [pixelcore](https://github.com/xikhar/pixelcore) (MIT, commit `d136d71`) and is not committed. To restore it, copy
`skills/pixelcore/assets/engine` from that repository to `engine/` here. Shot planning follows
[DirectorSKILL](https://github.com/wuwangzhang1216/DirectorSKILL).

- `art/` characters and text, `dirs/` one file per art direction, `concepts/` delivered pictures
- `index.html?dir=a|b|c` shows a direction; `&safe=1` marks the Shorts interface, `&text=0` hides the subtitle, `&raw=1` skips the palette

## Round 2 (the 3D world)
`?dir=world&shot=open|wide|hum|made|dims|rain|ghost|angel|angel_eye&u=0..1` draws one frame of a shot, `u` along its camera move. `tools/shot.sh <shot> [u] [scale]` for a quick look, `tools/all.sh out.png` for all of them.

## The film
`node film/render.mjs --out out/silent.mp4` (no browser, ~2 min on 4 cores), then `film/master.sh out/what-rain-sounds-like.mp4` for sound. `--stills 3,12.5,40 --cols 3 --out x.png` for frames, `film/levels.py` for the mix, `film/flicker.mjs` for frame-to-frame steadiness.

## Spoken dialogue
`node film/voices.mjs --list` prints every line with its id and speaker. Put one recording per id in `film/voices/raw/` (`reborn.mp3`, `stay.wav`, ...; `chuckle` too), run `node film/voices.mjs`, then render and master as above. The film's timing, subtitles, mouth and wings follow the recordings; the blips drop out for any line that has a voice. `BLIPS=1` ignores the recordings.
