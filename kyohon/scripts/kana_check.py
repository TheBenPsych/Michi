"""Measure every kana clip and write public/kana/manifest.json (loudness + fingerprint).
Run from the kyohon folder after recording:  python3 scripts/kana_check.py   (needs ffmpeg)
The build test fails if a clip is missing, silent (peak under -30 dB) or changed without re-running this.
Why: 「こ。」 once came back from the voice service as pure silence, so こ and コ had no sound."""
import hashlib, json, os, re, subprocess, sys
D = "public/kana"
def peak(f):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", f, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.search(r"max_volume: (-?[\d.]+)", out).group(1))
man = {f: {"peak": peak(f"{D}/{f}"), "sha1": hashlib.sha1(open(f"{D}/{f}", "rb").read()).hexdigest()} for f in sorted(os.listdir(D)) if f.endswith(".mp3")}
json.dump(man, open(f"{D}/manifest.json", "w"), indent=0)
quiet = [f for f, v in man.items() if v["peak"] < -30]
print(len(man), "clips;", "silent:", quiet or "none")
sys.exit(1 if quiet else 0)
