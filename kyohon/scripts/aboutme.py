"""Turn src/data/aboutme.json (questions about the learner) into voice lines in src/data/lines.json.
Run from the kyohon folder after editing aboutme.json:  python3 scripts/aboutme.py && python3 scripts/voice.py
Line ids: me_{key}_q (the question, Keita) and me_{key}_{i} (each ready-made answer, Nanami)."""
import json, re

items = json.load(open("src/data/aboutme.json", encoding="utf8"))
lines = json.load(open("src/data/lines.json", encoding="utf8"))
keys = {t["key"] for t in items}
lines = {k: v for k, v in lines.items() if not (k.startswith("me_") and k[3:].rsplit("_", 1)[0] in keys)}

def line(ja, en, voice):
    return {"ja": ja, "tts": ja, "en": en, "chunks": [[ja, ""]], "heard": [ja], "voices": [voice]}

for t in items:
    lines[f"me_{t['key']}_q"] = line(*t["q"], "m")
    for i, (ja, en) in enumerate(t.get("o", [])): lines[f"me_{t['key']}_{i}"] = line(ja, en, "f")

with open("src/data/lines.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in lines.items()) + "\n}\n")
print(f"{len(items)} questions, {sum(1 for k in lines if k.startswith('me_'))} lines")
