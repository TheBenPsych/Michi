"""Shiru, the Shirube dragon: every drawing of him, made from tapered ribbons and flame-shaped locks around one front-facing head.
His sitting body writes し, the first letter of しるべ. build_shiru.py turns these into the app's files."""
import math, os, re
_LOGO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'logo.ts')
HYO = re.search(r"HYO = '([^']+)'", open(_LOGO, encoding='utf8').read()).group(1)  # 標, as in the name seal
P = dict(hdt='#55C1AC', mzt='#9BE3D0', mzb='#5CC3AE', b='#2FA08D', bl='#74D0BA', bm='#4DB8A3', bd='#1F7D6E', bdd='#155A50', belly='#FBEFD2', bline='#E3C68E',
         g='#F3B94B', gl='#FFDD8C', gd='#CF8E2B', gdd='#A66B1C', ink='#2A201B', amber='#E9A93A', blush='#F4917C', claw='#FFF9EA', red='#B5432B')
f = lambda v: f'{v:.1f}'.rstrip('0').rstrip('.') if '.' in f'{v:.1f}' else f'{v:.1f}'

# ---------- geometry ----------
def cr(pts, n=10):
    """Catmull-Rom samples through the points."""
    Q = [pts[0]] + list(pts) + [pts[-1]]; out = []
    for i in range(1, len(Q) - 2):
        p0, p1, p2, p3 = Q[i-1:i+3]
        for k in range(n):
            t = k / n
            out.append(tuple(.5*((2*p1[j]) + (-p0[j]+p2[j])*t + (2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t + (-p0[j]+3*p1[j]-3*p2[j]+p3[j])*t**3) for j in (0, 1)))
    return out + [tuple(pts[-1])]
def smooth(pts, closed=False, start='M'):
    """Points to a compact cubic path."""
    n = len(pts); g = lambda i: pts[i % n] if closed else pts[max(0, min(n-1, i))]
    d = f'{start}{f(pts[0][0])} {f(pts[0][1])}'
    for i in range(n if closed else n-1):
        a, b, c, e = g(i-1), g(i), g(i+1), g(i+2)
        d += f'C{f(b[0]+(c[0]-a[0])/6)} {f(b[1]+(c[1]-a[1])/6)} {f(c[0]-(e[0]-b[0])/6)} {f(c[1]-(e[1]-b[1])/6)} {f(c[0])} {f(c[1])}'
    return d + ('Z' if closed else '')
class Spine:
    """A centre line with a width at every point; t runs 0..1 along its length."""
    def __init__(s, pts, widths, n=10):
        s.p = cr(pts, n); N = len(s.p); L = [0]
        for i in range(1, N): L.append(L[-1] + math.dist(s.p[i], s.p[i-1]))
        s.L = L[-1]; s.t = [l / s.L for l in L]; s.wk = widths
    def w(s, t):
        k = s.wk
        for (t0, w0), (t1, w1) in zip(k, k[1:]):
            if t <= t1:
                u = (t-t0)/(t1-t0); u = u*u*(3-2*u); return w0+(w1-w0)*u
        return k[-1][1]
    def at(s, t):
        t = max(0, min(1, t))
        for i in range(1, len(s.t)):
            if t <= s.t[i]:
                u = (t-s.t[i-1])/((s.t[i]-s.t[i-1]) or 1); a, b = s.p[i-1], s.p[i]
                j, k = max(0, i-2), min(len(s.p)-1, i+1); c, e = s.p[j], s.p[k]
                l = math.dist(c, e) or 1
                return (a[0]+(b[0]-a[0])*u, a[1]+(b[1]-a[1])*u), ((e[0]-c[0])/l, (e[1]-c[1])/l)
        return s.p[-1], (0, 1)
    def off(s, t, k, px=0):
        (x, y), (tx, ty) = s.at(t); r = k*s.w(t)+px
        return (x+ty*r, y-tx*r)          # +k = right-hand side when the line runs down
    def band(s, a, b, t0=0, t1=1, n=22):
        """Closed band between offsets a(t) and b(t) (fractions of the width)."""
        A = a if callable(a) else lambda t: a
        B = b if callable(b) else lambda t: b
        T = [t0+(t1-t0)*i/n for i in range(n+1)]
        l = [s.off(t, A(t)) for t in T]; r = [s.off(t, B(t)) for t in reversed(T)]
        return smooth(l) + smooth(r, start='L') + 'Z'
def lock(x, y, ang, L, W, col, curl=.5, extra=''):
    """A flame-shaped lock of mane. ang in degrees, 0 = right, -90 = up."""
    a = math.radians(ang); dx, dy = math.cos(a), math.sin(a); nx, ny = -dy, dx
    q = lambda u, v: f'{f(x+dx*u*L+nx*v*W)} {f(y+dy*u*L+ny*v*W)}'
    c = curl
    return (f'<path d="M{q(-.15,-.42)} C{q(.18,-.66-.25*c)} {q(.55,-.62-.2*c)} {q(.74,-.12+.1*c)} C{q(.82,.12+.3*c)} {q(.9,.35*c)} {q(1.04,.25*c)} C{q(.92,.42+.75*c)} {q(.62,.55+.7*c)} {q(.42,.6+.35*c)} C{q(.2,.66)} {q(0,.6)} {q(-.15,.42)}Z" fill="{col}"{extra}/>')
def strand(pts, w0, w1, col, extra=''):
    s = Spine(pts, [(0, w0*.35), (.16, w0), (1, w1)], 6)
    return f'<path d="{s.band(-1, 1, n=11)}" fill="{col}"{extra}/>'
def branch(pts, w0, w1, col):
    s = Spine(pts, [(0, w0), (1, w1)], 6); e = s.p[-1]
    return f'<path d="{s.band(-1, 1, n=7)}" fill="{col}"/><circle cx="{f(e[0])}" cy="{f(e[1])}" r="{f(w1)}" fill="{col}"/>'
mir = lambda g: g + f'<g transform="scale(-1 1)">{g}</g>'

# ---------- defs ----------
def defs(u):
    lg = lambda i, a, b, v='x1="0" y1="0" x2="0" y2="1"': f'<linearGradient id="{i}{u}" {v}><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient>'
    return ('<defs>' + lg('hd', P['hdt'], P['b']) + lg('ft', '#48B5A1', P['b']) + lg('mz', P['mzt'], P['mzb']) + lg('an', '#F9D488', '#C27F26', 'gradientUnits="userSpaceOnUse" x1="0" y1="-126" x2="0" y2="-46"') + lg('mn', P['gl'], P['g'])
            + lg('bl', '#FFF7E3', '#F3DDAF') + lg('rd', '#C9553A', '#A33A24')
            + f'<radialGradient id="pr{u}" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#FFF3D6"/><stop offset="1" stop-color="#E9BE76"/></radialGradient>'
            + f'<radialGradient id="gw{u}"><stop offset="0" stop-color="#FFE9AE" stop-opacity=".95"/><stop offset="1" stop-color="#FFE9AE" stop-opacity="0"/></radialGradient>'
            + f'<filter id="ds{u}" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2.2" stdDeviation="2.2" flood-color="#0C3B34" flood-opacity=".42"/></filter>'
            + '</defs>')

# ---------- head (about 150 wide, centre 0,0) ----------
SKULL = 'M0 -60C36 -60 62 -40 65 -8C67 12 60 30 46 42C34 52 16 58 0 58C-16 58 -34 52 -46 42C-60 30 -67 12 -65 -8C-62 -40 -36 -60 0 -60Z'
MUZZLE = 'M0 8C10 -1 30 0 36 12C52 18 58 32 52 45C46 60 24 68 0 68C-24 68 -46 60 -52 45C-58 32 -52 18 -36 12C-30 0 -10 -1 0 8Z'
def antlers():
    g = branch([(20, -44), (30, -72), (31, -98), (46, -124)], 8.5, 4.6, 'url(#an@)')
    g += branch([(30, -76), (46, -86), (64, -88)], 6, 3.8, 'url(#an@)')
    g += branch([(32, -99), (24, -110), (21, -122)], 5, 3.4, 'url(#an@)')
    return mir(g)
def mane():
    g = ''
    for x, y, a, L, W, c in [(34, -42, -52, 50, 30, .5), (52, -20, -24, 58, 34, .55), (56, 8, 2, 60, 36, .55), (48, 32, 26, 54, 34, .5)]:
        g += lock(x, y, a, L, W, P['gd'], -c)
    for x, y, a, L, W, c in [(44, -30, -38, 46, 24, .5), (55, -6, -12, 50, 27, .55), (52, 20, 14, 48, 28, .55), (38, 42, 40, 42, 26, .45)]:
        g += lock(x, y, a, L, W, 'url(#mn@)', -c)
    return mir(g) + lock(0, -50, -90, 40, 30, P['g'], 0) + mir(lock(12, -50, -72, 30, 20, P['gd'], -.5))
def ears(d=0):
    e = (f'<g transform="rotate({d} 58 -8)"><path d="M52 -24C74 -38 96 -46 120 -44C112 -34 112 -28 116 -20C104 -20 100 -14 98 -6C84 -6 70 -2 56 6Z" fill="{P["bd"]}"/>'
         f'<path d="M58 -18C74 -29 90 -35 106 -37C98 -28 90 -18 84 -12C76 -12 68 -9 60 -4Z" fill="{P["bl"]}" opacity=".75"/><path d="M62 -14L102 -36M66 -9L104 -22" stroke="{P["bd"]}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/></g>')
    return mir(e)
def eye(kind, x=28, y=-6):
    I, w = P['ink'], '#fff'
    if kind == 'happy': return f'<path d="M{x-12} {y+5}Q{x} {y-14} {x+12} {y+5}" fill="none" stroke="{I}" stroke-width="5.4" stroke-linecap="round"/>'
    if kind == 'closed': return f'<path d="M{x-12} {y-1}Q{x} {y+11} {x+12} {y-1}" fill="none" stroke="{I}" stroke-width="5" stroke-linecap="round"/>'
    dx, dy = {'up': (-2.5, -4), 'side': (4, 0), 'down': (0, 4)}.get(kind, (0, 0))
    g = f'<ellipse cx="{x}" cy="{y}" rx="14.5" ry="16.5" fill="#FFFDF6"/><ellipse cx="{x-1.5+dx}" cy="{y+1+dy*.7}" rx="11.4" ry="13.4" fill="{I}"/>'
    g += f'<path d="M{f(x-10.2+dx)} {f(y+6+dy*.7)}A11.4 13.4 0 0 0 {f(x+7.2+dx)} {f(y+6+dy*.7)}A12 9 0 0 1 {f(x-10.2+dx)} {f(y+6+dy*.7)}Z" fill="{P["amber"]}"/>'
    return g + f'<circle cx="{f(x+2.4+dx)}" cy="{f(y-4.4+dy*.7)}" r="4.3" fill="{w}"/><circle cx="{f(x-6+dx)}" cy="{f(y+4+dy*.7)}" r="1.9" fill="{w}" opacity=".9"/>'
def lid(x=28, y=-6, k=0):
    """Heavy upper lid: gives the calm, wise look. k lowers it."""
    return f'<path d="M{x-17} {y-2+k}C{x-13} {y-24} {x+13} {y-25} {x+17} {y-4+k}C{x+9} {y-15+k*1.3} {x-9} {y-14+k*1.3} {x-17} {y-2+k}Z" fill="{P["bd"]}"/>'
def mouth(kind):
    D = P['bdd']; s = f'fill="none" stroke="{D}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"'
    fang = mir(f'<path d="M20 43.500L24.500 52L29.500 42Z" fill="#FFFDF6"/>')
    if kind == 'open':
        return (f'<path d="M-30 38Q0 50 30 38Q26 64 0 64Q-26 64 -30 38Z" fill="#8E2F26"/><path d="M-17 57Q0 46 17 57Q10 64 0 64Q-10 64 -17 57Z" fill="#F08674"/>'
                + mir('<path d="M17 42.500L21.500 51L27 40Z" fill="#FFFDF6"/>') + f'<path d="M-37 33Q-33 38 -30 38Q0 50 30 38Q33 38 37 33" {s}/>')
    if kind == 'o': return f'<ellipse cx="0" cy="51" rx="8" ry="9" fill="#8E2F26"/><path d="M-6 55Q0 51 6 55Q4 60 0 60Q-4 60 -6 55Z" fill="#F08674"/>'
    if kind == 'small': return f'<path d="M-15 44Q0 52 17 42" {s}/>'
    if kind == 'flat': return f'<path d="M-24 45Q-2 47 24 40" {s}/>'
    return fang + f'<path d="M-37 34Q-31 44 -16 45Q-6 45.500 0 40Q6 45.500 16 45Q31 44 37 34" {s}/>'
def head(eyes='open', mth='smile', brow=0, ear=0, whisk=True, lidk=0, parts='all'):
    g = ''
    if parts in ('all', 'back'):
        g += f'<g class="mane">{mane()}</g>' + antlers() + ears(ear)
    if parts == 'back': return g
    # beard sits under the chin
    g += lock(0, 58, 90, 40, 26, P['g'], .12) + mir(lock(14, 56, 76, 28, 18, P['gd'], -.3))
    g += f'<path d="{SKULL}" fill="url(#hd@)"/>'
    g += f'<path d="M-65 -8C-67 12 -60 30 -46 42C-34 52 -16 58 0 58C16 58 34 52 46 42C60 30 67 12 65 -8C60 22 36 36 0 36C-36 36 -60 22 -65 -8Z" fill="{P["bd"]}" opacity=".55"/>'
    g += f'<path d="M-40 -42C-24 -56 24 -56 40 -42C24 -48 -24 -48 -40 -42Z" fill="#A5EAD8" opacity=".7"/>'
    g += mir(f'<ellipse cx="50" cy="19" rx="9.500" ry="6.500" fill="{P["blush"]}" opacity=".8"/>')
    # muzzle
    g += f'<path d="{MUZZLE}" transform="translate(0 3)" fill="{P["bdd"]}" opacity=".35"/><path d="{MUZZLE}" fill="url(#mz@)"/>'
    g += mir(f'<path d="M12 19C12 11 23 9 27 16C22 14 17 15 16 21C15 23 12 22 12 19Z" fill="{P["bdd"]}"/><path d="M12 7C17 3 26 3 30 8" fill="none" stroke="#D5F7EC" stroke-width="3" stroke-linecap="round" opacity=".85"/>')
    g += mouth(mth)
    # eyes, lids, brows
    ks = [eyes, eyes] if eyes != 'wink' else ['open', 'happy']
    g += '<g class="eyes">'
    for i, k in enumerate(ks):
        e = eye(k)
        lids = lid(k=lidk) if k not in ('happy', 'closed') else ''
        if i: g += e + lids
        elif k in ('up', 'side', 'down', 'open'):   # keep catchlights on the same side of both eyes
            g += f'<g transform="translate(-56 0)">{e}</g><g transform="scale(-1 1)">{lids}</g>'
        else: g += f'<g transform="scale(-1 1)">{e}</g>'
    g += '</g>'
    b = (f'<g transform="translate(0 {-brow}) rotate({-brow*.8} 14 -30)"><path d="M13 -33C15 -44 29 -50 44 -46C59 -42 71 -50 80 -68C86 -47 73 -29 54 -30C41 -31 28 -36 20 -29C16 -26 12 -28 13 -33Z" fill="{P["gd"]}"/>'
         f'<path d="M13 -34C15 -44 29 -50 44 -46C59 -42 71 -50 80 -68C82.500 -50 70 -35 53 -35.500C40 -36 27 -41 19 -34C16 -31 12.500 -30 13 -34Z" fill="url(#mn@)"/></g>')
    g += mir(b)
    g += f'<path d="M0 -50C6 -42 8 -37 8 -33C8 -28 4.500 -25 0 -25C-4.500 -25 -8 -28 -8 -33C-8 -37 -6 -42 0 -50Z" fill="{P["red"]}"/><ellipse cx="-2.500" cy="-34" rx="1.900" ry="3.200" fill="#F3A48F"/>'
    if whisk:
        w = strand([(40, 27), (60, 19), (80, 28), (97, 45), (116, 48), (130, 34)], 4.6, .8, P['gd'])
        g += f'<g class="wr">{w}</g><g transform="scale(-1 1)"><g class="wl">{w}</g></g>'
    return g

# ---------- limbs and props ----------
def paw(x, y, ang=90, s=1, col=None, pad=False, spread=34):
    """Three toes and three claws, as on a Japanese dragon."""
    col = col or P['b']; g = c = ''
    for k in (-1, 1, 0):
        a = math.radians(ang + k*spread); d = math.degrees(a); ux, uy = math.cos(a), math.sin(a)
        tx, ty = x+ux*12*s, y+uy*12*s; bx, by = x+ux*16*s, y+uy*16*s
        g += f'<path d="M{f(bx-uy*4.4*s)} {f(by+ux*4.4*s)}Q{f(x+ux*25*s-uy*2.5*s)} {f(y+uy*25*s+ux*2.5*s)} {f(x+ux*28*s)} {f(y+uy*28*s)}Q{f(x+ux*25*s+uy*3.5*s)} {f(y+uy*25*s-ux*3.5*s)} {f(bx+uy*4.4*s)} {f(by-ux*4.4*s)}Z" fill="{P["claw"]}"/>'
        g += f'<ellipse cx="{f(tx)}" cy="{f(ty)}" rx="{f(8.4*s)}" ry="{f(6.6*s)}" transform="rotate({f(d)} {f(tx)} {f(ty)})" fill="{col}"/>'
        c += f'<path d="M{f(x+ux*13*s-uy*4*s)} {f(y+uy*13*s+ux*4*s)}Q{f(x+ux*16.5*s)} {f(y+uy*16.5*s)} {f(x+ux*13*s+uy*4*s)} {f(y+uy*13*s-ux*4*s)}" fill="none" stroke="{P["bl"]}" stroke-width="{f(1.8*s)}" stroke-linecap="round" opacity=".8"/>' if not pad else f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(3.2*s)}" fill="#BFEBDD"/>'
    g += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(12.5*s)}" fill="{col}"/>'
    if pad: g += f'<ellipse cx="{f(x)}" cy="{f(y+1*s)}" rx="{f(7.4*s)}" ry="{f(6.4*s)}" fill="#BFEBDD"/>'
    return g + c
