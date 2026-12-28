"""The sudden merger: one leader, one food rule, two peoples. Built on the same citizens, families, gossip and war."""
import json, math
from world import ROOT, mean, clip, feel, resent
from politics import Sim
import prompts as T
M = json.loads((ROOT/"rules_merge.json").read_text())
ACTS = {"equal_say": "give the other people's speaker an equal say beside you from now on", "guards_in_town": "post guards in the other people's town to keep order", "ration": "ask everyone to eat less this year and save", "nothing_more": "nothing more", "let_go": "end the joined country and let each people go its own way"}

class UnionSim(Sim):
    merged_once = False
    def union_words(w):
        return f"The two peoples, Ostrel and Calder, have been one country since year {M['branch']['merge_year']}. The food rule there now: {M['food_rules'][w.union]['words']}." if w.union != "undecided" else M["told_to_people"]
    # ---------- the day of the merger ----------
    def merge(w):
        w.merged_once = True; w.treaty = None; w.trade = False; w.proposals = []; w.union = "undecided"; w.merge_year = w.year; w.equal = w.guards = w.withheld = False
        w.out_years = {"O": 0, "C": 0}; w.half_out = {"O": False, "C": False}; w.next_union = w.year; w.last_petition = None; w.end_year = M["branch"]["last_year"]
        for c in w.both(): c.old_r = c.r; c.border_open = True; c.wall_left = 0
        w.log("merger", "Without warning, Ostrel and Calder are made one country", None, [w.O.leader, w.C.leader], 3); w.history.append(f"year {w.year}: a decree from outside made the two countries one")
        w.elect_chief("the first leader of both peoples"); w.voices("day")
        w.union_round("the first day")
    def elect_chief(w, why):
        old = w.chief; r = w.random; st = lambda p: .3*p.courage+.3*p.empathy+.35*p.ambition+.25*p.loyalty+.04*len(p.friends)+(.1 if p.need["status"] > .7 else 0)+(.25 if old and p in old.kids else 0)
        cand = [p for c in w.both() for p in sorted([p for p in c.people if 28 <= p.age() <= 62 and p is not old], key=lambda p: (-st(p)-(.2 if p is c.leader else 0), p.id))[:3]]
        votes = {p.id: 0 for p in cand}
        for c in w.both():
            for v in c.adults():
                m = w.war_mood(v)
                def score(p): return st(p)+(.4 if p in v.friends or p in v.close_kin() else 0)+(M["own_people_lean"]*(.5+v.loyalty) if p.c is c else .3*v.opinion)+m*(p.temper+p.courage-p.empathy)+(1-m)*.3*(p.empathy-p.temper)+r.gauss(0, .15)
                votes[max(cand, key=score).id] += 1
        n = max(cand, key=lambda p: (votes[p.id], p.id)); w.chief = n; n.offices.append(("leader of both peoples", w.year)); w.equal = False
        for c in w.both():
            for p in c.adults(): p.trust = clip(.5*p.trust+(.30 if n.c is c else .20))
        w.log("chief", f"{n.name} of {n.c.name}, {n.age()}, is chosen to lead both peoples ({why}; {votes[n.id]} of {sum(votes.values())} voices)", n.c, [n], 3, why=why, votes=votes)
        w.history.append(f"year {w.year}: {n.name} of {n.c.name} was chosen to lead both peoples"); w.next_union = w.year
        if n is n.c.leader: w.elect(n.c, "the old speaker now leads both peoples")
    def elect(w, c, why):
        if not w.union: return super().elect(c, why)
        keep = [(p, p.trust) for p in c.people]; old = c.leader; c.leader = old
        super().elect(c, why)
        if c.leader is w.chief: raise AssertionError("one person cannot hold both offices")
        for p, t in keep: p.trust = t
        w.events[-1]["text"] = w.events[-1]["text"].replace("becomes leader of", "becomes speaker for"); w.events[-1]["kind"] = "speaker"; w.next_union = min(w.next_union, w.year+1)
    def set_rule(w, k):
        """A new food rule takes effect. People whose ways it changes lose trust; those who lose their barns resent it."""
        old, w.union = w.union, k; R, H = M["food_rules"][k], M["changed_ways"]
        if old == k: return
        f = R["common_part"]; h = w.habit()
        for c in w.both():
            home = 1.0 if c.old_r["pay_fighters_from_savings"] == 0 else 0.0; was = home if old == "undecided" else M["food_rules"][old]["common_part"]
            worth = mean([x.savings/max(1, len(x.members)) for x in c.houses])
            for x in c.houses:
                per = x.savings/max(1, len(x.members)); taken = per*max(0, f-was)
                for p in x.members:
                    if p.age() < 16: continue
                    p.trust = clip(p.trust-H["trust_loss"]*abs(f-home)*h*(.5+p.loyalty))
                    if taken > .3: resent(p, H["lost_savings_grievance"]*min(1, taken)); p.remember("barn", .6*min(1, taken), f"our barn was opened and the grain went into the common store, year {w.year}")
                    elif f > was and x.share < 1: p.trust = clip(p.trust+H["gain_trust"])
                if f > was: c.store += x.savings*(f-was)/(1-was) if was < 1 else 0; x.savings *= (1-f)/(1-was) if was < 1 else 1
            if f < was:                                         # common store handed out by headcount
                g = c.store*(was-f)/was; c.store -= g
                for x in c.houses: x.savings += g*len(x.members)/max(1, len(c.people))
            ways = dict(c.old_r); ways.update(effort=R["effort"], invention_per_year=R["invention_per_year"], pay_fighters_from_savings=0.0 if f == 1 else .15*(1-f)); c.r = ways
        w.log("food_rule", f"{w.chief.name} sets the food rule for both peoples: {R['words']}", None, [w.chief], 3, rule=k, before=old); w.history.append(f"year {w.year}: {w.chief.name} ruled that {R['words']}")
    def habit(w): return math.exp(-(w.year-w.merge_year)/M["changed_ways"]["habit_fades_over_years"])
    def wants_out(w, p):
        W = M["wants_out"]; c = p.c; f = M["food_rules"][w.union]["common_part"] if w.union in M["food_rules"] else .5; home = 1.0 if c.old_r["pay_fighters_from_savings"] == 0 else 0.0
        ties = min(2, sum(q.c is not c for q in p.friends)+sum(k.c is not c for k in p.close_kin()))
        grew = p.birth < w.merge_year-10
        return W["loyalty"]*p.loyalty*(p.born_in == c.k)*(1 if grew else .5)+W["grievance"]*p.griev+W["dislike"]*max(0, -p.opinion)+W["distrust"]*(.55-p.trust)+W["foreign_ways"]*abs(f-home)*w.habit()*grew+W["cross_tie"]*ties+W["liking"]*max(0, p.opinion)
    def out_share(w, c): return mean([w.wants_out(p) > M["wants_out"]["line"] for p in c.adults()])

    # ---------- what the leader and speakers know ----------
    def state(w):
        s = []
        for c in w.both():
            ad = c.adults(); hd = {**getattr(c, "deaths_before", {}), **c.deaths}.get("hunger", 0)
            s.append(f"- The people of {c.name}: about {round(len(c.people), -1)}. Last harvest there {c.harvest_note}; {'no one' if c.hungry < .02 else T.tenths(c.hungry)} went hungry" + (f", {hd} died of hunger" if hd else "") + f". {T.tenths(mean([p.trust > .5 for p in ad])).capitalize()} there trust {w.chief.first}. {T.tenths(w.out_share(c)).capitalize()} there want their own country back." + (f" {T.tenths(c.protest).capitalize()} are in open protest." if c.protest > .08 else ""))
        n = sum(len(c.people) for c in w.both()); st = sum(c.stock() for c in w.both())/max(1, n*.65)*12
        s.append(f"- Food put by in the whole country: enough to keep everyone alive about {round(st)} months" + (", all in the common stores." if w.union == "share_all" else ", spread unevenly between barns." if w.union in ("keep_own", "undecided") else ", part in common stores and part in family barns."))
        if w.equal: s.append("- The two peoples have an equal say in decisions.")
        if w.guards: s.append(f"- Guards are posted in the town of {w.other(w.chief.c).name}.")
        if w.withheld: s.append(f"- The people of {w.other(w.chief.c).name} are holding back their harvest from the common stores.")
        if w.drought_now: s.append(f"- The rains have failed for {w.year-w.d0} year(s) running before this one. No one knows when they will return.")
        dead = [p for p in w.everyone if p.dead is not None and w.year-p.dead <= 3 and p.cause == "raid"]
        if dead: s.append(f"- {len(dead)} people have been killed in raids between the two peoples in recent years.")
        return "\n".join(s)
    def before(w, L):
        d = [d for d in w.decisions if d["leader"] == L.id][-2:]
        return "\n\nDealings so far, as everyone knows them:\n" + "\n".join("- "+h for h in w.history[-9:]) + ("\n\nWhat you decided before:\n" + "\n".join(f"- year {x['year']}: {', '.join(x['did']) or 'nothing'} (\"{x['why'][:160]}\")" for x in d) if d else "")
    def note(w, L, did, a, trig, big=1):
        w.decisions.append(dict(year=w.year, country=L.c.name, leader=L.id, name=L.name, did=did, why=str(a.get("why", "")), say=str(a.get("say", "")), trigger=trig))
        w.log("decision", f"{L.name} of {L.c.name}: {', '.join(did)}", L.c, [L], big, why=str(a.get("why", "")), say=str(a.get("say", "")))
    TAIL = "\"why\": \"your honest private reason, at most 45 words\", \"say\": \"what you say aloud, at most 40 words\"}"
    def union_round(w, trig):
        L, r = w.chief, w.random; o = w.other(L.c); S = o.leader
        rules = list(M["food_rules"]); r.shuffle(rules); acts = [k for k in ACTS if not (k == "equal_say" and w.equal) and not (k == "guards_in_town" and w.guards)]; r.shuffle(acts)
        s = T.who(w, L)+f"\n\nIt is year {w.year}. You lead both peoples, Ostrel and Calder, in one country. {S.name} speaks for the people of {o.name}. You know this:\n"+w.state()+w.before(L)
        if w.last_petition: s += f"\n\n{S.name} has asked you for a new food rule: {M['food_rules'][w.last_petition]['words']}."
        s += "\n\nBefore they were joined, Ostrel shared every harvest almost evenly, and in Calder each family kept its own." + "\n\nDecide the food rule for everyone, new or unchanged:\n" + "\n".join(f"- {k}: {M['food_rules'][k]['words']}" for k in rules) + "\nAnd one more thing:\n" + "\n".join(f"- {k}: {ACTS[k]}" for k in acts)
        a = w.ai.ask("union_leader", L.name, w.year, s+"\n\nJSON: {\"food_rule\": \"one of the three names\", \"also\": \"one of the names in the second list\", "+w.TAIL, dict(rules=rules, acts=acts, w=w))
        k = a.get("food_rule"); k = k if k in rules else (w.union if w.union in rules else rules[0]); x = a.get("also"); x = x if x in acts else "nothing_more"
        w.note(L, [k, x], a, trig, 2); w.last_petition = None
        if x == "let_go": return w.part("the leader lets each people go its own way")
        w.set_rule(k)
        if x == "equal_say":
            w.equal = True; w.history.append(f"year {w.year}: {L.name} gave both peoples an equal say"); w.log("equal_say", f"{L.name} gives {S.name} an equal say", None, [L, S], 2)
            for p in o.adults(): p.trust = clip(p.trust+M["equal_say"]["trust"]); p.griev *= M["equal_say"]["grievance_factor"]
        if x == "guards_in_town":
            w.guards = True; w.history.append(f"year {w.year}: {L.name} posted guards in {o.name}'s town"); w.log("guards", f"Guards are posted in {o.name}'s town", o, [L], 2)
            for p in o.adults(): p.trust = clip(p.trust+M["guards_in_town"]["trust"]); resent(p, M["guards_in_town"]["grievance"])
        if x == "ration":
            for c in w.both(): c.ration = True
            w.log("ration", "The joined country rations food", None, [L], 1)
        # the other people's speaker answers
        opt = {"stay": "stay in the joined country and work with it", "petition": "ask for a different food rule; name it in \"rule\"", "withhold": "stay, but hold back your people's harvest from the common stores", "leave": "declare that your people are leaving to be their own country again"}
        if w.union == "keep_own": opt.pop("withhold")
        ks = list(opt); r.shuffle(ks)
        s = T.who(w, S)+f"\n\nIt is year {w.year}. You speak for the people of {o.name} inside the joined country, which {L.name} of {L.c.name} leads. You know this:\n"+w.state()+w.before(S)+f"\n\nThis is what {L.first} has now decided: {M['food_rules'][w.union]['words']}" + (f"; and to {ACTS[x]}" if x != "nothing_more" else "") + f". {L.first} says: \"{a.get('say', '')}\"\n\nWhat do you do for your people?\n" + "\n".join(f"- {q}: {opt[q]}" for q in ks)
        b = w.ai.ask("speaker", S.name, w.year, s+"\n\nJSON: {\"do\": \"one of the names above\", \"rule\": \"share_all, keep_own or half, only with petition\", "+w.TAIL, dict(opts=ks, w=w))
        d = b.get("do"); d = d if d in opt else "stay"; w.withheld = d == "withhold"; q = b.get("rule") if d == "petition" and b.get("rule") in rules else None
        w.note(S, [d+(f" {q}" if q else "")], b, trig, 2)
        if q and q != w.union: w.last_petition = q; w.history.append(f"year {w.year}: {S.name} of {o.name} asked for a new food rule ({M['food_rules'][q]['words']})"); w.next_union = w.year+1
        if d == "withhold": w.history.append(f"year {w.year}: the people of {o.name} held back their harvest"); w.next_union = w.year+1; [feel(p, -.08) for p in L.c.adults()]
        if d == "leave": w.crisis(L, S, o, str(b.get("say", "")))
        G = M["decisions"]
        if w.union and w.next_union <= w.year: w.next_union = w.year+(1 if w.d0 <= w.year <= w.d1 else min(G["every_years"], max(1, w.d0+1-w.year)) if w.year < w.d0 else G["every_years_after_drought"])
    def crisis(w, L, S, o, say):
        w.log("secession", f"{S.name} declares that the people of {o.name} are leaving", o, [S, L], 3, say=say); w.history.append(f"year {w.year}: {S.name} declared that the people of {o.name} were leaving the joined country")
        opt = {"let_go": "let them go in peace", "terms": "ask them to stay under a new food rule; name it in \"rule\"", "force": "send an army to stop them"}; ks = list(opt); w.random.shuffle(ks)
        a = w.ai.ask("leader_crisis", L.name, w.year, T.who(w, L)+f"\n\nIt is year {w.year}. You lead both peoples. {S.name} has just declared that the people of {o.name} are leaving: \"{say}\"\nYou know this:\n"+w.state()+w.before(L)+"\n\nChoose:\n"+"\n".join(f"- {k}: {opt[k]}" for k in ks)+"\n\nJSON: {\"do\": \"one of the names above\", \"rule\": \"share_all, keep_own or half, only with terms\", "+w.TAIL, dict(opts=ks, w=w))
        d = a.get("do"); d = d if d in opt else "let_go"; w.note(L, [d], a, "secession", 3)
        if d == "let_go": return w.part(f"{L.name} lets {o.name} go in peace")
        q = a.get("rule") if a.get("rule") in M["food_rules"] else "half"
        offer = f"{L.name} offers a new food rule if you stay: {M['food_rules'][q]['words']}" if d == "terms" else f"{L.name} is calling an army to stop you"
        two = {"stay": "stay in the joined country after all", "leave": "leave anyway" + (", and fight if they come" if d == "force" else "")}; ks = list(two); w.random.shuffle(ks)
        b = w.ai.ask("speaker_crisis", S.name, w.year, T.who(w, S)+f"\n\nIt is year {w.year}. You have declared that the people of {o.name} are leaving the joined country. {offer}. {L.first} says: \"{a.get('say', '')}\"\nYou know this:\n"+w.state()+w.before(S)+"\n\nChoose:\n"+"\n".join(f"- {k}: {two[k]}" for k in ks)+"\n\nJSON: {\"do\": \"stay\" or \"leave\", "+w.TAIL, dict(opts=ks, w=w))
        leave = b.get("do") == "leave"; w.note(S, ["leave anyway" if leave else "stay after all"], b, "secession", 3)
        if not leave:
            if d == "terms": w.set_rule(q)
            else: [resent(p, .1) for p in o.adults()]
            w.history.append(f"year {w.year}: the people of {o.name} stayed after all"); w.next_union = w.year+2; return
        w.part(f"the people of {o.name} leave", war_by=L.c if d == "force" else None)
    def part(w, how, war_by=None):
        w.log("parting", f"The joined country ends after {w.year-w.merge_year} years: {how}", None, [w.chief, w.other(w.chief.c).leader], 3); w.history.append(f"year {w.year}: the joined country came apart ({how})")
        n = sum(len(c.people) for c in w.both()); pot = sum(c.store for c in w.both()); L = w.chief; w.parted = w.year; w.union = None; w.chief = None
        for c in w.both(): c.store = pot*len(c.people)/n; c.r = c.old_r; c.claim = len(c.people)/n; c.next_decision = w.year+1; c.protest_years = 0
        if L.dead is None: L.c.leader = L; L.job = "leader"
        w.breakaway = bool(war_by)
        if war_by: w.start_war(war_by, answered=True)
    def voices(w, when):
        """One ordinary grown person from each people says what the merger is to them."""
        for c in w.both():
            L = w.chief; xs = [p for p in c.adults() if 18 <= p.age() <= 60 and p not in (L, c.leader)]
            p = c.pathfinder if when == "day" and c.pathfinder.c is c else max(xs, key=lambda p: (len([m for m in p.mem if m["year"] >= w.merge_year]), p.id))
            s = T.who(w, p)+f"\n\nIt is year {w.year}. " + (f"The news has just reached you: the two countries are now one, and {L.name} of {L.c.name} will lead both. No one yet knows how food will be handled." if when == "day" else f"The two peoples have been one country for {w.year-w.merge_year} years.\nYou know this:\n"+w.state()) + "\n\nSay at your own table what you make of it. Invent no events or names.\nJSON: {\"words\": \"at most 50 words\"}"
            a = w.ai.ask("table_talk", p.name, w.year, s, dict(w=w)); w.log("table_talk", f"{p.name} of {c.name} at the table", c, [p], 2, words=a.get("words"))

    # ---------- the year in one country ----------
    def harvest(w):
        if not w.union: return super().harvest()
        F, r = w.R["food"], w.random; R = M["food_rules"][w.union]; f = R["common_part"]; line = F["starvation_line"]; w.drought = w.d0 <= w.year <= w.d1
        if w.year == w.d0: w.log("drought", "The great drought begins. The rains fail everywhere.", big=3)
        if w.year == w.d1+1: w.log("drought_ends", f"The rains return after {w.d1-w.d0+1} dry years.", big=2)
        N = sum(len(c.people) for c in w.both()); outs = {}; other = w.other(w.chief.c)
        for c in w.both():
            wx = r.lognormvariate(0, F["weather_sigma"]); bad = r.random() < F["bad_year_chance"]; wx *= F["bad_year_factor"] if bad else 1
            hw, vw = (wx*F["great_drought_home_factor"], wx*F["great_drought_valley_factor"]) if w.drought else (wx, wx)
            c.claim = len(c.people)/N; v = c.claim*F["valley_K"]; K = F["land_K"]+v
            def work(p):
                a = p.age()
                return 0 if a < 8 else (.25 if a < 14 else 1 if a <= 65 else .4)*(1 if p.job in ("farmer", "child", "elder") else F["nonfarm_field_work"])*(1-p.away)
            L = sum(work(p) for p in c.people)/F["labour_norm"]; outs[c.k] = F["scale"]*K*(1-math.exp(-L/K))*c.tech*R["effort"]*(F["land_K"]*hw+v*vw)/K; c.siege = 0; c.harvest = outs[c.k]
            c.harvest_note = "very poor" if hw < .6 else "poor" if hw < .8 else "ordinary" if hw < 1.2 else "rich"
            if bad: w.log("bad_year", f"The harvest fails around {c.name}", c, big=1)
        give = {c.k: 0 if w.withheld and c is other else f for c in w.both()}
        pot = sum(outs[c.k]*give[c.k] for c in w.both())+F["store_used_per_year"]*sum(c.store for c in w.both()); eaters = sum(len(c.people) for c in w.both() if give[c.k] or f == 0) or N; left = 0
        for c in w.both():
            rho = F["fortune_persistence"]; tw = 0; s = c.old_sigma = w.R["countries"]["capitalist"]["share_sigma"]; ss = w.R["countries"]["socialist"]["share_sigma"]
            for h in c.houses: h.z = rho*h.z+math.sqrt(1-rho*rho)*r.gauss(0, 1); h.tmp = len(h.members)*math.exp((s if give[c.k] < 1 and not (w.withheld and c is other and c.old_r["share_sigma"] < .3) else ss)*h.z); tw += h.tmp
            sup = 0
            for h in c.houses:
                m = len(h.members); com = pot/eaters*m*math.exp(r.gauss(0, ss)-ss*ss/2) if give[c.k] else 0; own = outs[c.k]*(1-give[c.k])*h.tmp/tw+F["store_used_per_year"]*h.savings; tot = com+own; sup += tot
                extra = max(0, tot-m)*F["store_kept"]; h.savings = min(extra*(1-give[c.k]), F["household_savings_cap_per_person"]*m); left += extra*give[c.k]; h.share = tot/m
                if c.ration: x = .5*max(0, h.share-.8); h.share -= x; left += x*m*give[c.k]; h.savings += x*m*(1-give[c.k])
            c.fpc = sup/max(1, len(c.people))
        left = min(left, F["store_cap_per_person"]*N)
        for c in w.both(): c.store = left*len(c.people)/N
        for c in w.both():
            for h in sorted(c.houses, key=lambda h: h.id):
                if h.share >= line: continue
                for g in [k.house for p in h.members for k in p.close_kin() if k.house is not h]:
                    if g.share > 1.25 and mean([p.empathy for p in g.members if p.age() >= 16], .5) > .5:
                        x = min((line+.02-h.share)*len(h.members), (g.share-1.1)*len(g.members)*F["kin_help_max_share_of_surplus"]); h.share += x/len(h.members); g.share -= x/len(g.members)
                        if g.c is not c: h.members[0].remember("helped", .6, f"kin from {g.c.name} fed us in year {w.year}"); [feel(p, .1) for p in h.members]
                        if h.share >= line: break
        for c in w.both():
            hungry = [p for h in c.houses if h.share < line for p in h.members]; c.hungry = len(hungry)/max(1, len(c.people)); c.past.append(c.fpc)
            for p in hungry:
                a = p.age(); p.starve = F["hunger_death_chance"]*(1.5 if a < 6 or a > 62 else .85)
                if a >= 6: p.remember("hunger", .35, f"went hungry in year {w.year}")
            c.tech *= 1+R["invention_per_year"]*r.uniform(0, 2)
        a, b = w.O, w.C; g = M["craft_mixing_per_year"]
        if a.tech > b.tech: a, b = b, a
        a.tech += g*(b.tech-a.tech); w.new_crafts()
    def new_crafts(w):
        from world import INVENTIONS
        for c in w.both():
            if int(math.log(c.tech)/math.log(1.045)) > c.inv and c.inv < len(INVENTIONS):
                t = INVENTIONS[c.inv]; c.inv += 1
                if w.other(c).inv < c.inv:
                    p = max([p for p in c.adults() if p.age() < 70], key=lambda p: (p.curiosity+w.random.gauss(0, .12), p.id)); w.log("invention", f"{p.name} works out {t}", c, [p], 1, what=t)
    def union_year(w):
        X, r = M["mixing"], w.random; w.drought_now = w.d0 < w.year <= w.d1+1
        for c in w.both():
            o = w.other(c); gap = mean([h.share for h in o.houses], 1)-mean([h.share for h in c.houses], 1)
            for p in c.people[:]:
                if p.age() < 10: continue
                if len(p.friends) < 9 and r.random() < X["cross_friend_chance"]*(.5+p.curiosity)*(1+max(-.8, p.opinion)):
                    q = r.choice(o.people)
                    if abs(q.birth-p.birth) <= 9 and q not in p.friends and len(q.friends) < 9: p.friends.append(q); q.friends.append(p)
                if any(q.c is o for q in p.friends): feel(p, X["friend_warms"])
                if gap > X["envy_gap"] and p.house.share < 1.1: feel(p, -X["envy_cools"]); resent(p, X["envy_grievance"])
        dead0 = sum(p.cause == "raid" for p in w.everyone)
        if not w.guards or r.random() < M["guards_in_town"]["raid_chance_factor"]: w.border_raids()
        if sum(p.cause == "raid" for p in w.everyone) > dead0: w.next_union = min(w.next_union, w.year)
    def step(w):
        if not w.merged_once and w.year+1 < M["branch"]["merge_year"] or (w.merged_once and not w.union): return super().step()
        w.year += 1
        for c in w.both(): c.births, c.deaths_before, c.deaths = 0, c.deaths, {}
        w.offices()
        if not w.merged_once: w.merge()
        else:
            w.check_chief(); w.union_year()
            for c in w.both():
                s = w.out_share(c); new = s > .5 and not w.half_out[c.k]; w.half_out[c.k] = s > .5
                if new: w.log("want_out", f"More than half of the people of {c.name} now want their own country back", c, big=2, share=round(s, 2)); w.next_union = min(w.next_union, w.year)
                R = M["speaker_replaced"]; w.out_years[c.k] = w.out_years[c.k]+1 if s > R["wants_out_share"] else 0
                if w.out_years[c.k] >= R["years"]: w.out_years[c.k] = 0; w.elect(c, "their people want a stronger voice")
            if w.year in (w.merge_year+10, w.merge_year+40): w.voices("later")
            if w.year >= w.next_union or w.d0 < w.year <= w.d1+1: w.union_round("the year's council")
        if w.war: w.war_year()
        w.harvest(); w.lives(); w.check_chief(); w.offices()
        if w.union: w.migrate()
        w.minds()
        if w.union:
            ad = [p for c in w.both() for p in c.adults()]; tot = mean([p.trust < .35 and p.temper+p.courage > .85 for p in ad]); w.angry = w.angry+1 if tot > w.R["politics"]["protest_needs_share_of_adults"] else 0
            if w.angry >= w.R["politics"]["protest_years_to_fall"]: w.angry = 0; w.log("chief_falls", f"{w.chief.name} is driven out by protesters from both peoples", None, [w.chief], 3); w.elect_chief("after a revolt")
        w.snapshot(); w.stats[-1]["union"] = dict(rule=w.union, chief=w.chief.id if w.chief else None, wants_out={c.k: round(w.out_share(c), 3) for c in w.both()}, cross_friends=sum(q.c is not p.c for c in w.both() for p in c.people for q in p.friends)//2, equal=w.equal, withheld=w.withheld) if w.union else None
    angry = 0
    def check_chief(w):
        if not w.union: return
        L = w.chief
        if L.dead is not None: w.elect_chief("the old leader died")
        elif L.age() >= w.R["politics"]["leader_retires_at"]: w.elect_chief("the old leader stepped down")
