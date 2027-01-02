// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Yuta: the little brother. Wears the folded-paper samurai helmet children make in May, waves a rolled-paper sword, and his pet beetle is the crest
import {knee,armAngles,arm,sleeve2,f,uid,tube,openHand,eyes,mouth,brows,player} from './kit';
const C={skin:'#E9A877',skinD:'#C57F50',hair:'#9A5CF5',hairD:'#7539D6',hairL:'#C39BFF',pap:'#FFD23F',papD:'#F5AE12',papL:'#FFE78A',rev:'#FF5F8F',revD:'#DE3A6E',sw:'#F4F8FF',swD:'#CBD8EC',swL:'#8FA3C4',gold:'#FFD23F',goldD:'#F5A800',band:'#FFFFFF',bandD:'#D6E4F5',top:'#19C5DA',topD:'#0E9DB6',line:'#0A7F96',pants:'#FFC831',pantsD:'#F0A200',hem:'#FFD23F',hemD:'#F5A800',cuff:'#FFFFFF',cuffD:'#DDE8F5',sole:'#8D6BFF',soleD:'#6E4DE6',strap:'#FFFFFF',bug:'#7A3B2E',bugD:'#56251D',bugL:'#B0644E',stick:'#FFE9B8',brow:'#5B27B0',ink:'#33323A',mouth:'#7E2430',tongue:'#FF7F8C',floor:'var(--floor,#D8D0C0)'};
const A=35,SL=[129,228],SR=[195,228];
const arms=p=>{const[aL,bL]=armAngles(p.hipx,p.hipy,A,p.eL,0),[aR,bR]=armAngles(p.fx,p.fy,A,p.eR,-Math.PI);return{aL:aL+(p.dAL||0),bL:bL+(p.dBL||0),aR:aR+(p.dAR||0),bR:bR+(p.dBR||0)}};
const REST={y:0,sq:0,lean:0,tilt:0,hx:0,hy:0,look:.5,ly:0,lid:.06,brow:.6,mo:0,smile:1.2,happy:0,eL:1,eR:1,hipx:-17,hipy:50,fx:42,fy:16,sp:-1.05,open:0,wL:0,hair:0,hairY:0,cap:0,capr:0,flop:0,legL:0,legR:0,fLx:128,fRx:196,rL:0,rR:0,run:0,boom:0,boomO:0,bug:0,wing:0};
Object.assign(REST,arms(REST));
const COL=[C.gold,C.hairL,'#6FF0FF'];
// squares of coloured paper that burst up and flutter down
function boom(p){if(p.boomO<.01||p.boom<=0)return'';const k=p.boom;let s=`<g opacity="${f(p.boomO)}">`;const R=1-Math.exp(-k*3.2);
 for(let i=0;i<26;i++){const h=n=>{const v=Math.sin(i*78.2+n*37.7)*43758.5;return v-Math.floor(v)},a=-Math.PI*(.02+.96*(i+.5)/26),v=120+h(1)*105,x=160+Math.cos(a)*v*R*1.05+Math.sin(k*4+i)*7,y=120+Math.sin(a)*v*R+k*k*(42+h(2)*26),w=Math.cos(k*(5+h(3)*5)+i),z=6+h(4)*3,c=[C.pap,C.rev,'#6FF0FF','#fff'][i%4];
  s+=`<path d="M${f(-z)} ${f(-z*w)}L${f(z)} ${f(-z*w*.8)}L${f(z)} ${f(z*w)}L${f(-z)} ${f(z*w*.8)}Z" fill="${c}" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" transform="translate(${f(x)} ${f(y)}) rotate(${f(i*47+k*110*(h(5)-.5))})"/>`}
 return s+'</g>'}