def arm(pts, ang, s=1, w=14, col=None, tuft=None, pad=False, spread=34):
    col = col or P['b']; S = Spine(pts, [(0, w*1.25), (.5, w*.95), (1, w*.8)], 8); g = ''
    if tuft is not None:
        (x, y), _ = S.at(.48); a = math.radians(tuft); x += math.cos(a)*w*.5; y += math.sin(a)*w*.5
        g += lock(x, y, tuft-16, 24, 15, P['gd'], .4) + lock(x, y, tuft+10, 28, 16, P['g'], .4)
    g += f'<circle cx="{pts[0][0]}" cy="{pts[0][1]}" r="{f(w*1.25)}" fill="{col}"/><path d="{S.band(-1,1,n=9)}" fill="{col}"/>'
    g += f'<path d="{S.band(lambda t: 1-.75*math.sin(math.pi*min(1,t*1.02)), 1, .02, .98, n=12)}" fill="{P["bd"]}" opacity=".4"/>'
    return f'<g filter="url(#ds@)">{g}{paw(*pts[-1], ang, s, col, pad, spread)}</g>'
def bent(p, e, h, ang, s=1, tuft=0, w=14):
    """An arm folded tightly at the elbow: upper arm behind, forearm in front."""
    a = math.radians(tuft); x, y = e[0]+math.cos(a)*w*.5, e[1]+math.sin(a)*w*.5
    seg = lambda u, v, w0, w1: f'<path d="{Spine([u, v], [(0, w0), (1, w1)], 6).band(-1, 1, n=5)}" fill="{P["b"]}"/>'
    ball = lambda q, k: f'<circle cx="{q[0]}" cy="{q[1]}" r="{f(k)}" fill="{P["b"]}"/>'
    return (f'<g filter="url(#ds@)">{lock(x, y, tuft-16, 24, 15, P["gd"], .4)}{lock(x, y, tuft+10, 28, 16, P["g"], .4)}{ball(p, w*1.25)}{seg(p, e, w*1.25, w)}{ball(e, w)}</g>'
            f'<g filter="url(#ds@)">{ball(e, w*.98)}{seg(e, h, w*.98, w*.8)}{paw(*h, ang, s)}</g>')
