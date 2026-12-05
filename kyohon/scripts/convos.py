"""Turn src/data/convos.json (one spoken conversation per chapter) into voice lines in src/data/lines.json.
Run from the kyohon folder after editing convos.json:  python3 scripts/convos.py && python3 scripts/voice.py
Line ids: cv{ch}_open, cv{ch}_{turn}_p, cv{ch}_{turn}_{option}_me (your side, not for lines with a ＿＿ slot),
cv{ch}_{turn}_{option}_re, cv{ch}_close.
Curveballs: cb{ch} is one turn said at real speed (voice mq/fq), same rule as curveTurn() in src/convo.ts. The other person speaks in the conversation's voice, your side in the other one."""
import json, re

SLOT = "＿＿"
convos = json.load(open("src/data/convos.json", encoding="utf8"))
lines = json.load(open("src/data/lines.json", encoding="utf8"))
lines = {k: v for k, v in lines.items() if not re.match(r"(cv\d+_|cb\d+$)", k)}

def line(ja, en, voice):
    return {"ja": ja, "tts": ja, "en": en, "chunks": [[ja, ""]], "heard": [ja], "voices": [voice]}

for ch in sorted(convos, key=int):
    c = convos[ch]; them = c["voice"]; me = "m" if them == "f" else "f"
    if c.get("open"): lines[f"cv{ch}_open"] = line(*c["open"], them)
    for i, t in enumerate(c["turns"]):
        lines[f"cv{ch}_{i}_p"] = line(*t["p"], them)
        for j, (mj, men, rj, ren) in enumerate(t["o"]):
            if SLOT not in mj: lines[f"cv{ch}_{i}_{j}_me"] = line(mj, men, me)
            lines[f"cv{ch}_{i}_{j}_re"] = line(rj, ren, them)
    lines[f"cv{ch}_close"] = line(*c["close"], them)
    n = int(ch)
    if n >= 9 and n % 2 == 1 and c["turns"]:
        lines[f"cb{ch}"] = line(*c["turns"][n % len(c["turns"])]["p"], them + "q")

with open("src/data/lines.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in lines.items()) + "\n}\n")
print(f"{len(convos)} conversations, {sum(1 for k in lines if k.startswith('cv'))} lines, {sum(1 for k in lines if re.match(r'cb\d', k))} curveballs")
