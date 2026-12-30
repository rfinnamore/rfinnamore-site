# Two countries

A citizen-by-citizen simulation for a narrated pixel art film. Brief: `reference/handoff.md`.

- `rules.json`: every rule. Its fingerprint, taken before the first official run, is in `FINGERPRINT.txt`.
- `sim/`: the model (Mesa), the war, the prompts and the AI wrapper. `tests/`: checks.
- `runs/ledger.jsonl`: every run ever made, development runs included. `runs/seed-N/`: full logs of each official run, with every prompt and answer.
- `runs/seed-1-merged/`: the run the film tells. Seed 1 again, with the border removed in year 110 (`rules_merge.json`).
- `film/`: script, storyboard (`film/storyboard/index.html`) and the code that draws every frame (`film/world/`). Its engine is pixelcore, MIT licensed.
- `publish/`: the video description (with every run and seed) and the thumbnails (C and D are the ones to use). Subtitles are `film/subs.srt`, `film/short-subs.srt` and `film/shortb-subs.srt` (the second Short: `short-b.txt`, `world/short-b.js`). The videos themselves are not in the repo.

    pip install mesa==3.5.5 pytest
    python sim/run.py 1 --replay     # plays an official run back exactly, no AI needed
    python sim/story.py 1            # its timeline
    pytest tests

One run of a toy model with rules we chose. Not proof about real economies.
