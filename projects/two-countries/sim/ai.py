"""One place for every AI call: live, replay or mock. Everything is logged."""
import hashlib, json, os, re, subprocess, tempfile, time

BANNED = re.compile(r"socialis|capitalis|communis|marxis|commons|\bdeed\b|free.?market|\bfilm\b|\bvideo\b", re.I)
SYSTEM = ("You speak for one person in a small imagined world. Decide and talk as that person would, from their "
          "temperament, their memories and only what they have seen or been told, which may be wrong. People there can be "
          "generous, stubborn, frightened, proud, patient or mistaken; choose what this person would really do, not what "
          "would be most admirable or most dramatic. Plain words, no modern terms. Answer with one JSON object and nothing else.")

class Budget(Exception): pass

class AI:
    """mode: live | replay | mock"""
    def __init__(self, mode, path=None, mock=None, model="sonnet", cap=150):
        self.mode, self.path, self.mock, self.model, self.cap = mode, path, mock, model, cap
        self.n, self.record = 0, []
        if mode == "replay":
            self.old = [json.loads(l) for l in open(path)]
        self.old = getattr(self, "old", [])
        if mode == "live":
            if os.path.exists(path): self.old = [json.loads(l) for l in open(path)]   # resume an interrupted run
            self.f = open(path, "a")
            self.cwd = tempfile.mkdtemp(prefix="room_")   # fresh empty folder

    def ask(self, role, who, year, prompt, mock_ctx=None):
        hit = BANNED.search(prompt)
        assert not hit, f"prompt leaks a banned word: {hit}"
        h = hashlib.sha256(prompt.encode()).hexdigest()
        if self.mode == "mock":
            self.n += 1
            return self.mock(role, mock_ctx or {})
        if self.mode == "replay":
            r = self.old[self.n]; self.n += 1
            assert r["prompt_sha"] == h, f"replay diverged at call {self.n} ({role}, year {year})"
            return r["answer"]
        if self.n < len(self.old):
            r = self.old[self.n]; self.n += 1
            assert r["prompt_sha"] == h, f"resume diverged at call {self.n}"
            return r["answer"]
        for attempt in (1, 2, 3):
            if self.n_live() >= self.cap: raise Budget(f"call budget {self.cap} reached")
            raw, model = self._call(prompt)
            ans = self._parse(raw)
            row = dict(role=role, who=who, year=year, model=model, system=SYSTEM, prompt=prompt, prompt_sha=h, raw=raw, answer=ans, attempt=attempt)
            self.live = self.n_live() + 1
            if ans is not None:
                self.f.write(json.dumps(row) + "\n"); self.f.flush(); self.n += 1
                return ans
            with open(self.path + ".failed", "a") as g: g.write(json.dumps(row) + "\n")
            time.sleep(3)
        raise RuntimeError("no usable answer after 3 tries: " + str(raw)[:300])

    live = 0
    def n_live(self): return self.live

    def _call(self, prompt):
        env = {k: v for k, v in os.environ.items() if k not in ("CLAUDECODE", "CLAUDE_CODE_USER_EMAIL")}
        p = subprocess.run(["claude", "-p", "--tools", "", "--strict-mcp-config", "--setting-sources", "", "--no-session-persistence",
                            "--output-format", "json", "--model", self.model, "--system-prompt", SYSTEM],
                           input=prompt, capture_output=True, text=True, cwd=self.cwd, env=env, timeout=240)
        try:
            d = json.loads(p.stdout)
            return (d.get("result") or "") if not d.get("is_error") else "ERROR " + str(d.get("result")), ",".join(d.get("modelUsage", {}))
        except Exception:
            return "ERROR " + (p.stdout + p.stderr)[:500], "?"

    @staticmethod
    def _parse(raw):
        m = re.search(r"\{.*\}", raw, re.S)
        try: return json.loads(m.group(0)) if m else None
        except Exception: return None
