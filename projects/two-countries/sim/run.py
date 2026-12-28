"""python sim/run.py SEED [--live | --replay] ; every full run, of any kind, is appended to runs/ledger.jsonl"""
import argparse, hashlib, json, sys, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from world import ROOT, load_rules
from politics import Sim
from ai import AI
from mock import Mock
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def code_sha(): return hashlib.sha256(b"".join(sorted(p.read_bytes() for p in Path(__file__).parent.glob("*.py") if p.name != "mock.py"))).hexdigest()
def ledger(row): 
    (ROOT/"runs").mkdir(exist_ok=True)
    with open(ROOT/"runs/ledger.jsonl", "a") as f: f.write(json.dumps(row)+"\n")
def summary(w): return dict(seed=w.seed_used, last_year=w.year, wars=[{k: v for k, v in x.items() if k not in ("dead", "musters")} | dict(dead={k: len(v) for k, v in x["dead"].items()}) for x in w.wars], real_war=any(x["real"] for x in w.wars), pop={c.name: len(c.people) for c in w.both()}, calls=w.ai.n)
def person(p): 
    return dict(id=p.id, name=p.name, sex=p.sex, born=p.birth, dead=p.dead, cause=p.cause, born_in=p.born_in, lives_in=p.c.k, parents=[q.id for q in p.parents()], kids=[k.id for k in p.kids], partner=p.partner.id if p.partner else None, house=p.house.id if p.house else None, jobs=p.jobs, offices=p.offices, moves=p.moves,
                **{t: round(getattr(p, t), 2) for t in ("courage", "ambition", "empathy", "loyalty", "curiosity", "temper")}, trust=round(p.trust, 2), opinion=round(p.opinion, 2), grievance=round(p.griev, 2), memories=p.mem, heard=p.heard, friends=[f.id for f in p.friends], fought=p.vet)
def save(w, d):
    d.mkdir(parents=True, exist_ok=True)
    for n, x in dict(events=w.events, stats=w.stats, decisions=w.decisions, battles=w.battles, wars=w.wars, history=w.history, people=[person(p) for p in w.everyone], summary=summary(w)).items(): (d/f"{n}.json").write_text(json.dumps(x, indent=1 if n != "people" else None))
def result_sha(w): return hashlib.sha256(json.dumps([w.events, w.stats, w.battles]).encode()).hexdigest()
def mock_run(seed, hawk=.25, rules=None): return Sim(seed, AI("mock", mock=Mock(seed, hawk)), rules).run()
if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("seed", type=int); a.add_argument("--live", action="store_true"); a.add_argument("--replay", action="store_true"); a.add_argument("--used", type=int, default=0); a.add_argument("--model", default="sonnet"); a = a.parse_args()
    d = ROOT/f"runs/seed-{a.seed}"; d.mkdir(parents=True, exist_ok=True); path = str(d/"ai_calls.jsonl")
    if a.live:
        assert not (d/"result.sha256").exists(), "this seed already has a finished live run"
        ai = AI("live", path, model=a.model); ai.live = a.used
    else: ai = AI("replay", path)
    w = Sim(a.seed, ai); t = time.time(); err = None
    try: w.run()
    except Exception as e: err = repr(e); import traceback; traceback.print_exc()
    if a.live:
        save(w, d)
        if not err: (d/"result.sha256").write_text(result_sha(w))
        ledger(dict(kind="official", at=time.strftime("%F %T"), rules_sha=sha(ROOT/"rules.json"), code_sha=code_sha(), seconds=round(time.time()-t), calls_total=ai.live, error=err, **summary(w)))
    else: print("replay identical:", result_sha(w) == (d/"result.sha256").read_text())
    print(json.dumps(summary(w), indent=1), "total live calls:", ai.live)