def foot(x, y, s=1, m=1):
    """A hind foot planted toward the viewer."""
    g = f'<path d="M{f(x-27*s)} {f(y)}C{f(x-31*s)} {f(y-26*s)} {f(x-17*s)} {f(y-40*s)} {x} {f(y-40*s)}C{f(x+17*s)} {f(y-40*s)} {f(x+31*s)} {f(y-26*s)} {f(x+27*s)} {f(y)}Z" fill="url(#ft@)"/>'
    for k in (-1, 1, 0):
        tx, ty = x+k*17*s, y+(3 if k == 0 else 0)*s
        g += f'<path d="M{f(tx-4.500*s)} {f(ty+4*s)}Q{f(tx-1+k*2)} {f(ty+17*s)} {f(tx+k*3)} {f(ty+17*s)}Q{f(tx+4*s)} {f(ty+14*s)} {f(tx+4.500*s)} {f(ty+4*s)}Z" fill="{P["claw"]}"/><ellipse cx="{f(tx)}" cy="{f(ty)}" rx="{f(11*s)}" ry="{f(8.6*s)}" fill="{P["b"]}"/><path d="M{f(tx-5*s)} {f(ty-1*s)}Q{f(tx)} {f(ty-6*s)} {f(tx+5*s)} {f(ty-1*s)}" fill="none" stroke="{P["bl"]}" stroke-width="{f(2*s)}" stroke-linecap="round" opacity=".8"/>'
    return f'<g filter="url(#ds@)">{g}</g>'
