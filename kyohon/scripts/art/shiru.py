# Shiru v2: detailed jade dragon, Bold and round style. Original design.
import math
C=dict(b='#2E9A88',bl='#63C2AE',bd='#1F7768',bdd='#185E52',belly='#F6E7C6',bline='#DDBF86',g='#EDB24A',gd='#C98D2C',ant='#E6B65C',antd='#B98532',eye='#F2BE45',ink='#1F1B18',blush='#F29C86')
def f(v): return f'{v:.1f}'
def bez(P,n):
  (x0,y0),(x1,y1),(x2,y2),(x3,y3)=P; out=[]
  for i in range(n+1):
    t=i/n;a=(1-t)**3;b_=3*(1-t)**2*t;c=3*(1-t)*t*t;d=t**3
    out.append((a*x0+b_*x1+c*x2+d*x3,a*y0+b_*y1+c*y2+d*y3))
  return out
def path_pts(segs,n=40):
  pts=[]
  for s in segs:
    p=bez(s,n); pts+= p if not pts else p[1:]
  return pts
def frames(pts):
  out=[];L=0;prev=None
  for i,p in enumerate(pts):
    a=pts[max(0,i-1)];b=pts[min(len(pts)-1,i+1)]
    dx,dy=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dy) or 1
    tx,ty=dx/l,dy/l
    if prev: L+=math.hypot(p[0]-prev[0],p[1]-prev[1])
    out.append((p,(tx,ty),(-ty,tx),L));prev=p
  return out
def off(fr,k): (x,y),_,(nx,ny),_=fr; return (x+nx*k,y+ny*k)
def poly(pts): return 'M'+' L'.join(f'{f(x)} {f(y)}' for x,y in pts)+'Z'
def taper(segs,w0,w1,ease=.7,n=40):
  fr=frames(path_pts(segs,n)); N=len(fr)
  W=[w1+(w0-w1)*(1-i/(N-1))**ease for i in range(N)]
  return fr,W
def ribbon(fr,W,a,b):  # band between offsets a*w and b*w
  return poly([off(fr[i],a*W[i]) for i in range(len(fr))]+[off(fr[i],b*W[i]) for i in reversed(range(len(fr)))])
def flame(x,y,ang,L,W,col,curl=.35):
  dx,dy=math.cos(ang),math.sin(ang);nx,ny=-dy,dx
  T=(x+dx*L+nx*L*curl*.4,y+dy*L+ny*L*curl*.4)
  a=(x+nx*W/2,y+ny*W/2);b=(x-nx*W/2,y-ny*W/2)
  c1=(x+dx*L*.55+nx*W*.75,y+dy*L*.55+ny*W*.75)
  c2=(x+dx*L*.6-nx*W*.1+nx*L*curl*.2,y+dy*L*.6-ny*W*.1+ny*L*curl*.2)
  return f'<path d="M{f(a[0])} {f(a[1])} Q{f(c1[0])} {f(c1[1])} {f(T[0])} {f(T[1])} Q{f(c2[0])} {f(c2[1])} {f(b[0])} {f(b[1])}Z" fill="{col}" stroke="{col}" stroke-width="3.5" stroke-linejoin="round"/>'
def strand(segs,w0,w1,col,cls=''):
  fr,W=taper(segs,w0,w1,1,24)
  return f'<path class="{cls}" d="{ribbon(fr,W,-1,1)}" fill="{col}"/>'
def foot(x,y,ang,col,s=1):
  # three toes (Japanese dragon) with cream claws
  g=''
  for k in (-1,0,1):
    a=ang+k*.55; tx,ty=x+math.cos(a)*7*s,y+math.sin(a)*7*s
    cx,cy=x+math.cos(a)*12.5*s,y+math.sin(a)*12.5*s
    g+=f'<path d="M{f(tx+math.cos(a+1.57)*3*s)} {f(ty+math.sin(a+1.57)*3*s)} Q{f(cx+math.cos(a+1.57)*2.5*s)} {f(cy+math.sin(a+1.57)*2.5*s)} {f(cx+math.cos(a)*1*s)} {f(cy+math.sin(a)*1*s)} L{f(tx-math.cos(a+1.57)*2*s)} {f(ty-math.sin(a+1.57)*2*s)}Z" fill="#FBF3DF"/>'
    g+=f'<circle cx="{f(tx)}" cy="{f(ty)}" r="{f(4.4*s)}" fill="{col}"/>'
  return g+f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(7*s)}" fill="{col}"/>'
def limb(x0,y0,x1,y1,x2,y2,fang,tuft_ang,w=11,col=None,tcol=None):
  col=col or C['b']; near=col==C['b']
  g=f'<circle cx="{x0}" cy="{y0}" r="{f(w*.72)}" fill="{col}"/>'
  if near: g+=''.join(f'<path d="M{f(x0+dx-3)} {f(y0+dy)} Q{f(x0+dx)} {f(y0+dy+4.500)} {f(x0+dx+3)} {f(y0+dy)}" stroke="{C["bl"]}" stroke-width="1.500" stroke-linecap="round" fill="none"/>' for dx,dy in [(-3,-4),(3,-1),(-2,3)])
  g+=f'<path d="M{x0} {y0} Q{x1} {y1} {x2} {y2}" stroke="{col}" stroke-width="{w}" stroke-linecap="round" fill="none"/>'
  g+=flame(x1,y1,tuft_ang,17,10,tcol or C['g'])+flame(x1,y1,tuft_ang+.5,12,7,tcol or C['gd'])+(flame(x1,y1,tuft_ang-.35,10,5,'#F6CF7A') if near else '')
  return g+foot(x2,y2,fang,col,1.12)
