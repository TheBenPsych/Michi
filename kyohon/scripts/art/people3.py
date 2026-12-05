# Bold rounded cast v3 (original): big round heads, capsule bodies, flat colour + darker shade, no dark outline. 120x200 box.
def shade(hexc,f=.82):
  h=hexc.lstrip('#'); r,g,b=[int(h[i:i+2],16) for i in (0,2,4)]
  return '#%02X%02X%02X'%(int(r*f),int(g*f),int(b*f))
P3={
'mika':dict(skin='#F6CDA8',hair='#3A2A22',top='#E2553C',bot='#2F3E66',shoe='#7A4A2E',hs='bob',acc='bag'),
'kenji':dict(skin='#E9B98E',hair='#26201C',top='#3F6FD8',bot='#8D96A6',shoe='#D8D3CA',hs='spike',acc='cam'),
'aya':dict(skin='#F7D3B4',hair='#6A3E28',top='#58B368',bot='#E2C48E',shoe='#5A3A2A',hs='pony',acc=''),
'kato':dict(skin='#ECC29B',hair='#8C857A',top='#9A6B45',bot='#3C3F4C',shoe='#2B2520',hs='part',acc='glasses'),
'sato':dict(skin='#E4B48A',hair='#D6D0C4',top='#D2A64F',bot='#7A5638',shoe='#3A2A22',hs='bald',acc='mous'),
'yoko':dict(skin='#F2C7A0',hair='#4A3328',top='#C77A9A',bot='#6B5F52',shoe='#5A3A2A',hs='bun',acc=''),
'yuta':dict(skin='#F6CDA8',hair='#2B2520',top='#F2B33D',bot='#3F6FD8',shoe='#E2553C',hs='spike',acc=''),
'lin':dict(skin='#F3D0AE',hair='#1F1B18',top='#7C6BC4',bot='#3C3F4C',shoe='#F4F1EA',hs='long',acc=''),
'tanaka':dict(skin='#EBC29C',hair='#6A3E28',top='#C95F3C',bot='#4A4A55',shoe='#2B2520',hs='bob',acc='apron'),
'mori':dict(skin='#E6BB92',hair='#3A3A3A',top='#8FB6D9',bot='#3C3F4C',shoe='#2B2520',hs='part',acc='coat',glasses=False),
'ishida':dict(skin='#E4B88E',hair='#2B2520',top='#3A4258',bot='#3A4258',shoe='#1F1B18',hs='part',acc='suit'),
'haruka':dict(skin='#F4CFAE',hair='#7A4A2E',top='#E8E2D6',bot='#34405A',shoe='#2B2520',hs='long',acc='lanyard'),
'fumi':dict(skin='#E9BE98',hair='#E4DED4',top='#5E7FA8',bot='#5E7FA8',shoe='#8A3A2A',hs='bun',acc='kimono'),
'ryo':dict(skin='#DFA97C',hair='#C26A2E',top='#E2553C',bot='#2F3E66',shoe='#F4F1EA',hs='spike',acc=''),
'shimizu':dict(skin='#F3D0AE',hair='#26201C',top='#2F6F7A',bot='#2F6F7A',shoe='#1F1B18',hs='bob',acc='suit2'),
'hayashi':dict(skin='#E9BE98',hair='#B9B2A6',top='#6B7A5A',bot='#4A4A55',shoe='#3A2A22',hs='part',acc='glasses'),
'worker':dict(skin='#D9A77C',hair='#1F1B18',top='#2F8F5B',bot='#2E3038',shoe='#2B2520',hs='part',acc='apron'),
}
def person3(key,x,y,h,expr='smile',anim=True,wave=False,uid=''):
  c=P3[key]; s=h/200; d=lambda col,f=.82: shade(col,f)
  hair=c['hair']; g=''
  # back hair
  if c['hs']=='bob': g+=f'<path d="M28 52 Q24 10 60 10 Q96 10 92 52 L94 86 Q84 92 78 80 L42 80 Q36 92 26 86Z" fill="{hair}"/>'
  if c['hs']=='long': g+=f'<path d="M28 52 Q24 10 60 10 Q96 10 92 52 L96 124 Q80 130 76 112 L44 112 Q40 130 24 124Z" fill="{hair}"/>'
  if c['hs']=='bun': g+=f'<circle cx="60" cy="10" r="14" fill="{hair}"/>'
  if c['hs']=='pony': g+=f'<path d="M86 30 Q112 34 106 74 Q102 96 92 104 Q98 74 86 54Z" fill="{hair}"/>'
  # legs
  g+=f'<rect x="44" y="150" width="13" height="36" rx="6" fill="{c["bot"]}"/><rect x="63" y="150" width="13" height="36" rx="6" fill="{c["bot"]}"/>'
  g+=f'<ellipse cx="49" cy="188" rx="11" ry="6" fill="{c["shoe"]}"/><ellipse cx="71" cy="188" rx="11" ry="6" fill="{c["shoe"]}"/>'
  # body capsule
  g+=f'<path d="M34 120 Q34 98 60 98 Q86 98 86 120 L88 156 Q60 164 32 156Z" fill="{c["top"]}"/>'
  g+=f'<path d="M34 140 Q60 148 88 140 L88 156 Q60 164 32 156Z" fill="{d(c["top"])}"/>'
  if key=='mika': g+=f'<path d="M32 150 Q60 158 88 150 L92 168 Q60 176 28 168Z" fill="{c["bot"]}"/>'
  if c['acc']=='apron': g+=f'<path d="M44 108 H76 L78 158 Q60 162 42 158Z" fill="#F3EEE4"/><rect x="48" y="116" width="11" height="6" rx="2" fill="#FFF"/>'
  if c['acc']=='cam': g+=f'<path d="M46 100 Q60 130 74 100" fill="none" stroke="#26201C" stroke-width="2.4"/><rect x="51" y="122" width="18" height="12" rx="3" fill="#2B2F3A"/><circle cx="60" cy="128" r="3.5" fill="#8CBCD6"/>'
  if key=='kato': g+=f'<path d="M54 100 L60 112 L66 100Z" fill="#FFF"/><path d="M58 108 L62 108 L63 130 L60 134 L57 130Z" fill="#2F3E66"/>'
  if key=='sato': g+=f'<path d="M52 100 L60 114 L68 100Z" fill="#BFD3EA"/><circle cx="60" cy="126" r="1.8" fill="{d(c["top"],.6)}"/><circle cx="60" cy="138" r="1.8" fill="{d(c["top"],.6)}"/>'
  if c['acc']=='coat': g+=f'<path d="M34 120 Q34 98 60 98 Q86 98 86 120 L88 160 Q76 162 66 160 L60 104 L54 160 Q44 162 32 160Z" fill="#F7F5F0"/><rect x="68" y="118" width="10" height="8" rx="2" fill="#8FB6D9"/>'
  if c['acc'] in ('suit','suit2'): g+=f'<path d="M52 100 L60 116 L68 100Z" fill="#FFF"/>'+(f'<path d="M58 108 L62 108 L63 132 L60 136 L57 132Z" fill="#B5432B"/>' if c['acc']=='suit' else '<circle cx="60" cy="108" r="3" fill="#E8C46A"/>')
  if c['acc']=='lanyard': g+=f'<path d="M48 100 L60 124 L72 100" fill="none" stroke="#3F6FD8" stroke-width="2.4"/><rect x="54" y="122" width="12" height="15" rx="2" fill="#FFF"/>'
  if c['acc']=='kimono': g+=f'<path d="M48 100 L68 140 M72 100 L58 122" stroke="#FFF" stroke-width="4" fill="none"/><rect x="34" y="126" width="54" height="10" fill="#C9A56B"/>'
  if c['acc']=='bag': g+=f'<path d="M42 102 L84 146" stroke="#7A4A2E" stroke-width="3.2" fill="none"/><rect x="78" y="140" width="22" height="18" rx="5" fill="#E3B067"/>'
  # arms
  wv=f'<g class="wave"><path d="M84 110 Q100 100 104 80" stroke="{c["top"]}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="105" cy="76" r="7" fill="{c["skin"]}"/></g>' if wave else f'<path d="M86 112 Q96 124 94 142" stroke="{c["top"]}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="94" cy="146" r="7" fill="{c["skin"]}"/>'
  g+=f'<path d="M34 112 Q24 124 26 142" stroke="{c["top"]}" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="26" cy="146" r="7" fill="{c["skin"]}"/>'+wv
  # head
  g+=f'<rect x="54" y="86" width="12" height="14" rx="4" fill="{d(c["skin"])}"/>'
  g+=f'<ellipse cx="26" cy="56" rx="7" ry="9" fill="{c["skin"]}"/><ellipse cx="94" cy="56" rx="7" ry="9" fill="{c["skin"]}"/>'
  g+=f'<path d="M26 52 Q26 14 60 14 Q94 14 94 52 Q94 92 60 92 Q26 92 26 52Z" fill="{c["skin"]}"/>'
  # face
  blink='class="blink"' if anim else ''
  g+=f'<g {blink}><ellipse cx="47" cy="54" rx="5.5" ry="7" fill="#2B2520"/><ellipse cx="73" cy="54" rx="5.5" ry="7" fill="#2B2520"/><circle cx="49" cy="51" r="2" fill="#FFF"/><circle cx="75" cy="51" r="2" fill="#FFF"/></g>'
  g+=f'<ellipse cx="38" cy="68" rx="6" ry="3.5" fill="#F09A86" opacity=".55"/><ellipse cx="82" cy="68" rx="6" ry="3.5" fill="#F09A86" opacity=".55"/>'
  m={'smile':f'<path d="M52 70 Q60 79 68 70 Z" fill="#8A3A2A"/>','neutral':f'<path d="M53 73 Q60 76 67 73" stroke="#8A3A2A" stroke-width="3" fill="none" stroke-linecap="round"/>','puzzled':f'<path d="M53 75 Q59 71 67 74" stroke="#8A3A2A" stroke-width="3" fill="none" stroke-linecap="round"/>','talk':f'<ellipse class="talk" cx="60" cy="73" rx="6" ry="5" fill="#8A3A2A"/>'}[expr]
  g+=m
  if expr=='puzzled': g+=f'<path d="M40 42 Q46 38 52 41" stroke="{hair}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M68 39 Q74 39 80 44" stroke="{hair}" stroke-width="3" fill="none" stroke-linecap="round"/>'
  else: g+=f'<path d="M40 42 Q46 38 52 41" stroke="{hair}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M68 41 Q74 38 80 42" stroke="{hair}" stroke-width="3" fill="none" stroke-linecap="round"/>'
  if c['acc']=='glasses': g+=f'<g fill="none" stroke="#3A2A22" stroke-width="2.4"><circle cx="47" cy="54" r="10"/><circle cx="73" cy="54" r="10"/><path d="M57 54 H63"/></g>'
  if c['acc']=='mous': g+=f'<path d="M48 66 Q60 60 72 66 Q60 70 48 66Z" fill="{hair}"/>'
  # front hair
  hs=c['hs']
  if hs=='bob': g+=f'<path d="M27 54 Q24 12 60 12 Q96 12 93 54 Q88 30 70 26 Q52 36 30 50Z" fill="{hair}"/>'
  if hs=='spike': g+=f'<path d="M27 50 Q24 12 60 12 Q96 12 93 50 Q88 32 74 28 Q60 26 46 30 Q34 34 27 50Z" fill="{hair}"/><path d="M42 18 L48 9 L55 15 L62 7 L68 15 L76 10 L80 20Z" fill="{hair}"/>'
  if hs=='pony': g+=f'<path d="M27 52 Q24 12 60 12 Q96 12 93 52 Q86 26 60 26 Q38 28 27 52Z" fill="{hair}"/><circle cx="88" cy="30" r="5" fill="#E2553C"/>'
  if hs=='part': g+=f'<path d="M27 48 Q26 14 60 14 Q94 14 93 48 Q90 28 56 26 Q38 30 27 48Z" fill="{hair}"/>'
  if hs=='long': g+=f'<path d="M27 56 Q24 12 60 12 Q96 12 93 56 Q90 28 64 24 Q60 34 40 36 Q30 42 27 56Z" fill="{hair}"/>'
  if hs=='bun': g+=f'<path d="M27 48 Q26 14 60 14 Q94 14 93 48 Q88 26 60 24 Q32 26 27 48Z" fill="{hair}"/>'
  if hs=='bald': g+=f'<path d="M26 56 Q24 36 30 30 L33 54Z" fill="{hair}"/><path d="M94 56 Q96 36 90 30 L87 54Z" fill="{hair}"/>'
  bob='class="bob"' if anim else ''
  return f'<g transform="translate({x},{y}) scale({s:.4f})"><g {bob}>{g}</g></g>'
