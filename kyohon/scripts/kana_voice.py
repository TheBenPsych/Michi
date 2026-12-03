"""Record every hiragana with Nanami for the desktop app (Windows' own Japanese voice sounds robotic).
Run from the kyohon folder:  python3 scripts/kana_voice.py   (pip install edge-tts)"""
import asyncio, os, re, ssl
import edge_tts, edge_tts.communicate as c

ca = "/root/.ccr/ca-bundle.crt"  # cloud proxy CA; ignored elsewhere
if os.path.exists(ca): c._SSL_CTX = c.SSL_CTX = ssl.create_default_context(cafile=ca)

async def main():
    src = open("src/data/kana.ts", encoding="utf8").read()
    kana = [k for k in re.findall(r"k: '(.{1,2})'", src) if k != "っ"]
    os.makedirs("public/kana", exist_ok=True)
    for i, k in enumerate(kana):
        out = "public/kana/" + "-".join(f"{ord(c):x}" for c in k) + ".mp3"
        if os.path.exists(out): continue
        # A lone kana is sent as a tiny sentence so the vowel is not clipped.
        await edge_tts.Communicate(f"{k}、" if k == "こ" else f"{k}。", "ja-JP-NanamiNeural", rate="-10%").save(out)
        await edge_tts.Communicate(f"{k}、" if k == "こ" else f"{k}。", "ja-JP-NanamiNeural", rate="-45%").save(out.replace(".mp3", "-s.mp3"))
        print("recorded", k)
    # Then run scripts/kana_check.py: 「こ。」 came back silent once, so every clip is measured.

asyncio.run(main())
