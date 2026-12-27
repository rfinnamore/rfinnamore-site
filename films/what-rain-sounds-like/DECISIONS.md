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
