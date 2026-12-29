# Bedroom Nation

A vertical Short: 1080 × 1920, 30 fps, 56 seconds, and it loops. If your mom bans video games, you declare your bedroom a country.

Status: preview for review. Nothing is published.

Everything is code. The picture is drawn at 270 × 480 by a small software 3D stage and shown four times the size, with no scaling in between; the music and sound effects are synthesised; the narrator is a recorded text-to-speech take.

| | |
|---|---|
| `art/` | the stage, the cast, the house, the props |
| `concepts/` | the approved stills (`node boards.mjs all --out x.png`) |
| `film/script.js` | the words, the captions, and when everything happens. Picture and sound both read their times here |
| `film/film.js` | `frame(S, t)`: poses for everyone, the camera, what is drawn on top |
| `film/act.js`, `film/fx.js` | pose to pose; captions, bubbles, dust, the calendar |
| `film/score.mjs` | the anthem in its several moods, the sound effects, the mix |
| `film/voices/` | two raw takes, `cut.py` that trims them into lines, `words.json` with a time for every word |

## Build

```sh
python3 film/voices/cut.py                       # only if the takes or the cuts change
node film/render.mjs --out out/silent.mp4        # about a minute and a half on four cores
film/master.sh                                   # score, mix, loudness, out/bedroom-nation.mp4
```

`node film/render.mjs --stills 1.2,5,9 --cols 3 --out x.png` draws single moments. `node film/check.mjs` measures the captions against the Shorts interface. `film/motion.py` watches the finished file for still stretches, flashes and black frames. `film/mixcheck.py` says how far the narrator stands clear of the music (`node film/score.mjs out/v.wav voice`, `node film/score.mjs out/r.wav rest`, then both files). The Python scripts need numpy.

## The loop

The brother's last shot uses the same lens, distance and pose as the first shot of the film. He plants his flag at 55.0 s; two beats later the film starts again with yours going in. The last bar of music leads back into the first, and its echo is folded over the start.

## Voice

Gemini 3.8 Flash TTS, voice Schedar, through OpenRouter. No key is stored here. The direction: very excited and energetic, gleeful, as if each step is the greatest idea anyone has ever had; each sentence in one breath, never pausing after "But" or "So"; building to the video game ban; a hush for the whisper, then bursting back in for the last line. An earlier, dry and calm read is in the history.