def pearl(x, y, r, glow=True):
    g = f'<circle class="glow" cx="{x}" cy="{y}" r="{f(r*2)}" fill="url(#gw@)"/>' if glow else ''
    g += f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#pr@)"/><ellipse cx="{f(x-r*.34)}" cy="{f(y-r*.38)}" rx="{f(r*.26)}" ry="{f(r*.17)}" fill="#fff" transform="rotate(-32 {f(x-r*.34)} {f(y-r*.38)})"/>'
    return g
def tail(x, y, ang, s=1):
    g = ''
    for da, L, W, c, k in [(-46, 44, 24, P['gd'], .5), (44, 42, 24, P['gd'], -.5), (-22, 58, 28, P['g'], .45), (24, 56, 28, P['g'], -.45), (0, 72, 30, 'url(#mn@)', .15)]:
        g += lock(x, y, ang+da, L*s, W*s, c, k)
    return g
def body(S, b0, b1, spines=(0, 1), side=-1, scales=()):
    """Skin, belly plates that roll from the front to the inner side, back spines and a few scales."""
    g = ''
    t0, t1 = spines; n = max(2, int(S.L*(t1-t0)/21))
    for i in range(n):
        t = t0+(t1-t0)*(i+.5)/n; (tx, ty) = S.at(t)[1]; x, y = S.off(t, side*.9)
        out = math.degrees(math.atan2(-tx*side, ty*side)); fwd = 26*side
        k = min(1, S.w(t)/26); g += lock(x, y, out+fwd, 24*k+6, 19*k+4, P['g'] if i % 2 == 0 else P['gd'], -.35*side)
    g += f'<path d="{S.band(-1, 1, n=30)}" fill="{P["b"]}"/>'
    lo, hi = b0, b1
    g += f'<path d="{S.band(lambda t: side*.52, lambda t: side*1.0, .0, 1, n=30)}" fill="{P["bd"]}" opacity=".5"/>'
    g += f'<path d="{S.band(lo, hi, 0, .97, n=34)}" fill="url(#bl@)"/>'
    m = int(S.L/17)
    for i in range(1, m):
        t = i/m*.94; a, b = lo(t), hi(t)
        if abs(b-a)*S.w(t) < 7: continue
        p, q, c = S.off(t, a+.06*(b-a)), S.off(t, b-.06*(b-a)), S.off(min(1, t+7/S.L), (a+b)/2)
        g += f'<path d="M{f(p[0])} {f(p[1])}Q{f(c[0])} {f(c[1])} {f(q[0])} {f(q[1])}" fill="none" stroke="{P["bline"]}" stroke-width="2.4" stroke-linecap="round"/>'
    for t, k in scales:
        (x, y), (tx, ty) = S.at(t); x, y = S.off(t, k); a = math.degrees(math.atan2(ty, tx))
        g += f'<path d="M-5 -6Q5 0 -5 6" transform="translate({f(x)} {f(y)}) rotate({f(a)})" fill="none" stroke="{P["bl"]}" stroke-width="2.800" stroke-linecap="round"/>'
    return g
