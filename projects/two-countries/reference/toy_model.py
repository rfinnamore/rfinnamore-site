"""Toy model: a shared-property society and a private-property society.
Every number here is an assumption chosen for story purposes, not a finding."""
import math, random, statistics as st
from collections import Counter

P = dict(commons_effort=0.90,   # some free riding when food is shared
         deed_effort=1.00,
         commons_sigma=0.15, deed_sigma=0.55,  # how unequal food shares are
         line=0.65,             # same starvation line for both
         commons_innov=0.0030, deed_innov=0.0045,
         commons_solidarity=1.15,  # equals fight harder
         mercenary=0.15,        # stored wealth can buy fighters
         contact=100, after=100)

phi = lambda x: 0.5*(1+math.erf(x/math.sqrt(2)))

class S:
    def __init__(s, name):
        s.name, s.n, s.tech, s.store = name, 150.0, 1.0, 0.0
        s.food_pc, s.hungry, s.wall = 1.0, 0.0, False
        s.past = []
        s.immig, s.emig = 0.0, 0.0
    def farm(s, p, rng):
        commons = s.name == "Commons"
        w = rng.lognormvariate(0, 0.22)
        if rng.random() < 0.04: w *= 0.55                      # drought
        K = 600
        out = 1.45*K*(1-math.exp(-s.n/K))*s.tech*w*p["commons_effort" if commons else "deed_effort"]
        supply = out + 0.5*s.store
        s.food_pc = supply/s.n
        sg = p["commons_sigma" if commons else "deed_sigma"]
        s.hungry = phi((math.log(p["line"]/s.food_pc)+sg*sg/2)/sg)
        s.crisis = len(s.past) >= 10 and s.food_pc < 0.8*st.fmean(s.past[-20:])
        s.past.append(s.food_pc)
        s.store = min(max(0, supply-s.n)*0.6, 1.5*s.n)
        s.n *= 1 + 0.022*min(s.food_pc, 1.2)*(1-s.hungry) - 0.012 - 0.10*s.hungry
        s.tech *= 1 + p["commons_innov" if commons else "deed_innov"]*rng.uniform(0, 2)
    def power(s, p):
        if s.name == "Commons": return s.n*s.tech*p["commons_solidarity"]
        return s.n*s.tech + p["mercenary"]*s.store*s.tech
    def wellbeing(s): return min(s.food_pc, 1.6)*(1-s.hungry)

def run(seed, **over):
    p = {**P, **over}; rng = random.Random(seed)
    a, b = S("Commons"), S("Deed")
    trust, log, hist, events = rng.uniform(0.35, 0.65), [], [], []
    conquered = None
    for year in range(1, p["contact"]+p["after"]+1):
        a.farm(p, rng); b.farm(p, rng)
        hist.append((year, a.n, b.n))
        if min(a.n, b.n) < 20:
            return ("Famine collapse", hist, events)
        if year <= p["contact"]: continue
        raided = False
        for x, y in rng.sample([(a, b), (b, a)], 2):
            want = x.crisis or (trust < 0.3 and rng.random() < 0.1)   # a bad year, or old grudges
            if want and x.power(p) > 1.15*y.power(p)*rng.uniform(0.8, 1.2):
                raided = True
                px, py = x.power(p)**2, y.power(p)**2
                won = rng.random() < px/(px+py)
                x.n *= 0.97; y.n *= 0.96 if won else 0.99
                if won:
                    loot = 0.5*y.store; y.store -= loot; x.store += loot
                trust = max(0, trust-0.25)
                events.append((year, f"{x.name} raids {y.name}" + ("" if won else " and is beaten back")))
                if won and x.power(p) > 3*y.power(p):
                    return (f"{x.name} conquers", hist, events)
        traded = False
        if not raided and trust > 0.4 and not (a.wall or b.wall):
            traded = True
            trust = min(1, trust+0.02)
            for x, y in ((a, b), (b, a)):
                x.store += 0.04*x.n
                if y.tech > x.tech: x.tech += 0.03*(y.tech-x.tech)
        elif not raided:
            trust = min(1, trust+0.008)
        log.append("trade" if traded else "raid" if raided else "none")
        for x, y in ((a, b), (b, a)):               # people vote with their feet
            gap = y.wellbeing() - x.wellbeing()
            if gap > 0.08 and not y.wall:
                m = x.n*min(0.03, 0.08*gap)
                x.n -= m; y.n += m; x.emig += m; y.immig += m
            if not x.wall and x.immig > 0.25*x.n and rng.random() < 0.1:
                x.wall = True; trust = max(0, trust-0.1)
                events.append((year, f"{x.name} closes its border"))
    if a.emig - a.immig > 0.5*a.n: end = "Commons drains away"
    elif b.emig - b.immig > 0.5*b.n: end = "Deed drains away"
    elif log[-30:].count("raid") >= 6: end = "Frequent raids"
    elif log[-30:].count("trade") >= 20: end = "Trading partners"
    else: end = "No trade, occasional raids"
    return (end, hist, events)

def tally(N=2000, **over):
    c = Counter(run(i, **over)[0] for i in range(N))
    return {k: round(100*v/N, 1) for k, v in c.most_common()}

if __name__ == "__main__":
    print("BASE", tally())
    for key, vals in [("contact", [25, 200]), ("commons_effort", [0.80, 1.00]),
                      ("deed_sigma", [0.30, 0.80]), ("line", [0.55, 0.75]), ("commons_solidarity", [1.0, 1.3]),
                      ("deed_innov", [0.0030, 0.0060])]:
        for v in vals: print(key, v, tally(**{key: v}))
    # size at first contact
    at = [run(i)[1] for i in range(2000)]
    at = [h[99] for h in at if len(h) >= 100]
    print("median pop at contact: commons", round(st.median(h[1] for h in at)), "deed", round(st.median(h[2] for h in at)))
