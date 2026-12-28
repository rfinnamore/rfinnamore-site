"""Contact, the valley, raids from below, and the two leaders' decisions."""
import json, math
from world import World, mean, clip, feel, resent
import prompts as T
from war import WarMixin

ACT = {
 "wait": "leave things as they are",
 "send_gift": "send them a gift of food (about a twentieth of your stores)",
 "offer_trade": "offer steady trade in food and crafts (they must agree)",
 "offer_split": "offer to divide the valley by agreement; give \"share\": the parts in 100 you would keep (they must agree)",
 "settle_valley": "send families to plough more of the valley (another fifth)",
 "leave_valley": "call your families back from half of your part of the valley",
 "demand": "demand that they give up ground in the valley; give \"share\": the parts in 100 you insist on (they must answer)",
 "seize_stores": "send a small armed band to take food from them by force",
 "march": "call up an army and march to take the whole valley by force",
 "build_wall": "build a wall round your town (two years)",
 "train_guards": "train many more guards",
 "stand_down": "send the extra guards back to the fields",
 "close_border": "let none of them in to live among you",
 "open_border": "let their people come and live among you",
 "ration": "eat less now, the same rule for all, and explain why",
}
class Sim(WarMixin, World):
    drought_now = False
    # ---------- first contact ----------
    def first_contact(w):
        w.contact = True; V = {}
        a, b = w.O.pathfinder, w.C.pathfinder
        w.log("contact", f"{a.name} of Ostrel and {b.name} of Calder meet at the river in the valley. Neither knew the other's country existed.", None, [a, b], 3)
        for p, c in ((a, w.O), (b, w.C)):
            o = w.other(c); q = b if p is a else a; r = w.random
            pop = 10*round(len(o.people)*math.exp(r.gauss(0, .3))/10); hv = r.choice([h for h in o.houses]); hv2 = r.choice(o.houses)
            saw = [f"{q.name}, a stranger of about {q.age()}, at the ford, as startled as you were; you shared a fire and managed to talk",
                   f"from the ridge, smoke from a town you guess holds about {pop} people",
                   f"one of their houses up close: {'well fed' if hv.share > 1.3 else 'enough to eat' if hv.share > .8 else 'thin faces'}",
                   f"another house: {'well fed' if hv2.share > 1.3 else 'enough to eat' if hv2.share > .8 else 'thin faces'}",
                   ("their storehouses, large and shared by everyone, and houses all much alike" if o.shared() else "some big houses with full barns and some small bare ones, each family keeping its own"),
                   f"their fields: {'an' if o.harvest_note == 'ordinary' else 'a'} {o.harvest_note} harvest", f"a few people with spears, {sum(x.job == 'soldier' for x in o.people)} or so", "the valley between: black soil, deep water, no one farming it"]
            p.est = dict(year=w.year, pop=pop, food="better than us" if o.fpc > c.fpc*1.1 else "worse than us" if o.fpc < c.fpc*.9 else "about as well as us")
            p.remember("met_foreigner", .9, f"met {q.name} of {o.name} at the river, year {w.year}, the first stranger any of us ever saw", q.id)
            ans = w.ai.ask("explorer_report", p.name, w.year, T.who(w, p) + f"\n\nYou are your country's pathfinder. Your people have always believed they were alone in the world. In year {w.year} you crossed the hills and found another country, called {o.name}. You saw:\n" + "\n".join("- "+s for s in saw) +
                "\n\nYou are home again, and people gather round. Tell them. Leave out, stress or misjudge things as you naturally would.\nJSON: {\"report\": \"what you say aloud, at most 90 words\", \"people_guess\": number, \"liking\": -5 to 5, \"danger\": 0 to 10}", dict(who=p))
            V[c.k] = w.retell(c, p, ans)
        for c in w.both():
            for p in c.adults(): p.other_food = clip(w.other(c).fpc*math.exp(w.random.gauss(0, .3)), .3, 3)
            c.next_decision = w.year
        w.decide_all("first_contact")
    def retell(w, c, p, ans):
        num = lambda x, d: float(x) if isinstance(x, (int, float)) else d
        first = dict(report=str(ans.get("report", "")), people=num(ans.get("people_guess"), 200), liking=clip(num(ans.get("liking"), 0), -5, 5), danger=clip(num(ans.get("danger"), 3), 0, 10))
        chain = [dict(who=p.id, name=p.name, **first)]
        # who does the leader hear it from? follow the gossip
        L = c.leader; ties = {p.id: None}; front = [p]; r = w.random
        while front and L.id not in ties:
            nx = []
            for x in front:
                ts = [q for q in x.friends+x.close_kin()+x.house.members if q.c is c and q.age() >= 12 and q.id not in ties]
                for q in ts:
                    if q.id not in ties and r.random() < .5: ties[q.id] = x; nx.append(q)
            front = nx
        path = []
        if L.id in ties:
            x = ties[L.id]
            while x is not None and x is not p: path.append(x); x = ties[x.id]
            path.reverse()
        if len(path) == 0:
            f = [q for q in p.friends+p.close_kin() if q.c is c and q.age() >= 14 and q is not L]; path = f[:1]
        path = path[-3:]
        cur = first
        for q in path:
            a = w.ai.ask("retell", q.name, w.year, T.who(w, q) + f"\n\nA story is running through {c.name}. This is how it reached you, from someone you know:\n\"{cur['report']}\"\nThey guessed about {round(cur['people'])} people live there. How dangerous they made it sound: {round(cur['danger'])} out of 10.\n\nNow you pass it on to the next person, from memory, the way you naturally tell a story: things shrink, grow or change.\nJSON: {{\"report\": \"what you say, at most 70 words\", \"people_guess\": number, \"liking\": -5 to 5, \"danger\": 0 to 10}}", dict(who=q, cur=cur))
            cur = dict(report=str(a.get("report", "")), people=num(a.get("people_guess"), cur["people"]), liking=clip(num(a.get("liking"), 0), -5, 5), danger=clip(num(a.get("danger"), 3), 0, 10))
            chain.append(dict(who=q.id, name=q.name, **cur))
        shift = (cur["liking"]/5)*.35 - (cur["danger"]/10)*.2
        w.spread(c, "sight", 0, [p]+path, text="there is another country beyond the river", shift=0)
        for x in c.adults(): x.opinion = clip(shift*w.random.uniform(.4, 1.2) + .15*(x.curiosity-.5) - .15*(x.temper-.5), -1, 1)
        L.est = dict(year=w.year, pop=round(cur["people"]), food=p.est["food"] if len(path) == 0 else None)
        L.remember("report", .8, f"heard the story of {w.other(c).name}: " + cur["report"][:260])
        w.log("story_spreads", f"The pathfinder's story reaches {L.name} through {', '.join(q.name for q in path)}", c, [p]+path+[L], 2, chain=chain)
        w.history.append(f"year {w.year}: the two countries learned of each other")
        return cur

    # ---------- between the countries, every year ----------
    def valley_year(w):
        P, r = w.R["politics"], w.random; w.drought_now = w.d0 <= w.year <= w.d1 and w.year > w.d0 or w.d0 < w.year <= w.d1+1
        for c in w.both():
            if not c.people or c.ruled_by: continue
            before = c.claim
            c.claim = min(1.0, c.claim + P["squat_base"]*(1 if c.claim > 0 or r.random() < .3 else 0) + P["squat_per_hungry"]*c.hungry)
            if w.treaty and c.claim > w.treaty[c.k]+.04:
                w.log("treaty_strain", f"Families from {c.name} plough past the agreed line in the valley", c, big=1); c.claim = w.treaty[c.k]+.04 if c.hungry < .1 else c.claim
                w.spread(w.other(c), "settle", max(2, 40*(c.claim-w.treaty[c.k])), [w.random.choice(w.other(c).adults())])
            if c.wall_left:
                c.wall_left -= 1
                if not c.wall_left: c.wall = True; w.log("wall", f"{c.name} finishes its wall", c, big=1)
        # news of how the others live
        for c in w.both():
            o = w.other(c)
            if not c.people or not o.people: continue
            tellers = [p for p in c.people if p.job in ("trader", "explorer") or (p.moves and p.age() >= 14) or any(k.c is o for k in p.close_kin())]
            for p in tellers:
                seen = clip(o.fpc*(1-.5*o.hungry)*math.exp(r.gauss(0, .25)), .2, 3); p.other_food = seen
                for f in p.friends:
                    if f.c is c: f.other_food = seen if f.other_food is None else .5*f.other_food+.5*seen*math.exp(r.gauss(0, .15))
                if w.trade: feel(p, .06)
            for p in c.people:
                if c.hungry > .1 and o.claim > .3 and p.house.share < .65 and p.age() >= 14: resent(p, .04); feel(p, -.05)
            if w.year % 3 == 0 and c.pathfinder and not c.ruled_by:
                e = dict(year=w.year, pop=10*round(len(o.people)*math.exp(r.gauss(0, .2))/10), food="better than us" if o.fpc > c.fpc*1.1 else "worse than us" if o.fpc < c.fpc*.9 else "about as well as us")
                c.pathfinder.est = e; c.leader.est = dict(e)
        if w.trade:
            for x, y in ((w.O, w.C), (w.C, w.O)):
                if y.tech > x.tech: x.tech += P["trade_craft_catchup"]*(y.tech-x.tech)
        w.border_raids()
    def border_raids(w):
        P, r = w.R["politics"], w.random
        if w.war: return
        for c in r.sample([w.O, w.C], 2):
            o = w.other(c)
            if c.ruled_by or o.ruled_by or min(len(c.people), len(o.people)) < 20: continue
            def motive(p): return .55*(1-p.need["food"])+.45*p.griev+.3*max(0, -p.opinion)+.3*p.temper+.2*p.courage-.35*p.empathy-(.12 if w.treaty else 0)
            xs = [p for p in c.people if 16 <= p.age() <= 50 and p is not c.leader and motive(p) > P["border_raid_motive"]]
            if len(xs) < P["border_raid_min_group"]: continue
            if r.random() > .5: continue
            xs.sort(key=lambda p: (-motive(p), p.id)); w.raid(c, xs[:P["border_raid_max_group"]], False)
    def raid(w, c, band, ordered):
        r, o = w.random, w.other(c); head = band[0]
        guards = [p for p in o.people if p.job == "soldier"]; near = guards[:max(2, len(guards)//2)] + [r.choice(o.adults()) for _ in range(2)]
        a, b = sum(.5+p.courage for p in band)*c.tech, sum(.5+p.courage for p in near)*o.tech*(1.2)
        won = r.random() < a*a/(a*a+b*b); hurt = []
        for side, foe, cc in ((band, near, o), (near, band, c)):
            for p in list(dict.fromkeys(side)):
                if p.dead is None and r.random() < (.10 if side is band and not won else .06): hurt.append(p)
        got = 0
        if won: got = o.take_stock(min(.12, .6*len(band)/max(1, o.stock()))); c.add_stock(got)
        for p in hurt: w.kill(p, "raid", by=o if p in band else c)
        for p in band:
            if p.dead is None: p.remember("raided_them", .5, f"crossed the river with {len(band)-1} others to take food, year {w.year}")
        n_o = sum(p.c is o for p in hurt); n_c = len(hurt)-n_o
        w.log("raid", f"{len(band)} people of {c.name}, led by {head.name}{' on orders' if ordered else ' without orders'}, raid {o.name}'s stores in the valley and {'carry off food' if won else 'are driven back'}. Killed: {n_o} of {o.name}, {n_c} of {c.name}" + (f" ({', '.join(p.name for p in hurt)})" if hurt else ""), c, band+hurt, 2 if hurt else 1, ordered=ordered, won=won, dead=[p.id for p in hurt], food=round(got))
        w.history.append(f"year {w.year}: a band from {c.name} raided {o.name}'s stores; {n_o} of {o.name} and {n_c} of {c.name} died")
        w.spread(o, "raid", n_o or len(band), [p for p in near if p.dead is None] or [o.leader], text=None if n_o else "about {n} of them came over the valley to steal food", shift=None if n_o else -.2)
        if n_c: w.spread(c, "sight", n_c, [p for p in band if p.dead is None] or [c.leader], text="{n} of our own were killed at the river", shift=-.2)
        if w.treaty and won and ordered: w.break_treaty(c)
        if hurt: 
            for x in w.both(): x.next_decision = min(x.next_decision or 9999, w.year+1)
    def break_treaty(w, c):
        if not w.treaty: return
        w.treaty = None; w.trade = False; w.log("treaty_broken", f"{c.name} breaks the valley agreement", c, big=2); w.history.append(f"year {w.year}: {c.name} broke the valley agreement"); w.spread(w.other(c), "broken", 0, [w.other(c).leader])

    # ---------- leaders ----------
    def decide_all(w, why=None):
        P = w.R["politics"]
        for c in w.random.sample([w.O, w.C], 2):
            if c.ruled_by or len(c.people) < 20 or w.war: continue
            pend = [p for p in w.proposals if p["to"] == c.k]
            if pend or (c.next_decision is not None and w.year >= c.next_decision) or (w.d0 < w.year <= w.d1+1):
                w.decide(c, pend, why); gap = P["decision_every_years"] if w.year <= w.d1 else P["decision_every_years_after_drought"]
                c.next_decision = w.year+gap
        # anything still waiting for an answer gets one now
        for pr in [p for p in w.proposals]:
            c = w.O if pr["to"] == "O" else w.C
            if pr in w.proposals and not w.war: w.decide(c, [p for p in w.proposals if p["to"] == c.k], "answer", answer_only=True)
        w.proposals = []
    def decide(w, c, pend, why, answer_only=False):
        L, o, r = c.leader, w.other(c), w.random
        opts = [k for k in ACT if not (k == "open_border" and c.border_open) and not (k == "close_border" and not c.border_open) and not (k == "build_wall" and (c.wall or c.wall_left)) and not (k == "train_guards" and c.drilled)
                and not (k == "stand_down" and not c.drilled) and not (k == "offer_trade" and w.trade) and not (k == "settle_valley" and c.claim >= 1) and not (k == "leave_valley" and c.claim < .05)]
        r.shuffle(opts)
        s = T.who(w, L) + f"\n\nIt is year {w.year}. You have led {c.name} since year {L.offices[-1][1]}. You know this:\n" + T.country(w, c) + "\n\n" + T.valley(w, c) + f"\n{T.est(L)}\n\nWhat has reached you about {o.name}, their leader and their people:\n" + T.heard(L)
        if w.history: s += "\n\nDealings between the two countries, as everyone knows them:\n" + "\n".join("- "+h for h in w.history[-9:])
        last = [d for d in w.decisions if d["leader"] == L.id][-2:]
        if last: s += "\n\nWhat you decided before:\n" + "\n".join(f"- year {d['year']}: {', '.join(d['did']) or 'nothing'} (\"{d['why'][:160]}\")" for d in last)
        if pend: s += "\n\nWaiting for your answer:\n" + "\n".join(f"- id {p['id']}: {p['text']}" for p in pend)
        if not answer_only: s += "\n\nYou may do one or two of these:\n" + "\n".join(f"- {k}: {ACT[k]}" for k in opts)
        s += "\n\nJSON: {" + ("" if answer_only else "\"actions\": [{\"do\": \"one of the names above\", \"share\": number only if needed}], ") + ("\"answers\": [{\"id\": number, \"answer\": \"accept\" or \"refuse\"}], " if pend else "") + "\"why\": \"your honest private reason, at most 45 words\", \"say\": \"what you tell your people, at most 35 words\"}"
        a = w.ai.ask("leader", L.name, w.year, s, dict(c=c, w=w, opts=opts, pend=pend, answer_only=answer_only))
        did = []
        d = dict(year=w.year, country=c.name, leader=L.id, name=L.name, did=did, why=str(a.get("why", "")), say=str(a.get("say", "")), trigger=why); w.decisions.append(d)
        for x in pend:
            if x in w.proposals: w.proposals.remove(x)
            z = next((y for y in a.get("answers") or [] if isinstance(y, dict) and str(y.get("id")) == str(x["id"])), {})
            ok = str(z.get("answer", "refuse")).lower().startswith("acc"); did.append(("accepted" if ok else "refused")+" "+x["kind"]); w.settle_proposal(x, c, ok)
        if not answer_only:
            for x in (a.get("actions") or [])[:w.R["politics"]["actions_per_decision"]]:
                k = x.get("do") if isinstance(x, dict) else x
                if k not in opts or w.war: continue
                sh = x.get("share") if isinstance(x, dict) else None
                sh = clip(float(sh)/100 if isinstance(sh, (int, float)) else .5, 0, 1)
                did.append(k + (f" {round(sh*100)}" if k in ("offer_split", "demand") else "")); w.act(c, k, sh)
        w.log("decision", f"{L.name} of {c.name}: {', '.join(did) or 'nothing'}", c, [L], 1, why=d["why"], say=d["say"])
    def propose(w, c, kind, text, **k):
        w.pid += 1; w.proposals.append(dict(id=w.pid, kind=kind, frm=c.k, to=w.other(c).k, text=text, **k))
    def act(w, c, k, sh):
        o, L, W = w.other(c), c.leader, w.random
        H = lambda t: w.history.append(f"year {w.year}: {t}")
        if k == "send_gift":
            g = c.take_stock(.05); o.add_stock(g); w.spread(o, "gift", max(5, g/.65), [o.leader]+W.sample(o.adults(), 3)); H(f"{c.name} sent {o.name} a gift of food"); w.log("gift", f"{c.name} sends {o.name} food for {round(g/.65)} people", c, big=1)
        elif k == "offer_trade": w.propose(c, "trade", f"{L.name}, leader of {c.name}, offers steady trade in food and crafts")
        elif k == "offer_split": w.propose(c, "split", f"{L.name}, leader of {c.name}, offers to divide the valley: {round(sh*100)} parts in 100 for {c.name}, {round(100-sh*100)} for you", share=sh)
        elif k == "demand":
            w.propose(c, "demand", f"{L.name}, leader of {c.name}, demands {round(sh*100)} parts in 100 of the valley, leaving you {round(100-sh*100)}", share=sh); w.spread(o, "demand", 0, [o.leader]); w.log("demand", f"{L.name} of {c.name} demands {round(sh*100)}% of the valley", c, [L], 2)
        elif k == "settle_valley": 
            c.claim = min(1, c.claim+w.R["politics"]["settle_step"]); H(f"{c.name} sent more families into the valley"); w.log("settle", f"{c.name} sends families into the valley, now claiming {round(c.claim*100)}%", c, big=1); w.spread(o, "settle", max(3, .06*len(c.people)), W.sample(o.adults(), 2))
            if w.treaty and c.claim > w.treaty[c.k]+.06: w.break_treaty(c)
        elif k == "leave_valley": c.claim *= .5; H(f"{c.name} called back half its families from the valley"); w.log("leave", f"{c.name} gives up half its valley fields", c, big=1); [setattr(p, "trust", clip(p.trust-.04)) for p in c.adults()]
        elif k == "seize_stores":
            band = sorted([p for p in c.people if 16 <= p.age() <= 45 and p is not L], key=lambda p: (-(p.job == "soldier")-p.courage, p.id))[:14]; w.raid(c, band, True)
        elif k == "march": w.start_war(c)
        elif k == "build_wall": c.wall_left = w.R["politics"]["wall_years"]; w.log("wall_begun", f"{c.name} starts a wall", c, big=1); H(f"{c.name} began to wall its town")
        elif k == "train_guards": c.drilled = True; w.assign_jobs(c); w.log("train", f"{c.name} trains more guards", c, big=1); H(f"{c.name} is training many more guards")
        elif k == "stand_down": c.drilled = False; w.assign_jobs(c); w.log("stand_down", f"{c.name} sends guards back to the fields", c)
        elif k == "close_border": c.border_open = False; H(f"{c.name} closed its border to settlers"); w.spread(o, "closed", 0, W.sample(o.adults(), 2)); w.log("close", f"{c.name} closes its border", c, big=1)
        elif k == "open_border": c.border_open = True; H(f"{c.name} opened its border"); w.log("open", f"{c.name} opens its border", c, big=1)
        elif k == "ration":
            c.ration = True; w.log("ration", f"{c.name} rations food", c, big=1)
            for p in c.adults(): p.trust = clip(p.trust+.03)
    def settle_proposal(w, x, c, ok):
        f = w.O if x["frm"] == "O" else w.C; H = lambda t: w.history.append(f"year {w.year}: {t}")
        if x["kind"] == "trade":
            if ok: w.trade = True; w.log("trade_begins", "Ostrel and Calder begin to trade", None, [f.leader, c.leader], 2); [w.spread(y, "trade", 0, [y.leader]) for y in w.both()]
            H(f"{f.name} offered trade and {c.name} {'agreed' if ok else 'refused'}")
        else:
            sh = x["share"]
            if ok:
                w.treaty = {"year": w.year, f.k: sh, c.k: 1-sh}
                for y in w.both(): y.claim = min(y.claim, w.treaty[y.k]) if x["kind"] == "split" else w.treaty[y.k] if y is f else min(y.claim, w.treaty[y.k])
                w.log("valley_agreement", f"The valley is divided: {round(100*w.treaty['O'])}% Ostrel, {round(100*w.treaty['C'])}% Calder", None, [f.leader, c.leader], 2)
                if x["kind"] == "split": [w.spread(y, "agree", 0, [y.leader]) for y in w.both()]
                else: w.spread(c, "demand", 0, [c.leader])
            else: w.log("refusal", f"{c.leader.name} of {c.name} refuses {f.name}'s {'demand' if x['kind']=='demand' else 'offer'} on the valley", c, [c.leader, f.leader], 1); w.spread(f, "refused", 0, [f.leader])
            H(f"{f.name} {'demanded' if x['kind']=='demand' else 'offered to keep'} {round(sh*100)} parts in 100 of the valley and {c.name} {'agreed' if ok else 'refused'}")
        f.next_decision = min(f.next_decision or 9999, w.year+1) if not ok else f.next_decision

    # ---------- run ----------
    def step(w):
        w.year += 1
        for c in w.both(): c.births, c.deaths_before, c.deaths = 0, c.deaths, {}
        if w.contact:
            w.valley_year(); w.offices()
            if not w.war: w.decide_all()
            if w.war: w.war_year()
        w.harvest(); w.lives(); w.offices()
        if w.year == w.R["timeline"]["contact_year"]: w.first_contact()
        elif w.contact: w.migrate()
        w.minds(); w.snapshot()
    def run(w):
        while w.year < w.end_year and min(len(c.people) for c in w.both()) >= 20: w.step()
        return w
