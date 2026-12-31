import sys; from pathlib import Path; sys.path.insert(0, str(Path(__file__).parent.parent/"sim"))
from collections import Counter
from run_merged import dev, result_sha, UMock, M
from ai import AI
def test_people_add_up_and_no_leaks():
    for s in range(9750, 9756):
        w = dev(s)
        for r in w.stats: assert r["O"]["pop"]+r["C"]["pop"] == sum(p.birth <= r["year"] and (p.dead is None or p.dead > r["year"]) for p in w.everyone)
        a = Counter(); [a.update(r[k]["deaths"]) for r in w.stats for k in "OC"]; assert a == Counter(p.cause for p in w.everyone if p.dead is not None)
        for p in w.everyone:
            if p.dead is None: assert p in p.house.members and p in p.c.people and p.house.c is p.c
def test_same_seed_same_run(): assert result_sha(dev(9760)) == result_sha(dev(9760))
def test_years_before_the_merger_are_untouched():
    from politics import Sim; from mock import Mock
    a = dev(9761); b = Sim(9761, AI("mock", mock=UMock(9761))).run(); n = M["branch"]["merge_year"]-1
    assert a.stats[:n] == b.stats[:n]