// rolled-paper sword: stiff until he is sad, then it bends in the middle
function sword(x,y,a,p){const b=p.flop,A=a+b*.25,L1=50,mx=x+Math.cos(A)*L1,my=y+Math.sin(A)*L1,B=A+b*1.75,ex=mx+Math.cos(B)*56,ey=my+Math.sin(B)*56,bx=x-Math.cos(A)*20,by=y-Math.sin(A)*20,q=(1-b),cx=mx+(b?0:0),d=`M${f(bx)} ${f(by)}L${f(x+Math.cos(A)*(L1-14))} ${f(y+Math.sin(A)*(L1-14))}Q${f(cx)} ${f(my)} ${f(mx+Math.cos(B)*14)} ${f(my+Math.sin(B)*14)}L${f(ex)} ${f(ey)}`,n=-Math.sin(A)*3.4,m=Math.cos(A)*3.4,n2=-Math.sin(B)*3.4,m2=Math.cos(B)*3.4;
 const tick=(px,py,g)=>[-10,0,10].map(k=>`<path d="M${f(px+Math.cos(g)*k+Math.sin(g)*5)} ${f(py+Math.sin(g)*k-Math.cos(g)*5)}L${f(px+Math.cos(g)*k+Math.sin(g)*1)} ${f(py+Math.sin(g)*k-Math.cos(g)*1)}" stroke="${C.swL}" stroke-width="3.4" stroke-linecap="round"/>`).join('');
 return `<path d="${d}" stroke="${C.sw}" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M${f(x+n)} ${f(y+m)}L${f(x+Math.cos(A)*(L1-14)+n)} ${f(y+Math.sin(A)*(L1-14)+m)}Q${f(mx+n)} ${f(my+m)} ${f(mx+Math.cos(B)*14+n2)} ${f(my+Math.sin(B)*14+m2)}L${f(ex+n2)} ${f(ey+m2)}" stroke="${C.swD}" stroke-width="6" stroke-linecap="round" fill="none"/>`+tick(x+Math.cos(A)*30,y+Math.sin(A)*30,A)+tick(mx+Math.cos(B)*32,my+Math.sin(B)*32,B)
 +`<path d="M${f(x+Math.cos(A)*14+Math.sin(A)*14)} ${f(y+Math.sin(A)*14-Math.cos(A)*14)}L${f(x+Math.cos(A)*14-Math.sin(A)*14)} ${f(y+Math.sin(A)*14+Math.cos(A)*14)}" stroke="${C.rev}" stroke-width="8" stroke-linecap="round"/>`}
function beetle(p){const g=Math.sin((p.wt||0)*9)*(.5+p.bug),w=p.wing;
 return `<g transform="translate(147 ${f(262-p.bug*6)}) rotate(${f(-10+g*2.5)})"><path d="M-9 -4L-17 ${f(-9+g*2)}M-10 5L-19 ${f(5-g*2)}M-9 13L-16 ${f(19+g*2)}M9 -4L17 ${f(-9-g*2)}M10 5L19 ${f(5+g*2)}M9 13L16 ${f(19-g*2)}" stroke="${C.bugD}" stroke-width="3.4" stroke-linecap="round"/>`
  +(w>.05?`<ellipse cx="-13" cy="6" rx="15" ry="7" transform="rotate(${f(-30*w)})" fill="#D8FBFF" opacity=".9"/><ellipse cx="13" cy="6" rx="15" ry="7" transform="rotate(${f(30*w)})" fill="#D8FBFF" opacity=".9"/>`:'')
  +`<path d="M0 -13V-25M0 -25L-6 -31M0 -25L6 -31" stroke="${C.bugD}" stroke-width="4.4" stroke-linecap="round"/><ellipse cx="0" cy="-9" rx="9" ry="7" fill="${C.bugD}"/><ellipse cx="0" cy="6" rx="12.5" ry="15" fill="${C.bug}"/><path d="M0 -8V20" stroke="${C.bugD}" stroke-width="2"/><path d="M-6 -1Q-8 5 -6 11" stroke="${C.bugL}" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="-4" cy="-11" r="1.9" fill="#fff"/><circle cx="4" cy="-11" r="1.9" fill="#fff"/></g>`}