def pearl(x,y,r,uid,glow=True):
  g=f'<defs><radialGradient id="pg{uid}" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".5" stop-color="#F7EDD3"/><stop offset="1" stop-color="#DCC08A"/></radialGradient></defs>'
  if glow: g+=f'<circle class="sglow" cx="{x}" cy="{y}" r="{f(r*1.55)}" fill="#FFE6A3" opacity=".5"/>'
  g+=flame(x-r*.25,y-r*.55,-1.75,r*1.25,r*.9,'#F0BE55',.5)+flame(x+r*.3,y-r*.5,-1.35,r*.9,r*.6,'#F7D27A',-.4)
  if glow:
    for k,(dx,dy,sz) in enumerate([(-1.5,-1.1,.32),(1.45,-.9,.24),(1.2,1.25,.2)]):
      cx,cy,q=x+dx*r,y+dy*r,sz*r
      g+=f'<path class="stw" style="animation-delay:{k*.7}s" d="M{f(cx)} {f(cy-q)} Q{f(cx)} {f(cy)} {f(cx+q)} {f(cy)} Q{f(cx)} {f(cy)} {f(cx)} {f(cy+q)} Q{f(cx)} {f(cy)} {f(cx-q)} {f(cy)} Q{f(cx)} {f(cy)} {f(cx)} {f(cy-q)}Z" fill="#FFF3C4"/>'
  return g+f'<circle cx="{x}" cy="{y}" r="{r}" fill="url(#pg{uid})"/><ellipse cx="{f(x-r*.35)}" cy="{f(y-r*.35)}" rx="{f(r*.22)}" ry="{f(r*.14)}" fill="#FFF" opacity=".9" transform="rotate(-30 {f(x-r*.35)} {f(y-r*.35)})"/>'
def cloud(x,y,s,col='#FBF4E4',edge='#E7D6B4'):
  # Japanese scroll cloud
  return (f'<g transform="translate({x} {y}) scale({s})"><path d="M-60 10 Q-62 -8 -44 -8 Q-40 -26 -20 -22 Q-10 -38 10 -30 Q28 -36 34 -20 Q54 -22 56 -4 Q70 0 64 12Z" fill="{col}"/>'
          f'<path d="M-36 6 Q-38 -6 -26 -6 Q-18 -6 -20 2 M2 2 Q0 -14 14 -14 Q26 -14 24 -2 Q22 4 16 2" stroke="{edge}" stroke-width="3" fill="none" stroke-linecap="round"/></g>')
def head(eyes='calm',mouth='smile',uid=''):
  g=''
  # back mane, two layers
  for i,a in enumerate([2.05,2.6,3.15,3.7,4.25]):
    g+=flame(-14+math.cos(a)*16,-2+math.sin(a)*16,a+.3,32-abs(i-2)*3,26,C['g'],.55)
  for a in [2.35,2.9,3.45,4.0]:
    g+=flame(-14+math.cos(a)*14,-2+math.sin(a)*14,a+.35,20,16,C['gd'],.55)
  # antlers
  g+=f'<path d="M-8 -26 Q-16 -48 -30 -62 M-19 -46 Q-32 -46 -40 -54 M-24 -55 Q-24 -66 -20 -74" stroke="{C["antd"]}" stroke-width="8" stroke-linecap="round" fill="none"/>'
  g+=f'<path d="M10 -28 Q12 -50 4 -70 M10 -48 Q22 -52 28 -62 M7 -62 Q-2 -66 -6 -74" stroke="{C["ant"]}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M11 -34 Q12 -50 6 -64" stroke="#F6D693" stroke-width="2.4" stroke-linecap="round" fill="none"/>'
  # cheek frill
  g+=flame(-12,14,2.3,26,16,C['bl'],-.5)+flame(-8,20,1.95,22,13,C['b'],-.4)
  # skull + snout
  g+=f'<ellipse cx="0" cy="-2" rx="34" ry="31" fill="{C["b"]}"/>'
  g+=f'<path d="M10 -24 Q36 -30 58 -22 Q74 -18 74 -4 Q74 10 60 12 L20 14 Q6 6 10 -24Z" fill="{C["b"]}"/>'
  g+=f'<ellipse cx="-6" cy="-20" rx="18" ry="8" fill="{C["bl"]}" opacity=".55"/>'
  # nose pad + nostril
  g+=f'<ellipse cx="64" cy="-12" rx="13" ry="11" fill="{C["bd"]}"/><path d="M62 -15 Q68 -19 71 -13" stroke="{C["ink"]}" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".75"/>'
  # jaw
  op = mouth=='open'
  g+=f'<path d="M14 12 Q40 {24 if op else 18} 66 10 Q62 {32 if op else 26} 40 {34 if op else 28} Q20 {32 if op else 26} 14 12Z" fill="{C["belly"]}"/>'
  if op: g+=f'<path d="M22 13 Q44 24 64 11 Q56 24 42 25 Q28 24 22 13Z" fill="#9A3B2E"/><path d="M34 21 Q42 26 50 21 Q44 18 34 21Z" fill="#E77D6C"/>'
  g+=f'<path d="M14 10 Q40 {16 if op else 14} 66 8" stroke="{C["bdd"]}" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M14 10 Q10 6 12 2" stroke="{C["bdd"]}" stroke-width="2.6" stroke-linecap="round" fill="none"/>'
  g+=f'<path d="M58 9 L60 15 L63 9Z" fill="#FFFDF6"/>'
  g+=f'<ellipse cx="18" cy="16" rx="6" ry="3.6" fill="{C["blush"]}" opacity=".75"/>'
  # eye
  if eyes=='closed':
    g+=f'<path d="M14 -8 Q22 -1 31 -8" stroke="{C["ink"]}" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M30 -8 L34 -10" stroke="{C["ink"]}" stroke-width="2.4" stroke-linecap="round"/>'
  else:
    g+=f'<path d="M11 -8 Q22 -24 35 -10 Q24 4 11 -8Z" fill="#FFFDF6"/><circle cx="24" cy="-9" r="7.5" fill="{C["eye"]}"/><circle cx="25" cy="-9" r="4.4" fill="{C["ink"]}"/><circle cx="27.3" cy="-11.6" r="1.9" fill="#FFF"/>'
    lid = 'M10 -9 Q22 -26 36 -10 Q24 -14 10 -9Z' if eyes=='calm' else 'M10 -9 Q22 -26 36 -10 Q24 -20 10 -9Z'
    g+=f'<path class="sblink" d="{lid}" fill="{C["bd"]}"/>'
  # brow ridge + long trailing brow
  g+=f'<path d="M6 -22 Q22 -32 40 -20" stroke="{C["bdd"]}" stroke-width="6" stroke-linecap="round" fill="none"/>'
  g+=strand([((40,-22),(22,-38),(-2,-34),(-30,-46))],3.4,1,C['g'],'swh2')
  # beard
  g+=flame(30,28,1.75,26,14,C['g'],.4)+flame(22,26,1.95,20,11,C['gd'],.5)+flame(40,26,1.45,18,10,C['gd'],-.3)
  # whiskers (long, tapering)
  g+=strand([((66,0),(92,-2),(100,22),(126,14))],3.2,.7,C['gd'],'swh')
  g+=strand([((62,6),(80,24),(70,44),(92,56))],3.2,.7,C['gd'],'swh2')
  return g
