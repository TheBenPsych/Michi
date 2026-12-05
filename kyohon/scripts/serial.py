"""Turn src/data/serial.json (Mika's diary: one short episode per chapter, with questions and a writing task) into voice
lines in src/data/lines.json. Run from the kyohon folder after editing serial.json:
    python3 scripts/serial.py && python3 scripts/voice.py
Line ids: sr{ch}_{i} (each diary line, read by Nanami as Mika; a speaker label like あやさん： is shown but not read)
and sq{ch}_{i} (each question, Keita)."""
import json, re

eps = json.load(open("src/data/serial.json", encoding="utf8"))
lines = json.load(open("src/data/lines.json", encoding="utf8"))
lines = {k: v for k, v in lines.items() if not re.match(r"s[rq]\d+_\d+$", k)}

def line(ja, en, voice):
    tts = re.sub(r"^[^「」]{1,12}：", "", ja)
    return {"ja": ja, "tts": tts, "en": en, "chunks": [[ja, ""]], "heard": [tts], "voices": [voice]}

for ch in sorted(eps, key=int):
    e = eps[ch]
    for i, (ja, en) in enumerate(e["l"]): lines[f"sr{ch}_{i}"] = line(ja, en, "f")
    for i, q in enumerate(e["q"]): lines[f"sq{ch}_{i}"] = line(q[0], q[1], "m")

with open("src/data/lines.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in lines.items()) + "\n}\n")
print(f"{len(eps)} episodes, {sum(1 for k in lines if re.match(r's[rq]\d', k))} lines")