function draw(q){const p={...REST,...q};if(q.aL===undefined)Object.assign(p,arms(p));const air=Math.max(0,-p.y);
 let s=boom(p)+`<ellipse cx="160" cy="408" rx="${f(74-air*.3)}" ry="${f(18-air*.08)}" fill="${C.floor}"/>`;
 const BY=2+p.y+p.sq*18,hipY=296+BY,hs=p.lean*.35,L=p.lean*Math.PI/180;
 const leg=(hx,fx,lift,side,rot,near)=>{const h=[fx,386-lift],a=[hx+hs,hipY],k0=knee(a,h,p.run?86:87,side),mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,k=[mx+1.3*(k0[0]-mx),my+1.3*(k0[1]-my)],B=t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]];
  let d='';for(let i=0;i<=10;i++){const z=B(.3+.7*i/10);d+=(i?'L':'M')+f(z[0])+' '+f(z[1])}const e=B(.9),sh=Math.atan2(h[1]-e[1],h[0]-e[0])*57.3-90,m=B(.55),n=B(.6),an=Math.atan2(n[1]-m[1],n[0]-m[0])*57.3-90;
  return `<path d="${d}" stroke="${near?C.skin:C.skinD}" stroke-width="17" stroke-linecap="round" fill="none"/><g transform="translate(${f(h[0])} ${f(h[1]+12)}) rotate(${f(p.run?sh*.85+rot:rot)} -4 -8)"><path d="M-10 4V-10Q4 -14 14 -8Q26 -6 27 4Z" fill="${near?C.skin:C.skinD}"/><path d="M0 -10Q10 -8 13 3M20 -7Q14 -5 12 2" stroke="${C.strap}" stroke-width="4.5" fill="none" stroke-linecap="round"/><rect x="-15" y="0" width="46" height="10" rx="5" fill="${near?C.sole:C.soleD}"/></g>`
   +tube(a,k,h,20,25,.56,near?C.pants:C.pantsD)+`<rect x="-24" y="-9" width="48" height="10" rx="3" fill="${near?C.cuff:C.cuffD}" transform="translate(${f(m[0])} ${f(m[1])}) rotate(${f(an)})"/>`};
 s+=leg(176,p.fRx,p.legR,-1,p.run?p.rR:p.legR*.3,0)+leg(147,p.fLx,p.legL,p.run?-1:1,p.run?p.rL:-p.legL*.2,1);
 s+=`<g transform="translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 312)"><g transform="translate(160 312) scale(${(1+p.sq*.07).toFixed(4)} ${(1-p.sq*.09).toFixed(4)}) translate(-160 -312)">`;
 const limb=(S,a,b,near)=>{const[e,h]=arm(S,a,b,A),w=Math.atan2(h[1]-e[1],h[0]-e[0]),g=Math.atan2(e[1]-S[1],e[0]-S[0]),c=near?C.top:C.topD,m=[S[0]+(e[0]-S[0])*.95,S[1]+(e[1]-S[1])*.95];
  return{h,w,s:`<path d="M${f(m[0])} ${f(m[1])}L${f(e[0])} ${f(e[1])}L${f(h[0])} ${f(h[1])}" stroke="${C.skin}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`+tube(S,[(S[0]+m[0])/2,(S[1]+m[1])/2],m,14,20,.98,c)+`<circle cx="${S[0]}" cy="${S[1]}" r="16" fill="${c}"/><path d="M${f(m[0]-Math.sin(g)*21)} ${f(m[1]+Math.cos(g)*21)}L${f(m[0]+Math.sin(g)*21)} ${f(m[1]-Math.cos(g)*21)}" stroke="${near?C.hem:C.hemD}" stroke-width="7" stroke-linecap="round"/>`}};
 const aL=limb(SL,p.aL,p.bL,1),aR=limb(SR,p.aR,p.bR,0),hL=[aL.h[0]+Math.cos(aL.w)*8,aL.h[1]+Math.sin(aL.w)*8],hh=[aR.h[0]+Math.cos(aR.w)*7,aR.h[1]+Math.sin(aR.w)*7];
 // jinbei: wrap top tied at the side, sprinkled with little fireworks
 const bd='M140 205Q113 206 111 230L108 306Q160 322 214 306L212 230Q209 206 184 205Z',id=uid(),star=(x,y,r,c)=>Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2;return`<path d="M${f(x+Math.cos(a)*r*.4)} ${f(y+Math.sin(a)*r*.4)}L${f(x+Math.cos(a)*r)} ${f(y+Math.sin(a)*r)}" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`}).join('');
 s+=`<clipPath id="${id}"><path d="${bd}"/></clipPath><path d="${bd}" fill="${C.top}"/><g clip-path="url(#${id})"><path d="M186 196L178 330H230V196Z" fill="${C.topD}"/><path d="M145 200L163 240L181 200Z" fill="${C.skinD}"/><path d="M144 198L170 252" stroke="${C.goldD}" stroke-width="11"/><path d="M182 196L128 318" stroke="${C.gold}" stroke-width="12"/><path d="M100 291Q160 303 220 291" stroke="#fff" stroke-width="6" fill="none"/></g><path d="M124 300l-9 9M124 300l-2 13" stroke="${C.gold}" stroke-width="5" stroke-linecap="round"/>`+beetle(p);
 s+=`<rect x="150" y="190" width="26" height="24" rx="10" fill="${C.skinD}"/>`;
 // HEAD
 let h=`<g transform="translate(${f(p.hx)} ${f(p.hy)}) rotate(${f(p.tilt)} 162 206)">`;
 const cx=163,cy=122,tw=Math.sin((p.wt||0)*2.2);
 const o=p.hair*.22;
 h+=`<path d="M112 112Q92 120 ${f(92+o)} 138L${f(80+o)} 146L${f(95+o)} 154L${f(86+o)} 168L${f(102+o)} 172L${f(100+o)} 186L118 180V112Z" fill="${C.hairD}" stroke="${C.hairD}" stroke-width="4" stroke-linejoin="round"/><path d="M212 112L${f(228+o)} 132L${f(224+o)} 150L${f(217+o)} 158V112Z" fill="${C.hairD}" stroke="${C.hairD}" stroke-width="4" stroke-linejoin="round"/>`;
 h+=`<path d="M113 116H213L214 168Q213 194 193 205Q163 218 134 205Q113 194 112 168Z" fill="${C.skin}"/><circle cx="111" cy="166" r="12" fill="${C.skin}"/><circle cx="215" cy="166" r="11" fill="${C.skinD}"/><path d="M107 162Q113 162 113 169" stroke="${C.skinD}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 const ex=[144,187],ey=158;
 if(p.happy>.5)h+=ex.map(x=>`<path d="M${x-14} ${ey+6}Q${x} ${ey-14} ${x+14} ${ey+6}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" fill="none"/>`).join('');else h+=eyes(p,C,ex,ey,21.5);
 h+=`<ellipse cx="166" cy="176" rx="6.5" ry="5" fill="${C.skinD}"/>`+mouth(p,C,160+p.look*3,193);
 h+=`<rect x="-14" y="-4.5" width="21" height="9" rx="4.5" fill="#FFF3D6" transform="translate(195 187) rotate(-24)"/><rect x="-6.5" y="-4.5" width="6" height="9" fill="#F2D9A8" transform="translate(195 187) rotate(-24)"/>`;
 h+=brows(p,C,ex,ey,22);
 // short choppy fringe
 h+=`<path d="M109 144V108H217V146L${f(208+o*.4)} 130L${f(196+o*.6)} 145L${f(181+o*.6)} 129L${f(165+o*.6)} 143L${f(149+o*.6)} 129L${f(131+o*.6)} 145L${f(120+o*.4)} 131Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="5" stroke-linejoin="round"/>`;
 // paper helmet: it hops when he jumps and slips over his eyes when he is sad
 const T=(pts,c)=>`<path d="M${pts.map(z=>z.join(' ')).join('L')}Z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`;
 h+=`<g transform="translate(${f(p.hair*.12)} ${f(Math.min(6,p.hairY*.42)+p.cap*30)}) rotate(${f(p.capr+p.hair*.12)} 163 128)">`+T([[163,20],[242,120],[84,120]],C.pap)+T([[163,20],[242,120],[163,120]],C.papD)
  +T([[74,136],[98,106],[228,106],[252,136]],C.papL)+T([[163,106],[228,106],[252,136],[163,136]],C.pap)
  +T([[163,126],[108,104],[66,30],[130,84]],C.sw)+T([[163,126],[130,84],[66,30],[126,100]],C.swD)+T([[163,126],[218,104],[260,30],[196,84]],C.sw)+T([[163,126],[196,84],[260,30],[200,100]],C.swD)
  +T([[163,72],[206,136],[120,136]],C.pap)+T([[163,72],[206,136],[163,136]],C.papD)+`<circle cx="163" cy="112" r="12" fill="${C.rev}"/>`+'</g>';
 h+='</g>';
 // sword hand
 const spark=sword(hh[0],hh[1],p.sp-L,p);
 const handR=`<circle cx="${f(hh[0])}" cy="${f(hh[1])}" r="11.5" fill="${C.skin}"/><path d="M${f(hh[0]-3)} ${f(hh[1]-3)}h7M${f(hh[0]-3)} ${f(hh[1]+3)}h7" stroke="${C.skinD}" stroke-width="2.4" stroke-linecap="round"/>`;
 const handL=p.open>.5?openHand(hL[0],hL[1],(aL.w+p.wL)*57.3+90,C):`<circle cx="${f(hL[0])}" cy="${f(hL[1])}" r="11.5" fill="${C.skin}"/>`;
 s+=h+spark+aR.s+handR+aL.s+handL+'</g></g>';
 return `<g transform="translate(160 408) scale(.87) translate(-160 -408)">${s}</g>`}
