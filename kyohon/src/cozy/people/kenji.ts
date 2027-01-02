// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Kenji: overslept again. Bed hair with one stubborn tuft, a suit with running shoes, toast for breakfast
import {knee,armAngles,arm,sleeve2,f,uid,openHand,eyes,mouth,brows,player} from './kit';
const C={skin:'#F3B88C',skinD:'#D48E62',hair:'#FF8A24',hairD:'#E5650F',hairL:'#FFB160',koi:'#FFF6EA',koiD:'#FFDDBD',white:'#FFFFFF',whiteD:'#DDE3F3',glass:'#33323A',suit:'#4F6BFF',suitD:'#354BD1',lapel:'#7C92FF',cuff:'#fff',tie:'#FF6B2C',tieD:'#D9480F',pants:'#4058E8',pantsD:'#2C3DB0',hem:'#7C92FF',hemD:'#4F6BFF',shoe:'#FF8A24',shoeD:'#E5650F',crust:'#D98A3D',bread:'#FFE3AE',butter:'#FFD02E',watch:'#FFC81F',brow:'#A8430A',ink:'#33323A',mouth:'#7E2430',tongue:'#FF7F8C',floor:'var(--floor,#D8D0C0)'};
const A=40;
const arms=p=>{const[aL,bL]=armAngles(p.hipx,p.hipy,A,p.eL,0),[aR,bR]=armAngles(p.fx,p.fy,A,p.eR,-Math.PI);return{aL:aL+(p.dAL||0),bL:bL+(p.dBL||0),aR:aR+(p.dAR||0),bR:bR+(p.dBR||0)}};
const REST={y:0,sq:0,lean:2,tilt:0,hx:0,hy:0,look:.4,ly:0,lid:.12,lidB:0,brow:.35,mo:0,smile:1,eL:1,eR:1,hipx:-3,hipy:66,fx:37,fy:9,fan:8,wL:0,open:0,pocket:1,hair:0,hairY:0,stretch:0,droop:0,tie:0,tieW:0,boing:0,legL:0,legR:0,fLx:134,fRx:188,rL:0,rR:0,run:0,walk:0,bite:0,held:0,watch:0,lamp:0,sweat:0,whoosh:0};
Object.assign(REST,arms(REST));
function toast(x,y,r,e,k=1){const m=uid();return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${k})"><mask id="${m}"><rect x="-40" y="-40" width="80" height="80" fill="#fff"/>${e>.5?'<circle cx="14" cy="-21" r="8"/><circle cx="22" cy="-12" r="8"/>':''}</mask><g mask="url(#${m})"><path d="M-20 -8Q-29 -24 -12 -25H12Q29 -24 20 -8V16Q20 22 14 22H-14Q-20 22 -20 16Z" fill="${C.crust}"/><path d="M-15 -8Q-21 -20 -10 -20H10Q21 -20 15 -8V13Q15 17 11 17H-11Q-15 17 -15 13Z" fill="${C.bread}"/><rect x="-7" y="-9" width="13" height="12" rx="3" fill="${C.butter}" transform="rotate(12)"/></g></g>`}
function draw(q){const p={...REST,...q};if(q.aL===undefined)Object.assign(p,arms(p));let s='';const air=Math.max(0,-p.y);
 if(p.whoosh>.02)s+=[[0,92,110],[.35,170,80],[.6,236,120],[.15,300,90],[.8,352,70]].map(([o,y,w])=>{const u=(p.wt||0)*1.7+o,k=u%1;return `<rect x="${f(330-k*520)}" y="${y}" width="${w}" height="7" rx="3.5" fill="var(--wind,#9FB0BD)" opacity="${f(.5*p.whoosh*Math.sin(k*Math.PI))}"/>`}).join('');
 s+=`<ellipse cx="160" cy="408" rx="${f(80-air*.35)}" ry="${f(20-air*.09)}" fill="${C.floor}"/>`;
 const BY=-36+p.y+p.sq*24,hipY=316+BY,hs=p.lean*.55;
 const leg=(hx,fx,lift,side,rot,near)=>{const h=[fx,384-lift],a=[hx+hs,hipY],k0=knee(a,h,p.run?104:104.5,side),mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,k=[mx+1.4*(k0[0]-mx),my+1.4*(k0[1]-my)];
  const B=t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]],P=(n,m)=>{let d='';for(let i=0;i<=14;i++){const z=B(n+(m-n)*i/14);d+=(i?'L':'M')+f(z[0])+' '+f(z[1])}return d};
  const e1=B(.9),sh=Math.atan2(h[1]-e1[1],h[0]-e1[0])*180/Math.PI-90;
  return `<path d="M${f(e1[0])} ${f(e1[1]-6)}L${f(h[0])} ${f(h[1]+4)}" stroke="${near?C.white:C.whiteD}" stroke-width="14"/><path d="${P(0,.88)}" stroke="${near?C.pants:C.pantsD}" stroke-width="29" stroke-linejoin="round" fill="none"/><path d="${P(.82,.91)}" stroke="${near?C.hem:C.hemD}" stroke-width="31" stroke-linejoin="round" fill="none"/>`+
  `<g transform="translate(${f(h[0])} ${f(h[1]+14)}) rotate(${f(p.run?sh*.85+rot:rot)} -4 -8)"><path d="M-15 4V-12Q-13 -20 -3 -19Q6 -18 10 -11Q33 -9 35 4Z" fill="${near?C.shoe:C.shoeD}"/><path d="M-12 -4Q4 -2 12 -10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><rect x="-18" y="0" width="56" height="10" rx="5" fill="${near?C.white:C.whiteD}"/></g>`};
 const r=p.run||p.walk;
 s+=leg(178,p.fRx,p.legR,-1,p.run?p.rR:p.legR*.25-(p.tap||0)*15,0)+leg(144,p.fLx,p.legL,r?-1:1,p.run?p.rL:p.legL*.2,1);
 s+=`<g transform="translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 330)"><g transform="translate(160 330) scale(${(1+p.sq*.06).toFixed(4)} ${(1-p.sq*.08).toFixed(4)}) translate(-160 -330)">`;
 const SL=[121,226],SR=[202,227];
 const[er,hr]=arm(SR,p.aR,p.bR,A),wa=Math.atan2(hr[1]-er[1],hr[0]-er[0]),hh=[hr[0]+Math.cos(wa)*8,hr[1]+Math.sin(wa)*8];
 const armR=sleeve2(SR,er,hr,[17,15,14],C.suitD,C.cuff);
 // suit: broad shoulders, small waist
 const bd='M136 203Q108 205 105 228L114 288L109 320Q109 330 120 330H203Q214 330 213 320L208 288L218 230Q215 206 188 203Z',id=uid();
 s+=`<clipPath id="${id}"><path d="${bd}"/></clipPath><path d="${bd}" fill="${C.suit}"/><g clip-path="url(#${id})"><path d="M186 195L168 268L172 335H230V195Z" fill="${C.suitD}"/><path d="M142 196H188L167 272Z" fill="${C.white}"/><path d="M143 200L128 214L139 230L132 236L166 276L152 226Z" fill="${C.lapel}"/><path d="M186 200L200 214L190 230L196 236L168 276L178 226Z" fill="${C.suit}"/><path d="M167 274L170 332" stroke="${C.suitD}" stroke-width="3"/><circle cx="160" cy="286" r="4" fill="${C.white}"/><circle cx="162" cy="304" r="4" fill="${C.white}"/></g>`;
 s+=`<path d="M147 194H180V210Q177 224 164 224Q149 223 147 210Z" fill="${C.skinD}"/><path d="M144 203L163 220L152 230Z" fill="${C.white}"/><path d="M184 203L165 220L176 230Z" fill="${C.whiteD}"/>`;
 // tie: hangs, or flies back when he runs
 {const n=12,L=80,W=[7,10,12,13,13,12.5,11.5,10,8.5,7,5.5,4.5,5];let x=164,y=222;const a=Math.PI/2+p.tie,pts=[];for(let i=0;i<=n;i++){const u=i/n,an=p.ch?Math.PI/2+p.ch[Math.min(i,n-1)]:a+Math.sin((p.wt||0)*(9+p.tieW*8)-u*5.5)*(.09+.36*p.tieW)*u+p.tie*.12*u;pts.push([x,y,W[i],an]);x+=Math.cos(an)*L/n;y+=Math.sin(an)*L/n}
  const at=(i,k,d=0)=>{const[q,w,W0,g]=pts[i];return f(q-Math.sin(g)*W0*k+Math.cos(g)*d)+' '+f(w+Math.cos(g)*W0*k+Math.sin(g)*d)},side=(k,a0,b0)=>{const o=[];for(let i=a0;a0<b0?i<=b0:i>=b0;i+=a0<b0?1:-1)o.push(at(i,k));return o.join('L')};
  s+=`<path d="M${at(n-1,1)}L${at(n,4.2,17)}Q${at(n,1.2,9)} ${at(n,0,10)}Q${at(n,-1.2,9)} ${at(n,-4.2,17)}L${at(n-1,-1)}Z" fill="${C.tieD}" stroke="${C.tieD}" stroke-width="3" stroke-linejoin="round"/>`;
  s+=`<path d="M${side(1,0,n)}L${side(-1,n,0)}Z" fill="${C.tie}" stroke="${C.tie}" stroke-width="3" stroke-linejoin="round"/><path d="M${side(1,0,n)}L${side(.35,n,0)}Z" fill="${C.koi}"/>`;
  s+=[4,6,8,10].map(i=>`<path d="M${at(i,.35)}Q${at(i,-.3,8)} ${at(i,-.95)}" stroke="${C.tieD}" stroke-width="3" fill="none"/>`).join('');
  const[q,w]=at(2,-.25).split(' ');s+=`<circle cx="${q}" cy="${w}" r="5.4" fill="#fff"/><circle cx="${q}" cy="${w}" r="2.9" fill="${C.ink}"/><path d="M${at(0,1.15)}L${at(0,-1.15)}" stroke="${C.koi}" stroke-width="8" stroke-linecap="round"/>`}
 const[el,hl]=arm(SL,p.aL,p.bL,A),ha=Math.atan2(hl[1]-el[1],hl[0]-el[0]),hL=[hl[0]+Math.cos(ha)*9,hl[1]+Math.sin(ha)*9],up=p.open>.5,front=hl[1]<SL[1]-4||p.watch>.5||p.open>.5;
 const wx=hl[0]-Math.cos(ha)*-1,wy=hl[1]+Math.sin(ha);
 const armL=sleeve2([SL[0]-1,SL[1]+4],[el[0]+1,el[1]+5],[hl[0],hl[1]+4],[11,15,14],C.suitD,C.suitD)+sleeve2(SL,el,hl,[17,15,14],C.suit,p.pocket>.5&&Math.hypot(hl[0]-118,hl[1]-292)<11?C.suit:C.cuff);
 const handL=(up?openHand(hL[0],hL[1],(ha+p.wL)*180/Math.PI+90,C):`<circle cx="${f(hL[0])}" cy="${f(hL[1])}" r="12" fill="${C.skin}"/>`)+`<g transform="translate(${f(hl[0]+Math.cos(ha)*2)} ${f(hl[1]+Math.sin(ha)*2)}) rotate(${f(ha*180/Math.PI)})"><rect x="-3" y="-11" width="7" height="22" rx="3" fill="${C.glass}"/><circle r="7.5" fill="${C.watch}"/><circle r="4.8" fill="#fff"/><path d="M0 -3V0H2.5" stroke="${C.ink}" stroke-width="1.5" fill="none" stroke-linecap="round"/></g>`;
 const inP=p.pocket>.5&&Math.hypot(hl[0]-118,hl[1]-292)<11,bar=`<path d="M${inP?103:117} 289H134" stroke="${C.lapel}" stroke-width="9" stroke-linecap="round"/>`;s+=bar;
 if(!front)s+=armL+(inP?bar:handL);
 // HEAD
 let h=`<g transform="translate(${f(p.hx)} ${f(p.hy)}) rotate(${f(p.tilt)} 162 205)">`;
 // the quiff bends along its length: the nose lags, stretches at speed and sags when sad
 const M=(x,y)=>{const u=Math.max(0,(196-y)/150),b=Math.max(0,(160-x)/90);return f(x+p.hair*u*u*1.2-p.stretch*b*20*Math.min(1,u+.3))+' '+f(y+p.hairY*u*.8+p.droop*u*13+p.stretch*b*3)};
 // the stubborn tuft: springs up at the back of his head, falls over when he is sad
 {const[bx,by]=M(146,62).split(' ').map(Number),a=(-1.95+p.hair*.03-p.stretch*.7-p.droop*1+(p.boing||0))*180/Math.PI,w=Math.sin((p.wt||0)*3)*4;
  h+=`<g transform="translate(${f(bx)} ${f(by)}) rotate(${f(a)}) scale(.8 .92)"><path d="M-14 -19Q14 -17 28 ${f(-12+w*.4)}Q38 ${f(-20+w)} 54 ${f(-20+w)}Q47 ${f(-8+w)} 43 ${f(1+w)}Q50 ${f(8+w)} 56 ${f(19+w)}Q38 ${f(19+w)} 25 ${f(12+w*.4)}Q8 20 -14 19Z" fill="${C.hair}"/><path d="M41 ${f(-19+w)}Q46 ${f(-20+w)} 54 ${f(-20+w)}Q47 ${f(-8+w)} 43 ${f(1+w)}Q50 ${f(8+w)} 56 ${f(19+w)}Q46 ${f(20+w)} 39 ${f(17.5+w)}Q31 ${f(w)} 41 ${f(-19+w)}Z" fill="${C.koi}"/></g>`}
 h+=`<path d="M${M(118,110)}Q${M(94,132)} ${M(98,158)}Q${M(92,172)} ${M(100,184)}Q110 194 124 190L134 176V118Z" fill="${C.hairD}"/>`;
 h+=`<path d="M121 112H207L210 172Q211 200 188 211Q164 220 140 211Q119 201 119 172Z" fill="${C.skin}"/><circle cx="119" cy="168" r="12" fill="${C.skin}"/><path d="M115 164Q121 164 121 171" stroke="${C.skinD}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 const ex=[150,187],ey=157;
 h+=eyes(p,C,ex,ey,19)+`<path d="M170 163Q179 175 176 180Q169 186 163 180Q160 175 170 163Z" fill="${C.skinD}"/>`;
 if(p.bite>.05){const c=Math.sin(p.bite*20);h+=`<ellipse cx="${f(160+c*2)}" cy="${f(197+c)}" rx="${f(6+c*2)}" ry="${f(4-c*1.4)}" fill="${C.mouth}"/>`}
 else h+=mouth(p,C,158+p.look*3,196);
 if(p.held>.5)h+=`<path d="M146 194Q160 188 176 193" stroke="${C.mouth}" stroke-width="6" stroke-linecap="round"/>`+toast(172,213,-14+Math.sin((p.wt||0)*25)*5,p.eaten||0,.95);
 const mop=`M${M(127,152)}Q${M(112,156)} ${M(106,146)}Q${M(84,150)} ${M(72,138)}Q${M(88,134)} ${M(90,124)}Q${M(70,120)} ${M(64,100)}Q${M(82,104)} ${M(88,92)}Q${M(76,80)} ${M(82,62)}Q${M(94,72)} ${M(108,64)}C${M(124,48)} ${M(166,40)} ${M(196,52)}Q${M(210,46)} ${M(226,52)}Q${M(222,60)} ${M(222,68)}Q${M(234,72)} ${M(240,86)}Q${M(229,86)} ${M(224,92)}Q${M(226,112)} ${M(212,130)}Q${M(208,116)} ${M(198,110)}Q${M(196,124)} ${M(180,128)}Q${M(182,116)} ${M(174,111)}Q${M(166,126)} ${M(148,128)}Q${M(151,118)} ${M(145,113)}Q${M(142,126)} ${M(134,132)}Q${M(134,146)} ${M(127,152)}Z`,n2=uid();
 h+=`<clipPath id="${n2}"><path d="${mop}"/></clipPath><path d="${mop}" fill="${C.hair}"/><g clip-path="url(#${n2})"><path d="M${M(50,50)}L${M(106,58)}Q${M(96,96)} ${M(116,118)}Q${M(120,134)} ${M(134,136)}L${M(130,170)}L${M(50,160)}Z" fill="${C.hairD}"/><path d="M${M(192,40)}Q${M(180,64)} ${M(198,80)}Q${M(214,94)} ${M(204,136)}L${M(250,140)}L${M(250,36)}Z" fill="${C.koi}"/><path d="M${M(146,113)}Q${M(140,92)} ${M(154,74)}M${M(175,111)}Q${M(172,90)} ${M(188,74)}M${M(199,110)}Q${M(202,94)} ${M(214,86)}" stroke="${C.hairD}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M${M(124,66)}Q${M(150,50)} ${M(180,56)}" stroke="${C.hairL}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
 h+=brows(p,C,ex,ey,24);
 if(p.sweat>.05){const y=128+((p.wt||0)*.9%1)*34;h+=`<path d="M112 ${f(y-9)}q8 11 0 16q-8 -5 0 -16z" fill="#8FD8FF" opacity="${f(p.sweat)}"/>`}
 h+='</g>';s+=h;
 s+=armR;const deg=wa*180/Math.PI;
 if(p.held<.5)s+=toast(hh[0]+(p.ox||0),hh[1]-22+(p.oy||0),p.fan,p.eaten||0);
 s+=`<g transform="translate(${f(hh[0])} ${f(hh[1])}) rotate(${f(p.held>.5?deg+90:p.fan*.3)})"><rect x="-12" y="-9" width="24" height="20" rx="10" fill="${C.skin}"/><path d="M-5 -7V-1M1 -7V-1M7 -7V-1" stroke="${C.skinD}" stroke-width="2.4" stroke-linecap="round"/></g>`;
 if(front)s+=armL+handL;
 return s+'</g></g>'}