def wrap(inner, vb, u, h=None, cls='', shadow=True, title='Shiru the dragon', css=''):
    x, y, w, hh = vb
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x} {y} {w} {hh}"' + (f' height="{h}" width="{h*w/hh:.0f}"' if h else '') + f' role="img" aria-label="{title}"{cls and f" class={chr(34)}{cls}{chr(34)}"}>' + css + defs(u) + inner + '</svg>').replace('@)', f'{u})').replace('%%', u)
ease = lambda a, b, t: 0 if t <= a else 1 if t >= b else ((t-a)/(b-a))**2*(3-2*(t-a)/(b-a))

def book(x, y, s=1):
    """An open book seen from behind its cover."""
    return (f'<g transform="translate({x} {y}) scale({s})" filter="url(#ds@)"><path d="M-54 -30C-36 -40 -14 -38 0 -28C14 -38 36 -40 54 -30V26C36 16 14 18 0 28C-14 18 -36 16 -54 26Z" fill="#FFFBEF"/>'
            f'<path d="M-58 -24C-38 -34 -14 -32 0 -21C14 -32 38 -34 58 -24V34C38 24 14 26 0 36C-14 26 -38 24 -58 34Z" fill="url(#rd@)"/><path d="M0 -21V36" stroke="#8A2E1B" stroke-width="3"/>'
            f'<g transform="translate(18 -13) scale(.027) rotate(4)"><path d="{HYO}" fill="#F6E7C6"/></g></g>')
def stamp(x, y, s=1, rot=0):
    """The name seal, 標."""
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})" filter="url(#ds@)"><rect x="-34" y="-34" width="68" height="68" rx="12" fill="url(#rd@)"/><rect x="-28.500" y="-28.500" width="57" height="57" rx="8" fill="none" stroke="#F9EBD0" stroke-width="2.2"/>'
            f'<g transform="translate(-23 -23.500) scale(.047)"><path d="{HYO}" fill="#FBEFD6"/></g></g>')
def brush(x, y, rot=0, s=1):
    return (f'<g transform="translate({x} {y}) rotate({rot}) scale({s})"><rect x="-5" y="-92" width="10" height="104" rx="5" fill="#8A5A34"/><rect x="-5" y="-92" width="4" height="104" rx="2" fill="#B07A4A"/><rect x="-7.500" y="6" width="15" height="12" rx="3" fill="{P["red"]}"/>'
            f'<path d="M-9 18C-13 34 -7 48 1 62C8 48 13 34 9 18Z" fill="#F7EAD0"/><path d="M-9.500 34C-8 46 -4 54 1 62C6 53 10 44 10.500 34C4 39 -4 29 -9.500 34Z" fill="{P["ink"]}"/></g>')
def cloud(x, y, s=1, col='#FFFFFF', edge='#E5D5B5', op=1):
    """A scroll cloud from old Japanese prints."""
    return (f'<g transform="translate({x} {y}) scale({s})" opacity="{op}"><path d="M-78 16C-92 16 -92 -6 -74 -7C-74 -26 -46 -34 -34 -20C-26 -44 16 -46 24 -22C40 -34 62 -22 58 -5C80 -8 88 16 72 16Z" fill="{col}"/>'
            f'<path d="M-52 4C-60 -2 -54 -14 -44 -11C-35 -8 -38 3 -45 1M-8 2C-20 -6 -14 -26 2 -24C16 -22 15 -4 3 -5C-3 -6 -3 -14 2 -14M36 6C30 0 34 -10 42 -8C49 -6 47 2 42 1" fill="none" stroke="{edge}" stroke-width="3.4" stroke-linecap="round"/></g>')

# ---------- sitting: the body is the letter し ----------
def sit(eyes='open', mth='smile', tilt=0, arms='', front='', behind='', hx=150, hy=132, hs=1.0, brow=0, ear=0, lidk=0):
    S = Spine([(150, 160), (146, 208), (144, 256), (155, 297), (183, 325), (222, 335), (261, 325), (289, 297), (301, 256), (299, 216)],
              [(0, 32), (.16, 35), (.4, 42), (.6, 33), (.85, 17), (1, 8)], 10)
    roll = lambda t: ease(.34, .74, t)
    lo = lambda t: -.6 + roll(t)*.72; hi = lambda t: .6 + roll(t)*.32
    e, (tx, ty) = S.at(1)
    skin = S.band(-1, 1, n=30)
    g = '<ellipse cx="196" cy="378" rx="134" ry="11" fill="#3A2614" opacity=".14"/>' + behind
    g += body(S, lo, hi, (.66, .97), -1, [(.6, -.62), (.68, -.52), (.76, -.42), (.84, -.36), (.3, -.82), (.37, -.84), (.44, -.82), (.3, .82), (.37, .84)])
    g += '<g class="tail">' + tail(e[0]+1, e[1]+8, -98, .92) + '</g>'
    g += f'<clipPath id="cb@)"><path d="{skin}"/></clipPath><g clip-path="url(#cb@)"><ellipse cx="{hx}" cy="{hy+62}" rx="60" ry="24" fill="{P["bdd"]}" opacity=".34"/></g>'.replace('id="cb@)"', 'id="cb%%"')
    g += foot(114, 364, .94) + foot(188, 371, .94, -1)
    hd = f'<g transform="translate({hx} {hy}) rotate({tilt}) scale({hs})">'
    return g + arms + f'<g class="hd" filter="url(#ds@)">{hd}{head(eyes, mth, brow, ear, lidk=lidk)}</g></g>' + front
