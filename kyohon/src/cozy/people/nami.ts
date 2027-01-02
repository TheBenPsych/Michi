// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Nami: original person. draw(p) gives the inside of an SVG, viewBox 0 0 320 440
const C={skin:'#D08A5B',skinD:'#B26E43',hair:'#2E96FF',hairD:'#1573DB',hairL:'#A5DEFF',coat:'#FFC81F',coatD:'#F2A200',cuff:'#C97F00',band:'#FFFFFF',top:'#1C5FC4',pants:'#154A9E',wood:'#FFE0A3',woodD:'#E0AE5E',fan:'#FFFFFF',fanD:'#2E96FF',brow:'#0F4FA0',cuffP:'#0E3777',ink:'#33323A',white:'#fff',mouth:'#7E2430',tongue:'#FF6F7D',floor:'var(--floor,#D8D0C0)'};
import {knee,armAngles,arm,uid} from './kit';
const f=n=>(+n).toFixed(3);
const REST={y:0,sq:0,lean:0,tilt:0,hx:0,hy:0,look:.35,ly:0,lid:.42,lidB:0,brow:0,mo:0,smile:1,hipx:-46,hipy:104,fx:88,fy:52,fan:18,hair:0,hairY:0,legL:0,legR:0,fLx:127,fRx:195,tap:0,drop:0,splash:0,droop:0,walk:0,coatS:0};
function ik(s,h,a,b,side){let dx=h[0]-s[0],dy=h[1]-s[1],d=Math.hypot(dx,dy)||1,m=Math.min(d,a+b-.5);const ux=dx/d,uy=dy/d;h=[s[0]+ux*m,s[1]+uy*m];const x=(a*a-b*b+m*m)/(2*m),k=Math.sqrt(Math.max(0,a*a-x*x));return[[s[0]+ux*x-uy*k*side,s[1]+uy*x+ux*k*side],h]}
// a sleeve that widens towards the cuff
function sleeve(s,e,h,w,col,ins){const n=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[-(q[1]-p[1])/l,(q[0]-p[0])/l]};const n1=n(s,e),n2=n(e,h);let nm=[(n1[0]+n2[0])/2,(n1[1]+n2[1])/2];const l=Math.hypot(...nm)||1;nm=[nm[0]/l,nm[1]/l];const o=(p,m,k)=>f(p[0]+m[0]*k)+' '+f(p[1]+m[1]*k);
 const ang=Math.atan2(h[1]-e[1],h[0]-e[0])*180/Math.PI;
 return `<circle cx="${f(s[0])}" cy="${f(s[1])}" r="${w[0]*.7+4.5}" fill="${col}"/><path d="M${o(s,n1,w[0]*.7)}Q${o(e,nm,w[1]*1.18)} ${o(h,n2,w[2])}L${o(h,n2,-w[2])}Q${o(e,nm,-w[1]*1.18)} ${o(s,n1,-w[0]*.7)}Z" fill="${col}" stroke="${col}" stroke-width="9" stroke-linejoin="round"/><ellipse cx="${f(h[0])}" cy="${f(h[1])}" rx="4.5" ry="${w[2]}" transform="rotate(${f(ang)} ${f(h[0])} ${f(h[1])})" fill="${ins}"/>`}
