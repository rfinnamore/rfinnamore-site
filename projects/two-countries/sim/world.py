"""Citizens, households, food, families, minds and gossip. Both countries run the same code; only the numbers in rules.json differ."""
import json, math
from pathlib import Path
import mesa
from names import GIVEN, SUR, INVENTIONS

ROOT = Path(__file__).resolve().parent.parent
def load_rules(): return json.loads((ROOT/"rules.json").read_text())
clip = lambda x, a=0.0, b=1.0: a if x < a else b if x > b else x
mean = lambda xs, d=0.0: (sum(xs)/len(xs)) if xs else d
TRAITS = ("courage", "ambition", "empathy", "loyalty", "curiosity", "temper")

class House:
    __slots__ = ("id", "c", "members", "savings", "z", "share", "tmp")
    def __init__(s, id, c, z): s.id, s.c, s.members, s.savings, s.z, s.share = id, c, [], 0.0, z, 1.0

class Citizen(mesa.Agent):
    def __init__(s, w, c, sex, birth, sur, mum=None, dad=None):
        super().__init__(w)
        s.id, s.c, s.born_in, s.sex, s.birth, s.sur = s.unique_id, c, c.k, sex, birth, sur
        s.first = w.random.choice(GIVEN[c.k][sex]); s.mum, s.dad = mum, dad
        s.kids, s.friends, s.partner, s.house = [], [], None, None
        s.job, s.jobs = "child", []
        r, L = w.random, w.R["life"]
        for t in TRAITS:
            base = (L["trait_inheritance"]*(getattr(mum, t)+getattr(dad, t))/2 + (1-L["trait_inheritance"])*0.5) if mum and dad else 0.5
            setattr(s, t, clip(r.gauss(base, L["trait_noise"]*(1 if mum else 1.3)), 0.02, 0.98))
        s.mem, s.trust = [], 0.55
        s.opinion, s.griev, s.other_food = 0.0, 0.0, None
        s.heard, s.est = [], {}
        s.need = dict(food=1.0, safety=1.0, belonging=0.8, status=0.5)
        s.dead, s.cause, s.moves, s.offices = None, None, [], []
        s.away = 0.0; s.vet = 0; s.wound = 0; s.morale = 0.6
    @property
    def name(s): return f"{s.first} {s.sur}"
    def age(s): return s.model.year - s.birth
    def parents(s): return [p for p in (s.mum, s.dad) if p]
    def siblings(s):
        out = []
        for p in s.parents():
            for k in p.kids:
                if k is not s and k not in out: out.append(k)
        return out
    def close_kin(s):
        out = s.parents() + s.siblings() + s.kids + ([s.partner] if s.partner else [])
        return [k for k in out if k.dead is None]
    def remember(s, kind, weight, text, who=None):
        for m in s.mem:
            if kind in ("raided", "hunger", "helped") and m["kind"] == kind and s.model.year-m["year"] <= 6:   # like events in a row become one memory
                m["w"] = round(min(1, m["w"]+.3*weight), 3); m["year"] = s.model.year; m["text"] = text; return
        s.mem.append(dict(kind=kind, w=round(weight, 3), year=s.model.year, text=text, who=who))
        if len(s.mem) > 14:
            y, d = s.model.year, s.model.R["minds"]["memory_decay_per_year"]
            s.mem.sort(key=lambda m: -m["w"]*d**(y-m["year"])); s.mem.pop()
    def strongest(s, n=4):
        y, d = s.model.year, s.model.R["minds"]["memory_decay_per_year"]
        return sorted(s.mem, key=lambda m: (-m["w"]*d**(y-m["year"]), m["year"]))[:n]

def feel(p, d):
    """Feelings harden slowly: the closer to an extreme, the less one more story moves them."""
    room = (1-p.opinion) if d > 0 else (1+p.opinion)
    p.opinion = clip(p.opinion + d*min(1, room), -1, 1)
def resent(p, d): p.griev = clip(p.griev + d*(1-p.griev))