VB = (0, -4, 380, 400)
R0, L0 = (116, 218), (180, 218)   # shoulders
def glow(x, y, r): return f'<circle class="glow" cx="{x}" cy="{y}" r="{r*2.1}" fill="url(#gw@)"/>'
RA = lambda *k, **o: arm([R0, *k], **o)
LA = lambda *k, **o: arm([L0, *k], **o)
RT, LT = 165, 15
def hold(eyes='open', mth='smile', **k):
    return sit(eyes, mth, 0, glow(148, 252, 25) + pearl(148, 250, 26, False) + LA((208, 252), (180, 275), ang=196, s=.95, tuft=LT) + RA((88, 252), (116, 275), ang=-16, s=.95, tuft=RT), **k)
def hello():
    w = '<g class="wave">' + RA((66, 244), (36, 206), ang=-112, s=1.15, tuft=100, pad=True, spread=40) + '</g>'
    return sit('open', 'open', 4, glow(154, 262, 21) + pearl(152, 262, 22, False) + w + LA((210, 252), (180, 280), ang=196, s=.95, tuft=LT), brow=4)
def think():
    t = bent(R0, (92, 266), (134, 230), -52, .95, 165)
    return sit('up', 'small', 5, LA((214, 256), (176, 282), ang=186, s=.95, tuft=LT), t, brow=5)
def read():
    return sit('down', 'smile', 0, '', book(148, 262, 1.02) + RA((80, 244), (92, 276), ang=20, s=.9, tuft=RT) + LA((216, 244), (204, 276), ang=160, s=.9, tuft=LT), lidk=5)
def write():
    b = brush(46, 270, 12, 1.22)
    return sit('side', 'smile', 3, LA((212, 254), (190, 284), ang=150, s=.95, tuft=LT) + b + RA((82, 258), (52, 246), ang=196, s=1, tuft=110), brow=2, behind='<path d="M-6 344L66 344L78 382L-18 382Z" fill="#FFFDF4"/><path d="M20 349C17 358 16 373 27 373C33 373 37 368 40 362" stroke="#2A201B" stroke-width="5" fill="none" stroke-linecap="round"/>')
def listen():
    return sit('closed', 'smile', 9, RA((90, 254), (126, 280), ang=8, s=.95, tuft=RT), LA((236, 226), (262, 172), ang=-108, s=1.0, tuft=60, pad=False), ear=-8, brow=4)
def seal():
    return sit('happy', 'open', 0, '', stamp(148, 258, 1.0, -5) + RA((84, 256), (106, 276), ang=-8, s=1, tuft=RT) + LA((212, 256), (190, 276), ang=188, s=1, tuft=LT), brow=6)
def sleep():
    """Curled up, chin on the ground."""
    S = Spine([(140, 300), (166, 248), (226, 218), (288, 234), (318, 286), (292, 336), (228, 353), (165, 358), (108, 361)],
              [(0, 34), (.2, 42), (.5, 40), (.72, 27), (.9, 15), (1, 9)], 10)
    g = '<ellipse cx="186" cy="374" rx="168" ry="13" fill="#3A2614" opacity=".14"/>'
    g += f'<path d="M150 300C190 240 290 240 306 290C300 330 230 350 150 350Z" fill="{P["bdd"]}"/>'
    g += body(S, lambda t: -.98, lambda t: -.5 - .48*ease(.45, .7, t), (.1, .6), 1, [(.26, .3), (.34, -.05), (.4, .4), (.46, 0), (.52, .4), (.58, -.1), (.64, .3), (.7, -.2)])
    g += '<g class="tail">' + tail(124, 361, 184, .82) + '</g>' + f'<g filter="url(#ds@)">{paw(206, 334, 105, .95)}</g>'
    g += f'<g class="hd" filter="url(#ds@)"><g transform="translate(128 274) rotate(-5) scale(.98)">{head("closed", "smile", -1, 14)}</g></g>'
    return g
def fly():
    """Chasing his pearl through the clouds."""
    S = Spine([(168, 160), (196, 236), (268, 274), (344, 236), (400, 168), (474, 150), (528, 200), (520, 268), (470, 306)],
              [(0, 28), (.12, 35), (.34, 40), (.6, 33), (.85, 17), (1, 8)], 10)
    roll = lambda t: ease(.1, .3, t)
    e = S.p[-1]; g = cloud(470, 330, 1.25, '#FFFFFF', '#E5D5B5', .95) + cloud(96, 338, 1.0, '#FFFFFF', '#E5D5B5', .95) + cloud(330, 96, .8, '#FFFFFF', '#E5D5B5', .8)
    # far legs
    g += arm([(300, 262), (322, 306), (292, 326)], 150, .95, w=13, col=P['bd'], tuft=30) + arm([(452, 152), (440, 112), (470, 92)], -20, .85, w=11, col=P['bd'])
    g += body(S, lambda t: -.6 - roll(t)*.36, lambda t: .6 - roll(t)*.72, (.16, .95), 1, [(.3, .5), (.36, .1), (.42, .55), (.5, .2), (.56, .6), (.64, .3), (.7, .6), (.78, .4)])
    g += '<g class="tail">' + tail(e[0]+7, e[1]-4, 148, .92) + '</g>'
    g += arm([(262, 268), (244, 318), (274, 340)], 30, 1.0, w=14, tuft=190) + arm([(498, 176), (536, 158), (552, 128)], -60, .9, w=11, tuft=20)
    g += f'<g class="hd" filter="url(#ds@)"><g transform="translate(150 140) rotate(-6)">{head("open", "open", 4, -4)}</g></g>'
    g += glow(64, 262, 24) + pearl(64, 262, 25, False) + arm([(150, 226), (118, 262), (90, 268)], 190, .95, tuft=80)
    return g
