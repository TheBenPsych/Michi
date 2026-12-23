"""Writes Shiru, the Shirube dragon, as standalone SVG files in public/shiru/ (one per pose), and his logo into src/logo.ts.
Run from kyohon/: python3 scripts/art/build_shiru.py   (drawing code: shiru.py, same folder)
Then the icons: node scripts/make-icons.cjs"""
import os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import shiru
ROOT = os.path.join(HERE, '..', '..')
OUT = os.path.join(ROOT, 'public', 'shiru')
# Pivots sit on the joints, so the paw and the tail stay attached at every angle. Opening a file as name.svg#still stops him, for the app's motion setting.
CSS = """<style>.eyes{transform-box:fill-box;transform-origin:50% 55%;animation:b 5.4s infinite}@keyframes b{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}
.sway .tail{transform-box:fill-box;transform-origin:50% 100%;animation:t 3.6s ease-in-out infinite}@keyframes t{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(7deg)}}
.wave{transform-box:view-box;transform-origin:116px 218px;animation:w 1.5s ease-in-out 4}@keyframes w{0%,100%{transform:rotate(5deg)}50%{transform:rotate(-9deg)}}
.glow{animation:g 3s ease-in-out infinite}@keyframes g{50%{opacity:.45}}
#still:target *{animation:none!important}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>"""
os.makedirs(OUT, exist_ok=True)
def write(name, svg):
    open(os.path.join(OUT, f'{name}.svg'), 'w', encoding='utf8').write(re.sub(r'(<svg [^>]*>)', lambda m: m[1].replace('<svg ', '<svg id="still" ') + CSS, svg, count=1))
for name, draw in shiru.POSES.items():
    closed = name in ('sleep', 'listen', 'seal')
    svg = shiru.wrap(draw(), shiru.SLEEPVB if name == 'sleep' else shiru.ALLVB, name, cls='' if name == 'sleep' else 'sway')
    write(name, svg.replace('class="eyes"', '') if closed else svg)
write('fly', shiru.wrap(shiru.fly(), shiru.FLYVB, 'fly'))
write('long', shiru.long_dragon('long'))
# The logo sits on the 108 Android adaptive-icon canvas, inside the safe circle.
logo = os.path.join(ROOT, 'src', 'logo.ts')
src = open(logo, encoding='utf8').read()
art = f'<g transform="translate(20.5 20.5) scale(.335)">{shiru.mark()}</g>'
open(logo, 'w', encoding='utf8').write(re.sub(r"SHIRU = '[^']*'", lambda m: f"SHIRU = '{art}'", src))
print('shiru written')
