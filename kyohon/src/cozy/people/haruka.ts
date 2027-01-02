// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Haruka: autumn maple leaves. A cape cut like a Japanese maple leaf, a long chestnut braid, and a camera for the autumn colours
import {chain,knee,armAngles,arm,sleeve2,f,uid,tube,openHand,eyes,mouth,brows,player} from './kit';
const C={skin:'#FFCFA6',skinD:'#E0A077',hair:'#B4552A',hairD:'#83381B',hairL:'#E08D4E',lf:'#FF7A2F',lfD:'#E4551F',lfL:'#FFB04D',tip:'#F0343F',tipD:'#C9233A',vein:'#FFD27A',veinD:'#FFA24A',knit:'#FFF0D6',knitD:'#E6D0AC',pt:'#1E93A6',ptD:'#14707F',ptL:'#5CC3D1',boot:'#A82A52',bootD:'#84203F',sole:'#FFE3B0',cam:'#4B5570',camD:'#363E54',lens:'#9CE7FF',met:'#E9EDF5',brow:'#54250F',ink:'#33323A',mouth:'#8A2338',tongue:'#FF7F8C',floor:'var(--floor,#D8D0C0)'};
const A=39,SL=[124,232],SR=[200,232],M=6;
const arms=p=>{const[aL,bL]=armAngles(p.hipx,p.hipy,A,p.eL,0),[aR,bR]=armAngles(p.fx,p.fy,A,p.eR,-Math.PI);return{aL:aL+(p.dAL||0),bL:bL+(p.dBL||0),aR:aR+(p.dAR||0),bR:bR+(p.dBR||0)}};
const REST={y:0,sq:0,lean:0,tilt:-2,hx:0,hy:0,look:.35,ly:0,lid:.22,brow:.5,mo:0,smile:1.2,happy:0,cross:0,eL:1,eR:-1,hipx:0,hipy:68,fx:-6,fy:40,open:0,wL:0,ct:0,fl:0,pin:0,flash:0,print:0,hair:0,hairY:0,legL:0,legR:0,fLx:126,fRx:196,walk:0,tap:0};
Object.assign(REST,arms(REST));
// a real maple leaf: seven long points, the middle one longest
const BR=[['#B4552A','#83381B','#E08D4E'],['#C25D29','#8E3C1A','#EA9A52'],['#D66726','#A04319','#F6AC5C'],['#EC8A2A','#B85C18','#FFC878'],['#F8A530','#C7731A','#FFD98C'],['#FFC043','#D0861C','#FFE6A3']];
const LOBES=[[-128,.42],[-86,.74],[-43,.94],[0,1.06],[43,.94],[86,.74],[128,.42]];
function mleaf(x,y,r,a,c,v){let d='';const pt=(g,l)=>{const u=g*Math.PI/180;return[Math.sin(u)*l*r,-Math.cos(u)*l*r]},P=z=>f(z[0])+' '+f(z[1]);LOBES.forEach(([g,l],i)=>{const n=i<6?(g+LOBES[i+1][0])/2:180,w=13;d+=(i?'L':'M')+P(pt(g-w,l*.62))+'L'+P(pt(g,l))+'L'+P(pt(g+w,l*.62))+'L'+P(pt(n,i<6?.36:.14))});
 return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 ${f(r*.1)}Q${f(r*.06)} ${f(r*.4)} ${f(-r*.06)} ${f(r*.66)}" stroke="${v}" stroke-width="${f(r*.1)}" stroke-linecap="round" fill="none"/><path d="${d}Z" fill="${c}" stroke="${c}" stroke-width="${f(r*.12)}" stroke-linejoin="round"/>${r>9?`<path d="${LOBES.slice(1,6).map(([g,l])=>'M0 0L'+P(pt(g,l*.66))).join('')}" stroke="${v}" stroke-width="${f(r*.07)}" stroke-linecap="round"/>`:''}</g>`}
// one toothed edge of the cape from a notch down to a point and back up
const lp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],PT=z=>f(z[0])+' '+f(z[1]);
function edge(a,b,out){const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,n=[-(b[1]-a[1])/l*out,(b[0]-a[0])/l*out],o=(t,k)=>{const z=lp(a,b,t);return[z[0]+n[0]*k,z[1]+n[1]*k]};return [o(.3,10),o(.6,9)]}
const redTip=(a,t,b)=>{const p=edge(a,t,1)[1],q=edge(b,t,-1)[1],m=lp(p,q,.5),c=lp(m,t,.45);return `M${PT(p)}L${PT(t)}L${PT(q)}Q${PT(c)} ${PT(p)}Z`}
const lobe=(a,t,b)=>[a,...edge(a,t,1),t,...edge(b,t,-1).reverse(),b];
function draw(q){const p={...REST,...q};if(q.aL===undefined)Object.assign(p,arms(p));const air=Math.max(0,-p.y);
 let s=`<ellipse cx="160" cy="408" rx="${f(80-air*.35)}" ry="${f(19-air*.09)}" fill="${C.floor}"/>`;
 const BY=-12+p.y+p.sq*21,hipY=312+BY,hs=p.lean*.45,Lr=p.lean*Math.PI/180;
 const body=`<g transform="translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 326)"><g transform="translate(160 326) scale(${(1+p.sq*.06).toFixed(4)} ${(1-p.sq*.08).toFixed(4)}) translate(-160 -326)">`;
 // leaves in the air, always behind her: [x,y,size,turn,colour 0..2,opacity]
 if(p.lv)s+=p.lv.map(([x,y,r,a,c,o])=>`<g opacity="${f(o)}">${mleaf(x,y,r,a,[C.tip,C.lf,C.vein][c],[C.vein,C.vein,C.lf][c])}</g>`).join('');
 // straight trousers, ankle boots
 const leg=(hx,fx,lift,side,rot,near)=>{const h=[fx,384-lift],a=[hx+hs,hipY],k0=knee(a,h,84,side),mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,k=[mx+1.35*(k0[0]-mx),my+1.35*(k0[1]-my)],B=t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]];let d='',g='';for(let i=0;i<=24;i++){const t=i/24*.86,z=B(t),w=17.5-t*3.5;d+=`M${f(z[0]-w)} ${f(z[1])}a${f(w)} ${f(w)} 0 1 0 ${f(2*w)} 0a${f(w)} ${f(w)} 0 1 0 ${f(-2*w)} 0Z`;if(i>7&&i<21)g+=(g?'L':'M')+f(z[0]-5)+' '+f(z[1])}
  const c=near?C.boot:C.bootD;
  return `<g transform="translate(${f(h[0])} ${f(h[1]+14)}) rotate(${f(rot)} -4 -8)"><path d="M-15 4V-26Q-1 -30 13 -26V-15Q16 -11 24 -9Q36 -7 36 4Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M-18 9V3H39V9Z" fill="${C.sole}" stroke="${C.sole}" stroke-width="3" stroke-linejoin="round"/><path d="M8 -20H15M9 -13H17" stroke="${C.sole}" stroke-width="3" stroke-linecap="round"/></g><path d="${d}" fill="${near?C.pt:C.ptD}"/><path d="${g}" stroke="${near?C.ptL:C.pt}" stroke-width="4" stroke-linecap="round" fill="none"/>`};
 s+=leg(180,p.fRx,p.legR,-1,p.walk?p.legR*.9:p.legR*.25-p.tap*15,0)+leg(145,p.fLx,p.legL,p.walk?-1:1,p.walk?p.legL*.9:p.legL*.2,1);
 s+=body;
 // warm jumper under the cape
 s+=`<path d="M128 222H198L204 312Q204 324 192 324H134Q122 324 122 312Z" fill="${C.knit}"/><path d="M172 222H198L204 312Q204 324 192 324H172Z" fill="${C.knitD}"/><path d="M128 318H198" stroke="${C.knitD}" stroke-width="5" stroke-linecap="round"/>`;
 // the cape: lower points of the leaf swing late and fly up in a jump
 const sw=Math.max(-16,Math.min(16,(p.hair||0)*.55)),up=Math.max(-10,Math.min(26,-(p.hairY||0)*.45))+p.fl*20,T=[[84-p.fl*22+sw,318-up],[162+sw*1.15,350-up*.5],[240+p.fl*22+sw,318-up]],N1=[129+sw*.5,283-up*.4],N2=[196+sw*.5,283-up*.4];
 const P0=[[146,212],[118,222],[108,240],...lobe([106,256-up*.3],T[0],N1),...lobe(N1,T[1],N2),...lobe(N2,T[2],[218,256-up*.3]),[216,240],[206,222],[180,212]],id=uid(),cp='M'+P0.map(PT).join('L')+'Z',ctr=[163,222];
 s+=`<clipPath id="${id}"><path d="${cp}"/></clipPath><path d="${cp}" fill="${C.lf}" stroke="${C.lf}" stroke-width="7" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="M176 200L${f(T[1][0]+4)} 350H260V200Z" fill="${C.lfD}"/></g>`
 +T.map((t,i)=>{const n=i==2,[q0,q1]=[[[106,256-up*.3],N1],[N1,N2],[N2,[218,256-up*.3]]][i];return `<path d="${redTip(q0,t,q1)}" fill="${n?C.tipD:C.tip}" stroke="${n?C.tipD:C.tip}" stroke-width="7" stroke-linejoin="round"/><path d="M${PT(ctr)}L${PT(lp(t,ctr,.16))}" stroke="${n?C.veinD:C.vein}" stroke-width="4.5" stroke-linecap="round"/>`}).join('');
 s+=`<rect x="150" y="194" width="25" height="22" rx="10" fill="${C.skinD}"/><path d="M136 214Q163 232 190 214" stroke="${C.lfL}" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M172 221Q182 219 190 214" stroke="${C.lf}" stroke-width="17" stroke-linecap="round" fill="none"/>`;
 // HEAD
 const j=p.hair,v=p.hairY,m=(x,y,k)=>f(x+j*k)+' '+f(y+v*k),ht=`<g transform="translate(${f(p.hx)} ${f(p.hy-4)}) rotate(${f(p.tilt)} 162 205)">`;let h=ht;
 h+=`<path d="M168 62Q100 60 92 122Q86 160 98 188Q106 208 128 206H206Q${m(232,216,.6)} ${m(260,200,1)}Q${m(240,196,.7)} 236 172Q238 150 234 124Q226 66 168 62Z" fill="${C.hairD}" stroke="${C.hairD}" stroke-width="4" stroke-linejoin="round"/>`;
 h+=`<path d="M116 112H212L214 168Q212 194 191 205Q164 216 138 205Q116 194 115 168Z" fill="${C.skin}"/><circle cx="217" cy="170" r="10" fill="${C.skinD}"/><circle cx="218" cy="184" r="4.5" fill="${C.vein}"/>`;
 const ex=[145,186],ey=159;
 if(p.happy>.5)h+=ex.map(x=>`<path d="M${x-14} ${ey+6}Q${x} ${ey-14} ${x+14} ${ey+6}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" fill="none"/>`).join('');
 else h+=ex.map((x,i)=>eyes({...p,look:p.look*(1-p.cross)+(i?-1.1:1.1)*p.cross,ly:p.ly*(1-p.cross)+.75*p.cross,lidB:0},C,[x],ey,20)).join('');
 h+=`<path d="M166 166Q174 176 171 181Q165 185 160 181Q158 176 166 166Z" fill="${C.skinD}"/>`+mouth(p,C,156+p.look*3,195);
 // swept fringe from a side parting, tucked behind her ear
 h+=`<path d="M200 76Q112 44 98 118Q92 156 ${m(100,188,.3)}Q${m(114,198,.3)} ${m(121,182,.3)}Q118 160 124 146Q176 144 204 96Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="4" stroke-linejoin="round"/><path d="M196 72Q228 84 231 126Q233 148 227 160Q215 158 211 146Q208 122 192 104Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="4" stroke-linejoin="round"/>`;
 h+=`<path d="M198 80Q194 96 182 108Q168 122 146 129" stroke="${C.hairD}" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M112 124Q118 92 148 80" stroke="${C.hairL}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
 h+=brows(p,C,ex,ey,27)+mleaf(212+j*.1,76+v*.1,55,24+p.pin+j*.5,C.tip,C.vein);
 if(p.nose)h+=mleaf(166+p.nose[0],180+p.nose[1],18,p.nose[2],C.tip,C.vein);
 s+=h+'</g>';
 const hd=(x,y)=>{const t=p.tilt*Math.PI/180;return[162+p.hx+(x-162)*Math.cos(t)-(y-205)*Math.sin(t),201+p.hy+(x-162)*Math.sin(t)+(y-205)*Math.cos(t)]};
 // forearms come out from under the side points of the cape
 const limb=(S,a,b,near)=>{const[e,w]=arm(S,a,b,A),g=Math.atan2(w[1]-e[1],w[0]-e[0]),c=near?C.knit:C.knitD,H=[w[0]+Math.cos(g)*13,w[1]+Math.sin(g)*13],o=near?-1:1,l=Math.hypot(e[0]-S[0],e[1]-S[1]),u=[(e[0]-S[0])/l,(e[1]-S[1])/l],drop=6+10*Math.max(0,1-Math.abs(u[1])),tipp=[e[0]+u[0]*32+o*5+sw*.3,e[1]+u[1]*32+drop],n=[-u[1]*o,u[0]*o];
  // n points to the back edge of the arm (up or out)
  const k=n[1]>0?-1:1,A1=[S[0]+n[0]*k*18,S[1]+n[1]*k*18],A2=[S[0]-n[0]*k*18,S[1]-n[1]*k*18],pts=lobe(A1,tipp,A2),area=pts.reduce((r,z,i)=>{const y=pts[(i+1)%pts.length];return r+z[0]*y[1]-y[0]*z[1]},0),P2=area>0?lobe(A2,tipp,A1):pts,cc=near?C.lf:C.lfD,bd=lp(tipp,S,.4),nn=[-u[1],u[0]];
  return{H,g,w,s:sleeve2(S,e,w,[14,13,11.5],c,C.hairD).replace(/<ellipse[^>]*>/,'')+`<path d="M${f(w[0]-Math.sin(g)*11)} ${f(w[1]+Math.cos(g)*11)}L${f(w[0]+Math.sin(g)*11)} ${f(w[1]-Math.cos(g)*11)}" stroke="${near?C.knitD:'#CDB48C'}" stroke-width="6" stroke-linecap="round"/>`,
   c:`<circle cx="${S[0]}" cy="${S[1]}" r="18.5" fill="${cc}"/><circle cx="${f(e[0])}" cy="${f(e[1])}" r="16.5" fill="${cc}"/><path d="M${P2.map(PT).join('L')}Z" fill="${cc}" stroke="${cc}" stroke-width="7" stroke-linejoin="round"/><path d="${area>0?redTip(A2,tipp,A1):redTip(A1,tipp,A2)}" fill="${near?C.tip:C.tipD}" stroke="${near?C.tip:C.tipD}" stroke-width="7" stroke-linejoin="round"/><path d="M${PT(S)}L${PT(lp(tipp,S,.2))}" stroke="${near?C.vein:C.veinD}" stroke-width="4.5" stroke-linecap="round"/>`}};
 const Lm=limb(SL,p.aL,p.bL,1),Rm=limb(SR,p.aR,p.bR,0),hand=(l,near)=>near&&p.open>.5?openHand(l.w[0]+Math.cos(l.g)*19,l.w[1]+Math.sin(l.g)*19,(l.g+p.wL)*57.3+90,C):`<circle cx="${f(l.H[0])}" cy="${f(l.H[1])}" r="12" fill="${C.skin}"/>`,wrist=(l,x)=>`<path d="M${PT(l.w)}L${PT([l.w[0]+Math.cos(l.g)*x,l.w[1]+Math.sin(l.g)*x])}" stroke="${C.skin}" stroke-width="13"/>`;
 // camera on its strap
 const cm=Rm.H,ca=p.ct,strap=`<path d="M${PT([138,214])}Q${PT([(138+cm[0])/2-10,Math.max(cm[1],240)+14])} ${PT([cm[0]-26,cm[1]])}M${PT([188,214])}Q${PT([(188+cm[0])/2+8,Math.max((214+cm[1])/2,226)])} ${PT([cm[0]+6,cm[1]-4])}" stroke="${C.boot}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
 const camera=`<g transform="translate(${f(cm[0]-8)} ${f(cm[1]-3)}) rotate(${f(ca)})">${p.print>.02?`<g transform="translate(-2 ${f(-20-p.print*26)})"><rect x="-16" y="-13" width="32" height="40" rx="3" fill="#FFF8EA"/><rect x="-12" y="-9" width="24" height="22" rx="2" fill="#8EDCF2"/>${mleaf(0,3,9,0,C.tip,C.vein)}</g>`:''}<rect x="-27" y="-17" width="50" height="35" rx="8" fill="${C.cam}"/><path d="M10 -17H15Q23 -17 23 -9V10Q23 18 15 18H10Z" fill="${C.camD}"/><path d="M-11 -17L-7 -25H7L11 -17Z" fill="${C.cam}" stroke="${C.cam}" stroke-width="3" stroke-linejoin="round"/><rect x="-27" y="-9" width="50" height="6" fill="${C.met}"/><circle cx="-2" cy="2" r="14.5" fill="${C.met}"/><circle cx="-2" cy="2" r="10.5" fill="${C.camD}"/><circle cx="-2" cy="2" r="7" fill="${C.lens}"/><circle cx="-4.5" cy="-.5" r="2.4" fill="#fff"/><rect x="-22" y="-22" width="10" height="6" rx="2.5" fill="${C.tip}"/></g>`;
 s+=wrist(Lm,12)+wrist(Rm,10)+Lm.s+Rm.s+strap+Lm.c+Rm.c+hand(Lm,1)+Lm.s.match(/<path[^>]*stroke-width="6"[^>]*>/)[0];
 // braid over her shoulder: fat links that get smaller, tied with a little leaf
 {let[x,y]=hd(110,188);const th=p.ca||Array(M).fill(.06),R=[14,17,17,16,14.5,12.5];let b='',b2='';th.forEach((a,i)=>{const r=R[i];x-=Math.sin(a)*14;y+=Math.cos(a)*14;const g=f(a*57.3);b=`<g transform="translate(${f(x)} ${f(y)}) rotate(${g})"><path d="M${-r} -5Q${-r} -13 0 -10Q${r} -13 ${r} -5Q${r+1} 5 0 11Q${-r-1} 5 ${-r} -5Z" fill="${BR[i][0]}" stroke="${BR[i][1]}" stroke-width="2.6"/><path d="M0 -9Q4 1 0 10Q${r+1} 5 ${r-1} -5Q${r} -11 0 -9Z" fill="${BR[i][1]}" opacity=".5"/><path d="M${f(-r*.55)} -4Q${f(-r*.5)} 2 ${f(-r*.15)} 5" stroke="${BR[i][2]}" stroke-width="3.2" stroke-linecap="round" fill="none"/></g>`+b});
  const a=th[M-1],g=f(a*57.3);s+=`<g transform="translate(${f(x-Math.sin(a)*10)} ${f(y+Math.cos(a)*10)}) rotate(${g})"><path d="M-7 0Q-15 16 -7 30Q-3 25 0 35Q5 26 9 28Q14 14 7 0Z" fill="#FFC943" stroke="#D0861C" stroke-width="2.6" stroke-linejoin="round"/></g>`+b+`<g transform="translate(${f(x-Math.sin(a)*11)} ${f(y+Math.cos(a)*11)}) rotate(${g})"><rect x="-9" y="-4" width="18" height="9" rx="4.5" fill="${C.pt}"/></g>`}
 s+=camera+hand(Rm,0).replace('r="12"','r="11.5"')+`<path d="M${f(Rm.H[0]-5)} ${f(Rm.H[1]-3)}h9M${f(Rm.H[0]-5)} ${f(Rm.H[1]+3)}h9" stroke="${C.skinD}" stroke-width="2.2" stroke-linecap="round"/>`;
 if(p.flash>.02&&p.flash<1){const u=p.flash,r=46*Math.sin(Math.min(1,u*1.6)*Math.PI*.62),X=cm[0]-10,Y=cm[1]-4;s+=`<path d="M${[0,1,2,3,4,5,6,7].map(i=>{const g=i*Math.PI/4+.2,R=i%2?r*.42:r*1.25;return f(X+Math.cos(g)*R)+' '+f(Y+Math.sin(g)*R)}).join('L')}Z" fill="#FFF8DC" stroke="#FFF8DC" stroke-width="5" stroke-linejoin="round" opacity="${f(Math.min(1,(1-u)*2.5))}"/>`}
 s+='</g></g>';
 return s}
