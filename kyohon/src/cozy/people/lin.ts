// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Lin: lotus. Petal-pink bob with two lotus buds for buns, dungarees and rain boots, and a lotus leaf big enough to be her umbrella
import {knee,armAngles,arm,sleeve2,f,uid,tube,openHand,eyes,mouth,brows,player} from './kit';
const C={skin:'#F2BC8C',skinD:'#D1905F',hair:'#FF8DB8',hairD:'#E4588F',hairL:'#FFD0E0',tip:'#F0347A',tipD:'#B91F5C',core:'#FFD23F',lf:'#7ED957',lfD:'#4FB83A',lfL:'#B5F08F',stem:'#3E9E3A',bead:'#9CE7FF',beadL:'#FFFFFF',tee:'#FFF4DC',teeD:'#E8D5AE',stripe:'#FF8DB8',stripeD:'#E4588F',den:'#18A999',denD:'#0E8075',denL:'#67DDCB',btn:'#FFD23F',boot:'#FFD23F',bootD:'#F0A81C',bootL:'#FFEB9E',brow:'#B02B60',ink:'#33323A',mouth:'#8A2338',tongue:'#FF7F8C',floor:'var(--floor,#D8D0C0)'};
const A=39,SL=[125,232],SR=[199,232];
const arms=p=>{const[aL,bL]=armAngles(p.hipx,p.hipy,A,p.eL,0),[aR,bR]=armAngles(p.fx,p.fy,A,p.eR,-Math.PI);return{aL:aL+(p.dAL||0),bL:bL+(p.dBL||0),aR:aR+(p.dAR||0),bR:bR+(p.dBR||0)}};
const REST={y:0,sq:0,lean:0,tilt:-2,hx:0,hy:0,look:.35,ly:-.1,lid:.2,brow:.55,mo:0,smile:1.2,happy:0,eL:1,eR:1,hipx:-25,hipy:70,fx:59,fy:12,open:0,wL:0,la:-.06,lq:1,lt:0,ls:150,bloom:0,pour:0,wet:0,hair:0,hairY:0,legL:0,legR:0,fLx:134,fRx:190,walk:0,tap:0};
Object.assign(REST,arms(REST));
// one petal from the origin, pointing up
const petal=(a,l,w,c,t)=>`<g transform="rotate(${f(a)})"><path d="M0 2C${-w} ${f(-l*.25)} ${f(-w*.95)} ${f(-l*.66)} 0 ${-l}C${f(w*.95)} ${f(-l*.66)} ${w} ${f(-l*.25)} 0 2Z" fill="${c}"/>${t?`<path d="M${f(-w*.48)} ${f(-l*.68)}Q${f(-w*.2)} ${f(-l*.9)} 0 ${-l}Q${f(w*.2)} ${f(-l*.9)} ${f(w*.48)} ${f(-l*.68)}Q0 ${f(-l*.56)} ${f(-w*.48)} ${f(-l*.68)}Z" fill="${t}"/>`:''}</g>`;
// one petal-shaped lock from root to tip, deep pink at the point
function lock(a,b,w,bend,c,t){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),g=Math.atan2(b[1]-a[1],b[0]-a[0])*57.296-90,id=uid(),d=`M${-w*.3} 0C${f(-w*1.25+bend)} ${f(L*.34)} ${f(-w+bend)} ${f(L*.74)} 0 ${f(L)}C${f(w+bend)} ${f(L*.74)} ${f(w*1.25+bend)} ${f(L*.34)} ${w*.3} 0Z`;return `<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(g)})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${id})"><path d="M-60 ${f(L*.66)}Q0 ${f(L*.9)} 60 ${f(L*.66)}V${f(L+9)}H-60Z" fill="${t}"/></g></g>`}
// a lotus bud made of hair; it opens when she is happy and hangs when she is wet
function bud(x,y,r,b){const o=Math.max(0,b),k=1.9+o*.06,T=(a,l,w,c,t)=>petal(a,l,w,c,t);let s=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${f(k)})">`;
 s+=T(-24-o*14,42,13,C.hairD,C.tipD)+T(24+o*14,42,13,C.hairD,C.tipD)+T(0,48,15,C.hairD,C.tipD);
 if(o>.15)s+=`<ellipse cx="0" cy="${f(-12-o*9)}" rx="${f(8+o*5)}" ry="${f(4+o*4)}" fill="${C.core}"/>`+[-8,-3,3,8].map(z=>`<circle cx="${z*(.7+o*.5)}" cy="${f(-17-o*10-(Math.abs(z)<5?3:0))}" r="2.2" fill="#FFF0A8"/>`).join('');
 s+=T(-20-o*44,36,12.5,C.hair,C.tip)+T(20+o*44,36,12.5,C.hair,C.tip)+T(-8-o*27,37-o*6,14,C.hairL,C.tip)+T(9+o*27,36-o*6,14,C.hair,C.tip);
 return s+`<path d="M-13 1Q0 8 13 1L9 -7Q0 -3 -9 -7Z" fill="${C.lfD}" stroke="${C.lfD}" stroke-width="3" stroke-linejoin="round"/></g>`}