CSS='''.sfloat{animation:sfl 4.4s ease-in-out infinite}
@keyframes sfl{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
.swh{animation:swh 3.4s ease-in-out infinite;transform-box:fill-box;transform-origin:100% 15%}
.swh2{animation:swhb 3.4s ease-in-out .6s infinite;transform-box:fill-box;transform-origin:100% 100%}
@keyframes swhb{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}
@keyframes swh{0%,100%{transform:rotate(0)}50%{transform:rotate(7deg)}}
.sblink{animation:sbl 5.2s infinite;transform-box:fill-box;transform-origin:50% 0%}
@keyframes sbl{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(2)}}
.sglow{animation:sgl 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes sgl{0%,100%{opacity:.45;transform:scale(1)}50%{opacity:.9;transform:scale(1.14)}}
.stail{animation:sta 3.8s ease-in-out infinite;transform-box:fill-box;transform-origin:100% 50%}
@keyframes sta{0%,100%{transform:rotate(0)}50%{transform:rotate(-10deg)}}
.swave{animation:swv 1.3s ease-in-out infinite;transform-box:fill-box;transform-origin:8% 100%}
@keyframes swv{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}
.szz{animation:szz 3s ease-in-out infinite}
@keyframes szz{0%{opacity:0;transform:translate(0,0)}30%{opacity:1}100%{opacity:0;transform:translate(8px,-14px)}}
.scloud{animation:scl 6s ease-in-out infinite}
.scloud2{animation:scl 8s ease-in-out infinite reverse}
@keyframes scl{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}
.stw{animation:stw 2.1s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes stw{0%,100%{transform:scale(.4);opacity:.3}50%{transform:scale(1);opacity:1}}
@media (prefers-reduced-motion:reduce){.scloud2,.stw,.sfloat,.swh,.swh2,.sblink,.sglow,.stail,.swave,.szz,.scloud{animation:none}}'''
SEGS=[((150,120),(150,156),(96,170),(104,212)),((104,212),(112,256),(222,262),(250,220)),((250,220),(268,192),(270,160),(292,150)),((292,150),(306,144),(312,128),(306,116))]
def body(uid):
  fr,W=taper(SEGS,27,5,.5,36); N=len(fr); g=''
  s=1  # belly side sign
  # dorsal spines (behind), on back side
  Lmax=fr[-1][3];step=13;nxt=10
  for i,(p,(tx,ty),(nx,ny),L) in enumerate(fr):
    if L>=nxt and L<Lmax-18:
      nxt+=step; w=W[i]; bx,by=p[0]+nx*w*.8,p[1]+ny*w*.8; hgt=6+w*.28
      ax,ay=bx+tx*6,by+ty*6; cx,cy=bx-tx*6,by-ty*6; px,py=bx+nx*hgt-tx*4,by+ny*hgt-ty*4
      g+=f'<path d="M{f(ax)} {f(ay)} Q{f(px+tx*2)} {f(py+ty*2)} {f(px)} {f(py)} Q{f(cx)} {f(cy-0)} {f(cx)} {f(cy)}Z" fill="{C["gd"]}" stroke="{C["gd"]}" stroke-width="2" stroke-linejoin="round"/>'
  g+=f'<path d="{ribbon(fr,W,-1,1)}" fill="{C["b"]}"/>'
  g+=f'<path d="{ribbon(fr,W,.55,1)}" fill="{C["bd"]}" opacity=".55"/>'
  g+=f'<path d="{ribbon(fr,W,-.08,-.9)}" fill="{C["belly"]}"/>'
  # belly plate lines
  nxt=6
  for i,(p,t_,n_,L) in enumerate(fr):
    if L>=nxt and L<Lmax-10:
      nxt+=7.5; a=off(fr[i],-.12*W[i]); b=off(fr[i],-.86*W[i])
      g+=f'<path d="M{f(a[0])} {f(a[1])} L{f(b[0])} {f(b[1])}" stroke="{C["bline"]}" stroke-width="1.6" stroke-linecap="round"/>'
  # scales: small arcs on the back half
  nxt=8;row=0
  for i,(p,(tx,ty),(nx,ny),L) in enumerate(fr):
    if L>=nxt and L<Lmax-16:
      nxt+=8;row^=1; k=(.5 if row else .22)*W[i]; cx,cy=p[0]+nx*k,p[1]+ny*k; r=2.2+W[i]*.07
      g+=f'<path d="M{f(cx-nx*r)} {f(cy-ny*r)} Q{f(cx-tx*r*1.6)} {f(cy-ty*r*1.6)} {f(cx+nx*r)} {f(cy+ny*r)}" stroke="{C["bl"]}" stroke-width="1.7" stroke-linecap="round" fill="none"/>'
  # tail tuft
  (tx_,ty_),_=fr[-1][0],0
  x,y=fr[-1][0]
  g+='<g class="stail">'+flame(x,y+4,-1.9,30,18,C['g'],.6)+flame(x,y+4,-1.2,26,15,C['g'],.5)+flame(x,y+4,-2.6,22,12,C['gd'],-.5)+'</g>'
  return g
