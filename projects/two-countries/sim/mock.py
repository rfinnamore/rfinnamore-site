"""Stand-in leaders for tests only. Deliberately crude and the same for both countries."""
import random
class Mock:
    def __init__(s, seed, hawk=0.25): s.r = random.Random(seed*7+1); s.hawk = hawk
    def __call__(s, role, x):
        r = s.r
        if role in ("explorer_report", "retell"): return dict(report="I saw them.", people_guess=r.randint(100, 500), liking=r.randint(-3, 3), danger=r.randint(0, 8))
        if role == "word_home": return dict(words="I am alive.")
        if role == "general": return dict(plan=r.choice(x["plans"]), why="", say="")
        if role == "victor": return dict(choice=r.choice(["annex", "take_valley", "share_valley"]), why="", say="")
        if role == "leader_attacked": return dict(choice="fight" if r.random() < .85 else "yield", why="", say="")
        c, w = x["c"], x["w"]
        if role == "leader_war":
            ad = c.adults(); t = sum(p.trust for p in ad)/len(ad); mine = len(w.fighters(c.k)); a = dict(army="press" if r.random() < .5 and mine > 15 else "hold", draft=r.random() < .3, offer_peace={"share": r.choice([33, 50, 67])} if r.random() < .3+(.4 if t < .45 else 0) else None, answer="accept" if r.random() < .3+(.4 if t < .45 else 0) else "refuse")
            return {**a, "why": "", "say": ""}
        out = dict(answers=[dict(id=p["id"], answer=r.choice(["accept", "refuse"])) for p in x.get("pend", [])], why="", say="")
        if not x.get("answer_only"):
            mood = sum(w.war_mood(p) > .4 for p in c.adults())/len(c.adults())
            soft = [k for k in x["opts"] if k not in ("march", "seize_stores", "demand")]; hard = [k for k in x["opts"] if k in ("march", "seize_stores", "demand")]
            out["actions"] = [dict(do=r.choice(hard if hard and r.random() < s.hawk*mood*2+.03 else soft), share=r.choice([50, 60, 70])) for _ in range(2)]
        return out