ANIMCSS='''<style>
.bob{animation:bob 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.5px) scaleY(1.01)}}
.blink{animation:blink 4.2s infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes blink{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
.wave{animation:wave 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:0% 100%}
@keyframes wave{0%,100%{transform:rotate(0)}50%{transform:rotate(-14deg)}}
.talk{animation:talk .5s ease-in-out infinite alternate;transform-box:fill-box;transform-origin:50% 0%}
@keyframes talk{from{transform:scaleY(.4)}to{transform:scaleY(1)}}
.rain{animation:rain .9s linear infinite}
@keyframes rain{from{transform:translateY(-30px)}to{transform:translateY(30px)}}
.sway{animation:sway 3s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes sway{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg)}}
.steam{animation:steam 2.4s ease-in-out infinite}
@keyframes steam{0%{opacity:0;transform:translateY(4px)}40%{opacity:.8}100%{opacity:0;transform:translateY(-10px)}}
.train{animation:train 6s ease-in-out infinite}
@keyframes train{0%,30%{transform:translateX(0)}60%,100%{transform:translateX(-14px)}}
.stamp{animation:stamp 2.6s cubic-bezier(.3,1.6,.5,1) infinite;transform-box:fill-box;transform-origin:50% 50%}
@keyframes stamp{0%{transform:scale(1.8) rotate(-12deg);opacity:0}25%{transform:scale(1) rotate(-5deg);opacity:1}85%{opacity:1}100%{opacity:1}}
.pop{animation:pop 2s ease-in-out infinite;transform-box:fill-box;transform-origin:50% 100%}
@keyframes pop{0%,70%,100%{transform:scale(1)}80%{transform:scale(1.12)}}
.press{animation:press 2.2s ease-in-out infinite}
@keyframes press{0%,60%,100%{transform:translateY(0);box-shadow:0 4px 0 #8E3220}70%{transform:translateY(4px);box-shadow:0 0 0 #8E3220}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>'''
