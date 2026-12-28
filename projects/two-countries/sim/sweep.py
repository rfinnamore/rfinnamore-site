"""Development check with stand-in leaders: python sim/sweep.py FIRST N [hawk] [note]. Writes a line to the ledger."""
import sys, time; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent))
from multiprocessing import Pool; from collections import Counter; import statistics as st, traceback
from run import *
def go(a):
    try: w = mock_run(*a); return dict(summary(w), stats=w.stats, kinds=Counter(e["kind"] for e in w.events), fights=[(b["start"], b["winner"], b["attacker"], {k: len(b["killed"][k]) for k in "OC"}, len(b["rounds"]), b["pos"]) for b in w.battles], musters=[x["musters"] for x in w.wars], d0=w.d0)
    except Exception: return dict(error=traceback.format_exc(), seed=a[0])
if __name__ == "__main__":
    f, n = int(sys.argv[1]), int(sys.argv[2]); hawk = float(sys.argv[3]) if len(sys.argv) > 3 else .25
    with Pool(4) as p: R = p.map(go, [(s, hawk) for s in range(f, f+n)], chunksize=2)
    bad = [r for r in R if "error" in r]; R = [r for r in R if "error" not in r]
    ledger(dict(kind="development sweep, stand-in leaders", at=time.strftime("%F %T"), seeds=[f, f+n-1], rules_sha=sha(ROOT/"rules.json"), note=" ".join(sys.argv[4:]), errors=len(bad)))
    if bad: print(len(bad), "errors\n", bad[0]["error"])
    q = lambda xs: [round(v, 2) for v in (st.quantiles(xs, n=20)[::9] if len(xs) > 1 else xs)]
    for y in (99, 113, 116, 118, 120, 130):
        for k in "OC":
            r = [x["stats"][y][k] for x in R if len(x["stats"]) > y]
            if len(r) > 2: print(y+1, k, len(r), *(f"{m}={q([a[m] for a in r])}" for m in ("pop", "food", "hungry", "trust", "opinion", "grievance", "war_mood", "protest", "claim")))
    c = Counter(); [c.update(x["kinds"]) for x in R]; print({k: round(v/len(R), 2) for k, v in c.most_common()})
    W = [x for r in R for x in r["wars"]]; print("runs with real war", sum(r["real_war"] for r in R), "of", len(R), Counter(x["how"] for x in W if x["real"]), "seasons", q([x["seasons"] for x in W if x["real"]]) if len(W) > 2 else "")
    F = [f for r in R for f in r["fights"]]; print("battles", len(F), "winner", Counter(f[1] for f in F), "army O", q([f[0]["O"] for f in F]), "C", q([f[0]["C"] for f in F]), "killed", q([sum(f[3].values()) for f in F]), "rounds", q([f[4] for f in F]), "attacker won", sum(f[1] in f[2] and len(f[2]) == 1 for f in F))
    print("calls", q([r["calls"] for r in R]))