def shiru(pose='hold',uid='a',anim=True,clouds=True):
  g=''
  if clouds: g+=f'<g class="scloud">{cloud(246,276,1.0)}{cloud(84,266,.75)}</g>'
  # back legs (far side, darker)
  g+=limb(226,236,244,256,248,272,1.4,.9,10,C['bd'],C['gd'])
  g+=limb(150,160,176,170,186,186,0.9,.3,9,C['bd'],C['gd'])
  g+=body(uid)
  # near back leg
  g+=limb(160,250,146,266,134,276,1.9,2.2,12)
  e='closed' if pose in ('think','sleep') else ('open' if pose in ('hello','seal') else 'calm')
  m='open' if pose in ('hello','seal') else 'smile'
  # head placed at neck top
  hs=1.18
  g+=f'<g transform="translate(146 78) scale({hs})">{head(e,m,uid)}</g>'
  # near front leg + prop
  if pose=='hold':
    g+=pearl(70,140,17,uid,anim)
    g+=limb(116,140,94,160,76,160,-2.2,2.6,12)
  elif pose=='think':
    g+=limb(116,140,96,152,82,160,-1.6,2.6,12)
    g+=pearl(78,118,15,uid,True)
  elif pose=='hello':
    g+=f'<g class="swave">{limb(118,136,96,120,86,96,-1.9,2.8,12)}</g>'
    g+=pearl(36,150,13,uid,anim)
  elif pose=='seal':
    g+=limb(116,140,94,146,82,150,-2.6,2.6,12)
    g+=f'<g transform="rotate(-8 62 140)"><rect x="38" y="114" width="50" height="50" rx="10" fill="#B5432B"/><rect x="43" y="119" width="40" height="40" rx="7" fill="none" stroke="#F6D9CC" stroke-width="1.8"/><text x="63" y="149" font-size="28" text-anchor="middle" font-family="BIZ UDPGothic,sans-serif" font-weight="700" fill="#FFF4EC">標</text></g>'
    g+=foot(82,150,-2.6,C['b'])
  elif pose=='sleep':
    g+=limb(116,140,100,156,86,164,-2.4,2.6,12)
    g+=pearl(64,166,13,uid,False)
    g+=f'<text class="szz" x="232" y="40" font-size="24" font-weight="700" fill="{C["bd"]}" font-family="Lexend,sans-serif">z</text><text class="szz" style="animation-delay:1.3s" x="250" y="20" font-size="16" font-weight="700" fill="{C["bd"]}" font-family="Lexend,sans-serif">z</text>'
  return f'<g class="{"sfloat" if anim else ""}">{g}</g>'
def ssvg(pose='hold',h=300,uid='a',anim=True,clouds=True,vb='0 -26 336 318',headonly=False):
  inner = f'<g transform="translate(76 76)">{head("calm","smile",uid)}</g>' if headonly else shiru(pose,uid,anim,clouds)
  if headonly: vb='-4 -8 214 168'
  return f'<svg viewBox="{vb}" height="{h}" role="img" aria-label="Shiru the dragon"><style>{CSS}</style><defs><filter id="ssh{uid}" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2.4" stdDeviation="1.6" flood-color="#3A2614" flood-opacity=".3"/></filter></defs><g filter="url(#ssh{uid})">{inner}</g></svg>'

# ---- v3: facing the reader ----
def side(g): return g+f'<g transform="scale(-1 1)">{g}</g>'
def headF(eyes='calm',mouth='smile',uid=''):
  g=''
  # mane halo behind (left half mirrored)
  m1=''.join(flame(math.cos(a)*26,-6+math.sin(a)*24,a+.2,30+(6 if i in (1,2) else 0),26,C['g'],.5) for i,a in enumerate([-1.75,-2.25,-2.75,-3.25,-3.75]))
  m2=''.join(flame(math.cos(a)*24,-6+math.sin(a)*22,a+.25,18,16,C['gd'],.5) for a in [-2.0,-2.5,-3.0,-3.5])
  m3=''.join(flame(math.cos(a)*24,-6+math.sin(a)*22,a+.15,12,8,'#F6CF7A',.4) for a in [-1.9,-2.4,-2.95,-3.45])
  g+=side(m1)+side(m2)+side(m3)
  # antlers
  ant=(f'<path d="M-18 -34 Q-26 -56 -42 -70 M-28 -54 Q-42 -54 -50 -62 M-34 -62 Q-34 -74 -30 -82" stroke="{C["antd"]}" stroke-width="8.5" stroke-linecap="round" fill="none"/>'
       f'<path d="M-19 -40 Q-26 -56 -38 -67" stroke="{C["ant"]}" stroke-width="3" stroke-linecap="round" fill="none"/>')
  g+=side(ant)
  # ear fins + cheek frills
  g+=side(flame(-38,-8,3.4,20,13,C['bd'],.3)+flame(-36,12,2.85,20,12,C['bl'],-.4)+flame(-32,18,2.5,16,10,C['b'],-.4))
  # head
  g+=f'<ellipse cx="0" cy="-4" rx="44" ry="38" fill="{C["b"]}"/>'
  g+=side(f'<path d="M-44 -4 Q-44 24 -26 34 Q-38 14 -36 -10Z" fill="{C["bd"]}" opacity=".5"/>')
  g+=f'<ellipse cx="0" cy="-26" rx="24" ry="11" fill="{C["bl"]}" opacity=".55"/>'
  # forehead mark (small pearl flame)
  g+=f'<path d="M0 -42 Q6 -34 4 -30 Q0 -26 -4 -30 Q-6 -34 0 -42Z" fill="{C["g"]}"/>'
  g+='<ellipse cx="-1" cy="-37" rx="1.3" ry="2.2" fill="#FFF3C4"/>'
  # scales on cheeks and brow, pores on the muzzle
  g+=side(''.join(f'<path d="M{x-3.500} {y} Q{x} {y+5} {x+3.500} {y}" stroke="{C["bl"]}" stroke-width="1.600" stroke-linecap="round" fill="none"/>' for x,y in [(-6,-21),(0,-15),(-41,-3),(-38,22)]))
  # jaw / mouth
  op=mouth=='open'
  g+=f'<ellipse cx="0" cy="{41 if op else 38}" rx="22" ry="{12 if op else 8}" fill="{C["belly"]}"/>'
  if op: g+=f'<path d="M-15 34 Q0 54 15 34Z" fill="#9A3B2E"/><path d="M-8 45 Q0 50 8 45 Q0 41 -8 45Z" fill="#E77D6C"/>'
  # muzzle coming toward the viewer
  g+=f'<ellipse cx="0" cy="18" rx="31" ry="19" fill="{C["bl"]}"/>'
  g+=f'<ellipse cx="0" cy="11" rx="20" ry="7" fill="#8FD6C6" opacity=".7"/>'
  g+=f'<path d="M-20 {34 if op else 35} Q0 {38 if op else 47} 20 {34 if op else 35}" stroke="{C["bdd"]}" stroke-width="2.6" stroke-linecap="round" fill="none"/>'
  g+=side(f'<path d="M-20 35 Q-25 34 -25 30" stroke="{C["bdd"]}" stroke-width="2.4" stroke-linecap="round" fill="none"/><path d="M-11 {35 if op else 37} L-9 {41 if op else 41} L-6 {35 if op else 37}Z" fill="#FFFDF6"/>')
  # nose + nostrils
  g+=f'<ellipse cx="0" cy="17" rx="15" ry="8" fill="{C["bd"]}"/>'
  g+=side('<path d="M-9 18 Q-7 13 -3 15" stroke="#173F38" stroke-width="2.4" stroke-linecap="round" fill="none"/>')
  g+=f'<ellipse cx="-4" cy="13" rx="5" ry="1.8" fill="#9BD9CB" opacity=".8"/>'
  g+=side(''.join(f'<circle cx="{x}" cy="{y}" r="1.1" fill="{C["bd"]}"/>' for x,y in [(-22,22),(-25,26),(-20,27)]))
  # eyes
  if eyes=='closed':
    g+=side(f'<path d="M-30 -10 Q-21 -3 -12 -10" stroke="{C["ink"]}" stroke-width="3.2" stroke-linecap="round" fill="none"/>')
  else:
    lid='M-33 -11 Q-21 -28 -9 -11 Q-21 -21 -33 -11Z' if eyes=='calm' else 'M-33 -11 Q-21 -28 -9 -11 Q-21 -22 -33 -11Z'
    eye=(f'<path d="M-32 -10 Q-21 -26 -10 -10 Q-21 2 -32 -10Z" fill="#FFFDF6"/><circle cx="-20" cy="-10" r="7.2" fill="{C["eye"]}" stroke="{C["gd"]}" stroke-width="1.2"/><path d="M-25.500 -8 A6 6 0 0 0 -15 -6" stroke="#FBDD8A" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="-19.5" cy="-9.5" r="4.3" fill="{C["ink"]}"/><circle cx="-17.4" cy="-12.2" r="1.8" fill="#FFF"/>'
         f'<path class="sblink" d="{lid}" fill="{C["bd"]}"/>')
    g+=eye+f'<g transform="scale(-1 1)">{eye.replace("cx=\"-17.4\"","cx=\"-21.6\"")}</g>'
  g+=f'<ellipse cx="-34" cy="6" rx="6" ry="3.6" fill="{C["blush"]}" opacity=".75"/><ellipse cx="34" cy="6" rx="6" ry="3.6" fill="{C["blush"]}" opacity=".75"/>'
  # brow ridges + long brows
  g+=side(f'<path d="M-33 -30 Q-23 -38 -12 -33" stroke="{C["bd"]}" stroke-width="4" stroke-linecap="round" fill="none"/>')
  g+=strand([((-33,-31),(-50,-42),(-62,-34),(-80,-46))],3.4,1,C['g'],'swh2')+f'<g transform="scale(-1 1)">{strand([((-33,-31),(-50,-42),(-62,-34),(-80,-46))],3.4,1,C["g"],"swh2r")}</g>'
  # beard
  g+=flame(0,50,1.57,20,13,C['g'],.3)+flame(-7,48,1.9,15,9,C['gd'],.4)+flame(7,48,1.24,15,9,C['gd'],-.4)
  # whiskers
  wk=[((-28,19),(-50,12),(-60,32),(-84,18))]
  g+=strand(wk,3.2,.7,C['gd'],'swh')+f'<g transform="scale(-1 1)">{strand(wk,3.2,.7,C["gd"],"swhr")}</g>'
  return g
