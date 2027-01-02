// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Mika: hair like the red Mount Fuji, snow on top, always with a rice ball
import {knee,armAngles,arm,sleeve2,f,uid,tube,openHand,eyes,mouth,brows,player} from './kit';
const C={skin:'#FFCDA8',skinD:'#EFA27B',hair:'#FF5B47',hairD:'#D93636',snow:'#FFFFFF',snowD:'#FFD9DF',knit:'#FFB1CB',knitD:'#F587AC',cuff:'#D9628C',rib:'#FFD3E1',pants:'#3E5BD9',pantsD:'#2B42AE',hem:'#7C95FF',hemD:'#5C74E6',sun:'#FFC81F',sock:'#fff',shoe:'#FF5B47',shoeD:'#D93636',sole:'#fff',rice:'#FFFFFF',riceD:'#E4EAF2',nori:'#1F4A3D',lock:'#B8272C',brow:'#A3202E',ink:'#33323A',mouth:'#8A2338',tongue:'#FF7F8C',floor:'var(--floor,#D8D0C0)'};
const REST={y:0,sq:0,lean:0,tilt:0,hx:0,hy:0,look:.3,ly:0,lid:.05,lidB:0,brow:.2,mo:0,smile:1,eL:1,eR:-1,hipx:20,hipy:52,fx:6,fy:42,fan:4,hair:0,hairY:0,flare:0,legL:0,legR:0,fLx:132,fRx:188,walk:0,chew:0,puff:0,grain:0,eaten:0,slip:0,splash:0,ox:0,oy:0};
const A=37;
// where the hands go, and which way the elbows point, turned into angles
const arms=p=>{const[aL,bL]=armAngles(p.hipx,p.hipy,A,p.eL,0),[aR,bR]=armAngles(p.fx,p.fy,A,p.eR,-Math.PI);return{aL,bL,aR,bR}};
function draw(q){const p={...REST,...q};if(p.aL===undefined)Object.assign(p,arms(p));let s='';const air=Math.max(0,-p.y);
 s+=`<ellipse cx="160" cy="408" rx="${f(84-air*.35)}" ry="${f(20-air*.09)}" fill="${C.floor}"/>`;
 const BY=-2+p.y+p.sq*19,hipY=318+BY,hs=p.lean*.55;
 const pant=(a,k,h,near)=>{const B=t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]],P=(n,m)=>{let d='';for(let i=0;i<=12;i++){const z=B(n+(m-n)*i/12);d+=(i?'L':'M')+f(z[0])+' '+f(z[1])}return d};
  return `<path d="${P(0,.82)}" stroke="${near?C.pants:C.pantsD}" stroke-width="33" stroke-linejoin="round" fill="none"/><path d="${P(.72,.86)}" stroke="${near?C.hem:C.hemD}" stroke-width="36" stroke-linejoin="round" fill="none"/>`};
 const leg=(hx,fx,lift,side,rot,near)=>{const h=[fx,384-lift],k0=knee([hx+hs,hipY],h,71,side),k=[(hx+hs+h[0])/2+1.35*(k0[0]-(hx+hs+h[0])/2),(hipY+h[1])/2+1.35*(k0[1]-(hipY+h[1])/2)];
  return `<path d="M${f(h[0]+(k[0]-h[0])*.2)} ${f(h[1]+(k[1]-h[1])*.2)}L${f(h[0])} ${f(h[1]+4)}" stroke="${near?C.sock:C.riceD}" stroke-width="15"/>`+pant([hx+hs,hipY],k,h,near)+
  `<g transform="translate(${f(h[0])} ${f(h[1]+14)}) rotate(${f(rot)} -8 0)"><path d="M-15 4V-13Q-13 -21 -3 -20Q6 -19 9 -12Q31 -11 31 4Z" fill="${near?C.shoe:C.shoeD}"/><path d="M5 -13L10 -6M12 -11L16 -5" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="-18" y="0" width="52" height="11" rx="5.5" fill="${near?C.sole:C.riceD}"/></g>`};
 s+=leg(180,p.fRx,p.legR,-1,p.walk?p.legR*1.1:p.legR*.2,0)+leg(141,p.fLx,p.legL,p.walk?-1:1,p.walk?p.legL*1.1:p.legL*.2,1);
 s+=`<g transform="translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 350)"><g transform="translate(160 350) scale(${(1+p.sq*.07).toFixed(3)} ${(1-p.sq*.09).toFixed(3)}) translate(-160 -350)">`;
 // round jumper
 const bd='M140 204Q112 206 103 242Q90 288 102 312Q107 326 124 326H202Q219 326 223 312Q233 286 219 242Q210 206 186 204Z',id=uid();
 s+=`<clipPath id="${id}"><path d="${bd}"/></clipPath><path d="${bd}" fill="${C.knit}"/><g clip-path="url(#${id})"><path d="M182 200Q198 262 188 330H240V200Z" fill="${C.knitD}"/><path d="M84 272H104Q111 272 111 278T118 284H146Q153 284 153 291T146 298H84ZM240 244H216Q209 244 209 250T202 257H188Q181 257 181 263.5T188 270H240Z" fill="${C.rib}"/><path d="M90 309Q160 319 240 309V330H90Z" fill="${C.hair}"/><path d="M118 313V328M136 315V330M154 316V330M172 316V330M190 315V330M208 313V328" stroke="${C.hairD}" stroke-width="3.5"/></g>`;
 s+=`<rect x="132" y="196" width="62" height="29" rx="14" fill="${C.rib}"/>`;
 const SL=[122,228],SR=[203,229];
 const[el,hl]=arm(SL,p.aL,p.bL,A),ha=Math.atan2(hl[1]-el[1],hl[0]-el[0]);
 const hL=[hl[0]+Math.cos(ha)*9,hl[1]+Math.sin(ha)*9],up=hl[1]<SL[1]-4;
 const armL=sleeve2(SL,el,hl,[15,14,14],C.knit,C.cuff);
 const handL=up?openHand(hL[0],hL[1],ha*180/Math.PI+90,C):`<circle cx="${f(hL[0])}" cy="${f(hL[1])}" r="12" fill="${C.skin}"/>`;
 const armEdge=sleeve2([SL[0]-3,SL[1]+2],[el[0]+2,el[1]+6],[hl[0]-1,hl[1]+4],[9,14,14],C.knitD,C.knitD);
 if(!up)s+=armEdge+armL+handL+`<path d="M${f(hL[0]+2)} ${f(hL[1]-4)}h8M${f(hL[0]+3)} ${f(hL[1]+2)}h8" stroke="${C.skinD}" stroke-width="2.4" stroke-linecap="round"/>`;
 // HEAD
 const u=y=>(212-y)/190,M=(x,y)=>{const k=u(y),b=Math.max(0,1-k);return f(x+p.hair*k*k*1.7+Math.sign(x-164)*p.flare*b*b)+' '+f(y+p.hairY*k-p.flare*.7*b*b)};
 // a wide hill with a flat top like the real mountain; the ends flick up like hair
 const top=`${M(141,58)}Q${M(144,49)} ${M(153,51)}L${M(164,55)}L${M(176,50)}Q${M(185,49)} ${M(188,58)}`;
 const rs=`C${M(203,98)} ${M(232,136)} ${M(270,166)}Q${M(284,180)} ${M(268,184)}Q${M(276,204)} ${M(254,204)}Q${M(246,220)} ${M(226,213)}`,le=`Q${M(80,220)} ${M(74,204)}Q${M(52,204)} ${M(60,184)}Q${M(44,180)} ${M(58,166)}C${M(96,136)} ${M(125,98)} ${M(141,58)}Z`;
 const hill=`M${top}${rs}L${M(102,213)}${le}`;
 const front=`M${top}${rs}Q209 212 209 196V160Q210 150 204 143Q198 141 193 129Q187 142 177 141Q169 138 165 126Q160 141 150 143Q143 141 140 131Q135 142 126 146Q121 152 121 160V196Q121 212 ${M(102,213)}${le}`;
 let h=`<g transform="translate(${f(p.hx)} ${f(p.hy)}) rotate(${f(p.tilt)} 162 205)">`;
 h+=`<path d="${hill}" fill="${C.hairD}"/><path d="M116 132H213V170Q212 217 164 217Q116 217 116 170Z" fill="${C.skin}"/>`;
 const ex=[145,184],ey=163;
 h+=eyes(p,C,ex,ey,20)+`<path d="M165 170Q173 181 170 185Q164 190 159 185Q156 181 165 170Z" fill="${C.skinD}"/>`;
 if(p.chew>.05){const c=Math.sin(p.chew*20);h+=`<ellipse cx="${f(158+c*2)}" cy="${f(200+c)}" rx="${f(6+c*2)}" ry="${f(4-c*1.5)}" fill="${C.mouth}"/>`}
 else h+=mouth(p,C,154+p.look*3,199);
 const id2=uid();h+=`<clipPath id="${id2}"><path d="${hill}"/></clipPath>`;
 h+=`<path d="${front}" fill="${C.hair}"/>`;
 h+=`<path d="M${M(196,112)}Q${M(214,150)} ${M(242,196)}M${M(208,140)}Q${M(214,172)} ${M(222,206)}" stroke="${C.hairD}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
 h+=`<clipPath id="${id2}b"><path d="${front}"/></clipPath><path clip-path="url(#${id2}b)" d="M${M(156,0)}L${M(152,80)}L${M(134,102)}L${M(136,118)}L${M(112,144)}L${M(114,166)}L${M(100,190)}L${M(104,220)}L${M(20,220)}V0Z" fill="${C.hairD}"/>`;
 // snow: sits on the peak, slides down to the eyebrows on a wrong answer
 const Z=(x,y)=>M(164+(x-164)*(1+p.slip*.55),92+(y-92)*(1-p.slip*.35)+p.slip*26);
 const st=p.slip*74;
 h+=`<g clip-path="url(#${id2})"><path d="M${M(40,20+st)}Q${M(164,6+st)} ${M(290,20+st)}L${Z(290,92)}L${Z(209,94)}L${Z(203,88)}L${Z(195,108)}L${Z(185,94)}L${Z(176,120)}L${Z(166,96)}L${Z(156,114)}L${Z(147,93)}L${Z(136,105)}L${Z(128,90)}L${Z(40,92)}Z" fill="${C.snow}" stroke="${C.snow}" stroke-width="5" stroke-linejoin="round"/><path d="M${M(30,20+st)}L${M(150,20+st)}L${Z(152,72)}L${Z(147,93)}L${Z(136,105)}L${Z(128,90)}L${Z(30,92)}Z" fill="${C.snowD}"/></g>`;
 h+=`<path d="M${M(126,130)}Q${M(98,160)} ${M(82,196)}" stroke="${C.lock}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
 {const[cx,cy]=M(214,134).split(' ').map(Number);h+=`<g transform="translate(${cx} ${cy})"><circle r="12" fill="${C.sun}"/><path d="M-12 0A12 12 0 0 0 12 0Q0 6 -12 0Z" fill="#F2A200"/></g>`}
 if(p.puff>.03)h+=`<ellipse cx="${f(127-p.puff*2)}" cy="197" rx="${f(11*p.puff)}" ry="${f(14*p.puff)}" fill="${C.skin}"/><ellipse cx="${f(203+p.puff*2)}" cy="197" rx="${f(11*p.puff)}" ry="${f(14*p.puff)}" fill="${C.skin}"/>`;
 if(p.grain>.5)h+=`<rect x="176" y="192" width="9" height="5.5" rx="2.7" fill="#fff" transform="rotate(-24 180 195)"/>`;
 h+=brows(p,C,ex,ey,29);
 if(p.splash>.02){const v=p.splash;h+=[[-46,-20,8],[44,-24,9],[-20,-52,6],[20,-58,7.5],[66,8,5],[-64,10,5.5]].map(([x,y,R])=>`<circle cx="${f(164+p.hair*1.7+x*v*1.3)}" cy="${f(50+p.hairY+y*v*1.2+v*v*40)}" r="${f(R*Math.min(1,v*2.2,(1-v)*3+.05))}" fill="#fff"/>`).join('')}
 h+='</g>';
 s+=h;
 // rice ball
 const[er,hr]=arm(SR,p.aR,p.bR,A),wa=Math.atan2(hr[1]-er[1],hr[0]-er[0]),hh=[hr[0]+Math.cos(wa)*8,hr[1]+Math.sin(wa)*8],m=uid();
 const e=p.eaten;
 s+=sleeve2(SR,er,hr,[14,13,14],C.knitD,C.cuff);
 s+=`<g transform="translate(${f(hh[0]+p.ox)} ${f(hh[1]+p.oy-20)}) rotate(${f(p.fan)})"><mask id="${m}"><rect x="-50" y="-50" width="100" height="100" fill="#fff"/>${e>.5?'<circle cx="-13" cy="-24" r="9"/><circle cx="-2" cy="-28" r="9"/>':''}${e>1.5?'<circle cx="9" cy="-22" r="10"/><circle cx="-14" cy="-13" r="8"/>':''}</mask><g mask="url(#${m})"><path d="M-7 -26Q0 -35 7 -26L29 10Q34 22 21 23H-21Q-34 22 -29 10Z" fill="${C.rice}"/><path d="M7 -26L29 10Q34 22 21 23H8Q16 -2 2 -30Z" fill="${C.riceD}"/><path d="M-13 0H13V23H-13Z" fill="${C.nori}"/></g></g>`;
 s+=`<g transform="translate(${f(hh[0])} ${f(hh[1])}) rotate(${f(p.fan*.3)})"><rect x="-13" y="-9" width="26" height="20" rx="10" fill="${C.skin}"/><path d="M-5 -8V-1M1 -8V-1M7 -8V-1" stroke="${C.skinD}" stroke-width="2.4" stroke-linecap="round"/></g>`;
 if(up)s+=armL+handL;
 return s+'</g></g>'}