const arms=p=>{const[aL,bL]=armAngles(p.hipx+38,p.hipy-38,43,p.hipy<0?-1:1,0),[aR,bR]=armAngles(p.fx-39,p.fy-18,44,1,-Math.PI);return{aL,bL,aR,bR}};
function draw(q){const p={...REST,...q};if(p.aL===undefined)Object.assign(p,arms(p));let s='';
 const air=Math.max(0,-p.y);
 s+=`<ellipse cx="160" cy="408" rx="${f(84-air*.35)}" ry="${f(20-air*.09)}" fill="${C.floor}"/>`;
 // legs: hip and foot are placed, the knee follows
 const BY=-22+p.y+p.sq*21,hipY=318+BY,hs=p.lean*.55;
 // loose pants: a tube that follows the knee and widens to the hem, just above the ankle
 const pant=(a,k,h,near)=>{const B=(t)=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]];
  const L=[],R=[],cuffL=[],cuffR=[];for(let i=0;i<=10;i++){const t=i/10*.86,p0=B(t),p1=B(t+.02),l=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])||1,nx=-(p1[1]-p0[1])/l,ny=(p1[0]-p0[0])/l,w=17+t*3.5;const a1=[p0[0]+nx*w,p0[1]+ny*w],b1=[p0[0]-nx*w,p0[1]-ny*w];L.push(a1);R.unshift(b1);if(i>=9){cuffL.push(a1);cuffR.unshift(b1)}}
  const P=q=>'M'+q.map(z=>f(z[0])+' '+f(z[1])).join('L')+'Z',c=near?C.top:C.pants,c2=near?C.pants:C.cuffP;
  return `<path d="${P([...L,...R])}" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><path d="${P([...cuffL,...cuffR])}" fill="${c2}" stroke="${c2}" stroke-width="5" stroke-linejoin="round"/>`};
 const leg=(hx,fx,lift,side,rot,near)=>{const F=[fx,384-lift],h=F,k0=knee([hx+hs,hipY],h,91,side),k=[(hx+hs+h[0])/2+1.35*(k0[0]-(hx+hs+h[0])/2),(hipY+h[1])/2+1.35*(k0[1]-(hipY+h[1])/2)];const c=near?C.skin:C.skinD;
  const t=[hx+hs+(k[0]-hx-hs)*.74,hipY+(k[1]-hipY)*.74];
  return `<path d="M${f(hx+hs)} ${f(hipY)}Q${f(k[0])} ${f(k[1])} ${f(h[0])} ${f(h[1])}" stroke="${c}" stroke-width="16" fill="none" stroke-linecap="round"/><g transform="translate(${f(h[0])} ${f(h[1]+12)}) rotate(${f(rot)} -8 0)"><g transform="translate(0 ${f(p.drop*9)}) rotate(${f(p.drop*13)} 14 0)"><rect x="-13" y="2" width="8" height="12" rx="2.5" fill="${C.woodD}"/><rect x="11" y="2" width="8" height="12" rx="2.5" fill="${C.woodD}"/><rect x="-20" y="-5" width="47" height="10" rx="5" fill="${C.wood}"/></g><path d="M-10 -3V-14Q-4 -20 6 -15Q22 -14 24 -3Z" fill="${c}"/><path d="M-6 -4L8 -15L19 -4" stroke="${C.hair}" stroke-width="5" fill="none" stroke-linejoin="round"/></g>`+
  pant([hx+hs,hipY],k,h,near)};
 s+=leg(181,p.fRx,p.legR,-1,p.walk?p.legR*1.1:p.legR*.2-p.tap*16,0)+leg(140,p.fLx,p.legL,p.walk?-1:1,p.walk?p.legL*1.1:p.legL*.22,1);
 s+=`<g transform="translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 350)"><g transform="translate(160 350) scale(${f(1+p.sq*.07)==='1.0'?1:(1+p.sq*.07).toFixed(3)} ${(1-p.sq*.09).toFixed(3)}) translate(-160 -350)">`;
 const cs=p.coatS;
 s+=`<path d="M121 290H201V318Q201 326 193 326H129Q121 326 121 318Z" fill="${C.pants}"/>`;
 const SL=[123,224],SR=[202,226];
 // far arm, holding the fan
 const [er,hr]=arm(SR,p.aR,p.bR,44);
 s+=`<path d="M136 200H186L198 306Q164 314 128 306Z" fill="${C.fan}"/>`;
 s+=`<path d="M146 196H179V212Q176 230 162 230Q148 229 146 212Z" fill="${C.skinD}"/>`;
 s+=`<path d="M182 205Q208 208 213 236L${f(232+cs)} 308Q${f(235+cs)} 322 ${f(220+cs)} 323L${f(204+cs*.6)} 324Q194 324 193 314Z" fill="${C.coatD}"/>`;
 s+=`<path d="M142 204Q112 207 107 238L${f(84+cs)} 310Q${f(81+cs)} 327 ${f(98+cs)} 328L${f(144+cs*.6)} 330Q158 330 158 318L153 262Z" fill="${C.coat}"/>`;
 s+=`<path d="M138 203L151 198L166 262L${f(170+cs*.5)} 321Q${f(166+cs*.5)} 331 ${f(151+cs*.6)} 330L152 268Z" fill="${C.hair}"/><path d="M188 204L176 200L181 262L${f(188+cs*.5)} 316Q${f(193+cs*.5)} 325 ${f(202+cs*.6)} 324L190 262Z" fill="${C.hairD}"/>`;
 // near arm, hand on hip
 const [el,hl]=arm(SL,p.aL,p.bL,43);
 const up=hl[1]<SL[1]-4,ha=Math.atan2(hl[1]-el[1],hl[0]-el[0]);
 const hl2=[hl[0]+Math.cos(ha)*9,hl[1]+Math.sin(ha)*9];
 s+=up?`<g transform="translate(${f(hl2[0])} ${f(hl2[1])}) rotate(${f(ha*180/Math.PI+90)}) scale(1.4)"><rect x="-9" y="-9" width="18" height="15" rx="6" fill="${C.skin}"/>${[[-7.4,-20],[-2.6,-5],[2.6,7],[7.4,20]].map(([x,a],i)=>`<rect x="${x-2.3}" y="${i==1||i==2?-22:-19}" width="4.6" height="16" rx="2.3" fill="${C.skin}" transform="rotate(${a*.6} ${x} -6)"/>`).join('')}<rect x="7" y="-10" width="5" height="13" rx="2.5" transform="rotate(58 9 0)" fill="${C.skin}"/><path d="M-4 -2Q1 -5 5 0" stroke="${C.skinD}" stroke-width="1.8" fill="none" stroke-linecap="round"/></g>`:`<circle cx="${f(hl2[0])}" cy="${f(hl2[1])}" r="12.5" fill="${C.skin}"/><path d="M${f(hl2[0]+3)} ${f(hl2[1]-3)}h8M${f(hl2[0]+3)} ${f(hl2[1]+3)}h8" stroke="${C.skinD}" stroke-width="2.4" stroke-linecap="round"/>`;
 const armL=sleeve(SL,el,hl,[16,15,17],C.coat,C.cuff);
 if(!up)s+=armL;
 // HEAD
 let head=`<g transform="translate(${f(p.hx)} ${f(p.hy)}) rotate(${f(p.tilt)} 162 205)">`;
 const hj=p.hair,hv=p.hairY;
 head+=`<path d="M112 128Q96 150 101 188Q102 200 114 199L132 190V128Z" fill="${C.hairD}"/>`;
 head+=`<circle cx="216" cy="166" r="12" fill="${C.skin}"/>`;
 head+=`<path d="M121 113H206L213 172Q214 215 166 215Q114 215 116 172Z" fill="${C.skin}"/><circle cx="118" cy="167" r="12.5" fill="${C.skin}"/><circle cx="117" cy="186" r="6.5" fill="${C.coat}"/>`;
 // eyes
 const ex=[149,185],ey=158,R=19;
 ex.forEach((x,i)=>{const L=Math.min(1,Math.max(0,p.lid+(i?p.lidB:0)));const px=x+p.look*8,py=ey+p.ly*6+1;
  const id=uid();
  head+=`<clipPath id="${id}"><circle cx="${x}" cy="${ey}" r="${R}"/></clipPath><g clip-path="url(#${id})"><circle cx="${x}" cy="${ey}" r="${R}" fill="#fff"/><rect x="${f(px-7.5)}" y="${f(py-11)}" width="15" height="22" rx="7.5" fill="${C.ink}"/><circle cx="${f(px-5)}" cy="${f(py-7)}" r="4.6" fill="#fff"/><rect x="${x-R-1}" y="${ey-R-1}" width="${2*R+2}" height="${f((2*R+2)*L)}" fill="${C.skinD}"/></g>`;
});
 head+=`<path d="M168 163Q178 176 175 181Q168 187 161 181Q158 176 168 163Z" fill="${C.skinD}"/>`;
 // mouth, a little to one side
 const mx=157+p.look*3,my=195;
 if(p.mo>.08){const w=13+p.mo*5,h=5+p.mo*17,id=uid();head+=`<clipPath id="${id}"><path d="M${f(mx-w)} ${my-5}Q${mx} ${my-1} ${f(mx+w)} ${my-7}Q${f(mx+w)} ${f(my-5+h)} ${f(mx+1)} ${f(my-5+h)}Q${f(mx-w)} ${f(my-5+h)} ${f(mx-w)} ${my-5}Z"/></clipPath><g clip-path="url(#${id})"><rect x="${mx-30}" y="${my-12}" width="60" height="40" fill="${C.mouth}"/><rect x="${mx-30}" y="${my-12}" width="60" height="11.5" fill="#fff"/><ellipse cx="${mx+2}" cy="${f(my-3+h)}" rx="${f(w*.75)}" ry="${f(h*.4)}" fill="${C.tongue}"/></g>`}
 else head+=`<path d="M${f(mx-12)} ${f(my-1*p.smile)}Q${f(mx-3)} ${f(my+8*p.smile)} ${f(mx+12)} ${f(my-4*p.smile)}" stroke="${C.mouth}" stroke-width="4.5" stroke-linecap="round" fill="none"/>`;
 // hair like a breaking wave: root stays on the head, the tip lags behind
 const W=(dx,dy)=>{const q=(x,y,k)=>f(x+dx+hj*k)+' '+f(y+dy+hv*k);return `M${q(113,157,0)}C${q(76,140,.1)} ${q(74,66,.5)} ${q(122,36,.8)}C${q(172,6,1)} ${q(240,24,1.2)} ${q(248,80,1.5)}C${q(249,95,1.5)} ${q(234,97,1.5)} ${q(229,85,1.4)}C${q(220,65,1.2)} ${q(197,66,.9)} ${q(188,82,.6)}C${q(182,97,.3)} ${q(193,104,.1)} ${q(210,107,0)}C${q(221,109,0)} ${q(221,126,0)} ${q(210,126,0)}C${q(186,130,0)} ${q(152,128,0)} ${q(133,119,0)}C${q(134,142,0)} ${q(128,158,0)} ${q(113,157,0)}Z`};
 const wid=uid();
 head+=`<clipPath id="${wid}"><path d="${W(0,0)}"/></clipPath><g clip-path="url(#${wid})"><path d="${W(0,0)}" fill="${C.hairL}"/><path d="${W(-3,15)}" fill="${C.hair}" stroke="${C.hair}" stroke-width="2"/><rect x="60" y="105" width="180" height="70" fill="${C.hair}"/><rect x="150" y="80" width="66" height="40" fill="${C.hair}"/><path d="M60 175V60Q104 76 104 112Q105 150 133 170Z" fill="${C.hairD}"/></g></g>`;
 {const tip=(x,y,k,R)=>`<circle cx="${f(x+hj*k)}" cy="${f(y+hv*k)}" r="${R}" fill="${C.hairL}"/>`;
  let foam=tip(247,76,1.5,8)+tip(244,90,1.5,9)+tip(231,92,1.45,7.5)+tip(224,81,1.35,5.5)+tip(253,104,1.6,4.5)+tip(238,108,1.6,3.4);
  if(p.splash>.02){const u=p.splash;foam+=[[44,-34,8],[62,2,6],[20,-58,7],[-14,-50,5.5],[50,36,5]].map(([x,y,R])=>`<circle cx="${f(246+hj*1.5+x*u*1.3)}" cy="${f(84+hv*1.5+y*u*1.3+u*u*22)}" r="${f(R*Math.min(1,(1-u)*3+.05))}" fill="${C.hairL}"/>`).join('')}
  head=head.slice(0,-4)+foam;
  ex.forEach((x,i)=>{const o=i?1:-1,ya=ey-25-p.brow*9,inn=(1-p.brow)*3-(p.smile<0?7:0);head+=`<path d="M${x-12*o} ${f(ya+inn)}Q${x} ${f(ya-6-p.brow*3)} ${x+12*o} ${f(ya+1)}" stroke="${C.brow}" stroke-width="6.5" stroke-linecap="round" fill="none"/>`});
  head+='</g>'}
 // fan and its hand
 const fa=p.fan;const wa=Math.atan2(hr[1]-er[1],hr[0]-er[0]),hh=[hr[0]+Math.cos(wa)*8,hr[1]+Math.sin(wa)*8];
 const fan=`<g transform="translate(${f(hh[0])} ${f(hh[1])}) rotate(${f(fa)})"><rect x="-4" y="-34" width="8" height="54" rx="4" fill="${C.woodD}"/><rect x="-38" y="-90" width="76" height="62" rx="25" fill="${C.fan}"/><path d="M-38 -56Q-26 -68 -13 -57T13 -57T38 -57V-53Q38 -28 13 -28H-13Q-38 -28 -38 -53Z" fill="${C.fanD}"/><path d="M0 -30V-48M-3 -30L-14 -44M3 -30L14 -44" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="-12" y="-9" width="24" height="21" rx="10" fill="${C.skin}"/><path d="M-3 -3H9M-3 4H9" stroke="${C.skinD}" stroke-width="2.6" stroke-linecap="round"/></g>`;
 s+=head;
 s+=sleeve(SR,er,hr,[15,14,16],C.coatD,C.cuff)+fan;
 if(up)s+=armL;
 return s+'</g></g>'}