// the leaf seen from inside: a wavy round with veins; flat (lq small) when it is over her head
function leaf(x,y,a,q,t,r=100){const P=[];for(let i=0;i<=72;i++){const u=i/72*Math.PI*2,R=r*(1+.045*Math.sin(u*7)-.13*Math.exp(-Math.pow((((u+Math.PI/2+Math.PI)%(Math.PI*2))-Math.PI)/.13,2)));P.push([Math.cos(u)*R,Math.sin(u)*R*q])}
 const id=uid(),d='M'+P.map(z=>f(z[0])+' '+f(z[1])).join('L')+'Z';let s=`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${C.lf}" stroke="${C.lf}" stroke-width="5" stroke-linejoin="round"/><g clip-path="url(#${id})"><path d="M${f(r*.18)} ${f(-r*q*1.2)}Q${f(r*.75)} 0 ${f(r*.05)} ${f(r*q*1.2)}H${r*1.2}V${f(-r*q*1.2)}Z" fill="${C.lfD}" opacity=".55"/>`;
 for(let i=0;i<7;i++){const u=(i+.5)/7*Math.PI*2+Math.PI/2+.01;s+=`<path d="M0 0L${f(Math.cos(u)*r*.8)} ${f(Math.sin(u)*r*.8*q)}" stroke="${C.lfL}" stroke-width="4.5" stroke-linecap="round"/>`}
 s+=`<ellipse rx="10" ry="${f(10*Math.max(.5,q))}" fill="${C.lfL}"/></g>`;
 if(t!==null)[[0,.62,8],[2.1,.5,5.5],[3.9,.68,6.5]].forEach(([o,k,z])=>{const u=o+Math.sin(t*.9+o)*.55+.5,X=Math.cos(u)*r*k,Y=Math.sin(u)*r*k*q;s+=`<circle cx="${f(X)}" cy="${f(Y)}" r="${z}" fill="${C.bead}"/><circle cx="${f(X-z*.3)}" cy="${f(Y-z*.35)}" r="${f(z*.32)}" fill="#fff"/>`});
 return s+`<path d="${d}" fill="none" stroke="${C.lfL}" stroke-width="6" stroke-linejoin="round"/></g>`}
