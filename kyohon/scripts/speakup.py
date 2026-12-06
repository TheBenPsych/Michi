"""Turn src/data/speakup.json (Talk it out topics, Talk around it items) into voice lines in src/data/lines.json.
Run from the kyohon folder after editing speakup.json:  python3 scripts/speakup.py && python3 scripts/voice.py
Line ids: su_t_{id}_q (the question, Keita), su_t_{id}_m (model answer, Nanami), su_a_{id}_m (model description, Nanami),
su_more (the "say more" request after a chapter conversation, both voices)."""
import json

su = json.load(open("src/data/speakup.json", encoding="utf8"))
lines = json.load(open("src/data/lines.json", encoding="utf8"))
lines = {k: v for k, v in lines.items() if not (k.startswith(("su_t_", "su_a_")) or k == "su_more")}

def line(ja, en, voices):
    return {"ja": ja, "tts": ja, "en": en, "chunks": [[ja, ""]], "heard": [ja], "voices": voices}

lines["su_more"] = line("へえ。もう すこし くわしく おしえて ください。", "Oh? Tell me a bit more.", ["m", "f"])
for t in su["topics"]:
    lines[f"su_t_{t['id']}_q"] = line(*t["q"], ["m"])
    lines[f"su_t_{t['id']}_m"] = line(*t["m"], ["f"])
for x in su["around"]:
    lines[f"su_a_{x['id']}_m"] = line(*x["m"], ["f"])

with open("src/data/lines.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in lines.items()) + "\n}\n")
print(f"{len(su['topics'])} topics, {len(su['around'])} around, {sum(1 for k in lines if k.startswith('su_'))} lines")