// moods over time: springs pull every number to its target
const P={rest:{},look:{look:-.8,lid:.34,tilt:-5,lean:-2},shut:{lid:1},
 hello:{lid:.1,brow:.7,mo:.8,tilt:6,lean:3,hipx:-100,hipy:-46,fx:92,fy:66,fan:28,legL:9,fLx:114},
 talk:{lid:.2,brow:.35,mo:.5,tilt:4,lean:3,fx:104,fy:30,fan:36},
 crouch:{sq:1.75,lid:.75,lean:-3,hipx:-58,hipy:92,fx:96,fy:76,fan:48,hy:6,tilt:-4,fLx:120,fRx:202},
 up:{y:-62,sq:-1,lid:0,brow:1,mo:1,tilt:4,lean:3,hipx:-98,hipy:-44,fx:122,fy:-22,fan:44,ly:-.3,legL:66,legR:112,fLx:114,fRx:200,drop:1},
 proud:{lid:.5,smile:1.3,tilt:8,lean:-5,fx:104,fy:44,fan:14,brow:.5,look:.7,fLx:118,fRx:206},
 oops:{lid:.12,brow:.8,look:-.7,ly:.2,smile:-.9,tilt:-8,hy:5,lean:-3,fx:92,fy:72,fan:16,sq:.45,droop:1,fLx:138,fRx:182}};