const P={rest:{},look:{look:-.2,ly:-.9,tilt:-7,brow:.95,lid:.06,fx:-2,fy:36,ct:-8},
 bow:{lean:22,tilt:12,hy:4,lid:.95,hipx:4,hipy:64,fx:-16,fy:46},
 hello:{open:1,brow:.95,mo:.7,tilt:-5,lean:-2,eL:-1,hipx:-56,hipy:-26,lid:.1},
 talk:{open:1,brow:.75,mo:.5,tilt:3,eL:-1,hipx:-60,hipy:6,lid:.14},
 crouch:{sq:1.6,lid:.5,lean:3,tilt:5,hipx:-34,hipy:50,fx:10,fy:44,brow:.1,fLx:124,fRx:202},
 up:{y:-64,sq:-.8,open:1,happy:1,mo:1,brow:1,tilt:-4,lean:-3,eL:-1,hipx:-60,hipy:-24,eR:1,fx:56,fy:-36,ct:14,fl:1,legL:36,legR:54,fLx:128,fRx:198},
 snap:{sq:.5,lid:.1,brow:.9,tilt:5,lean:-3,mo:.2,eR:1,fx:14,fy:-38,ct:0,hipx:-12,hipy:58,fLx:126,fRx:198},
 proud:{print:1,smile:1.7,lid:.5,tilt:6,lean:3,brow:.85,fx:4,fy:36,ct:-8},
 oops:{sq:.3,smile:-1,lid:.15,brow:.5,tilt:0,hipx:0,hipy:69,fx:-4,fy:46,fLx:126,fRx:198}};
