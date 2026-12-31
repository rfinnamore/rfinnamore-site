# Handoff: "One Socialist vs One Capitalist Country, Simulated by AI"

Make a narrated, roughly 20-minute pixel art 2.5D video from ONE run of a deep two-country simulation that builds to a war. Work in the phases below and STOP for my approval after each.

## Format
- 16:9, 1920x1080, drawn at 480x270 and scaled 4x with no smoothing
- Coded animation only, no AI video generation
- Narration with free local text-to-speech (for example Kokoro), subtitles, 8-bit music and effects
- Render scene by scene so one scene can be fixed without redoing the rest

## Tools
Use these. Read each README and licence first, and tell me if one doesn't fit.

| Job | Tool |
|---|---|
| Citizen minds and simulation | Mesa (Python agent-based modelling) |
| Pixel world, camera and characters | PixiJS |
| Fight animation and effects | pixelfx (I already have it) |
| Lit backgrounds and walk cycles | pixelcore, github.com/xikhar/pixelcore (read its scripts and ask me before installing) |
| AI decisions | `claude -p` on my subscription |
| Video | Step the canvas frame by frame, encode with ffmpeg |

Study these two similar projects first:
- https://github.com/jswetzen/video-simulations (MIT): Mesa simulations for videos, with a Claude Code `simulate-video` skill
- https://github.com/hedi-ben-fradj/AI-simulation: agents with personalities, needs, memories and trust in a PixiJS pixel village, with Claude deciding and code resolving. I saw no licence file, so borrow ideas, not code.

## The two countries
Same for both: 150 people, same quality of land, same weather odds (4% drought chance a year), same starvation line.

| | Socialist | Capitalist |
|---|---|---|
| Food | Split almost evenly | Keep what you earn, uneven |
| Work effort | 10% lower | Full |
| Invention | 0.30% a year on average | 0.45% a year on average |
| Fighting | 15% bonus from solidarity | Can pay fighters from savings |

- Years 1-100: neither knows the other exists.
- Year 100: explorers make contact. Run to year 200, or until the war and its aftermath are over.

## Every citizen has a mind
Each person is an individual agent with:
- Name, age, parents, partner, children, friends, home and job (farmer, builder, explorer, trader, teacher, soldier)
- Traits: courage, ambition, empathy, loyalty, curiosity, temper
- Needs: food, safety, belonging, status
- Memories with emotional weight (lost a child in a famine, met a foreigner, survived a raid)
- Beliefs: trust in the leader, loyalty to their country, opinion of the other side

Their needs, traits and memories decide what they do: work, marry, move, emigrate, protest, spread news, volunteer, refuse or desert. News passes person to person and changes as it goes. These minds run in code. Do NOT make an AI call per citizen.

Keep family links across the border, so migrants can end up facing their own relatives.

## Where AI comes in
- AI (a fresh `claude -p` call, run from an empty folder) decides for the two leaders at key moments, and voices explorers, generals and a few main characters at turning points.
- Each character knows ONLY what that person has seen or been told, mistakes included.
- Never tell them they are "socialist" or "capitalist". Describe how their society works.
- Leaders also see the public mood, calculated from citizens, so pressure can come from below.
- Log every prompt and answer so the run replays exactly. Budget about 150 calls, and tell me before going over.

## Building to war
Don't script the war or its winner. Set up the pressure, the same for both, and show it on screen with the rules:
- One rich river valley sits between the countries, and both need it as they grow
- A great drought, lasting several years, begins about 15 years after contact
- Grievances are remembered and passed to children
- Leaders can be replaced if the public mood turns against them

War system: volunteers and drafts decided by citizens' minds, named generals, terrain (river crossing, hills, walls), morale tied to friends and family, desertion, food shortages at home when farmers leave to fight, sieges and peace talks. Possible endings include conquest, treaty, exhaustion or revolt at home.

If the first run has no war, rerun with a new seed and take the FIRST run that has one, whoever wins.

## Making the climax land
- Stages: the spark, the call to arms, first battle, a reversal, the final battle or siege, the morning after
- Cut between a wide view of both armies and close shots of people we know
- Slow down at turning points; drop the music before the biggest one
- Intercut the front with families at home
- No blood or gore. Carry it with scale, faces and silence

## Characters
Follow families, since 100+ years is longer than one life:
- One leader family and one explorer family in each country, each with a name, colour and recognisable silhouette
- Name cards and a small family tree whenever someone takes over
- The explorers who make contact should descend from people we've met
- Key sequence: explorer sees the other country, travels home, tells it, the story changes as it spreads, the leader decides using that version

## Video structure
| Time | Section |
|---|---|
| 0:00-0:10 | Concept |
| 0:10-2:00 | Rules and the valley, shown with the characters |
| 2:00-6:00 | Isolation: how each country grows and struggles |
| 6:00-9:00 | Discovery and the reports home |
| 9:00-12:00 | Contact, then drought and rising tension |
| 12:00-18:00 | War |
| 18:00-20:00 | Aftermath, what caused it, and a question for comments |

Opening narration: "Two countries, same land, same weather odds. One shares its food. One lets you keep what you earn. For a hundred years, neither knows the other exists."

## Fairness
- Show both countries' strengths and failures. No villain.
- Narrate nothing that didn't happen in the log. Dialogue and personality can be added; events and outcomes cannot.
- Put on screen: "One run of a toy model with rules we chose. Not proof about real economies."

- Before the first run, save the rules in one file and record its SHA-256 fingerprint. Show it on screen with the rules. Don't change the rules after seeing a run without telling me and recording a new fingerprint.
- Record every seed tried and put the number of runs in the video description.

## Phases
1. **Simulation.** Build it from the starting code, test it, and run it. Show me the timeline, the war summary, the main characters and the 8-12 best moments.
2. **Script.** About 2,600 words of narration built only from the log, with a hook into each section.
3. **Look and storyboard, before any animation.** Show me the map, both countries' colours and buildings, and character sheets. Then a storyboard of the whole video on one page: about 30 frames in the final pixel art 2.5D look, each with its timestamp, narration line and camera move, including the first and final battles. Add 3 thumbnails and a 20-second voice sample.
4. **Proof.** Animate the first 2 minutes and the first battle.
5. **Full video.** Animate the rest, then cut one vertical Short from the war (reframed, not cropped). Check frames yourself for overflow, timing and legibility.

## Starting code
A country-level toy model, to use as the reference for how the two economies differ. "Commons" is the Socialist country and "Deed" the Capitalist one. Rebuild it around individual citizens, and replace its rule-based raid and trade choices with the AI leaders.

```python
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
```
