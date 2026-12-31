"""python sim/run_merged.py [--live] [--replay] | --dev FIRST N"""
import sys, json, time, shutil; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from run import *; from union import UnionSim, M; from collections import Counter
class UMock(Mock):
    def __call__(s, role, x):
        r = s.r
        if role == "table_talk": return dict(words="So we are one now.")
        if role == "union_leader": return dict(food_rule=r.choice(x["rules"]), also=r.choice([a for a in x["acts"] if a != "let_go"]), why="", say="")
        if role in ("speaker", "leader_crisis", "speaker_crisis"): return dict(do=r.choice(x["opts"]) if role != "speaker" or r.random() < .3 else "stay", rule=r.choice(list(M["food_rules"])), why="", say="")
        return super().__call__(role, x)
def dev(seed, rules=None): return UnionSim(seed, AI("mock", mock=UMock(seed)), rules).run()
def usum(w): return dict(summary(w), merged=M["branch"]["merge_year"], parted=getattr(w, "parted", None), still_one=bool(w.union))
def one(s):
    try: w = dev(s); return dict(usum(w), k=Counter(e["kind"] for e in w.events), st=[x.get("union") for x in w.stats], first=[e["country"] for e in w.events if e["kind"] == "chief"][:1], s=w.stats)
    except Exception: import traceback; return dict(error=traceback.format_exc(), seed=s)
if __name__ == "__main__":
    if "--dev" in sys.argv:
        from multiprocessing import Pool; f, n = map(int, sys.argv[-2:])
        with Pool(4) as p: R = p.map(one, range(f, f+n))
        bad = [r for r in R if "error" in r]; R = [r for r in R if "error" not in r]; print(len(bad), "errors", bad[0]["error"][-900:] if bad else ""); ledger(dict(kind="merger: development sweep, stand-in leaders", seeds=[f, f+n-1], errors=len(bad)))
        print("still one", sum(r["still_one"] for r in R), "parted", sorted(r["parted"] for r in R if r["parted"]), "wars", sum(r["real_war"] for r in R), "first leader", Counter(r["first"][0] for r in R)); c = Counter(); [c.update(r["k"]) for r in R]; print({k: round(v/len(R), 1) for k, v in c.items()})
        for y in (110, 112, 115, 118, 125, 140, 170, 199):
            z = [r for r in R if len(r["st"]) >= y and r["st"][y-1]]; 
            if z: print(y, len(z), *[(k, "out", sorted(r["st"][y-1]["wants_out"][k] for r in z)[::max(1, len(z)//4)], "food", round(sum(r["s"][y-1][k]["food"] for r in z)/len(z), 2), "hungry", round(sum(r["s"][y-1][k]["hungry"] for r in z)/len(z), 2), "trust", round(sum(r["s"][y-1][k]["trust"] for r in z)/len(z), 2)) for k in "OC"], "xfriends", sum(r["st"][y-1]["cross_friends"] for r in z)//len(z))
        sys.exit()
    d = ROOT/"runs/seed-1-merged"; d.mkdir(parents=True, exist_ok=True); path = d/"ai_calls.jsonl"
    if "--live" in sys.argv:
        assert not (d/"result.sha256").exists(), "already finished"
        if not path.exists():          # years before the merger are the first official run, word for word
            path.write_text("".join(l for l in open(ROOT/"runs/seed-1/ai_calls.jsonl") if json.loads(l)["year"] < M["branch"]["merge_year"]))
        shared = sum(json.loads(l)["year"] < M["branch"]["merge_year"] for l in open(path)); done = sum(1 for _ in open(path))-shared
        ai = AI("live", str(path), model="sonnet", cap=149+M["new_ai_calls_cap"]); ai.live = 149+done
    else: ai = AI("replay", str(path))
    w = UnionSim(1, ai); err = None; t = time.time()
    try: w.run()
    except Exception as e: import traceback; traceback.print_exc(); err = repr(e)
    if "--live" in sys.argv:
        save(w, d)
        if not err: (d/"result.sha256").write_text(result_sha(w))
        ledger(dict(kind="official, merged branch of seed 1", at=time.strftime("%F %T"), rules_sha=sha(ROOT/"rules.json"), merge_rules_sha=sha(ROOT/"rules_merge.json"), code_sha=code_sha(), seconds=round(time.time()-t), calls_total=ai.live, new_calls=ai.live-149, error=err, **usum(w)))
    else: print("replay identical:", result_sha(w) == (d/"result.sha256").read_text())
    print(json.dumps(usum(w)))
