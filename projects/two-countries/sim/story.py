"""python sim/story.py SEED [min_big] : the run as a readable timeline"""
import json, sys; from pathlib import Path
d = Path(__file__).resolve().parent.parent/f"runs/seed-{sys.argv[1]}"; J = lambda n: json.loads((d/f"{n}.json").read_text())
E, S, big = J("events"), J("stats"), int(sys.argv[2]) if len(sys.argv) > 2 else 2
lo = int(sys.argv[3]) if len(sys.argv) > 3 else 0
print(json.dumps(J("summary")))
if big < 9:
    for s in S:
        if s["year"] in (1, 25, 50, 75, 99, 110) or 113 <= s["year"] <= 123 or s["year"] % 20 == 0:
            print(s["year"], *(f"{k}: pop {s[k]['pop']} food {s[k]['food']} hungry {s[k]['hungry']} trust {s[k]['trust']} op {s[k]['opinion']} gr {s[k]['grievance']} warmood {s[k]['war_mood']} valley {s[k]['claim']} dead {s[k]['deaths']}" for k in "OC"), sep=" | ")
for e in E:
    if e["big"] >= big and e["year"] >= lo: print(e["year"], e.get("season", ""), f"[{e['kind']}]", e["text"], ("— \"" + str(e["say"]) + "\"") if e.get("say") else "", ("— " + str(e["words"])) if e.get("words") else "")
