Deliverable: film
Anchor: none

# What Rain Sounds Like: decisions

Status: Phase 1, round 1. Three art directions rendered, waiting for a pick. Nothing is animated.

## Fixed for every direction
- FRAME: 270x480, shown x4 (1080x1920), no smoothing. About 96 colours a direction (`dirs/palette_*.js`, fitted).
- THESIS: in heaven nothing falls. Every line is level, still or mirrored. The rain is the first thing that comes down.
- SUBTEXT: the angel says "stay" and hopes to be left, because leaving is the only way it is ever told anything new.
- COLOUR RULE: blue belongs to the ghost. The angel's pupil always holds a small blue reflection of who it is looking at.
- GHOST: round head, one flame-shaped curl leaning right, two dark oval eyes set low, short arms, no legs, a tail that thins to nothing. `art/ghost.js` draws every pose.
- ANGEL: one large eye, six wings in three pairs. It has no mouth or hands: lids, gaze, pupil, wing lift and glow do all the acting.
- TEXT: Jersey 10 (OFL) on its own grid, capitals 40 px high at 1080p, 2 lines or fewer where possible, first baseline y = 54. Ghost pale blue, angel gold.
- SAFE AREA (270x480 px): text and faces inside y 38..382, and left of x 232 below y 200.

## Directions
| | A still water | B lamp in the dark | C gold leaf |
|---|---|---|---|
| light | pearl dawn, high key | the eye is the only lamp | flat, no sun |
| relation | small on an endless plane | tiny under something immense | face to face, near equals |
| rain | first ring on a mirror that has never moved | the cloud walls were rain clouds all along | blue strokes run down the gold |

## Calls
Clouds `paintLobes heaped()`, `mottled()`; sky `skyGradient`, `starField`; planes `layerStack`; palettes `tone.mjs fit`.
By hand (no kit has them): the eye, the feather-by-feather wings, the ghost, the gates, the manuscript ornament.
Not used: pixelcore's timed look rounds (`round.mjs`). Frames were judged by eye at 1x, 3x and phone size instead.

## Round 2: B, as a paradise, in 3D
The user picked B and asked for "more paradise" (trees, waterfalls, gold clouds), more 3D throughout, and camera pans.
- **A real 3D space** replaces the flat layers (`art/stage.js`: one z-buffer, light computed per px and snapped to a material's ramp, drawn at 270 x 480). One world for every shot (`art/world.js`); a shot is a camera move (`art/shots.js`, `u` 0..1).
- **The angel is still the lamp:** trees, grass and clouds take its light, so when its glow dims, heaven dims.
- **Nothing falls in heaven:** petals hang in the air. The falls are light, not water. Rain is the first thing that truly comes down.
- **The hum** is one straight line of light that leaves the frame. It breaks into the first drops.
- **Blue** stays the ghost's: still water mirrors gold and rose; rain is the only other blue.
- Ghost: larger head, slimmer body than round 1, turns through a full circle (`art/spirit.js`). Angel: same eye and feathers, joints now have depth (`art/angel.js`).
- No fitted palette for the world: the snap cut the soft glow into hard discs. The layer's `finish` is off: the engine's join pass erases 1 px streaks.
- Pictures: `concepts/round2/`. Waiting for approval; nothing is animated.

## Round 3: the film
Round 2 approved. 63 s, 30 fps, 16 shots, one world. `film/script.js` holds the words and their times; picture (`film/film.js`) and sound (`film/score.mjs`) both read it, so a letter, a blip and a mouth are one moment.
- **The eye is the light:** open, heaven is lit and the chord sounds; shut (first frame, first blink, "I close my eye"), both go dark.
- **The note is a thing in the world:** once hummed it hangs in every shot that looks its way, and runs to the horizon. It breaks on "when it rained," and there is half a second of almost nothing before the first drop.
- **Nothing falls until then.** The petals hang still for 57 s, then come down with the rain.
- **One chord for all of heaven,** never changing. It moves for the first time after the note breaks.
- Voices: ghost a small high square blip, blue text; angel a low round triangle with a bell, gold text. The chuckle is wings and four bouncing blips, not a word.
- Moving camera: grass cells change size in octaves, stars are points in the sky, so that detail does not crawl.

## Round 4: dialogue
78 s with voices (63 s without: `BLIPS=1`). ElevenLabs v4: Charlie is the ghost, Bill the angel, chosen from 23 auditions by a listening model, best of two to five takes a line. Whole sentences were recorded and cut at the subtitle breaks, so the melody of a sentence survives the cut.
- The voices set the time; the breath after the note breaks keeps its full length.
- Music, note and rain drop 6 dB under speech, rain 9. `film/voicemix.py` measures it: no line stands less than 9 dB clear.
- After a fresh clone run `node film/voices.mjs` once: it rebuilds the levelled lines from `film/voices/raw`.