const hairOf=(v,T)=>({...arms(T),hair:-(v.lean*1.8+v.tilt*2.4),hairY:-v.y*1.5-v.hy});
const S=[.17,.6],wrap=pl=>{const a=chain(M,{g:72,k:190,k0:60,d:6,hi:.5,lo:-.2});return(mo,t,e,h)=>{const p=pl(mo,t,e,h),l=p.lean*Math.PI/180,T=p.tilt*Math.PI/180,X=162+p.hx+(110-162)*Math.cos(T)-(188-205)*Math.sin(T),Y=201+p.hy+(110-162)*Math.sin(T)+(188-205)*Math.cos(T)+(-12+p.y+p.sq*21),x=160+(X-160)*Math.cos(l)-(Y-326)*Math.sin(l),y=326+(X-160)*Math.sin(l)+(Y-326)*Math.cos(l);p.ca=a(x,y,.06,t).map(z=>Math.max(-.14,z-l*.9));return p}};
const pose=q=>draw(q.aL===undefined?{...q,...arms({...REST,...q})}:q),make=()=>wrap(player(REST,P,hairOf,{aL:S,aR:S,bL:[.15,.6],bR:[.1,.64],cross:[.3,.55],ct:[.14,.66],fl:[.14,.68],pin:[.14,.7],print:[.16,.6]}));
export {pose as draw,make as player,REST,P,C};