function draw(q){const p={...REST,...q};if(q.aL===undefined)Object.assign(p,arms(p));const air=Math.max(0,-p.y);
 let s=`<ellipse cx="160" cy="408" rx="${f(78-air*.35)}" ry="${f(19-air*.09)}" fill="${C.floor}"/>`;
 const BY=-14+p.y+p.sq*21,hipY=312+BY,hs=p.lean*.45,L=p.lean*Math.PI/180;
 const body=`translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 326)`,sc=`translate(160 326) scale(${(1+p.sq*.06).toFixed(4)} ${(1-p.sq*.08).toFixed(4)}) translate(-160 -326)`;
 const[er,hr]=arm(SR,p.aR,p.bR,A),wR=Math.atan2(hr[1]-er[1],hr[0]-er[0]),hh=[hr[0]+Math.cos(wR)*8,hr[1]+Math.sin(wR)*8],sa=p.la-L,top=[hh[0]+Math.sin(sa)*p.ls,hh[1]-Math.cos(sa)*p.ls],low=[hh[0]-Math.sin(sa)*52,hh[1]+Math.cos(sa)*52];
 s+=`<g transform="${body}"><g transform="${sc}">`+leaf(top[0],top[1],sa*57.3*.55+p.lt,p.lq,p.wt??0)+`<path d="M${f(top[0])} ${f(top[1])}Q${f((top[0]+low[0])/2+7)} ${f((top[1]+low[1])/2)} ${f(low[0])} ${f(low[1])}" stroke="${C.stem}" stroke-width="8" stroke-linecap="round" fill="none"/></g></g>`;
 // straight dungaree legs tucked into rain boots
 const leg=(hx,fx,lift,side,rot,near)=>{const h=[fx,384-lift],a=[hx+hs,hipY],k0=knee(a,h,84,side),mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,k=[mx+1.35*(k0[0]-mx),my+1.35*(k0[1]-my)],B=t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]],P=(n,m)=>{let d='';for(let i=0;i<=12;i++){const z=B(n+(m-n)*i/12);d+=(i?'L':'M')+f(z[0])+' '+f(z[1])}return d},c=near?C.boot:C.bootD,z0=B(.56),l0=Math.hypot(h[0]-z0[0],h[1]-z0[1])||1,u0=[(h[0]-z0[0])/l0,(h[1]-z0[1])/l0],top2=[z0[0]-u0[0]*3,z0[1]-u0[1]*3,z0[0]+u0[0]*7,z0[1]+u0[1]*7];
  return `<path d="${P(0,.5)}" stroke="${near?C.den:C.denD}" stroke-width="44" stroke-linecap="round" fill="none" stroke-linejoin="round"/><path d="M${f(B(.56)[0])} ${f(B(.56)[1])}L${f(h[0])} ${f(h[1])}" stroke="${c}" stroke-width="35"/><circle cx="${f(h[0])}" cy="${f(h[1])}" r="17.5" fill="${c}"/><path d="M${f(top2[0])} ${f(top2[1])}L${f(top2[2])} ${f(top2[3])}" stroke="${near?C.bootL:C.boot}" stroke-width="44" fill="none"/>`
  +`<g transform="translate(${f(h[0])} ${f(h[1]+14)}) rotate(${f(rot)} -4 -8)"><path d="M-18 4V-16H16Q18 -14 26 -13Q42 -11 42 4Z" fill="${c}"/><rect x="-21" y="0" width="66" height="10" rx="5" fill="${near?C.bootL:C.boot}"/></g>`};
 s+=leg(179,p.fRx,p.legR,-1,p.walk?p.legR*.9:p.legR*.25-p.tap*15,0)+leg(145,p.fLx,p.legL,p.walk?-1:1,p.walk?p.legL*.9:p.legL*.2,1);
 s+=`<g transform="${body}"><g transform="${sc}">`;
 const limb=(S,a,b,near)=>{const[e,h]=arm(S,a,b,A),w=Math.atan2(h[1]-e[1],h[0]-e[0]),c=near?C.tee:C.teeD,sk=near?C.skin:C.skinD,g=Math.atan2(e[1]-S[1],e[0]-S[0]),m=[S[0]+(e[0]-S[0])*.72,S[1]+(e[1]-S[1])*.72],o=(z,r)=>f(z[0]-Math.sin(g)*r)+' '+f(z[1]+Math.cos(g)*r),z=[S[0]+(e[0]-S[0])*.4,S[1]+(e[1]-S[1])*.4];
  return{h,w,H:[h[0]+Math.cos(w)*8,h[1]+Math.sin(w)*8],s:`<path d="M${f(m[0])} ${f(m[1])}L${f(e[0])} ${f(e[1])}L${f(h[0])} ${f(h[1])}" stroke="${C.skin}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`+`<ellipse cx="${f(S[0]+Math.cos(g)*12)}" cy="${f(S[1]+Math.sin(g)*12)}" rx="21" ry="17.5" transform="rotate(${f(g*57.3)} ${f(S[0]+Math.cos(g)*12)} ${f(S[1]+Math.sin(g)*12)})" fill="${c}"/><path d="M${o(m,14)}L${o(m,-14)}" stroke="${near?C.stripe:C.stripeD}" stroke-width="8" stroke-linecap="round"/>`}};
 const Lm=limb(SL,p.aL,p.bL,1),Rm=limb(SR,p.aR,p.bR,0);
 const bd='M140 208Q116 209 115 234L106 296Q100 334 128 336H196Q222 334 216 296L207 234Q206 209 184 208Z',id=uid();
 s+=`<clipPath id="${id}"><path d="${bd}"/></clipPath><path d="${bd}" fill="${C.tee}"/><g clip-path="url(#${id})"><path d="M186 200L182 340H230V200Z" fill="${C.teeD}"/><path d="M100 226H230M100 248H230M100 270H230" stroke="${C.stripe}" stroke-width="8"/><path d="M186 226H230M185 248H230M184 270H230" stroke="${C.stripeD}" stroke-width="8"/>`
  +`<path d="M100 282H136V246Q136 240 142 240H182Q188 240 188 246V282H230V340H100Z" fill="${C.den}"/><path d="M182 240Q188 240 188 246V282H230V340H180Z" fill="${C.denD}"/><path d="M146 262H178V278Q162 288 146 278Z" fill="${C.denL}"/><path d="M128 206L146 246M196 206L180 246" stroke="${C.den}" stroke-width="11"/><circle cx="145" cy="246" r="5.5" fill="${C.btn}"/><circle cx="181" cy="246" r="5.5" fill="${C.btn}"/></g>`;
 s+=`<rect x="151" y="192" width="24" height="26" rx="10" fill="${C.skinD}"/>`;
 // HEAD
 const j=p.hair,v=p.hairY,M=(x,y,k)=>f(x+j*k)+' '+f(y+v*k+p.wet*7*k);
 let h=`<g transform="translate(${f(p.hx)} ${f(p.hy-2)}) rotate(${f(p.tilt)} 162 205)">`;
 const dr=p.wet*26;
 const fo=p.bloom*13+Math.max(-8,Math.min(20,-v*.35))-p.wet*12,Z=(x,y,k,d)=>[x+j*k+d*fo,y+v*k*.5-fo*.8+p.wet*12*k];h+=bud(160+j*.12,88,-7-dr*1.5+j*.5,p.bloom);
 // the bob: petals that end in soft points
 const tipd=(x,y,X,Y,c)=>{};
 h+=`<path d="M112 120L112 206Q163 226 218 206L218 120Z" fill="${C.hairD}"/>`+lock([128,120],Z(112,236,.8,-.4),26,0,C.hairD,C.tipD)+lock([200,120],Z(218,234,.8,.4),26,0,C.hairD,C.tipD);
 h+=lock([184,90],Z(262,206,1,1),27,-11,C.hairD,C.tipD)+lock([146,90],Z(64,206,1,-1),29,11,C.hairD,C.tipD);
 h+=`<path d="M118 108H210L212 168Q211 194 190 205Q164 215 138 205Q118 194 117 168Z" fill="${C.skin}"/>`;
 const ex=[145,186],ey=159;
 if(p.happy>.5)h+=ex.map(x=>`<path d="M${x-14} ${ey+6}Q${x} ${ey-14} ${x+14} ${ey+6}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" fill="none"/>`).join('');else h+=eyes(p,C,ex,ey,20);
 h+=`<path d="M166 166Q174 176 171 181Q165 185 160 181Q158 176 166 166Z" fill="${C.skinD}"/>`+mouth(p,C,156+p.look*3,195);
 h+=`<path d="M128 181h9M126 188h9" stroke="${C.hair}" stroke-width="3.6" stroke-linecap="round" opacity=".0"/>`;
 // the bob is an open lotus turned upside down: two big petals on each side and two for the fringe
 h+=`<path d="M165 78Q118 76 106 122Q103 142 110 156Q122 158 127 146Q158 142 176 104Q186 138 208 146Q214 158 222 154Q226 140 222 120Q212 78 165 78Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="4" stroke-linejoin="round"/>`;
 h+=lock([124,97],[f(86+j*.8-Math.max(0,fo)*.7)*1,213+v*.4+p.wet*9],17,-5,C.hair,C.tip)+lock([204,97],[f(242+j*.8+Math.max(0,fo)*.7)*1,210+v*.4+p.wet*9],15,5,C.hair,C.tip);
 h+=`<path d="M170 84Q180 94 176 108" stroke="${C.hairD}" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M120 122Q128 100 150 93" stroke="${C.hairL}" stroke-width="7" stroke-linecap="round" fill="none"/>`;
 h+=brows(p,C,ex,ey,27);
 // water on a wet head
 if(p.wet>.02)h+=[[120,140,0],[166,112,.35],[208,140,.6],[92,204,.2],[238,204,.75]].map(([x,y,o])=>{const k=((p.wt||0)*.9+o)%1;return`<path d="M${x} ${f(y+k*44-9)}q7 9 0 14q-7 -5 0 -14z" fill="${C.bead}" opacity="${f(Math.min(1,p.wet*2)*Math.min(1,(1-k)*3))}"/>`}).join('');
 if(p.pour>.02&&p.pour<1){const u=p.pour;h+=[[-64,-16,8],[-42,-44,7],[-16,-56,9],[14,-58,7],[42,-44,9],[66,-14,7],[-82,8,5],[84,10,5]].map(([x,y,R])=>`<circle cx="${f(164+x*u*1.35)}" cy="${f(74+y*u*1.25+u*u*64)}" r="${f(R*1.45*Math.min(1,u*5,(1-u)*2.4))}" fill="${C.bead}"/>`).join('')}
 h+='</g>';s+=h;
 s+=Rm.s+`<circle cx="${f(hh[0])}" cy="${f(hh[1])}" r="12" fill="${C.skin}"/><path d="M${f(hh[0]-5)} ${f(hh[1]-4)}h9M${f(hh[0]-5)} ${f(hh[1]+2)}h9" stroke="${C.skinD}" stroke-width="2.4" stroke-linecap="round"/>`;
 s+=Lm.s+(p.open>.5?openHand(Lm.H[0],Lm.H[1],(Lm.w+p.wL)*57.3+90,C):`<circle cx="${f(Lm.H[0])}" cy="${f(Lm.H[1])}" r="11.5" fill="${C.skin}"/>`);
 s+='</g></g>';
 if(p.fall>0&&p.fall<1)s+=`<path d="M${f(p.fxx)} ${f(p.fyy)}c8 14 20 22 20 34a20 18 0 0 1 -40 0c0 -12 12 -20 20 -34z" fill="${C.bead}"/><path d="M${f(p.fxx-11)} ${f(p.fyy+34)}q1 8 8 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 return s}
const P={rest:{},look:{look:.8,ly:-1,tilt:4,brow:.9,lid:.08},
 bow:{lean:24,tilt:12,hy:4,lid:.95,hipx:-8,hipy:74,fx:56,fy:18,la:.34},
 hello:{open:1,brow:.9,mo:.7,tilt:-5,lean:-2,eL:-1,hipx:-68,hipy:-16,lid:.1,la:.04},
 talk:{open:1,brow:.7,mo:.5,tilt:3,eL:-1,hipx:-60,hipy:4,lid:.14},
 crouch:{sq:1.7,lid:.5,lean:3,hipx:-44,hipy:50,fx:58,fy:4,la:.02,lq:.8,brow:.2,fLx:124,fRx:200},
 up:{y:-66,sq:-.9,open:1,happy:1,mo:1,brow:1,tilt:-4,lean:-3,eL:-1,hipx:-64,hipy:-36,eR:1,fx:52,fy:-54,la:-.5,lq:.42,ls:112,lt:12,legL:36,legR:60,fLx:130,fRx:196,bloom:.4},
 proud:{happy:0,lid:.5,smile:1.6,tilt:6,lean:4,brow:.8,bloom:1,hipx:-14,hipy:57,fx:60,fy:8,la:.0,fLx:126,fRx:196},
 oops:{sq:.45,smile:-1,lid:.3,brow:.4,look:-.3,ly:.3,tilt:0,hipx:-22,hipy:70,fx:60,fy:-32,la:-.52,lq:.38,ls:142,lt:-6,wet:1,fLx:140,fRx:182}};
const hairOf=(v,T)=>({...arms(T),hair:-(v.lean*1.8+v.tilt*2.4),hairY:-v.y*1.5-v.hy});
const S=[.17,.6];
const pose=q=>draw(q.aL===undefined?{...q,...arms({...REST,...q})}:q),make=()=>player(REST,P,hairOf,{aL:S,aR:S,bL:[.15,.6],bR:[.15,.6],la:[.13,.68],lq:[.16,.66],ls:[.16,.66],lt:[.13,.7],bloom:[.2,.56],wet:[.14,.7]});
export {pose as draw,make as player,REST,P,C};
