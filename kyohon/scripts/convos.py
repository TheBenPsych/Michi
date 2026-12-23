"""Turn src/data/convos.json (one spoken conversation per chapter) into voice lines in src/data/lines.json.
Run from the kyohon folder after editing convos.json:  python3 scripts/convos.py && python3 scripts/voice.py
Line ids: cv{ch}_open, cv{ch}_{turn}_p, cv{ch}_{turn}_{option}_me (your side, not for lines with a ＿＿ slot),
cv{ch}_{turn}_{option}_re, cv{ch}_close.
Surprises (scripts/goals.txt) use "s" as their turn: cv{ch}_s_p, cv{ch}_s_{option}_me and _re.
Curveballs: cb{ch} is one turn said at real speed (voice mq/fq), same rule as curveTurn() in src/convo.ts. The other person speaks in the conversation's voice, your side in the other one."""
import json, re

SLOT = "＿＿"
convos = json.load(open("src/data/convos.json", encoding="utf8"))
lines = json.load(open("src/data/lines.json", encoding="utf8"))
order = list(lines); was = set(order)
lines = {k: v for k, v in lines.items() if not re.match(r"(cv\d+_|cb\d+$)", k)}

def read_goals(path="scripts/goals.txt"):
    """{chapter: {"g": [[goal, extra word…], …], "s": {"at": turn, "p": [ja, en], "goal": …, "o": [options]}}}"""
    out, cur = {}, None
    for raw in open(path, encoding="utf8"):
        t = raw.strip()
        if not t or t.startswith("# "): continue
        cells = [x.strip() for x in t[1:].split("|")]
        if t[0] == "#": cur = out[t[1:]] = {"g": []}
        elif t[0] == "!": at, ja, en, goal = cells; cur["s"] = {"at": int(at) - 1, "p": [ja, en], "goal": goal, "o": []}
        elif t[0] == ">": assert len(cells) == 4, t; cur["s"]["o"].append(cells)
        else: goal, _, keys = t.partition("="); cur["g"].append([goal.strip(), *keys.split()])
    return out

goals = read_goals()
for ch, g in goals.items(): assert len(g["g"]) == len(convos[ch]["turns"]), f"chapter {ch}: {len(g['g'])} goals, {len(convos[ch]['turns'])} turns"
with open("src/data/goals.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'"{k}": {json.dumps(goals[k], ensure_ascii=False)}' for k in sorted(goals, key=int)) + "\n}\n")

# Who has a voice of their own (Mika is Nanami and Kenji is Keita, the two main voices). scripts/cast_voice.py records their lines.
CAST = {n: k for k, v in json.load(open("src/data/castvoices.json", encoding="utf8")).items() for n in v["who"]}

def line(ja, en, voice, who=None):
    return {"ja": ja, "tts": ja, "en": en, "chunks": [[ja, ""]], "heard": [ja], "voices": [voice], **({"by": CAST[who]} if who in CAST else {})}

for ch in sorted(convos, key=int):
    c = convos[ch]; them = c["voice"]; who = c["who"]; me = "m" if them == "f" else "f"
    if c.get("open"): lines[f"cv{ch}_open"] = line(*c["open"], them, who)
    surprise = goals.get(ch, {}).get("s")
    for i, t in [*enumerate(c["turns"]), *([("s", surprise)] if surprise else [])]:
        lines[f"cv{ch}_{i}_p"] = line(*t["p"], them, who)
        for j, (mj, men, rj, ren) in enumerate(t["o"]):
            if SLOT not in mj: lines[f"cv{ch}_{i}_{j}_me"] = line(mj, men, me)
            lines[f"cv{ch}_{i}_{j}_re"] = line(rj, ren, them, who)
    lines[f"cv{ch}_close"] = line(*c["close"], them, who)
    n = int(ch)
    if n >= 9 and n % 2 == 1 and c["turns"]:
        lines[f"cb{ch}"] = line(*c["turns"][n % len(c["turns"])]["p"], them + "q", who)

lines = {k: lines[k] for k in [*(k for k in order if k in lines), *(k for k in lines if k not in was)]}  # keep every line where it was
with open("src/data/lines.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in lines.items()) + "\n}\n")
print(f"{len(convos)} conversations, {sum(1 for k in lines if k.startswith('cv'))} lines, {sum(1 for k in lines if re.match(r'cb\d', k))} curveballs")