const K={y:[.3,.62],sq:[.32,.6],legL:[.3,.62],legR:[.26,.64],drop:[.2,.7],splash:[1,.5],lid:[.5,.5],look:[.34,.55],mo:[.5,.5],fan:[.16,.7],hipx:[.17,.7],hipy:[.17,.7],fx:[.17,.7],fy:[.17,.7],aL:[.17,.68],bL:[.15,.7],aR:[.17,.68],bR:[.15,.7],lean:[.14,.72],tilt:[.12,.76],hair:[.1,.84],hairY:[.1,.84]};
// everything is pulled to its target by a spring; a stiffer spring moves first, so arms, head and hair follow the body
function player(){const x={...REST,...arms(REST)},v={};for(const k in x)v[k]=0;let ly=0;return (mood,t,extra={},hold={})=>{const T={...REST,...P[mood],...extra};
 Object.assign(T,arms(T));T.hair=-(v.lean*2.2+v.tilt*2.4)+T.droop*9;T.hairY=-v.y*1.6-v.hy+T.droop*15;
 for(const k in x){const[a,d]=K[k]||[.2,.7];v[k]=(v[k]+(T[k]-x[k])*a*.45)*(1-(1-d)*.75);x[k]+=v[k]}Object.assign(x,hold);for(const k in hold)v[k]=0;return{...x,lid:Math.min(1,Math.max(0,x.lid))}}}
export {player,draw,REST,P,C};
