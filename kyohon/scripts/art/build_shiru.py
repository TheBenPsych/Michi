"""Writes Shiru, the Shirube dragon, as standalone SVG files in public/shiru/ (one per pose).
Run from kyohon/: python3 scripts/art/build_shiru.py   (drawing code: shiru.py, same folder)"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import shiru
out = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'shiru')
os.makedirs(out, exist_ok=True)
for pose in ['hold', 'think', 'hello', 'seal', 'sleep']:
    s = shiru.ssvg(pose, h=300, uid=pose).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ', 1)
    open(os.path.join(out, f'{pose}.svg'), 'w').write(s)
print('shiru written')
