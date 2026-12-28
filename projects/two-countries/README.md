# Two countries

A citizen-by-citizen simulation for a narrated pixel art film. Brief: `reference/handoff.md`.

- `rules.json`: every rule. Its fingerprint, taken before the first official run, is in `FINGERPRINT.txt`.
- `sim/`: the model (Mesa), the war, the prompts and the AI wrapper. `tests/`: checks.
- `runs/ledger.jsonl`: every run ever made, development runs included. `runs/seed-N/`: full logs of each official run, with every prompt and answer.

    pip install mesa==3.5.5 pytest
    python sim/run.py 1 --replay     # plays an official run back exactly, no AI needed
    python sim/story.py 1            # its timeline
    pytest tests

One run of a toy model with rules we chose. Not proof about real economies.