const P={rest:{},run:{run:1,held:1,lean:13,tilt:-4,lid:.02,brow:.9,look:.9,stretch:1,tie:1.75,tieW:1,whoosh:1,pocket:0},
 skid:{lean:-9,tilt:5,sq:.7,lid:0,brow:1,mo:0,held:1,pocket:0,eL:-1,hipx:-60,hipy:-14,open:1,fx:58,fy:20,fLx:142,fRx:226,stretch:-.5,tie:-.6,look:.6},
 watch:{watch:1,pocket:0,hipx:30,hipy:28,ly:1,look:-.6,tilt:-7,lid:.34,brow:.8,smile:-.7,sweat:1,lean:0},
 look:{look:1,tilt:3,brow:.8,sweat:1},
 bow:{pocket:0,lean:36,tilt:15,hy:6,hipx:12,hipy:74,fx:18,fy:66,eR:-1,fan:30,lid:.95,fLx:144,fRx:180,tie:-.55,smile:.8},
 hello:{pocket:0,open:1,brow:.8,mo:.8,tilt:5,lean:-2,eL:-1,hipx:-60,hipy:-22,fLx:126},
 talk:{pocket:0,open:1,brow:.6,mo:.5,tilt:4,lean:4,eL:-1,hipx:-60,hipy:6,fx:35,fy:14,fan:6},
 crouch:{sq:1.7,pocket:0,lid:.5,lean:7,hipx:-38,hipy:58,fx:40,fy:58,hy:5,brow:0,fLx:122,fRx:200},
 up:{y:-60,sq:-1,pocket:0,brow:1,mo:1,tilt:-3,lean:-4,eL:-1,hipx:-38,hipy:-62,fx:56,fy:-50,ly:-.5,legL:56,legR:104,fLx:112,fRx:202,stretch:-.2,tie:-1.45,tieW:.8},
 guts:{pocket:0,lid:.45,smile:1.5,tilt:6,lean:4,eL:1,hipx:16,hipy:6,fx:40,fy:4,brow:.1,sq:.35,fLx:120,fRx:204,look:.6},
 oops:{pocket:0,eL:-1,hipx:-22,hipy:-60,lid:.15,brow:1,look:.9,ly:.4,smile:-1,tilt:8,lean:-3,fx:30,fy:44,fan:24,sq:.5,droop:1,sweat:1,fLx:140,fRx:182}};
