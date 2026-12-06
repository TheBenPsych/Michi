"""Turn the Library stories in src/data/library.json into voice lines (lb_{id}_{i}, one per sentence) in src/data/lines.json.
Run from the kyohon folder after adding a story:  python3 scripts/library.py && python3 scripts/voice.py
Only adds or updates lines; nothing else in lines.json changes."""
import json

lib = json.load(open("src/data/library.json", encoding="utf8"))
lines = json.load(open("src/data/lines.json", encoding="utf8"))
n = 0
for t in lib["texts"]:
    for i, (ja, en) in enumerate(t["s"]):
        lines[f"lb_{t['id']}_{i}"] = {"ja": ja, "tts": ja, "en": en, "chunks": [[ja, ""]], "heard": [ja], "voices": [t["voice"]]}
        n += 1
with open("src/data/lines.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in lines.items()) + "\n}\n")
print(f"{len(lib['texts'])} stories, {n} lines")