class Country:
    def __init__(s, k, rules):
        s.k, s.r, s.name = k, rules, rules["name"]
        s.people, s.houses = [], []
        s.tech, s.store, s.fpc, s.hungry, s.past = 1.0, 0.0, 1.0, 0.0, []
        s.leader = s.pathfinder = s.general = None
        s.claim, s.wall, s.wall_left, s.border_open, s.drilled = 0.0, False, 0, True, False
        s.inv, s.protest_years, s.births, s.deaths = 0, 0, 0, {}
        s.ruled_by = None; s.siege = 0; s.ration = False; s.next_decision = None
        s.bad_talk = 0; s.moved_in = s.moved_out = 0; s.harvest_note = "ordinary"
    def adults(s): return [p for p in s.people if p.age() >= 16]
    def rule(s): return s.ruled_by.r if s.ruled_by else s.r
    def shared(s): return s.rule()["pay_fighters_from_savings"] == 0
    def stock(s): return s.store + sum(h.savings for h in s.houses)
    def take_stock(s, frac):
        got = s.store*frac; s.store -= got
        for h in s.houses: got += h.savings*frac; h.savings *= 1-frac
        return got
    def add_stock(s, x):
        if s.shared(): s.store += x
        else:
            for h in s.houses: h.savings += x*len(h.members)/max(1, len(s.people))