CSS+='''
.swhr{animation:swh 3.4s ease-in-out .2s infinite;transform-box:fill-box;transform-origin:100% 15%}
.swh2r{animation:swhb 3.4s ease-in-out .8s infinite;transform-box:fill-box;transform-origin:100% 100%}
@media (prefers-reduced-motion:reduce){.swhr,.swh2r{animation:none}}'''
SEGSF=[((170,126),(168,160),(112,160),(108,196)),((108,196),(104,240),(190,256),(240,236)),((240,236),(292,216),(294,170),(252,158)),((252,158),(206,146),(140,140),(86,142)),((86,142),(64,143),(48,156),(28,150))]
def bodyF(uid):
  fr,W=taper(SEGSF,27,5,.5,36); N=len(fr); s0=36*3   # s0: where the body turns away and goes behind
  Lmax=fr[-1][3]
  def marks(i0,i1,step,first):  # evenly spaced along the WHOLE body, so pieces line up
    out=[];k=0
    for i in range(1,N):
      while fr[i][3]>=first+k*step:
        if i0<=i<i1: out.append((i,k))
        k+=1
    return out
  def deco(i0,i1):
    g=''
    for i,k in marks(i0,i1,13,10):
      p,(tx,ty),(nx,ny),L=fr[i]
      if L>Lmax-18: continue
      w=W[i]; bx,by=p[0]+nx*w*.8,p[1]+ny*w*.8; hgt=6+w*.28
      def sp(sc,col):
        ax,ay=bx+tx*6*sc,by+ty*6*sc; cx,cy=bx-tx*6*sc,by-ty*6*sc; px,py=bx+nx*(w*.18+hgt*sc*.8)-tx*4*sc,by+ny*(w*.18+hgt*sc*.8)-ty*4*sc
        return f'<path d="M{f(ax)} {f(ay)} Q{f(px+tx*2)} {f(py+ty*2)} {f(px)} {f(py)} Q{f(cx)} {f(cy)} {f(cx)} {f(cy)}Z" fill="{col}" stroke="{col}" stroke-width="2" stroke-linejoin="round"/>'
      g+=sp(1,C['gd'])+sp(.55,C['g'])
    sl=fr[i0:i1];Wl=W[i0:i1]
    g+=f'<path d="{ribbon(sl,Wl,-1,1)}" fill="{C["b"]}"/>'
    g+=f'<path d="{ribbon(sl,Wl,.6,1)}" fill="{C["bd"]}" opacity=".55"/>'
    g+=f'<path d="{ribbon(sl,Wl,-.02,.1)}" fill="{C["bl"]}" opacity=".45"/>'
    g+=f'<path d="{ribbon(sl,Wl,-.08,-.9)}" fill="{C["belly"]}"/>'
    g+=f'<path d="{ribbon(sl,Wl,-.55,-.9)}" fill="#FCF3DE"/>'
    g+=f'<path d="{ribbon(sl,Wl,-.02,-.1)}" fill="{C["bdd"]}" opacity=".45"/>'
    for i,k in marks(i0,i1,7.5,5):
      if fr[i][3]>Lmax-10: continue
      a_=off(fr[i],-.13*W[i]); b_=off(fr[i],-.87*W[i]); m_=off(fr[i],-.5*W[i]); tx,ty=fr[i][1]
      g+=f'<path d="M{f(a_[0])} {f(a_[1])} Q{f(m_[0]-tx*2.2)} {f(m_[1]-ty*2.2)} {f(b_[0])} {f(b_[1])}" stroke="{C["bline"]}" stroke-width="1.6" stroke-linecap="round" fill="none"/>'
    for i,k in marks(i0,i1,6.5,4):
      p,(tx,ty),(nx,ny),L=fr[i]
      if L>Lmax-14: continue
      for row,kk in enumerate((.2,.42,.64)):
        if (k+row)%2: continue
        q=kk*W[i]; cx,cy=p[0]+nx*q,p[1]+ny*q; r=2+W[i]*.085
        g+=f'<path d="M{f(cx-nx*r)} {f(cy-ny*r)} Q{f(cx-tx*r*1.7)} {f(cy-ty*r*1.7)} {f(cx+nx*r)} {f(cy+ny*r)}" stroke="{C["bl"] if row<2 else "#4DAE9B"}" stroke-width="1.6" stroke-linecap="round" fill="none"/>'
    return g
  back=deco(s0-3,N)
  # the far part gets gradually darker, no hard edge
  for j in range(6):
    i0=s0+4+j*5
    if i0<N-2: back+=f'<path d="{ribbon(fr[i0:],W[i0:],-1,1)}" fill="#0E3A33" opacity=".045"/>'
  x,y=fr[-1][0]
  back+=f'<g class="stail" style="transform-box:view-box;transform-origin:{f(x)}px {f(y)}px">'+flame(x+6,y,3.25,36,22,C['gd'],.5)+flame(x+5,y,2.6,28,16,C['g'],.5)+flame(x+5,y,3.9,26,14,C['g'],-.5)+flame(x+4,y,3.2,22,11,'#F6CF7A',.4)+'</g>'
  # soft shadow the neck drops on what is behind it
  nk=fr[4:30];nw=W[4:30]
  shadow=f'<g transform="translate(0 5)" filter="url(#sbl{uid})"><path d="{ribbon(nk,nw,-1,1)}" fill="#0B2E28" opacity=".38"/></g>'
  front=deco(0,s0+1)
  return back+shadow,front
