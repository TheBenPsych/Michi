"""Voice lines for the listening tools in src/data/library.json:
- real-speed conversations: rs_{id}_{i}_t (textbook, the speaker's voice) and rs_{id}_{i}_n (natural speed, voice + "q")
- narrow listening sets: nl_{id}_{version}_{i} (each version in its own voice)
Run from the kyohon folder after editing library.json:  python3 scripts/listening.py && python3 scripts/voice.py"""
import json

lib = json.load(open("src/data/library.json", encoding="utf8"))
lines = json.load(open("src/data/lines.json", encoding="utf8"))

def line(ja, en, voice):
    return {"ja": ja, "tts": ja, "en": en, "chunks": [[ja, ""]], "heard": [ja], "voices": [voice]}

def put(key, ja, en, voice):
    """Add a line; an existing line with the same text is left as it is (older ones were tuned by hand)."""
    global n
    if lines.get(key, {}).get("ja") != ja: lines[key] = line(ja, en, voice)
    n += 1

n = 0
for t in lib["listen"]:
    for i, (v, tb, nat, en) in enumerate(t["l"]):
        put(f"rs_{t['id']}_{i}_t", tb, en, v)
        put(f"rs_{t['id']}_{i}_n", nat, en, v + "q")
for s in lib.get("narrow", []):
    for k, ver in enumerate(s["v"]):
        for i, (ja, en) in enumerate(ver["l"]):
            put(f"nl_{s['id']}_{k}_{i}", ja, en, ver["voice"])
with open("src/data/lines.json", "w", encoding="utf8") as f:
    f.write("{\n" + ",\n".join(f'  "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in lines.items()) + "\n}\n")
print(f"{len(lib['listen'])} conversations, {len(lib.get('narrow', []))} narrow sets, {n} lines")