const P={rest:{},bite:{fx:-38,fy:28,mo:.9,ly:.8,look:.2,tilt:4,lid:.25,fan:-14},chew:{chew:1,puff:1,lid:.3,look:.5,smile:1.2,tilt:-3,fy:46},
 look:{look:-.8,tilt:-5,lean:-2,brow:.5},
 hello:{brow:.8,mo:.85,tilt:6,lean:3,eL:-1,hipx:-52,hipy:-42,legL:12,fLx:116},
 talk:{brow:.5,mo:.5,tilt:4,lean:2,eR:1,fx:52,fy:6,fan:12},
 crouch:{sq:1.6,lid:.5,lean:-2,hipx:-46,hipy:54,fx:46,fy:54,hy:5,brow:-.1,fLx:122,fRx:198,flare:-6},
 up:{y:-58,sq:-1,brow:1,mo:1,tilt:-4,lean:-3,eL:-1,hipx:-46,hipy:-48,eR:1,fx:50,fy:-46,ly:-.7,legL:92,legR:62,fLx:122,fRx:196},
 proud:{lid:.12,smile:1.4,mo:.55,tilt:7,lean:3,hipx:-14,hipy:46,eR:1,fx:54,fy:-22,brow:.7,fLx:122,fRx:196},
 oops:{lid:.05,brow:1,look:-.2,ly:-.8,smile:-1,tilt:-6,hy:4,hipx:28,hipy:34,fx:16,fy:56,fan:14,sq:.4,slip:1,fLx:143,fRx:176}};
Object.assign(REST,arms(REST));
const hairOf=(v,T)=>({...arms(T),hair:-(v.lean*2.2+v.tilt*2.4),hairY:-v.y*.9-v.hy,flare:(T.flare||0)+Math.max(-8,Math.min(26,v.y*2.6))});
const pose=q=>draw(q.aL===undefined||q.fromPose?{...q,...arms({...REST,...q})}:q),make=()=>player(REST,P,hairOf);
export {pose as draw,make as player,REST,P,C};