def shiruF(pose='hold',uid='a',anim=True,clouds=True):
  g=''
  if clouds: g+=f'<g class="scloud2">{cloud(176,278,1.15,"#F3E8CF","#E0CDA6")}</g><g class="scloud">{cloud(254,284,1.0)}{cloud(86,276,.8)}</g>'
  back,front=bodyF(uid)
  g+=back
  # far back leg (right, behind)
  g+=limb(250,236,268,256,270,272,1.4,.6,11,C['bd'],C['gd'])
  g+=front
  # near back leg (left front)
  g+=limb(132,246,122,264,114,278,1.9,2.4,12)
  # neck shadow under head
  g+=f'<ellipse cx="170" cy="134" rx="26" ry="8" fill="{C["bdd"]}" opacity=".45"/>'
  e='closed' if pose in ('think','sleep') else ('open' if pose in ('hello','seal') else 'calm')
  m='open' if pose in ('hello','seal') else 'smile'
  # right front arm (viewer's right)
  if pose!='hello':
    g+=limb(196,156,220,170,228,186,1.1,.3,12)
  g+=f'<g transform="translate(170 76) scale(1.2)">{headF(e,m,uid)}</g>'
  if pose=='hello':
    g+=f'<g class="swave">{limb(206,152,252,142,262,92,-1.5,.2,12)}</g>'
  # left front arm + prop
  if pose=='hold':
    g+=pearl(104,176,17,uid,anim)+limb(146,156,122,176,104,190,-1.6,2.8,12)
  elif pose=='think':
    g+=limb(146,156,124,176,108,184,-2.0,2.8,12)+pearl(100,158,14,uid,True)
  elif pose=='hello':
    g+=pearl(100,190,13,uid,anim)+limb(146,156,124,176,108,196,-1.6,2.8,12)
  elif pose=='seal':
    g+=f'<g transform="rotate(-6 100 178)"><rect x="76" y="152" width="50" height="50" rx="10" fill="#B5432B"/><rect x="81" y="157" width="40" height="40" rx="7" fill="none" stroke="#F6D9CC" stroke-width="1.8"/><text x="101" y="187" font-size="28" text-anchor="middle" font-family="BIZ UDPGothic,sans-serif" font-weight="700" fill="#FFF4EC">標</text></g>'
    g+=limb(146,156,128,176,118,190,-1.6,2.8,12)
  elif pose=='sleep':
    g+=pearl(110,200,13,uid,False)+limb(146,156,124,178,112,196,-1.9,2.8,12)
    g+=f'<text class="szz" x="236" y="26" font-size="24" font-weight="700" fill="{C["bd"]}" font-family="Lexend,sans-serif">z</text><text class="szz" style="animation-delay:1.3s" x="254" y="8" font-size="16" font-weight="700" fill="{C["bd"]}" font-family="Lexend,sans-serif">z</text>'
  return f'<g class="{"sfloat" if anim else ""}">{g}</g>'
def ssvg(pose='hold',h=300,uid='a',anim=True,clouds=True,vb='-10 -30 350 330',headonly=False):
  inner = f'<g transform="translate(110 96)">{headF("calm","smile",uid)}</g>' if headonly else shiruF(pose,uid,anim,clouds)
  if headonly: vb='0 -4 220 176'
  return f'<svg viewBox="{vb}" height="{h}" role="img" aria-label="Shiru the dragon"><style>{CSS}</style><defs><filter id="ssh{uid}" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="2.4" stdDeviation="1.6" flood-color="#3A2614" flood-opacity=".3"/></filter><filter id="sbl{uid}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter></defs><g filter="url(#ssh{uid})">{inner}</g></svg>'