FLYVB = (-24, -6, 640, 400)
SLEEPVB = (-24, 84, 392, 308)
POSES = dict(hold=hold, hello=hello, think=think, read=read, write=write, listen=listen, seal=seal, sleep=sleep)
ALLVB = (-24, -4, 404, 400)

# ---------- the long dragon: only for finishing a level ----------
DEEP = dict(hdt='#43A0A3', mzt='#A3DAD2', mzb='#5FB0AF', b='#22707A', bl='#79C3BF', bm='#3C929A', bd='#16525F', bdd='#0D3843', g='#E3B65A', gl='#F8DE9E', gd='#B98330', belly='#F6E9CC', bline='#CFAE74')
def noble_head():
    g = f'<g class="mane">'
    m = ''
    for x, y, a, L, W, c, col in [(30, -40, -64, 74, 26, .5, 'gd'), (46, -26, -40, 92, 28, .6, 'gd'), (52, -4, -16, 100, 30, .6, 'gd'), (50, 18, 8, 92, 28, .6, 'gd'), (40, 40, 34, 74, 26, .5, 'gd'),
                              (38, -34, -52, 66, 21, .5, 'g'), (50, -14, -28, 82, 23, .6, 'g'), (52, 8, -3, 82, 23, .6, 'g'), (46, 30, 22, 70, 22, .5, 'g')]:
        m += lock(x, y, a, L, W, P[col], -c)
    g += mir(m) + '</g>' + antlers() + f'<g transform="scale(.86)">{ears(4)}</g>'
    g += lock(0, 78, 90, 60, 24, P['g'], .2) + mir(lock(12, 74, 74, 44, 17, P['gd'], -.4))
    g += '<path d="M0 -58C32 -58 54 -40 57 -10C58 6 50 18 42 30C36 44 32 58 22 70C14 78 -14 78 -22 70C-32 58 -36 44 -42 30C-50 18 -58 6 -57 -10C-54 -40 -32 -58 0 -58Z" fill="url(#hd@)"/>'
    g += mir(f'<path d="M57 -10C58 6 50 18 42 30C36 44 32 58 22 70C26 52 26 36 34 22C42 12 52 4 57 -10Z" fill="{P["bd"]}" opacity=".6"/>')
    g += f'<path d="M-9 -20C-6 4 -8 20 -14 30H14C8 20 6 4 9 -20C6 -26 -6 -26 -9 -20Z" fill="{P["bm"]}" opacity=".75"/>'
    g += ''.join(f'<path d="M-8 {y}Q0 {y+6} 8 {y}" fill="none" stroke="{P["bl"]}" stroke-width="2.4" stroke-linecap="round" opacity=".7"/>' for y in (-8, 3, 14))
    g += '<path d="M0 26C10 18 28 22 34 34C42 44 40 60 28 68C18 74 -18 74 -28 68C-40 60 -42 44 -34 34C-28 22 -10 18 0 26Z" fill="url(#mz@)"/>'
    g += mir(f'<path d="M10 40C10 32 20 30 25 37C20 35 15 36 14 42C13 44 10 43 10 40Z" fill="{P["bdd"]}"/><path d="M20 60L23.500 67L27 58Z" fill="#FFFDF6"/><path d="M34 52Q28 62 13 61Q5 61 0 56" fill="none" stroke="{P["bdd"]}" stroke-width="3.2" stroke-linecap="round"/>')
    e = f'<path d="M12 -6C18 -20 38 -22 48 -12C42 4 22 6 12 -6Z" fill="#FFF8E4"/><circle cx="30" cy="-8.500" r="8.600" fill="#E9A93A"/><circle cx="30" cy="-8.500" r="5" fill="{P["ink"]}"/><circle cx="33" cy="-11.500" r="2.200" fill="#fff"/><path d="M9 -7C16 -25 40 -27 51 -13C40 -16 22 -17 9 -7Z" fill="{P["bdd"]}"/>'
    g += mir(e)
    g += mir(strand([(10, -22), (30, -33), (56, -28), (84, -40), (104, -72)], 6.5, .8, '#FBF1DA') + strand([(16, -20), (36, -27), (58, -21), (80, -27)], 3.6, .6, P['g']))
    g += f'<path d="M0 -48C6 -40 8 -35 8 -31C8 -26 4.500 -23 0 -23C-4.500 -23 -8 -26 -8 -31C-8 -35 -6 -40 0 -48Z" fill="{P["red"]}"/>'
    w = strand([(30, 46), (60, 34), (92, 48), (112, 84), (146, 98), (170, 76)], 4.6, .7, P['g'])
    return g + mir(w)
