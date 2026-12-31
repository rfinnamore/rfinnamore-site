"""Counts words, estimates timing and checks that every character line is word for word in the AI log."""
import json, re; from pathlib import Path
R = Path(__file__).resolve().parent.parent
A = [json.loads(l) for l in open(R/"runs/seed-1-merged/ai_calls.jsonl")]
norm = lambda s: re.sub(r"\s+", " ", s.lower().replace("’", "'")).strip()
WPM = 150; tot = hold = 0; bad = 0; sec = None; rows = []
for l in open(R/"film/script.txt"):
    l = l.strip()
    if l.startswith("## "): sec = [l[3:], 0, 0]; rows.append(sec); continue
    m = re.match(r"([A-Z]+)( \(thought\))?: (.*)", l)
    if not m or not sec: continue
    who, th, tx = m.groups()
    if who == "HOLD": sec[2] += float(tx); continue
    if who in ("TEXT", "SRC"): continue
    sec[1] += len(tx.split())
    if who != "N":
        for part in [p for p in re.split(r"(?<=[.!?…]) ", tx)]:
            hits = [r for r in A if r["who"].upper().startswith(who+" ") and norm(part).rstrip(".…") in norm(json.dumps({k: v for k, v in r["answer"].items() if (k == "why") == bool(th)}, ensure_ascii=False))]
            if not hits: bad += 1; print("NOT IN LOG:", who, th or "", part)
s = 0
for n, w, h in rows: d = w/WPM*60+h; print(f"{n:32} {w:5} words  {int(d//60)}:{int(d%60):02} long, starts {int(s//60)}:{int(s%60):02}"); s += d; tot += w
print("total", tot, "words,", f"{int(s//60)}:{int(s%60):02}", "| lines not in log:", bad)

# readable copy for review
out = ["# Two countries, then one: narration script", "", f"About {tot:,} words, roughly {int(s//60)}:{int(s%60):02}. Every character line is word for word from the AI log; some are shortened. Facts and sources are in `script.txt`.", ""]
t = 0; i = 0
for l in open(R/"film/script.txt"):
    l = l.strip()
    if l.startswith("## "):
        n, w, h = rows[i]; i += 1; out += [f"## {int(t//60)}:{int(t%60):02} {n.capitalize()}", ""]; t += w/WPM*60+h; continue
    m = re.match(r"([A-Z]+)( \(thought\))?: (.*)", l)
    if not m or m[1] == "SRC": continue
    who, th, tx = m.groups()
    if who == "N": out += [tx, ""]
    elif who == "HOLD":
        if float(tx) >= 4: out += [f"*({tx}-second pause)*", ""]
    elif who == "TEXT": out += [f"*On screen: {tx}*", ""]
    else: out += [f"> **{who.capitalize()}{' (thinking)' if th else ''}:** {tx}", ""]
(R/"film/script.md").write_text("\n".join(out))
