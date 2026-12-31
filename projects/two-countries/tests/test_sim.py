import copy, json, sys
from multiprocessing import Pool
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent/"sim"))
import ai as A
from run import mock_run, result_sha, load_rules
from world import mean

def twin(seed):
    """Both countries get the same economy: neither name nor position may give an edge."""
    R = load_rules(); s, c = R["countries"]["socialist"], R["countries"]["capitalist"]
    for k in s:
        if k != "name": s[k] = c[k]
    w = mock_run(seed, .6, R)
    return w.stats[98]["O"]["pop"], w.stats[98]["C"]["pop"], [b["winner"] for b in w.battles if b["real"]][:1], [x["winner"] for x in w.wars if x["winner"]]
def test_same_rules_same_chances():
    with Pool(4) as p: R = p.map(twin, range(9500, 9600))
    o, c = mean([r[0] for r in R]), mean([r[1] for r in R]); assert abs(o/c-1) < .12, (o, c)
    first = [x for r in R for x in r[2]]; share = first.count("O")/len(first); print("identical countries: pop", o, c, "first battles won by O", share, "of", len(first)); assert .33 < share < .67
def test_same_seed_same_run():
    assert result_sha(mock_run(9601, .6)) == result_sha(mock_run(9601, .6))
def test_people_add_up_and_families_hold():
    w = mock_run(9602, .6); prev = None
    for r in w.stats:
        for k, o in ("OC", "CO"):
            if prev: # deaths in battles/raids are counted at the end of the year they fall in
                assert r["O"]["pop"]+r["C"]["pop"] == len([p for p in w.everyone if p.birth <= r["year"] and (p.dead is None or p.dead > r["year"])])
        prev = r
    for p in w.everyone:
        for k in p.kids: assert p in (k.mum, k.dad) and k.birth-p.birth >= 15
        if p.dead is None: assert p in p.house.members and p in p.c.people and p.house.c is p.c
        if p.partner and p.dead is None: assert p.partner.partner is p
def test_no_prompt_names_the_systems_and_countries_do_not_meet_early():
    seen = []
    class Spy(A.AI):
        def ask(s, role, who, year, prompt, ctx=None): seen.append((role, year, prompt)); return super().ask(role, who, year, prompt, ctx)
    from politics import Sim; from mock import Mock
    for s in (9603, 9604, 9605): Sim(s, Spy("mock", mock=Mock(s, .6))).run()      # ask() itself refuses banned words
    assert len(seen) > 60 and min(y for _, y, _ in seen) == 100
    assert all("war is wanted" not in p for *_, p in seen); assert not A.BANNED.search(A.SYSTEM)
def test_grief_crosses_the_border():
    w = mock_run(9606, .8); kin = [p for p in w.everyone for q in p.parents() if q.c is not p.c]; assert kin
def test_every_death_is_in_the_yearly_numbers():
    for s in (9604, 9607):
        w = mock_run(s, .8); from collections import Counter
        a = Counter(); [a.update(r[k]["deaths"]) for r in w.stats for k in "OC"]
        assert a == Counter(p.cause for p in w.everyone if p.dead is not None) and a["battle"] > 0, a
def test_armies_hold_only_the_living():
    w = mock_run(9608, .8)
    for b in w.battles:
        d = {p.id: p.dead for p in w.everyone}
        assert all(d[i] is None or d[i] >= b["year"] for k in "OC" for i in b["roster"][k])