# ---- v4: real hands, feet, grip, and a proper blink ----
CLAW='#FBF3DF';CLAWE='#D9C394';PAD='#F6E7C6'
def _claw(tx,ty,dx,dy,s=1):
  nx,ny=-dy,dx
  bl=(tx+nx*2.7*s,ty+ny*2.7*s);br=(tx-nx*2.7*s,ty-ny*2.7*s)
  pt=(tx+dx*6*s-nx*1.6*s,ty+dy*6*s-ny*1.6*s)
  c1=(tx+dx*4.2*s+nx*1.8*s,ty+dy*4.2*s+ny*1.8*s)
  return f'<path d="M{f(bl[0])} {f(bl[1])} Q{f(c1[0])} {f(c1[1])} {f(pt[0])} {f(pt[1])} Q{f(tx+dx*1.6*s)} {f(ty+dy*1.6*s)} {f(br[0])} {f(br[1])}Z" fill="{CLAW}" stroke="{CLAWE}" stroke-width=".8" stroke-linejoin="round"/>'
def _finger(p0,c,p1,w,col,s=1):
  # tapered finger with a knuckle crease and a claw that follows the finger's last direction
  dx,dy=p1[0]-c[0],p1[1]-c[1];l=math.hypot(dx,dy) or 1;dx,dy=dx/l,dy/l
  g=f'<path d="M{f(p0[0])} {f(p0[1])} Q{f(c[0])} {f(c[1])} {f(p1[0])} {f(p1[1])}" stroke="{col}" stroke-width="{f(w)}" stroke-linecap="round" fill="none"/>'
  g+=_claw(p1[0]+dx*w*.3,p1[1]+dy*w*.3,dx,dy,s)
  mx,my=(p0[0]+2*c[0]+p1[0])/4,(p0[1]+2*c[1]+p1[1])/4
  g+=f'<path d="M{f(mx-dy*w*.35)} {f(my+dx*w*.35)} L{f(mx+dy*w*.35)} {f(my-dx*w*.35)}" stroke="{C["bd"]}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>'
  return g
def hand(x,y,rot,mode='open',col=None,s=1):
  """Local coords: wrist at (0,8), palm centre (0,0), fingers point up (-y). rot in degrees."""
  col=col or C['b'];g=''
  if mode=='open':      # palm facing you, fingers spread: waving or offering
    F=[((-6,-4),(-10,-11),(-12,-17)),((0,-6),(0,-13),(0,-19)),((6,-4),(10,-11),(12,-17))]
    g+=f'<ellipse cx="0" cy="0" rx="10" ry="9" fill="{col}"/>'
    for a,b,c in F: g+=_finger(a,b,c,6.4,col,s)
    g+=f'<ellipse cx="0" cy="1" rx="6" ry="5" fill="{PAD}"/>'+''.join(f'<circle cx="{c[0]*.86}" cy="{c[1]*.86}" r="2" fill="{PAD}"/>' for a,b,c in F)
    g+=f'<path d="M8 4 Q14 2 15 -4" stroke="{col}" stroke-width="5.6" stroke-linecap="round" fill="none"/>'+_claw(15.6,-5.6,.3,-1,s*.8)
  elif mode=='cup':     # back of hand toward you, three fingers curl up around something
    g+=f'<ellipse cx="0" cy="0" rx="12.500" ry="9.500" fill="{col}"/>'
    F=[((-10,-2),(-20,-12),(-13,-23)),((0,-5),(0,-11),(1.500,-15)),((10,-2),(20,-12),(13,-23))]
    for a,b,c in F: g+=_finger(a,b,c,8,col,s)
    g+=''.join(f'<path d="M{x_-2.500} {y_} Q{x_} {y_+3.500} {x_+2.500} {y_}" stroke="{C["bl"]}" stroke-width="1.300" stroke-linecap="round" fill="none"/>' for x_,y_ in [(-5,2),(4,3)])
  elif mode=='rest':    # relaxed, fingers draped down
    g+=f'<ellipse cx="0" cy="0" rx="10" ry="8" fill="{col}"/>'
    F=[((-6,2),(-9,8),(-9,14)),((0,3),(0,9),(1,15)),((6,2),(9,8),(10,13))]
    for a,b,c in F: g+=_finger(a,b,c,6.2,col,s)
  elif mode=='foot':    # planted foot: ankle, three toes fanning toward you, claws resting on the cloud
    g+=f'<ellipse cx="0" cy="-5" rx="11" ry="9" fill="{col}"/>'
    for x_,r_ in ((-10,-14),(0,0),(10,14)):
      g+=f'<ellipse cx="{x_}" cy="2.500" rx="5.800" ry="7" fill="{col}" transform="rotate({r_} {x_} 2.500)"/>'
      g+=_claw(x_+r_*.08,9,r_*.012,1,s*.9)
    g+=f'<path d="M-6 -9 Q0 -12 6 -9" stroke="{C["bl"]}" stroke-width="1.400" stroke-linecap="round" fill="none" opacity=".8"/>'
    g+=f'<path d="M-5 -1 L-5 4 M5 -1 L5 4" stroke="{C["bd"]}" stroke-width="1.200" stroke-linecap="round" opacity=".5"/>'
  return f'<g transform="translate({f(x)} {f(y)}) rotate({rot}) scale({s})">{g}</g>'