Object.assign(REST,arms(REST));
const hairOf=(v,T)=>({...arms(T),hair:-(v.lean*1.6+v.tilt*2.6),hairY:-v.y*1.7-v.hy*1.4,tie:T.tie+v.y*.03-v.lean*.05});
// the tie is a chain of 12 links with weight: gravity pulls it down, his moves drag it, the wind of a run lifts it.
// Angles are from straight down, + is towards the viewer's left. It can never swing up over his arm or face.
const cloth=pl=>{const N=12,th=Array(N).fill(0),w=Array(N).fill(0);let px,py,vx=0,vy=0,gx=0,gy=1,wind=0;
 return(m,t,e,h)=>{const p=pl(m,t,e,h),l=p.lean*Math.PI/180,sy=1-p.sq*.08,ry=-108*sy,ax=160-ry*Math.sin(l)+4,ay=330-36+p.y+p.sq*24+ry*Math.cos(l);
  if(px===undefined){px=ax;py=ay}
  const nx=(ax-px)*60,ny=(ay-py)*60,cl=(v,a,b)=>Math.min(b,Math.max(a,v));px=ax;py=ay;
  gx+=(cl((nx-vx)*60/3000,-.75,.75)-gx)*.35;gy+=(cl(1-(ny-vy)*60/9000,.6,1.8)-gy)*.35;vx=nx;vy=ny;wind+=((p.run?1.9:0)-wind)*.09;
  for(let k=0;k<4;k++){const d=1/240;for(let i=0;i<N;i++){const u=(i+1)/N,fx=gx+wind*(1+.6*u*Math.sin(t*12-i*.5)),up=i?th[i-1]:l*.6,dn=i<N-1?th[i+1]:th[i];
   w[i]+=d*(62*(fx*Math.cos(th[i])-gy*Math.sin(th[i]))+(i?170:90)*(up-th[i])+170*(dn-th[i])-(9-3*(i+1)/N)*w[i]);}
   for(let i=0;i<N;i++){w[i]=cl(w[i],-5.5,5.5);th[i]+=w[i]*d;const lo=l-.85,hi=l+1.35;if(th[i]<lo){th[i]=lo;w[i]*=-.1}if(th[i]>hi){th[i]=hi;w[i]*=-.1}}}
  return{...p,ch:th.map(a=>a-l)}}};
const pose=q=>draw(q.aL===undefined?{...q,...arms({...REST,...q})}:q),make=()=>cloth(player(REST,P,hairOf,{aL:[.17,.58],aR:[.17,.58],bL:[.15,.58],bR:[.15,.58]}));
export {pose as draw,make as player,REST,P,C};
