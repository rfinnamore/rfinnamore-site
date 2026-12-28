"""Turns what one person knows into words. Nothing here may use facts the person has not seen or been told."""
from world import mean, clip
def lvl(x, w): return w[min(len(w)-1, int(x*len(w)))]
def traits(p):
    return ", ".join([lvl(p.courage, ["timid", "cautious", "steady", "brave", "fearless"]), lvl(p.ambition, ["content with little", "modest", "fairly ambitious", "ambitious", "hungry for more"]),
        lvl(p.empathy, ["cold", "rather hard", "fair-minded", "kind", "deeply tender-hearted"]), lvl(p.loyalty, ["a loner", "loosely attached to your people", "loyal", "very loyal", "devoted to your people"]),
        lvl(p.curiosity, ["set in your ways", "incurious", "open enough", "curious", "endlessly curious"]), lvl(p.temper, ["very calm", "even-tempered", "sometimes sharp", "quick-tempered", "fierce-tempered"])])
WAY = {True: "In {n}, the harvest goes into common storehouses and is shared out almost evenly. No family owns its fields. No one eats much better than anyone else.",
       False: "In {n}, each family works its own fields and keeps what it grows, and passes it on to its children. Some families have full barns and some have little. There is no common store."}
def who(w, p):
    c = p.c; fam = []
    if p.partner: fam.append(f"your partner {p.partner.first}")
    ks = [k for k in p.kids if k.dead is None]
    if ks: fam.append("your children " + ", ".join(f"{k.first} ({k.age()})" for k in ks[:6]))
    pa = [q for q in p.parents() if q.dead is None]
    if pa: fam.append("your parent" + ("s " if len(pa) > 1 else " ") + " and ".join(q.first for q in pa))
    away = [k for k in p.close_kin() if k.c is not c]
    s = f"You are {p.name}, {p.age()} years old, of the {'people of' if w.union else 'country'} {c.name}. You are {traits(p)}. " + (w.union_words() if w.union else WAY[c.shared()].format(n=c.name))
    s += "\nYour family: " + ("; ".join(fam) if fam else "no close family living") + "."
    if away: s += (" Living in the other people's town: " if w.union else " Living in the other country: ") + ", ".join(f"{k.first}" for k in away[:4]) + "."
    m = p.strongest(5)
    if m: s += "\nWhat you carry with you:\n" + "\n".join(f"- {x['text']}" for x in m)
    return s
def heard(p, n=7):
    xs = p.heard[-n:]
    hop = lambda h: "saw it yourself or were told by someone who did" if h <= 1 else f"it passed through about {h} mouths"
    return "\n".join(f"- year {x['year']}: {x['text']} ({hop(x['hop'])})" for x in xs) or "- nothing"
def tenths(x):
    k = round(10*x); return "almost no one" if k == 0 else f"about {k} in 10 people"
def country(w, c):
    n = len(c.people); prev = c.past[-1] if c.past else 1
    st = c.stock()/max(1, n*.65)*12
    ad = c.adults()
    s = [f"- Your country has about {round(n, -1)} people. The land outside the valley does not grow; your numbers do." if n > 200 else f"- Your country has about {round(n, -1)} people.",
         f"- Last harvest: {c.harvest_note}. " + ("Everyone could eat well." if c.hungry < .02 else f"{tenths(c.hungry).capitalize()} went hungry."),
         f"- Food put by: enough to keep everyone alive about {round(st)} months" + ("." if c.shared() else ", spread very unevenly between barns."),
         f"- The mood: {tenths(mean([p.trust > .5 for p in ad]))} trust you. {tenths(mean([w.war_mood(p) > .4 for p in ad])).capitalize()} say the valley should be taken by force. " + (f"{tenths(c.protest).capitalize()} are in open protest against you." if c.protest > .08 else ""),
         f"- You have {sum(p.job == 'soldier' for p in c.people)} trained guards. " + ("Your town has a wall." if c.wall else "Your wall is being built." if c.wall_left else "Your town has no wall.")]
    hungry = [m for m in {**getattr(c, 'deaths_before', {}), **({} if not c.deaths.get('hunger') else c.deaths)}.items() if m[0] == "hunger"]
    if hungry: s.append(f"- {hungry[0][1]} of your people died of hunger in the last year.")
    lost = [p for p in w.everyone if p.dead is not None and w.year-p.dead <= 3 and p.cause in ("raid", "battle") and p.c is c]
    if lost: s.append(f"- {len(lost)} of your people were killed by the other side in recent years.")
    if w.drought_now: s.append(f"- The rains have failed for {w.year-w.d0} year(s) running before this one and no one knows when they will return. Fields by the valley river still bear well. Ordinary fields give about half.")
    return "\n".join(s)
def valley(w, c):
    o = w.other(c); f = lambda x: f"{round(100*min(1, x))} parts in 100"
    free = max(0, 1-w.O.claim-w.C.claim)
    s = f"Between the two countries lies one rich river valley. Your people farm {f(c.claim)} of it, theirs {f(o.claim)}; {f(free)} lies unused."
    if c.claim+o.claim > 1.02: s += " Both sides now plough some of the same ground."
    if w.treaty: s += f" There is an agreement since year {w.treaty['year']}: {round(w.treaty[c.k]*100)} parts in 100 for you, {round(w.treaty[o.k]*100)} for them."
    return s
def est(p):
    e = p.est
    if not e: return "You have no reliable idea of their numbers."
    return f"Your best guess, from year {e['year']}: they are about {e['pop']} people" + (f", and they eat {e['food']}" if e.get("food") else "") + "."