def arm(sh,el,wr,w0=15,w1=9,col=None,tuft=None,tcol=None):
  """Tapered arm from shoulder to wrist through elbow, with a gold tuft behind the elbow."""
  col=col or C['b'];near=col==C['b']
  P0,P1,P2=sh,el,wr
  segs=[(P0,(P0[0]+(P1[0]-P0[0])*.66,P0[1]+(P1[1]-P0[1])*.66),(P2[0]+(P1[0]-P2[0])*.66,P2[1]+(P1[1]-P2[1])*.66),P2)]
  fr,W=taper(segs,w0/2,w1/2,1,20)
  g=''
  if tuft is not None:
    g+=flame(el[0],el[1],tuft,15,10,tcol or C['g'],.4)+flame(el[0],el[1],tuft+.45,11,7,tcol or C['gd'],.4)
  g+=f'<circle cx="{sh[0]}" cy="{sh[1]}" r="{f(w0*.55)}" fill="{col}"/>'
  g+=f'<path d="{ribbon(fr,W,-1,1)}" fill="{col}"/>'
  if near:
    g+=f'<path d="{ribbon(fr,W,.45,1)}" fill="{C["bd"]}" opacity=".4"/>'
    for i in range(3,len(fr)-3,4):
      (px,py),(tx,ty),(nx,ny),L=fr[i];r=2.2
      g+=f'<path d="M{f(px-nx*r)} {f(py-ny*r)} Q{f(px-tx*r*1.6)} {f(py-ty*r*1.6)} {f(px+nx*r)} {f(py+ny*r)}" stroke="{C["bl"]}" stroke-width="1.4" stroke-linecap="round" fill="none"/>'
  return g
def leg(hip,knee,ank,rot=0,col=None,tcol=None):
  col=col or C['b']
  return arm(hip,knee,ank,18,11,col,tuft=math.atan2(knee[1]-hip[1],knee[0]-hip[0])+2.6,tcol=tcol)+hand(ank[0],ank[1]+6,rot,'foot',col,1.0)
CSS+='''
.sbk{animation:sbk 5.2s infinite;transform-box:fill-box;transform-origin:50% 55%}
@keyframes sbk{0%,93%,100%{transform:scaleY(1)}95.5%{transform:scaleY(.02)}97%{transform:scaleY(1)}}
.sbk2{animation-delay:.04s}
.sbkl{animation:sbkl 5.2s infinite;opacity:0}
@keyframes sbkl{0%,94.2%{opacity:0}94.8%,96.4%{opacity:1}97%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){.sbk,.sbkl{animation:none}}'''
_oldheadF=headF
def headF(eyes='calm',mouth='smile',uid=''):
  g=_oldheadF(eyes,mouth,uid)
  if eyes=='closed': return g
  # make the whole eye (white, iris, lid) close to a line and reopen: a real blink
  import re
  g=g.replace('<path class="sblink" ','<path ')
  i=g.index('<path d="M-32 -10 Q-21 -26');j=g.index('</g>',g.index('<g transform="scale(-1 1)"><path d="M-32 -10'))+4
  eyes_=g[i:j]
  k=eyes_.index('<g transform="scale(-1 1)">')
  left,right=eyes_[:k],eyes_[k+len('<g transform="scale(-1 1)">'):-4]
  ln=f'<path class="sbkl" d="M-31 -10 Q-21 -5 -11 -10" stroke="{C["ink"]}" stroke-width="3" stroke-linecap="round" fill="none"/>'
  new=f'<g class="sbk">{left}</g><g transform="scale(-1 1)"><g class="sbk sbk2">{right}</g></g>'+ln+f'<g transform="scale(-1 1)">{ln}</g>'
  return g[:i]+new+g[j:]
def shiruF(pose='hold',uid='a',anim=True,clouds=True):
  g=''
  if clouds: g+=f'<g class="scloud2">{cloud(176,278,1.15,"#F3E8CF","#E0CDA6")}</g><g class="scloud">{cloud(254,284,1.0)}{cloud(86,276,.8)}</g>'
  back,front=bodyF(uid)
  g+=back
  g+=leg((250,232),(266,250),(268,266),-8,C['bd'],C['gd'])
  g+=front
  g+=leg((134,242),(122,258),(116,270),6)
  g+=f'<ellipse cx="170" cy="134" rx="26" ry="8" fill="{C["bdd"]}" opacity=".45"/>'
  e='closed' if pose in ('think','sleep') else ('open' if pose in ('hello','seal') else 'calm')
  m='open' if pose in ('hello','seal') else 'smile'
  if pose!='hello':   # viewer's right arm rests on the coil
    g+=arm((182,150),(204,168),(212,182),tuft=-.6)+hand(214,190,-20,'rest')
  g+=f'<g transform="translate(170 76) scale(1.2)">{headF(e,m,uid)}</g>'
  if pose=='hello':
    g+=f'<g class="swave" style="transform-box:view-box;transform-origin:182px 150px">{arm((182,150),(222,148),(238,120),tuft=.5)}{hand(240,110,12,"open")}</g>'
  sh=(148,154)
  if pose=='hold':      # pearl sits in a cupped hand, fingers wrap its lower front
    g+=pearl(106,168,17,uid,anim)
    g+=arm(sh,(126,196),(112,196),tuft=2.0)+hand(106,188,-4,'cup',s=1.12)
  elif pose=='think':   # pearl floats just above an open palm
    g+=arm(sh,(128,188),(112,186),tuft=2.0)+hand(108,182,-6,'open')
    g+=pearl(108,148,14,uid,True)
  elif pose=='hello':
    g+=pearl(106,170,15,uid,anim)+arm(sh,(126,196),(112,194),tuft=2.0)+hand(106,188,-4,'cup',s=1.02)
  elif pose=='seal':    # holds the seal up by its bottom edge, fingers over the front
    g+=arm(sh,(128,190),(112,188),tuft=2.0)
    g+=f'<g transform="rotate(-6 104 156)"><rect x="80" y="130" width="50" height="50" rx="10" fill="#B5432B"/><rect x="85" y="135" width="40" height="40" rx="7" fill="none" stroke="#F6D9CC" stroke-width="1.8"/><text x="105" y="165" font-size="28" text-anchor="middle" font-family="BIZ UDPGothic,sans-serif" font-weight="700" fill="#FFF4EC">標</text></g>'
    g+=hand(106,184,-6,'cup',s=1.05)
  elif pose=='sleep':   # hand rests over the pearl in his lap
    g+=pearl(108,196,13,uid,False)+arm(sh,(130,186),(118,190),tuft=2.0)+hand(114,194,30,'rest')
    g+=f'<text class="szz" x="236" y="26" font-size="24" font-weight="700" fill="{C["bd"]}" font-family="Lexend,sans-serif">z</text><text class="szz" style="animation-delay:1.3s" x="254" y="8" font-size="16" font-weight="700" fill="{C["bd"]}" font-family="Lexend,sans-serif">z</text>'
  return f'<g class="{"sfloat" if anim else ""}">{g}</g>'