def long_dragon(uid):
    keep = dict(P); P.update(DEEP)
    S = Spine([(250, 150), (238, 214), (156, 252), (92, 316), (142, 386), (258, 386), (346, 420), (352, 500), (262, 536), (166, 520), (108, 556)],
              [(0, 24), (.1, 29), (.35, 33), (.6, 29), (.86, 14), (1, 5)], 10)
    g = f'<circle cx="250" cy="150" r="128" fill="#E9785A" opacity=".6"/>'
    g += cloud(352, 268, 1.1) + cloud(66, 214, .8)
    g += arm([(116, 292), (70, 268), (42, 292)], 130, .85, w=11, col=P['bd'], tuft=250)
    e = S.p[-1]; 
    g += body(S, lambda t: -.6-.36*ease(.04, .16, t), lambda t: .6-.62*ease(.04, .16, t), (.1, .28), 1)
    # scale rows on the back
    for i in range(int(S.L/13)):
        t = .1+i*13/S.L
        if t > .9: break
        for k in ((.2, .72) if i % 2 else (.46,)):
            if S.w(t) < 13: continue
            (x, y), (tx, ty) = S.at(t); x, y = S.off(t, k); a = math.degrees(math.atan2(ty, tx)); q = S.w(t)/33
            g += f'<path d="M-5 -6.500Q6 0 -5 6.500" transform="translate({f(x)} {f(y)}) rotate({f(a)}) scale({f(q)})" fill="none" stroke="{P["bl"]}" stroke-width="2.200" stroke-linecap="round" opacity=".7"/>'
    n = int(S.L*.68/19)
    for i in range(n):
        t = .29+.68*i/n; (tx, ty) = S.at(t)[1]; x, y = S.off(t, .92); out = math.degrees(math.atan2(-tx, ty)); k = S.w(t)/33
        g += lock(x, y, out+28, 20*k+6, 16*k+4, P['g'] if i % 2 else P['gd'], -.35)
    g += arm([(262, 392), (300, 344), (336, 356)], 40, .95, w=12, tuft=250) + arm([(330, 516), (372, 544), (356, 574)], 110, .95, w=12, tuft=20) + arm([(228, 536), (222, 578), (190, 586)], 170, .85, w=11, tuft=20)
    g += '<g class="tail">' + tail(e[0]+8, e[1]-5, 146, .9) + '</g>'
    g += cloud(226, 470, .82, '#fff', '#E5D5B5') + cloud(70, 440, .9) + cloud(300, 610, 1.15) 
    g += arm([(214, 226), (150, 196), (112, 160)], -120, .95, w=12.5, tuft=100)
    g += f'<circle cx="92" cy="122" r="46" fill="url(#gw@)"/>' + pearl(92, 122, 22, False)
    g += f'<g class="hd" filter="url(#ds@)"><g transform="translate(262 148) scale(.94)">{noble_head()}</g></g>'
    out = wrap(g, (-10, -8, 460, 656), uid, title='Shiru as the long dragon, rising through the clouds with his pearl'); P.clear(); P.update(keep); return out

# ---------- the logo: flat shapes that stay clear at icon size ----------
COL = dict(b='#2FA08D', bl='#86D8C5', bd='#1C7566', g='#F3B94B', gd='#CF8E2B', an='#D9982F', line='#155A50', eye='#2A201B', hi='#fff', red='#B5432B', w='#1C7566')
def flat_head(c):
    """Shiru's face for small sizes: same features, a third of the shapes. c = colours."""
    g = ''
    m = lock(36, -36, -50, 50, 42, c['gd'], -.5) + lock(50, 6, 4, 62, 46, c['g'], -.55) + lock(42, 36, 34, 46, 40, c['g'], -.5)
    g += mir(m)
    a = strand([(20, -40), (32, -66), (32, -88), (44, -112)], 11, 7, c['an']) + f'<circle cx="44" cy="-112" r="7" fill="{c["an"]}"/>' + strand([(32, -70), (48, -82), (66, -84)], 8, 6, c['an']) + '<circle cx="66" cy="-84" r="6" fill="%s"/>' % c['an']
    g += mir(a)
    g += mir(f'<path d="M50 -24C72 -40 94 -46 116 -44C110 -32 104 -14 96 -4C82 -2 70 0 56 6Z" fill="{c["bd"]}"/>')
    g += lock(0, 58, 90, 34, 34, c['g'], 0)
    g += f'<path d="{SKULL}" fill="{c["b"]}"/>'
    g += f'<path d="{MUZZLE}" fill="{c["bl"]}"/>'
    g += mir(f'<ellipse cx="18" cy="20" rx="5.600" ry="4.600" fill="{c["line"]}"/>')
    g += f'<path d="M-32 38Q-20 48 0 48Q20 48 32 38" fill="none" stroke="{c["line"]}" stroke-width="6" stroke-linecap="round"/>'
    g += mir(f'<ellipse cx="29" cy="-7" rx="13" ry="15.500" fill="{c["eye"]}"/>') + f'<circle cx="33.500" cy="-13" r="5" fill="{c["hi"]}"/><circle cx="-24.500" cy="-13" r="5" fill="{c["hi"]}"/>'
    g += mir(f'<path d="M12 -34C15 -47 30 -52 45 -47C59 -43 71 -51 79 -68C88 -46 74 -26 54 -28C41 -29 28 -34 20 -28C15 -25 11 -28 12 -34Z" fill="{c["g"]}"/>')
    g += f'<path d="M0 -54C7 -44 9.500 -39 9.500 -34C9.500 -28 5 -24.500 0 -24.500C-5 -24.500 -9.500 -28 -9.500 -34C-9.500 -39 -7 -44 0 -54Z" fill="{c["red"]}"/>'
    g += mir(strand([(40, 28), (60, 21), (77, 32), (88, 50), (104, 53)], 6.5, 2.6, c['w']))
    return g
def shi(c=COL, belly='#FBEFD2'):
    """The letter し, written with a dragon."""
    S = Spine([(80, 62), (76, 98), (78, 130), (94, 157), (122, 163), (147, 146), (157, 116)], [(0, 17), (.25, 18.5), (.55, 18), (.8, 12), (1, 5.5)], 10)
    g = ''
    for t in (.5, .6, .7, .8, .89):
        (tx, ty) = S.at(t)[1]; x, y = S.off(t, -.8); o = math.degrees(math.atan2(tx, -ty)); g += lock(x, y, o-26, 13, 11, c['g'], .35)
    e = S.p[-1]
    g += ''.join(lock(e[0], e[1]+3, a, L, W, k, q) for a, L, W, k, q in [(-122, 27, 15, c['gd'], .5), (-38, 26, 15, c['gd'], -.5), (-80, 42, 20, c['g'], .2)])
    g += f'<path d="{S.band(-1, 1, n=26)}" fill="{c["b"]}"/>'
    if belly: g += f'<path d="{S.band(lambda t: -.42+.6*ease(.3, .6, t), lambda t: .42+.42*ease(.3, .6, t), 0, .95, n=24)}" fill="{belly}"/>'
    return g + f'<g transform="translate(80 66) scale(.46)">{flat_head(c)}</g>'
def mark():
    """The logo on a 200-unit square: Shiru as し around his red pearl."""
    return f'<g transform="translate(-6 0)"><circle cx="118" cy="120" r="12.5" fill="#C64A30"/>{shi()}</g>'