class World(mesa.Model):
    def __init__(w, seed, ai, rules=None):
        super().__init__(rng=seed)
        import random as _r
        w.random = _r.Random(seed)              # one plain stream, so a run can be replayed exactly
        w.seed_used, w.ai, w.R = seed, ai, rules or load_rules()
        w.year, w.season = 0, None
        w.events, w.stats, w.everyone, w.decisions, w.battles = [], [], [], [], []
        w.hid = 0; w.war = None; w.wars = []; w.treaty = None; w.trade = False; w.proposals = []; w.pid = 0
        w.history = []                           # public dealings between the countries, known to both leaders
        c = w.R["countries"]
        w.O, w.C = Country("O", c["socialist"]), Country("C", c["capitalist"])
        w.contact = False; w.union = None; w.chief = None; w.breakaway = False
        t = w.R["timeline"]
        w.d0 = w.random.randint(*t["drought_start_years"]); w.d1 = w.d0 + w.random.randint(*t["drought_length_years"]) - 1
        w.end_year = t["last_year"]
        for k in (w.O, w.C): w.found(k)
    def both(w): return (w.O, w.C)
    def other(w, c): return w.C if c is w.O else w.O
    def log(w, kind, text, c=None, who=(), big=0, **d):
        e = dict(year=w.year, kind=kind, country=c.name if c else None, text=text, who=[p.id for p in who], big=big, **d)
        if w.season: e["season"] = w.season
        w.events.append(e); return e

    # ---------- founding ----------
    def new_house(w, c, z=None):
        w.hid += 1
        h = House(w.hid, c, w.random.gauss(0, 1) if z is None else z); c.houses.append(h); return h
    def join(w, p, h):
        if p.house: p.house.members.remove(p)
        p.house = h; h.members.append(p)
    def born(w, c, sex, birth, sur, mum=None, dad=None):
        p = Citizen(w, c, sex, birth, sur, mum, dad); c.people.append(p); w.everyone.append(p); return p
    def found(w, c):
        r = w.random; n = w.R["start"]["people"]; surs = SUR[c.k][:]; r.shuffle(surs)
        for i in range(w.R["start"]["households"]):
            h = w.new_house(c); age = r.randint(19, 50)
            m = w.born(c, "m", -age-r.randint(0, 4), surs[i]); f = w.born(c, "f", -age, surs[i])
            m.partner, f.partner = f, m; w.join(m, h); w.join(f, h)
        i = 0
        while len(c.people) < n:
            h = c.houses[i % len(c.houses)]; i += 1
            f = h.members[1]; m = h.members[0]
            if -f.birth < 20 or r.random() < 0.25: continue
            by = f.birth + r.randint(18, min(42, max(19, -f.birth)))
            if by > 0: continue
            k = w.born(c, r.choice("mf"), by, h.members[0].sur, f, m); f.kids.append(k); m.kids.append(k); w.join(k, h)
        for p in c.people: w.make_friends(p, 4)
        w.assign_jobs(c)
        w.elect(c, "founding")
        ex = [p for p in c.people if p.job == "explorer" and p is not c.leader] or [p for p in c.adults() if p is not c.leader]
        w.set_pathfinder(c, max(ex, key=lambda p: (p.curiosity+p.courage, p.id)), "founding")
    def make_friends(w, p, tries):
        pool = p.c.people
        for _ in range(tries):
            q = w.random.choice(pool)
            if q is p or q in p.friends or abs(q.birth-p.birth) > 9: continue
            if len(p.friends) >= w.R["life"]["max_friends"] or len(q.friends) >= w.R["life"]["max_friends"]: continue
            sim = 1 - mean([abs(getattr(p, t)-getattr(q, t)) for t in TRAITS])
            if w.random.random() < sim: p.friends.append(q); q.friends.append(p)

    # ---------- offices ----------
    def war_mood(w, p):
        """0..1: how much this person wants the valley taken by force."""
        if not w.contact: return 0.0
        return clip(0.75*p.griev + 0.35*max(0, -p.opinion) + 0.30*(1-p.need["food"]) + 0.25*(p.temper-0.5) + 0.15*(p.ambition-0.5) - 0.35*(p.empathy-0.5) - 0.2*max(0, p.opinion))
    def elect(w, c, why):
        old = c.leader
        cand = [p for p in c.people if 28 <= p.age() <= 62 and p is not old and p is not w.chief and p.away == 0] or [p for p in c.adults() if p is not old and p is not w.chief]
        kids = [k for k in (old.kids if old else [])]
        def standing(p): return .3*p.courage+.3*p.empathy+.35*p.ambition+.25*p.loyalty+.04*len(p.friends)+(.25 if p in kids else 0)+(.1 if p.need["status"] > .7 else 0)
        cand = sorted(cand, key=lambda p: (-standing(p), p.id))[:5]
        votes = {p.id: 0 for p in cand}
        for v in c.adults():
            m = w.war_mood(v)
            def score(p):
                kin = p in v.friends or p in v.siblings() or p in v.kids or p in v.parents()
                return standing(p) + (.4 if kin else 0) + m*(p.temper+p.courage-p.empathy) + (1-m)*.3*(p.empathy-p.temper) + w.random.gauss(0, .15)
            votes[max(cand, key=score).id] += 1
        new = max(cand, key=lambda p: (votes[p.id], p.id))
        c.leader = new; new.offices.append(("leader", w.year)); new.job = "leader"; c.protest_years = 0
        for p in c.adults(): p.trust = clip(.5*p.trust + .28 + (.08 if new in p.friends or new in p.siblings() else 0))
        rel = f", child of {old.name}" if new in kids else ""
        w.log("leader", f"{new.name}, {new.age()}, becomes leader of {c.name}{rel} ({why}; {votes[new.id]} of {sum(votes.values())} voices)", c, [new], 2 if why != "founding" else 1, why=why, old=old.id if old else None)
        if w.contact: c.next_decision = w.year if why != "founding" else None
    def set_pathfinder(w, c, p, why):
        old = c.pathfinder; c.pathfinder = p; p.job = "explorer"; p.offices.append(("pathfinder", w.year))
        w.log("pathfinder", f"{p.name}, {p.age()}, becomes pathfinder of {c.name} ({why})", c, [p], 1, why=why, old=old.id if old else None)
    def fill_pathfinder(w, c):
        o = c.pathfinder
        if o.dead is None and o.c is c and o.age() < 68: return
        def ok(p): return p.dead is None and p.c is c and 16 <= p.age() <= 60 and p is not c.leader and p is not o
        rings = [("child", o.kids), ("grandchild", [g for k in o.kids for g in k.kids]), ("sibling", o.siblings()),
                 ("niece or nephew", [n for b in o.siblings() for n in b.kids]), ("cousin", [n for q in o.parents() for b in q.siblings() for n in b.kids]),
                 ("apprentice", [p for p in c.people if p.job == "explorer"]), ("volunteer", c.people)]
        for why, ring in rings:
            xs = [p for p in ring if ok(p)]
            if xs: return w.set_pathfinder(c, max(xs, key=lambda p: (p.curiosity+p.courage, p.id)), f"{why} of {o.name}")

    # ---------- the year ----------
    def assign_jobs(w, c):
        ad = [p for p in c.people if p.age() >= 16]; J = w.R["jobs"]; n = len(ad)
        for p in ad:
            if p.job == "child": p.job = "farmer"
            if p.age() > 66 and p.job not in ("leader",): p.job = "elder"
            if p.job == "leader" and p is not c.leader: p.job = "farmer"
        apt = dict(builder=lambda p: p.loyalty+.5*p.ambition, explorer=lambda p: 1.3*p.curiosity+.7*p.courage, trader=lambda p: p.ambition+p.curiosity,
                   teacher=lambda p: p.empathy+p.curiosity, soldier=lambda p: p.courage+.5*p.temper+.5*p.loyalty)
        for j, f in apt.items():
            q = J["soldier_when_drilled"] if j == "soldier" and c.drilled else J[j]
            have = [p for p in ad if p.job == j]; want = max(1, round(q*n))
            if j == "soldier" and len(have) > want and not w.war:
                for p in have[want:]: p.job = "farmer"
            pool = [p for p in ad if p.job == "farmer" and p.age() <= 45]
            pool.sort(key=lambda p: (-(f(p) + (.5 if any(j in q.jobs or q.job == j for q in p.parents()) else 0)), p.id))
            for p in pool[:max(0, want-len(have))]: p.job = j
        for p in ad:
            if p.job not in p.jobs: p.jobs.append(p.job)
    def kin_houses(w, h):
        out = []
        for p in h.members:
            for k in p.close_kin():
                if k.c is h.c and k.house is not h and k.house not in out: out.append(k.house)
        return out
    def harvest(w):
        F, r = w.R["food"], w.random
        w.drought = w.d0 <= w.year <= w.d1
        if w.year == w.d0: w.log("drought", "The great drought begins. The rains fail in both countries.", big=3)
        if w.year == w.d1+1: w.log("drought_ends", f"The rains return after {w.d1-w.d0+1} dry years.", big=2)
        tot = w.O.claim + w.C.claim
        for c in w.both():
            if not c.people: continue
            ru = c.rule()
            weather = r.lognormvariate(0, F["weather_sigma"]); bad = r.random() < F["bad_year_chance"]
            if bad: weather *= F["bad_year_factor"]
            v = c.claim/max(1.0, tot)*F["valley_K"]
            home_w, val_w = weather, weather
            if w.drought: home_w *= F["great_drought_home_factor"]; val_w *= F["great_drought_valley_factor"]
            K = F["land_K"] + v
            def work(p):
                a = p.age()
                if a < 8: return 0
                base = .25 if a < 14 else 1 if a <= 65 else .4
                return base*(1 if p.job in ("farmer", "child", "elder") else F["nonfarm_field_work"])*(1-p.away)
            L = sum(work(p) for p in c.people)/F["labour_norm"]
            out = F["scale"]*K*(1-math.exp(-L/K))*c.tech*ru["effort"]*(F["land_K"]*home_w+v*val_w)/K*(1-min(.6, c.siege*w.R["war"]["siege_harvest_loss"]))
            if w.trade: out += w.R["politics"]["trade_food_per_person"]*len(c.people)
            if c.ruled_by: tr = .1*out; out -= tr; c.ruled_by.add_stock(tr)
            c.siege = 0; c.harvest = out; c.weather = weather*(home_w/weather)
            c.harvest_note = "very poor" if c.weather < .6 else "poor" if c.weather < .8 else "ordinary" if c.weather < 1.2 else "rich"
            n = len(c.people); s = ru["share_sigma"]; keep, use = F["store_kept"], F["store_used_per_year"]
            if c.shared():
                c.store += sum(h.savings for h in c.houses)
                for h in c.houses: h.savings = 0
                supply = out + use*c.store; c.fpc = supply/n
                c.store = min(max(0, supply-n)*keep, F["store_cap_per_person"]*n)
                for h in c.houses: h.share = c.fpc*math.exp(r.gauss(0, s)-s*s/2)
            else:
                if c.store: x = c.store; c.store = 0; c.add_stock(x)
                rho = F["fortune_persistence"]; tw = 0
                for h in c.houses:
                    h.z = rho*h.z + math.sqrt(1-rho*rho)*r.gauss(0, 1)
                    full = sum(1 for p in h.members if p.age() >= 14) or 1
                    lf = 1 - .5*sum(p.away for p in h.members if p.age() >= 14)/full
                    h.share = len(h.members)*math.exp(s*h.z)*lf; tw += h.share
                sup = 0
                for h in c.houses:
                    m = len(h.members); supply = out*h.share/tw + use*h.savings; sup += supply
                    h.savings = min(max(0, supply-m)*keep, F["household_savings_cap_per_person"]*m); h.share = supply/m
                c.fpc = sup/n
            # families help their own, in both countries
            line = F["starvation_line"]
            for h in sorted(c.houses, key=lambda h: h.id):
                if h.share < line:
                    for g in w.kin_houses(h):
                        if g.share > 1.25 and mean([p.empathy for p in g.members if p.age() >= 16], .5) > .5:
                            give = min((line+.02-h.share)*len(h.members), (g.share-1.1)*len(g.members)*F["kin_help_max_share_of_surplus"], )
                            h.share += give/len(h.members); g.share -= give/len(g.members)
                            a = max(g.members, key=lambda p: (p.age() < 90 and p.empathy, p.id)); b = max(h.members, key=lambda p: (p.birth*-1, p.id))
                            b.remember("helped", .4, f"{a.name}'s house fed us in year {w.year}", a.id)
                            if h.share >= line: break
            if c.ration:                                   # everyone saves half of what they have above 0.8 of a full share
                for h in c.houses:
                    x = .5*max(0, h.share-.8); h.share -= x
                    if c.shared(): c.store += x*len(h.members)
                    else: h.savings += x*len(h.members)
            hungry = [p for h in c.houses if h.share < line for p in h.members]
            c.hungry = len(hungry)/n
            crisis = len(c.past) >= 10 and c.fpc < .8*mean(c.past[-20:])
            c.past.append(c.fpc)
            if bad: w.log("bad_year", f"The harvest fails in {c.name}", c, big=1, hungry=round(c.hungry, 3))
            c.famine = c.hungry > .35
            for p in hungry:
                a = p.age(); p.starve = F["hunger_death_chance"]*(1.5 if a < 6 or a > 62 else .85)
                if p.age() >= 6: p.remember("hunger", .35, f"went hungry in year {w.year}")
            c.inv_try = c.tech
            c.tech *= 1 + ru["invention_per_year"]*r.uniform(0, 2)
            step = int(math.log(c.tech)/math.log(1.045))
            if step > c.inv and c.inv < len(INVENTIONS):
                who = max([p for p in c.adults() if p.age() < 70], key=lambda p: (p.curiosity + (.25 if p.job == "teacher" else 0) + r.gauss(0, .12), p.id))
                w.log("invention", f"{who.name} works out {INVENTIONS[c.inv]} in {c.name}", c, [who], 1, what=INVENTIONS[c.inv]); who.remember("invention", .6, f"worked out {INVENTIONS[c.inv]}"); c.inv += 1

    def kill(w, p, cause, by=None):
        c = p.c; p.dead, p.cause = w.year, cause
        if w.war:
            for k in w.war.army: w.war.army[k] = [q for q in w.war.army[k] if q is not p]
        c.people.remove(p); c.deaths[cause] = c.deaths.get(cause, 0)+1
        kin = p.close_kin(); G = w.R["minds"]
        for k in kin:
            near = 1.0 if k in p.kids or k is p.partner or k in p.parents() else .7
            rel = "my child" if k in p.parents() else "my mother" if k in p.kids and p.sex == "f" else "my father" if k in p.kids else "my partner" if k is p.partner else "my sister" if p.sex == "f" else "my brother"
            how = {"hunger": "died in the hungry time", "battle": "was killed in the war", "raid": "was killed at the border", "age": "died", "illness": "died of illness"}[cause]
            k.remember("lost_"+cause, near*(.35 if cause == "age" else 1), f"{rel} {p.first} {how}, year {w.year}", p.id)
            if cause == "hunger": k.trust = clip(k.trust-.18*near)
            if by and k.c is not by: resent(k, G["grievance_kin_killed"]*near); feel(k, -.4*near)
        for f in p.friends:
            if f.dead is None:
                f.friends.remove(p)
                if by and f.c is not by: resent(f, .2); f.remember("friend_killed", .5, f"my friend {p.first} was killed, year {w.year}", p.id)
        if p.partner: p.partner.partner = None
        h = p.house; h.members.remove(p)
        if not h.members:
            c.houses.remove(h)
            if h.savings:
                heirs = [k for k in p.kids if k.dead is None] or c.people[:1]
                for k in heirs: k.house.savings += h.savings/len(heirs)
        else: w.rehome(h)
        if p is c.leader: w.log("leader_dies", f"{p.name}, leader of {c.name}, dies at {p.age()} ({cause})", c, [p], 1)
        p.remove()
    def rehome(w, h):
        """Children left alone go to the nearest kin or friends of the family."""
        if any(p.age() >= 16 for p in h.members): return
        for p in h.members[:]:
            opts = [k for k in p.siblings()+[u for q in p.parents() for u in q.siblings()+q.parents()+q.friends] if k.dead is None and k.age() >= 16 and k.c is p.c and k.house is not h]
            t = opts[0] if opts else w.random.choice([q for q in p.c.people if q.age() >= 16])
            p.remember("orphaned", 1.0, f"left without parents, taken in by {t.name}", t.id); w.join(p, t.house)
        if h in h.c.houses and not h.members: h.c.houses.remove(h)
    def lives(w):
        L, r = w.R["life"], w.random
        for c in w.both():
            line = w.R["food"]["starvation_line"]
            starved = []
            for p in c.people[:]:
                a = p.age()
                if p.house.share < line and r.random() < getattr(p, "starve", 0):
                    starved.append(p); w.kill(p, "hunger"); continue
                q = L["death_infant"] if a < 2 else L["death_child"] if a < 16 else L["death_adult"]
                if a > L["death_old_start"]: q += L["death_old_base"]*math.exp(L["death_old_growth"]*(a-L["death_old_start"]))
                if r.random() < q: w.kill(p, "illness" if a < 60 else "age")
            if len(starved) >= 5: w.log("famine_deaths", f"{len(starved)} people of {c.name} die of hunger", c, starved, 2 if len(starved) > .04*len(c.people) else 1, dead=len(starved))
            if len(c.people) < 20: continue
            lo, hi = L["fertile_ages"]
            for f in [p for p in c.people if p.sex == "f" and p.partner and lo <= p.age() <= hi]:
                if f.house.share < line or f.away or f.partner.away: continue
                if r.random() < L["birth_chance_per_couple"]*min(f.house.share, 1.2)/1.0:
                    k = w.born(c, r.choice("mf"), w.year, f.partner.sur if r.random() < .5 or f.sur == f.partner.sur else f.sur, f, f.partner)
                    f.kids.append(k); f.partner.kids.append(k); w.join(k, f.house); c.births += 1
            singles = [p for p in c.people if not p.partner and 18 <= p.age() <= 45 and not p.away]
            for p in singles:
                if p.partner or r.random() > L["marriage_chance"]: continue
                opts = [q for q in p.friends if q in singles and q.sex != p.sex] + [r.choice(singles) for _ in range(4)]
                bad = set(id(x) for x in p.siblings()+p.parents()+p.kids+[u for z in p.parents() for u in z.siblings()]+[v for z in p.parents() for u in z.siblings() for v in u.kids])
                opts = [q for q in opts if q.sex != p.sex and not q.partner and id(q) not in bad and abs(q.birth-p.birth) <= 12]
                if not opts: continue
                q = max(opts, key=lambda q: (q in p.friends, -abs(q.empathy-p.empathy)-abs(q.loyalty-p.loyalty), q.id))
                p.partner, q.partner = q, p
                z = (p.house.z+q.house.z)/2*.7 + r.gauss(0, .7)+.8*((p.ambition+q.ambition)/2-.5)
                h = w.new_house(c, z)
                for x in (p, q):
                    o = x.house; kids = [k for k in x.kids if k in o.members and k.age() < 16]
                    dow = o.savings*(1+len(kids))/len(o.members); o.savings -= dow; h.savings += dow
                    for y in [x]+kids: w.join(y, h)
                    if not o.members: c.houses.remove(o)
                    else: w.rehome(o)
                for x, y in ((p, q), (q, p)): x.remember("married", .5, f"married {y.name}, year {w.year}", y.id)
                if p.born_in != q.born_in: w.log("mixed_marriage", f"{p.name} and {q.name}, born in different countries, marry in {c.name}", c, [p, q], 1)
            w.assign_jobs(c)
    def minds(w):
        G, r = w.R["minds"], w.random
        for c in w.both():
            if not c.people: continue
            line = w.R["food"]["starvation_line"]; ranks = sorted(c.houses, key=lambda h: (h.share+h.savings/max(1, len(h.members)), h.id))
            pos = {h.id: i/max(1, len(ranks)-1) for i, h in enumerate(ranks)}
            for p in c.people:
                a = p.age(); n = p.need
                n["food"] = clip((p.house.share-line+.25)/.6)
                n["belonging"] = clip((len(p.friends)+len(p.house.members)-1)/7)
                n["status"] = .95 if p is c.leader else pos[p.house.id] if not c.shared() else clip(.45+.15*(p.job in ("teacher", "explorer", "soldier", "builder"))+.05*len(p.friends)/2)
                n["safety"] = clip(1-.5*p.griev-.3*max(0, -p.opinion)-(.3 if w.war else 0)) if w.contact else 1.0
                p.griev *= G["grievance_decay_per_year"]; p.opinion *= G["opinion_fade_per_year"]
                if a == 12 and p.parents():
                    g = G["grievance_passed_to_children"]*max(q.griev for q in p.parents())
                    if g > .08:
                        resent(p, g); src = max(p.parents(), key=lambda q: q.griev)
                        old = [m for m in src.strongest(6) if m["kind"].startswith(("lost_raid", "lost_battle", "friend_killed", "raided"))]
                        p.remember("told", g, "grew up hearing: " + (old[0]["text"] if old else "they took what was ours"), src.id)
                if a < 16: continue
                tgt = .12+.62*n["food"]+.16*p.loyalty+.05*n["belonging"]+(.06 if c.ration and c.hungry > .1 else 0)
                p.trust = clip(p.trust+G["trust_pull"]*(tgt-p.trust)+r.gauss(0, .015))
                if len(p.friends) < 3: w.make_friends(p, 2)
                if p.away and not w.war: p.away = 0
            # protest from below
            P = w.R["politics"]; ad = c.adults(); angry = [p for p in ad if p.trust < P["protest_trust_below"] and p.temper+p.courage > .85]
            c.protest = len(angry)/max(1, len(ad)); c.ration = False
            if c.protest > P["protest_needs_share_of_adults"]:
                c.protest_years += 1
                head = max(angry, key=lambda p: (p.temper+p.courage-p.trust, p.id))
                if c.protest_years == 1: w.log("protest", f"{len(angry)} people of {c.name} protest against {(w.chief or c.leader).name}, led by {head.name}", c, [head, w.chief or c.leader], 1, n=len(angry))
                if c.protest_years >= P["protest_years_to_fall"] and not c.ruled_by and not w.union:
                    o = c.leader; w.log("leader_falls", f"{o.name} is driven from office in {c.name} by {len(angry)} protesters led by {head.name}", c, [o, head], 3, n=len(angry)); w.elect(c, "after a revolt")
            else: c.protest_years = 0
    def offices(w):
        for c in w.both():
            if len(c.people) < 20: continue
            if c.ruled_by: continue
            if c.leader.dead is not None: w.elect(c, "the old leader died")
            elif c.leader.c is not c: w.elect(c, "the old leader left")
            elif c.leader.age() >= w.R["politics"]["leader_retires_at"]: w.elect(c, "the old leader stepped down")
            w.fill_pathfinder(c)

    # ---------- gossip ----------
    NEWS = {  # opinion shift for a story of size 1, words
     "gift": (.25, "they sent us food, enough for about {n} people"), "trade": (.12, "they want to trade fairly with us"), "raid": (-.30, "they came over the valley and stole food; about {n} were hurt or killed"),
     "refused": (-.12, "their leader turned our leader down"), "agree": (.15, "the leaders reached an agreement about the valley"), "settle": (-.12, "they are ploughing more and more of the valley, about {n} families"),
     "demand": (-.18, "their leader threatens us"), "closed": (-.08, "they have closed their side to us"), "broken": (-.35, "they broke the agreement about the valley"),
     "march": (-.35, "they are marching on us with about {n} fighters"), "treaty": (.12, "the war is over"), "kind": (.12, "they took in {n} of our people and treated them well"), "sight": (0, "")}
    def spread(w, c, kind, n, seeds, text=None, shift=None):
        """A story passes from person to person inside country c and changes on the way."""
        G, r = w.R["minds"], w.random
        base, words = w.NEWS[kind]; base = base if shift is None else shift
        front = [(p, float(n), 0, None) for p in seeds if p.dead is None]; told = {p.id for p, *_ in front}; route = {}
        out = 0
        while front:
            nxt = []
            for p, x, hop, src in front:
                out += 1
                size = clip(x/max(1, n), .4, 2.5)
                tilt = -.25*p.temper if base < 0 else .1*p.empathy
                feel(p, G["news_force"]*(base*size + tilt*abs(base)))
                if base < -.15: resent(p, .22*G["news_force"]*abs(base)*size*(.6+p.temper))
                t = (text or words).format(n=max(1, round(x)))
                p.heard.append(dict(year=w.year, kind=kind, n=round(x), hop=hop, src=src.id if src else None, text=t)); p.heard = p.heard[-12:]
                if kind == "raid": p.remember("raided", .3*size, t)
                if hop >= G["news_hops"]: continue
                ties = [q for q in p.friends+p.close_kin()+p.house.members if q.c is c and q.age() >= 12 and q.id not in told]
                for q in ties:
                    if q.id in told: continue
                    if r.random() < G["news_pass_chance"]*(1.6 if hop == 0 else 1):
                        told.add(q.id); route[q.id] = p
                        nxt.append((q, x*math.exp(r.gauss(.12*(p.temper-.3), G["news_distortion"])) if n else 0, hop+1, p))
            front = nxt
        if c.leader and c.leader.dead is None and c.leader.id not in told and kind != "sight":      # someone always tells the leader in the end
            carriers = [p for p in c.adults() if p.id in told] or seeds
            if carriers:
                s = r.choice(carriers); last = s.heard[-1] if s.heard else dict(text=words.format(n=n), n=n, hop=0)
                c.leader.heard.append(dict(year=w.year, kind=kind, n=last["n"], hop=last["hop"]+1, src=s.id, text=last["text"]))
        return out, route
    def migrate(w):
        G, r = w.R["minds"], w.random
        for c in w.both():
            o = w.other(c); c.moved_out = 0; o.moved_in = 0
        movers = []
        for c in w.both():
            o = w.other(c)
            if not o.border_open or not c.people or w.war or o.ruled_by or c.ruled_by: continue
            cap = G["emigration_cap"]*len(c.people); n = 0
            for h in sorted(c.houses, key=lambda h: h.id):
                ad = [p for p in h.members if p.age() >= 16]
                if not ad or any(p in (c.leader, c.pathfinder) or p is w.chief for p in ad) or n >= cap: continue
                bel = mean([p.other_food for p in ad if p.other_food is not None], None)
                if bel is None: continue
                gap = min(bel, 1.6)-min(h.share, 1.6)
                pull = .06*sum(1 for p in ad for k in p.close_kin() if k.c is o)
                keen = gap + pull + .4*(mean([p.curiosity for p in ad])-.5) - .5*(mean([p.loyalty for p in ad])-.5) + .3*mean([p.opinion for p in ad]) - .2
                if keen > .08 and r.random() < min(.5, 4*G["emigration_factor"]*keen): movers.append((h, c, o)); n += len(h.members)
        for h, c, o in movers: w.move(h, c, o)
        for c in w.both():
            if c.moved_out >= max(6, .02*len(c.people)): w.log("migration", f"{c.moved_out} people leave {c.name} for {w.other(c).name}", c, big=1, n=c.moved_out)
    def move(w, h, c, o):
        c.houses.remove(h); o.houses.append(h); h.c = o
        if o.shared(): o.store += h.savings; h.savings = 0
        for p in h.members:
            c.people.remove(p); o.people.append(p); p.c = o; p.moves.append((w.year, c.k, o.k)); c.moved_out += 1; o.moved_in += 1
            if p.age() >= 12: p.remember("moved", .7, f"left {c.name} for {o.name}, year {w.year}")
            p.loyalty = clip(p.loyalty*.8); p.opinion = clip(-.2*p.opinion, -1, 1); p.trust = .5; p.griev *= .4
            p.friends = [f for f in p.friends]
        a = h.members[0]
        for p in h.members: w.make_friends(p, 6)
        kin = [k for p in h.members for k in p.close_kin() if k.c is c]
        if kin and w.random.random() < .15: w.log("family_split", f"{a.name}'s household moves to {o.name}, leaving {kin[0].name} behind", c, [a, kin[0]], 0)

    def snapshot(w):
        row = dict(year=w.year, drought=w.drought, valley_treaty=bool(w.treaty), trade=w.trade)
        for c in w.both():
            ad = c.adults() or [None]; P = [p for p in ad if p]
            row[c.k] = dict(pop=len(c.people), food=round(c.fpc, 3), hungry=round(c.hungry, 3), harvest=c.harvest_note, tech=round(c.tech, 3), stock=round(c.stock()), trust=round(mean([p.trust for p in P]), 3), opinion=round(mean([p.opinion for p in P]), 3),
                grievance=round(mean([p.griev for p in P]), 3), war_mood=round(mean([w.war_mood(p) > .4 for p in P]), 3), protest=round(getattr(c, "protest", 0), 3), claim=round(c.claim, 3), births=c.births, deaths=dict(c.deaths), out=c.moved_out, leader=c.leader.id if c.leader else None, pathfinder=c.pathfinder.id if c.pathfinder else None, wall=c.wall, open=c.border_open,
                houses=len(c.houses), hungry_houses=sum(h.share < .65 for h in c.houses), top_share=round(max((h.share for h in c.houses), default=0), 2))
        w.stats.append(row)
