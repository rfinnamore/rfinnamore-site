"""War: who joins, how battles go, what it does at home, and how it stops."""
import math
from world import mean, clip
import prompts as T
SEASON = ["spring", "summer", "autumn", "winter"]
class Side: pass

class WarMixin:
    # sites: 0 Ostrel town, 1 Ostrel hills, 2 ford, 3 Calder hills, 4 Calder town
    def start_war(w, c, answered=False):
        o = w.other(c); W = w.R["war"]
        if w.treaty: w.break_treaty(c)
        war = w.war = Side(); war.start, war.aggressor, war.pos, war.n, war.battles, war.dead, war.end = w.year, c, 2, 0, [], {"O": [], "C": []}, None
        war.army = {"O": [], "C": []}; war.gen = {}; war.offers = []; war.held = {}; war.said = []; war.season_log = []; war.vol = {}; war.no_fight = 0; war.last_battle = None
        w.trade = False; w.proposals = []
        w.log("war_begins", f"{c.leader.name} of {c.name} calls an army to {'force the two peoples back together' if w.breakaway else 'take the valley'}", c, [c.leader], 3); w.history.append(f"year {w.year}: {c.leader.name} of {c.name} {'marched to force the two peoples back together' if w.breakaway else 'marched for the valley'}")
        w.muster(c, True)
        n = len(war.army[c.k]); w.spread(o, "march", max(5, n), [w.random.choice(o.adults()) for _ in range(3)])
        o.leader.est = dict(year=w.year, pop=o.leader.est.get("pop", "unknown")) if o.leader.est else {}
        if answered: return w.muster(o, False)
        # the other leader answers before anyone fights
        s = T.who(w, o.leader) + f"\n\nIt is year {w.year}. You lead {o.name}. {c.leader.name} of {c.name} is marching to take the whole valley. " + (o.leader.heard[-1]["text"] if o.leader.heard else "") + ".\nYou know this:\n" + T.country(w, o) + "\n\n" + T.valley(w, o) + "\n" + T.est(o.leader) + "\n\nDealings so far:\n" + "\n".join("- "+h for h in w.history[-9:])
        opts = ["fight: call your people to arms and meet them", "yield: give up the valley and keep your people home"]; w.random.shuffle(opts)
        s += "\n\nChoose one:\n" + "\n".join("- "+x for x in opts) + "\n\nJSON: {\"choice\": \"fight\" or \"yield\", \"why\": \"your honest private reason, at most 45 words\", \"say\": \"what you tell your people, at most 35 words\"}"
        a = w.ai.ask("leader_attacked", o.leader.name, w.year, s, dict(c=o, w=w))
        fight = not str(a.get("choice", "fight")).lower().startswith("y")
        w.decisions.append(dict(year=w.year, country=o.name, leader=o.leader.id, name=o.leader.name, did=["fight" if fight else "yield"], why=str(a.get("why", "")), say=str(a.get("say", "")), trigger="attacked"))
        w.log("answer_to_war", f"{o.leader.name} of {o.name} chooses to {'fight' if fight else 'yield the valley'}", o, [o.leader], 3, why=a.get("why"), say=a.get("say"))
        if not fight:
            c.claim, o.claim = 1.0, 0.0; w.history.append(f"year {w.year}: {o.name} gave up the valley without a fight"); w.finish_war("valley yielded without a battle"); return
        w.muster(o, False)
    def fighters(w, k): return [p for p in w.war.army[k] if p.dead is None and p.wound == 0]
    def muster(w, c, attack):
        """Each adult makes up their own mind; friends pull friends along."""
        W, r, war = w.R["war"], w.random, w.war; o = w.other(c); lo, hi = W["fighting_ages"]; joined = []
        el = [p for p in c.people if lo <= p.age() <= hi and p is not c.leader and p not in war.army[c.k] and p.wound == 0]
        for rnd in range(3):
            for p in el:
                if p in joined: continue
                if p.partner and p.partner in joined and any(k.age() < 14 for k in p.kids if k.dead is None): continue
                kin = sum(1 for k in p.close_kin() if k.c is o)
                s = .9*p.courage+.8*p.loyalty+.5*p.trust+.8*p.griev-.4*p.opinion+.3*p.temper-(.5*p.empathy if attack else 0)+(0 if attack else W["defending_home_bonus"]) \
                    -.12*min(3, sum(1 for k in p.kids if k.dead is None and k.age() < 10))-.45*min(2, kin)+(.7 if p.job == "soldier" else 0)+.12*sum(f in joined for f in p.friends)-(.15 if p.age() > 45 else 0)
                if r.random() < 1/(1+math.exp(-W["volunteer_steepness"]*(s-W["volunteer_threshold"])))/(1 if rnd == 0 else 2.5): joined.append(p)
                elif rnd == 0 and kin and p.courage > .5 and r.random() < .3: p.remember("refused", .6, f"would not fight, with family on the other side, year {w.year}")
        for p in joined: w.enlist(p, c)
        paid = 0; share = c.rule()["pay_fighters_from_savings"]
        if share and c.stock() > 0:
            pool = c.take_stock(share); cost = W["pay_per_fighter_season"]*4
            poor = sorted([p for p in el if p not in joined and p.courage > .3 and not any(k.c is o for k in p.close_kin())], key=lambda p: (p.house.share+p.house.savings, p.id))
            for p in poor:
                if pool < cost: break
                if r.random() < .6: pool -= cost; p.house.savings += cost; paid += 1; w.enlist(p, c); p.remember("hired", .4, f"took grain to fight, year {w.year}")
            c.add_stock(pool)
        if c.k not in war.gen or war.gen[c.k].dead is not None or war.gen[c.k] not in war.army[c.k]: w.pick_general(c)
        war.vol.setdefault(c.k, []).append((len(joined), paid))
        g = war.gen.get(c.k)
        w.log("muster", f"{len(joined)} people of {c.name} volunteer" + (f" and {paid} more are paid in grain" if paid else "") + (f". {g.name} leads them" if g else ""), c, ([g] if g else [])+joined, 2, volunteers=len(joined), paid=paid)
    def enlist(w, p, c): 
        w.war.army[c.k].append(p); p.morale = clip(.5+.2*p.courage+.15*p.loyalty+.1*p.trust+.15*p.griev-.1*p.empathy, .2, 1)
    def pick_general(w, c):
        xs = w.fighters(c.k) or w.war.army[c.k]
        xs = [p for p in xs if p.age() >= 22] or xs
        if not xs: return
        g = max(xs, key=lambda p: (p.courage+.4*p.loyalty+.3*p.ambition+.15*p.vet+(.3 if p.job == "soldier" else 0), p.id)); w.war.gen[c.k] = g; g.offices.append(("general", w.year))
        w.log("general", f"{g.name}, {g.age()}, a {g.job}, is named general of {c.name}", c, [g], 2)
    def draft(w, c):
        W, r = w.R["war"], w.random; lo, hi = W["fighting_ages"]; yes, no = [], []
        for p in [p for p in c.people if lo <= p.age() <= hi and p is not c.leader and p not in w.war.army[c.k] and p.wound == 0]:
            if p.partner in w.war.army[c.k] and any(k.dead is None and k.age() < 10 for k in p.kids): continue
            if r.random() > W["draft_share_called"]: continue
            ok = .5*p.loyalty+.5*p.trust+.4*p.courage+.3*p.griev-.5*sum(k.c is not c for k in p.close_kin())+r.gauss(0, .15) > .72
            (yes if ok else no).append(p)
        for p in yes: w.enlist(p, c); p.morale -= .1
        for p in no: p.trust = clip(p.trust-.1); p.remember("refused", .5, f"hid from the draft, year {w.year}")
        w.log("draft", f"{c.name} drafts: {len(yes)} go, {len(no)} refuse or hide", c, yes+no, 2, went=len(yes), refused=len(no))

    # ---------- a season ----------
    def site_name(w): return w.R["war"]["sites"][w.war.pos]
    def view(w, c):
        """What a leader or general of c can honestly know about the war."""
        war, o, r = w.war, w.other(c), w.random; mine = w.fighters(c.k); g = round(len(w.fighters(o.k))*math.exp(r.gauss(0, .2)))
        hurt = sum(p.wound > 0 for p in war.army[c.k]); at = ["your own town", "the hills before your town", "the river ford", "the hills before their town", "their town"]
        pos = war.pos if c.k == "O" else 4-war.pos
        s = f"The war is in its {war.n+1}{'st' if war.n==0 else 'nd' if war.n==1 else 'rd' if war.n==2 else 'th'} season; it is {w.season} of year {w.year}. The armies face each other at {at[pos]}."
        s += f"\nYou have {len(mine)} people able to fight, {hurt} wounded. Scouts guess they have about {g}." + f" Spirits among your fighters are {T.lvl(mean([p.morale for p in mine]), ['broken','low','uncertain','good','high'])}."
        s += f"\nKilled so far: {len(war.dead[c.k])} of yours, and people say about {round(len(war.dead[o.k])*math.exp(r.gauss(0,.15)))} of theirs."
        if war.battles: s += "\nBattles so far:\n" + "\n".join("- "+b["public"] for b in war.battles[-4:])
        if war.said: s += "\nMessages between the leaders:\n" + "\n".join("- "+x for x in war.said[-4:])
        return s
    def war_year(w):
        for i, sn in enumerate(SEASON):
            if not w.war or w.war.end: break
            w.season = sn; w.war_season(); 
            if w.war and not w.war.end: w.revolt_check()
        w.season = None
        if w.war and w.war.end: w.war = None
    def war_season(w):
        W, r, war = w.R["war"], w.random, w.war
        if war.n == 0: moves = {war.aggressor.k: "press", w.other(war.aggressor).k: "hold"}
        else:
            moves = {}; war.offers = []
            for c in r.sample([w.O, w.C], 2):
                moves[c.k] = w.war_decide(c)
                if war.end: return
            # an offer made second still gets its answer this season
            for of in war.offers[:]:
                if war.end: return
                c = w.O if of["to"] == "O" else w.C
                if of in war.offers: w.war_decide(c, answer_only=True)
            if war.end: return
        for k in "OC":
            if moves[k] == "surrender": return w.finish_war(f"{(w.O if k=='O' else w.C).name} surrenders", winner=w.other(w.O if k == "O" else w.C))
            if moves[k] == "withdraw":
                w.log("withdraw", f"{(w.O if k=='O' else w.C).name} pulls its army back", w.O if k == "O" else w.C, big=2)
                war.pos = clip(war.pos+(-1 if k == "O" else 1), 1, 3); war.pos = int(war.pos)
        if moves["O"] in ("withdraw", "hold") and moves["C"] in ("withdraw", "hold"):
            war.no_fight += 1; w.log("standoff", f"A quiet {w.season}. The armies watch each other at {w.site_name()}", None, big=1)
            if moves["O"] == moves["C"] == "withdraw" or war.no_fight >= 3: return w.finish_war("both sides stop fighting, exhausted")
        else:
            war.no_fight = 0; att = "OC" if moves["O"] == moves["C"] == "press" else "O" if moves["O"] == "press" else "C"
            w.battle(att)
            if war.end: return
        w.season_end()
    def war_decide(w, c, answer_only=False):
        war, L, o, r = w.war, c.leader, w.other(c), w.random
        o_town = (war.pos == 4 and c.k == "O") or (war.pos == 0 and c.k == "C")
        acts = {"press": "attack" + (" their town" if o_town else ""), "hold": "hold your ground and let them come", "withdraw": "pull your army back toward home", "surrender": "surrender"}
        ks = list(acts); r.shuffle(ks); of = [x for x in war.offers if x["to"] == c.k]
        s = T.who(w, L) + f"\n\nYou lead {c.name} in a war with {o.name} over {'whether the two peoples stay one country' if w.breakaway else 'the river valley'}. " + w.view(c) + "\n\nAt home:\n" + T.country(w, c) + "\n\nHow it came to this:\n" + "\n".join("- "+h for h in w.history[-8:])
        ld = [d for d in w.decisions if d["leader"] == L.id][-2:]
        if ld: s += "\n\nWhat you decided before:\n" + "\n".join(f"- year {d['year']}: {', '.join(d['did'])} (\"{d['why'][:140]}\")" for d in ld)
        if of: s += f"\n\n{o.leader.name} offers peace: you would keep {round(100-100*of[0]['share'])} parts in 100 of the valley, they {round(100*of[0]['share'])}. Message: \"{of[0]['say']}\""
        if not answer_only: s += "\n\nChoose what your army does this season:\n" + "\n".join(f"- {k}: {acts[k]}" for k in ks) + "\nYou may also draft more fighters, and you may offer peace while the army does this. If the offer is accepted the fighting stops."
        s += "\n\nJSON: {" + ("" if answer_only else "\"army\": \"one of the names above\", \"draft\": true or false, \"offer_peace\": null or {\"share\": parts in 100 of the valley you would keep}, ") + ("\"answer\": \"accept\" or \"refuse\", " if of else "") + "\"why\": \"your honest private reason, at most 45 words\", \"say\": \"what you say aloud, to your people or to the other leader, at most 35 words\"}"
        a = w.ai.ask("leader_war", L.name, w.year, s, dict(c=c, w=w, offer=of, answer_only=answer_only))
        did = []; say = str(a.get("say", ""))
        rec = dict(year=w.year, season=w.season, country=c.name, leader=L.id, name=L.name, did=did, why=str(a.get("why", "")), say=say, trigger="war"); w.decisions.append(rec)
        mv = str(a.get("army", "hold")); mv = mv if mv in acts else "hold"
        if of:
            war.offers.remove(of[0]); ok = str(a.get("answer", "refuse")).lower().startswith("acc"); did.append("accept peace" if ok else "refuse peace")
            w.log("peace_answer", f"{L.name} of {c.name} {'accepts' if ok else 'refuses'} the peace", c, [L], 3 if ok else 2, why=rec["why"], say=say); war.said.append(f"{L.name} {'accepted' if ok else 'refused'}: \"{say}\"")
            if ok:
                sh = of[0]["share"]; w.treaty = {"year": w.year, o.k: sh, c.k: 1-sh}; o.claim, c.claim = sh, 1-sh
                w.finish_war("treaty"); return "hold"
        if not answer_only:
            did.append(mv)
            if a.get("draft") is True and mv != "surrender": did.append("draft"); w.draft(c)
            p = a.get("offer_peace")
            if isinstance(p, dict) and isinstance(p.get("share"), (int, float)) and mv != "surrender":
                sh = clip(p["share"]/100, 0, 1); did.append(f"offer peace, keeping {round(sh*100)}"); war.offers.append(dict(frm=c.k, to=o.k, share=sh, say=say)); war.said.append(f"{L.name} offered peace, keeping {round(sh*100)} parts in 100: \"{say}\"")
                w.log("peace_offer", f"{L.name} of {c.name} offers peace, keeping {round(sh*100)}% of the valley", c, [L], 2, why=rec["why"], say=say)
            w.log("war_decision", f"{L.name} of {c.name}: {', '.join(did)}", c, [L], 1, why=rec["why"], say=say)
        return mv
    def plan(w, c, attacking):
        W, war = w.R["war"], w.war; g = war.gen.get(c.k)
        if not g: return "storm" if attacking else "hold_line", None
        town = war.pos == (4 if c.k == "O" else 0); P = dict(W["plans_attack"] if attacking else W["plans_defend"])
        if attacking and not town: P.pop("siege")
        ks = list(P); w.random.shuffle(ks); what = {0: "a town", 4: "a town", 1: "steep hills", 3: "steep hills", 2: "the river ford"}[war.pos]
        s = T.who(w, g) + f"\n\nYou are the general of {c.name} in a war with {w.other(c).name} over {'whether the two peoples stay one country' if w.breakaway else 'the river valley'}. " + w.view(c) + f"\n\nYou must {'attack them across' if attacking else 'defend'} {what} now." + (" The town has a wall." if war.pos in (0, 4) and (w.O if war.pos == 0 else w.C).wall else "")
        kin = [k for k in g.close_kin() if k in war.army[w.other(c).k]]
        if kin: s += f" You know that {kin[0].name}, your own kin, stands on the other side."
        s += "\nChoose a plan:\n" + "\n".join(f"- {k}: {P[k]}" for k in ks) + "\n\nJSON: {\"plan\": \"one of the names above\", \"why\": \"at most 30 words\", \"say\": \"your words to the fighters before it starts, at most 35 words\"}"
        a = w.ai.ask("general", g.name, w.year, s, dict(c=c, w=w, plans=ks))
        p = str(a.get("plan")); p = p if p in P else ks[0]
        w.log("battle_plan", f"General {g.name} of {c.name} chooses: {P[p]}", c, [g], 1, plan=p, why=a.get("why"), say=a.get("say")); return p, g
    def battle(w, att):
        W, r, war = w.R["war"], w.random, w.war; A = w.fighters("O"); B = w.fighters("C"); pos = war.pos
        for x, k, step in ((A, "O", -1), (B, "C", 1)):      # an army too small to stand gives way
            if len(x) < W["min_army"]:
                c = w.O if k == "O" else w.C
                if min(len(A), len(B)) < W["min_army"] and max(len(A), len(B)) < W["min_army"]: return w.finish_war("neither side has an army left")
                w.log("gives_way", f"{c.name} has no army left to stand at {w.site_name()}", c, big=2)
                if pos == (0 if k == "O" else 4): return w.town_falls(c)
                war.pos += step; return
        plans = {}
        both = att == "OC"
        for c in (w.O, w.C): plans[c.k] = w.plan(c, c.k in att)[0]
        if both: dfn = None; fac = {"O": 1.0, "C": 1.0}; site_bonus = 1
        else:
            d = "C" if att == "O" else "O"; dfn = d; dc = w.O if d == "O" else w.C
            if plans[d] == "fall_back":
                w.log("falls_back", f"{dc.name} gives up {w.site_name()} without a fight", dc, big=2)
                if pos == (0 if d == "O" else 4): return w.town_falls(dc)
                war.pos += -1 if d == "O" else 1; return
            if plans[att] == "siege":
                dc.siege += 1; lost = dc.take_stock(W["siege_store_loss"]); hold = plans[d]
                for p in dc.people: p.trust = clip(p.trust-.04)
                for p in war.army[d]: p.morale -= .1
                w.log("siege", f"{w.other(dc).name} surrounds {dc.name}'s town. {round(lost/.65)} people's yearly food is lost", dc, big=3)
                if hold != "counterattack": return
            bonus = W["defender_bonus"]; site_bonus = bonus["ford"] if pos == 2 else bonus["hills"] if pos in (1, 3) else bonus["town_with_wall"] if dc.wall else bonus["town"]
            own = (pos > 2) == (d == "C") if pos != 2 else True
            if not own: site_bonus = 1.1
            pf = W["plan_factor_for_attacker"][plans[att]].get(plans[d], 1.0); pf *= r.uniform(*W["night_luck"]) if plans[att] == "night" else 1
            fac = {att: pf, d: site_bonus}
        # family on both sides
        faced = []
        for p in A+B:
            foe = B if p in A else A
            for k in p.close_kin():
                if k in foe and (k, p) not in [(x, y) for x, y, _ in faced]:
                    if p not in war.army[p.c.k]: continue
                    left = r.random() < .5*p.empathy+.3*max(0, p.opinion)
                    faced.append((p, k, left)); w.log("kin_face", f"{p.name} of {p.c.name} sees {k.name}, {w.kinword(p, k)}, in the other army and {'lays down the spear' if left else 'stays in line'}", p.c, [p, k], 3, left=left)
                    if left:
                        if p in war.army[p.c.k]: war.army[p.c.k].remove(p)
                        p.remember("kin_faced", 1, f"saw {k.first} across the field and would not fight, year {w.year}", k.id)
                    else: p.remember("kin_faced", 1, f"stood against {k.first} in battle, year {w.year}", k.id)
        A, B = w.fighters("O"), w.fighters("C"); start = {"O": len(A), "C": len(B)}
        if min(start.values()) == 0: return
        live = {"O": A[:], "C": B[:]}; fled = {"O": [], "C": []}; fallen = {"O": [], "C": []}; wounded = {"O": [], "C": []}; rounds = []
        def power(k):
            c = w.O if k == "O" else w.C
            f = lambda p: (.6+.8*p.courage)*(1+.1*min(3, p.vet))*(.85 if p.house.share < .65 else 1)*(.5+p.morale)*(1 if p.age() < 46 else .85)
            return sum(f(p) for p in live[k])*c.tech*c.r["solidarity_in_battle"]*fac[k]
        hard = 1.2 if "storm" in plans.values() else 1.0; general_fell = []
        for rd in range(W["rounds"]):
            pw = {k: power(k)*r.lognormvariate(0, .1) for k in "OC"}; tot = pw["O"]+pw["C"] or 1; now = dict(round=rd+1, fallen={}, fled={})
            for k, e in (("O", "C"), ("C", "O")):
                exp = 2*W["losses_per_round"]*hard*len(live[k])*pw[e]/tot; n = int(exp)+(r.random() < exp-int(exp))
                hit = []
                for _ in range(min(n, len(live[k]))):
                    p = r.choices(live[k], [.5+x.courage for x in live[k]])[0]; live[k].remove(p); hit.append(p)
                now["fallen"][k] = [p.id for p in hit]
                for p in hit:
                    (fallen if r.random() < W["killed_share_of_losses"] else wounded)[k].append(p)
                    for q in live[k]:
                        if q in p.friends: q.morale -= .12
                        elif q in p.close_kin(): q.morale -= .25
                    if p is war.gen.get(k): general_fell.append(k); [setattr(q, "morale", q.morale-.1) for q in live[k]]
                edge = pw[k]/tot-.5
                for p in live[k][:]:
                    p.morale += .12*edge - .015
                    if p.morale < .28 and r.random() < .5*(1.2-p.courage): live[k].remove(p); fled[k].append(p)
                now["fled"][k] = len(fled[k])
            now["left"] = {k: len(live[k]) for k in "OC"}; rounds.append(now)
            broke = [k for k in "OC" if 1-len(live[k])/start[k] >= W["break_at_lost_or_fled"]]
            if broke: break
        if broke: lose = min(broke, key=lambda k: len(live[k])/start[k])
        elif both: lose = "O" if pw["O"] < pw["C"] else "C"
        else: lose = att
        win = "C" if lose == "O" else "O"; wc, lc = (w.O, w.C) if win == "O" else (w.C, w.O); name = w.site_name()
        for k in "OC":
            c = w.O if k == "O" else w.C
            for p in fallen[k]: war.dead[k].append(p); w.kill(p, "battle", by=w.other(c)); war.army[k] = [q for q in war.army[k] if q is not p]
            for p in wounded[k]: p.wound = 3; p.remember("wounded", .7, f"wounded at {name}, year {w.year}")
            for p in live[k]+fled[k]+wounded[k]: p.vet += 1; p.remember("battle", .7, f"{'fought' if p not in fled[k] else 'ran from the line'} at {name}, year {w.year}, where {len(fallen['O'])+len(fallen['C'])} died")
            gone = [p for p in fled[k] if r.random() < .5]
            for p in gone: war.army[k].remove(p)
            for p in war.army[k]: p.morale = clip(p.morale+(.12 if k == win else -.10), 0, 1)
            for p in c.adults(): p.trust = clip(p.trust+(.05 if k == win else -.05)-1.2*len(fallen[k])/max(20, len(c.people)))
        real = min(start.values()) >= 20
        b = dict(year=w.year, season=w.season, site=name, pos=pos, attacker=att, plans=plans, start=start, killed={k: [p.id for p in fallen[k]] for k in "OC"}, wounded={k: [p.id for p in wounded[k]] for k in "OC"}, fled={k: [p.id for p in fled[k]] for k in "OC"}, rounds=rounds, winner=win, real=real,
                 generals={k: g.id for k, g in war.gen.items()}, roster={k: [p.id for p in (A if k == "O" else B)] for k in "OC"}, kin=[(p.id, k.id, l) for p, k, l in faced], factors=fac)
        b["public"] = f"{w.season} of year {w.year}, {name}: {wc.name} won. {len(fallen['O'])} of Ostrel and {len(fallen['C'])} of Calder died"
        war.battles.append(b); w.battles.append(b)
        w.log("battle", f"Battle at {name}: {start['O']} of Ostrel against {start['C']} of Calder. {wc.name} wins. Killed: {len(fallen['O'])} of Ostrel, {len(fallen['C'])} of Calder. Fled: {len(fled['O'])} and {len(fled['C'])}", wc, [], 3, battle=len(w.battles)-1)
        w.history.append(b["public"])
        for k in general_fell:
            g = war.gen[k]; w.log("general_falls", f"General {g.name} is {'killed' if g.dead is not None else 'wounded'} at {name}", g.c, [g], 3); w.pick_general(w.O if k == "O" else w.C)
        if len(war.battles) == 1 or pos in (0, 4): w.letters(b)
        if lose in att and not both: return              # the attack failed, nobody moves
        if pos == (0 if lose == "O" else 4): return w.town_falls(lc)
        war.pos += -1 if lose == "O" else 1
    def kinword(w, p, k):
        f = k.sex == "f"
        return ("mother" if f else "father") if k in p.parents() else ("daughter" if f else "son") if k in p.kids else "partner" if k is p.partner else ("sister" if f else "brother")
    def letters(w, b):
        """One ordinary fighter from each side sends word home."""
        for k in "OC":
            c = w.O if k == "O" else w.C; ids = set(b["killed"][k])
            xs = [p for p in w.war.army[k] if p.dead is None and p.id in b["roster"][k]]
            if not xs: continue
            fam = [q for q in (c.leader, c.pathfinder) if q]
            def tie(p): return (any(q in p.close_kin() for q in fam)*2 + sum(m["kind"].startswith(("lost_battle", "friend_killed", "kin_faced")) and m["year"] == w.year for m in p.mem), p.id)
            p = max(xs, key=tie); home = p.partner or next(iter([q for q in p.parents() if q.dead is None]), None) or next(iter(p.siblings()), None)
            s = T.who(w, p) + f"\n\nYou fought {b['public']}. You faced their {b['start']['C' if k=='O' else 'O']} or so with {b['start'][k]} of your own. " + ("You ran before the end. " if p.id in b["fled"][k] else "You were wounded. " if p.wound else "You are unhurt. ")
            s += f"That night you send word home{' to '+home.first if home else ''}. Use only what you know from above; invent no other events or names.\nJSON: {{\"words\": \"at most 60 words\"}}"
            a = w.ai.ask("word_home", p.name, w.year, s, dict(who=p)); w.log("word_home", f"{p.name} sends word home from {b['site']}", c, [p]+([home] if home else []), 2, words=a.get("words"))
    def season_end(w):
        W, r, war = w.R["war"], w.random, w.war; war.n += 1
        for c in (w.O, w.C):
            k = c.k; left = []
            for p in war.army[k][:]:
                p.away = clip(p.away+.25)
                if p.wound:
                    p.wound -= 1
                    if r.random() < .05: war.dead[k].append(p); w.kill(p, "battle", by=w.other(c)); continue
                hm = p.house.share < .65; homeside = (war.pos < 2) == (k == "O") and war.pos != 2
                p.morale = clip(p.morale-.03-(.08 if hm else 0)-(.05 if w.season == "winter" else 0)+(.05 if homeside else 0)+.04*(p.loyalty-.5), 0, 1)
                if p.morale < .3 and r.random() < .6*(1.1-p.loyalty): war.army[k].remove(p); left.append(p); p.remember("deserted", .7, f"left the army and walked home, year {w.year}")
            for p in left: p.away = max(0, p.away-.25)
            if len(left) >= 3: w.log("desertion", f"{len(left)} fighters of {c.name} walk home", c, left, 2 if len(left) >= 8 else 1, n=len(left))
            for p in c.adults(): p.trust = clip(p.trust-.02-(.02 if p.house.share < .65 else 0))
        if war.n >= W["max_seasons"]: w.finish_war("both sides stop fighting, exhausted")
    def revolt_check(w):
        for c in (w.O, w.C):
            t = mean([p.trust for p in c.adults()])
            if t < w.R["war"]["revolt_trust_below"]:
                old = c.leader; w.log("revolt", f"The people of {c.name} rise against {old.name} and the war", c, [old], 3); w.history.append(f"year {w.year}: the people of {c.name} threw out {old.name} during the war"); w.elect(c, "after a revolt in wartime"); w.war.revolted = c.name; return
    def town_falls(w, c):
        o = w.other(c); w.log("town_falls", f"{c.name}'s town falls to {o.name}", c, [c.leader, o.leader], 3); w.history.append(f"year {w.year}: {c.name}'s town fell to {o.name}")
        w.finish_war(f"{o.name} takes {c.name}'s town", winner=o)
    def finish_war(w, how, winner=None):
        war = w.war; war.end = how; real = any(b["real"] for b in war.battles); settle = None
        if winner:
            l = w.other(winner); L = winner.leader; opts = {"annex": f"rule {l.name} yourself; its people live by your country's ways from now on and give a tenth of their harvest", "take_valley": "keep the whole valley and go home, leaving them to rule themselves", "share_valley": "go home and give them back a third of the valley"}
            ks = list(opts); w.random.shuffle(ks)
            s = T.who(w, L) + f"\n\nYou lead {winner.name}. The war with {l.name} is over and you have won. " + w.view(winner) + "\n\nHow it came to this:\n" + "\n".join("- "+h for h in w.history[-8:]) + "\n\nTheir people wait to hear what you will do:\n" + "\n".join(f"- {k}: {opts[k]}" for k in ks) + "\n\nJSON: {\"choice\": \"one of the names above\", \"why\": \"at most 45 words\", \"say\": \"what you say to both peoples, at most 40 words\"}"
            a = w.ai.ask("victor", L.name, w.year, s, dict(c=winner, w=w)); settle = str(a.get("choice")); settle = settle if settle in opts else "take_valley"
            w.log("victor_decides", f"{L.name} of {winner.name} decides: {settle.replace('_', ' ')}", winner, [L], 3, why=a.get("why"), say=a.get("say"))
            w.decisions.append(dict(year=w.year, country=winner.name, leader=L.id, name=L.name, did=[settle], why=str(a.get("why")), say=str(a.get("say")), trigger="victory"))
            if settle == "annex": l.ruled_by = winner; winner.claim, l.claim = 1.0, 0.0; l.leader.job = "farmer"
            elif settle == "take_valley": winner.claim, l.claim = 1.0, 0.0
            else: winner.claim, l.claim = .67, .33; w.treaty = {"year": w.year, winner.k: .67, l.k: .33}
        for k in "OC":
            for p in war.army[k]: p.wound = 0
            for p in (w.O if k == "O" else w.C).adults(): p.trust = clip(p.trust+.05)
        w.history.append(f"year {w.year}: the war ended ({how})")
        w.wars.append(dict(start=war.start, end=w.year, end_season=w.season, seasons=war.n+1, aggressor=war.aggressor.name, how=how, settlement=settle, winner=winner.name if winner else None, real=real, battles=len(war.battles), dead={k: [p.id for p in war.dead[k]] for k in "OC"}, musters=war.vol, revolted=getattr(war, "revolted", None)))
        w.log("war_ends", f"The war ends: {how}. Dead: {len(war.dead['O'])} of Ostrel, {len(war.dead['C'])} of Calder", winner, [], 3, real=real)
        if real and sum(x["real"] for x in w.wars) == 1: w.end_year = min(w.R["timeline"]["last_year"], w.year+w.R["timeline"]["years_simulated_after_a_war"])
        if w.season is None: w.war = None