const P={rest:{},raise:{lid:.1,brow:.1,look:.9,mo:.35,lean:-4,hipx:-17,hipy:50,fx:55,fy:-38,sp:-1.3,sq:.2,fLx:122,fRx:206},
 chop:{lid:.05,brow:.2,look:.9,mo:.9,lean:9,hipx:-26,hipy:42,fx:62,fy:14,sp:.05,sq:.8,fLx:112,fRx:216},
 push:{eL:-1,hipx:-34,hipy:-55,cap:.25,flop:.6,smile:-.4,lid:.1,look:.5,fx:36,fy:26,sp:-.8,tilt:-3,sq:.2},
 look:{look:-.8,ly:.5,tilt:-5,mo:.2,bug:1},
 run:{run:1,lean:12,tilt:-6,mo:.9,smile:1.4,brow:.9,look:.9,open:1,eL:-1,hipx:-66,hipy:-10,fx:58,fy:-30,sp:-.75},
 skid:{lean:-10,tilt:4,sq:.7,mo:.2,brow:1,open:1,eL:-1,hipx:-60,hipy:-22,fx:56,fy:-6,fLx:128,fRx:216,look:.6},
 hello:{open:1,brow:.9,mo:.9,tilt:6,lean:-3,eL:-1,hipx:-50,hipy:-32},
 talk:{open:1,brow:.8,mo:.6,tilt:4,eL:-1,hipx:-58,hipy:2},
 crouch:{sq:1.9,hipx:-34,hipy:46,fx:40,fy:44,lean:4,brow:.2,mo:0,lid:.3,fLx:126,fRx:198,sp:-.6},
 up:{y:-64,sq:-1,open:1,mo:1,brow:1,happy:1,eL:-1,hipx:-44,hipy:-50,fx:46,fy:-48,legL:58,legR:46,fLx:112,fRx:212,sp:-1.2,wing:1},
 proud:{sq:.1,open:0,happy:1,mo:.9,tilt:-5,lean:-5,eL:1,hipx:-17,hipy:50,fx:48,fy:-34,sp:-1.3,fLx:126,fRx:200,bug:1},
 oops:{sq:.55,smile:-1.5,brow:.2,lid:.2,look:.7,ly:.8,tilt:7,lean:3,hipx:-4,hipy:64,fx:34,fy:34,sp:-.5,cap:1,flop:1}};
const hairOf=(v,T)=>({...arms(T),hair:-(v.lean*1.8+v.tilt*2.2),hairY:-v.y*1.3-v.hy*1.2-v.sq*3});
const S2=[.17,.6];
const pose=q=>draw(q.aL===undefined?{...q,...arms({...REST,...q})}:q),make=()=>player(REST,P,hairOf,{aL:S2,aR:S2,bL:[.16,.6],bR:[.16,.6],cap:[.2,.62],capr:[.14,.7],flop:[.16,.6],sp:[.15,.6]});
export {pose as draw,make as player,REST,P,C};
