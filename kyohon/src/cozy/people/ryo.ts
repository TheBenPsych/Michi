// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Ryo: the kabuki lion dancer. Loose shaggy white mane with two long front locks, white stage face with red paint, green and gold robe, wide red trousers
import {chain,knee,armAngles,arm,sleeve2,f,uid,openHand,eyes,mouth,brows,player} from './kit';
const C={skin:'#FFEDE0',skinD:'#EBC3AE',hair:'#F0263F',hairD:'#B3122E',hairL:'#FF6B76',hairM:'#DA1C37',red:'#EE3044',co:'#15B374',coD:'#0B8A58',sl:'#1FC583',slD:'#0A7D50',slL:'#066040',in:'#04402C',go:'#FFCB3D',goD:'#E5A01E',or:'#FF7A45',orD:'#DB5526',pt:'#FFCB3D',ptD:'#E5A01E',ptZ:'#C41F35',ta:'#FFF9EC',taD:'#DCCFB9',brow:'#4A2A35',ink:'#33323A',mouth:'#A3202F',tongue:'#FF7F8C',floor:'var(--floor,#D8D0C0)'};
const A=40,SL=[121,232],SR=[203,232],N=11,M=6;
const arms=p=>{const[aL,bL]=armAngles(p.hipx,p.hipy,A,p.eL,0),[aR,bR]=armAngles(p.fx,p.fy,A,p.eR,-Math.PI);return{aL:aL+(p.dAL||0),bL:bL+(p.dBL||0),aR:aR+(p.dAR||0),bR:bR+(p.dBR||0)}};
const REST={y:0,sq:0,lean:0,tilt:-1,hx:0,hy:0,look:.3,ly:0,lid:.3,brow:.35,mo:0,smile:1.1,happy:0,cross:0,eL:1,eR:-1,hipx:-16,hipy:58,fx:14,fy:58,open:0,openR:0,wL:0,wR:0,thin:0,hit:0,hair:0,hairY:0,legL:0,legR:0,fLx:124,fRx:200,walk:0,tap:0};
Object.assign(REST,arms(REST));
// a row of points as one smooth curve
const sm=o=>{const q=o.map(z=>z.split(' ').map(Number));let d=o[0];for(let i=1;i<q.length-1;i++)d+=`Q${o[i]} ${i<q.length-2?f((q[i][0]+q[i+1][0])/2)+' '+f((q[i][1]+q[i+1][1])/2):o[i+1]}`;return d};
// hair along a row of links: one wide shape, one side darker, soft uneven ends
function strand(x,y,th,W,len,o={}){const P=[],n=W.length-1;for(let i=0;i<=n;i++){const a=th[Math.min(i,th.length-1)];P.push([x,y,a]);x-=Math.sin(a)*len;y+=Math.cos(a)*len}
 const at=(i,k,d=0)=>{const[q,w,a]=P[i],r=W[i]*k;return f(q+Math.cos(a)*r-Math.sin(a)*d)+' '+f(w+Math.sin(a)*r+Math.cos(a)*d)},line=(k,a,b)=>{const z=[];for(let i=a;a<b?i<=b:i>=b;i+=a<b?1:-1)z.push(at(i,k));return sm(z)},T=o.tip||26;
 const tips=(k0,k1,m)=>{let s='';for(let i=0;i<m;i++){const a=k0+(k1-k0)*i/m,b=k0+(k1-k0)*(i+1)/m,c=(a+b)/2;s+=`Q${at(n,a,T*.5)} ${at(n,c,T*(1.1-Math.abs(c)*.45)+(i%2?5:0))}Q${at(n,b,T*.5)} ${at(n,b,i==m-1?0:T*.12)}`}return s};
 const sh=o.shade??.3,w=o.w||5;
 return `<path d="M${line(1,0,n)}${tips(1,-1,o.m||5)}L${line(-1,n,0)}Z" fill="${C.hairD}" stroke="${C.hairD}" stroke-width="4" stroke-linejoin="round"/><path d="M${line(sh,0,n)}${tips(sh,-1,Math.max(1,(o.m||5)-2))}L${line(-1,n,0)}Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="4" stroke-linejoin="round"/>`
 +(o.lines||[[-.55,1,n],[-.12,2,n]]).map(([k,a,b])=>`<path d="M${line(k,a,b)}" stroke="${C.hairD}" stroke-width="${w*.8}" stroke-linecap="round" fill="none"/>`).join('')}
function draw(q){const p={...REST,...q};if(q.aL===undefined)Object.assign(p,arms(p));const air=Math.max(0,-p.y);
 let s=`<ellipse cx="160" cy="408" rx="${f(90-air*.35)}" ry="${f(19-air*.09)}" fill="${C.floor}"/>`;
 const BY=-10+p.y+p.sq*21,hipY=308+BY,hs=p.lean*.45,T=p.tilt*Math.PI/180,Lr=p.lean*Math.PI/180;
 const body=`<g transform="translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 326)"><g transform="translate(160 326) scale(${(1+p.sq*.06).toFixed(4)} ${(1-p.sq*.08).toFixed(4)}) translate(-160 -326)">`;
 // from head to body measure
 const hd=(x,y)=>[162+p.hx+(x-162)*Math.cos(T)-(y-205)*Math.sin(T),203+p.hy+(x-162)*Math.sin(T)+(y-205)*Math.cos(T)];
 const fl=i=>p.flop?p.flop(i):p.fl||0,th=(p.ch||Array(N).fill(0)).map((z,i)=>z+.2*(1-fl(i))*(1-p.thin)+fl(i)*6.283+(i<3?fl(i)*(1-fl(i))*-.6:0)-(p.puff||0)*i*i*.012),k=1-p.thin*.3;
 const tail=strand(...hd(158,82),th,[26,42,52,58,61,62,62,60,56,50,42].map(w=>w*k),19.5+5.5*(1-Math.cos(th[5]))/2+4*fl(5),{tip:30,m:5,lines:[[-.6,2,10],[-.2,3,10],[.62,4,9]]}),fore=fl(3)>.5;
 s+=body+(fore?'':tail)+'</g></g>';
 // wide pleated trousers, white split-toe socks
 const leg=(hx,fx,lift,side,rot,near)=>{const h=[fx,384-lift],a=[hx+hs,hipY],k0=knee(a,h,84,side),mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,k=[mx+1.3*(k0[0]-mx),my+1.3*(k0[1]-my)],B=t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]];let L='';
  for(let i=0;i<=18;i++){const t=i/18*.68,z=B(t),w=22+t*6;L+=`M${f(z[0]-w)} ${f(z[1])}a${f(w)} ${f(w)} 0 1 0 ${f(2*w)} 0a${f(w)} ${f(w)} 0 1 0 ${f(-2*w)} 0Z`}
  const c=near?C.pt:C.ptD,u=B(.62),e=[h[0]+(u[0]-h[0])*.06,h[1]-1],l=Math.hypot(e[0]-u[0],e[1]-u[1])||1,dx=(e[0]-u[0])/l,dy=(e[1]-u[1])/l,o=(z,r,d=0)=>f(z[0]-dy*r+dx*d)+' '+f(z[1]+dx*r+dy*d),r=rot*.3,zig=j=>{let d='';for(let i=0;i<=6;i++)d+=(i?'L':'M')+o(e,-27+i*54/6,-j+(i%2?6:-6));return d};
  return `<g transform="translate(${f(h[0])} ${f(h[1]+14)}) rotate(${f(rot)} -4 -8)"><path d="M-14 9V-16H12Q14 -9 22 -6Q36 -3 36 9Z" fill="${near?C.ta:C.taD}" stroke="${near?C.ta:C.taD}" stroke-width="3" stroke-linejoin="round"/><path d="M25 -4Q23 2 25 8" stroke="${near?C.taD:'#B5A78F'}" stroke-width="3" fill="none"/></g>`
  +`<path d="${L}" fill="${c}"/><path d="M${o(u,24)}L${o(e,31)}L${o(e,-31)}L${o(u,-24)}Z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/><path d="${zig(22)}" stroke="${near?C.red:C.ptZ}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none"/><path d="M${o(e,31,-1)}L${o(e,-31,-1)}" stroke="${near?C.red:C.ptZ}" stroke-width="7" stroke-linecap="round"/>`};
 s+=leg(184,p.fRx,p.legR,-1,p.walk?p.legR*.7:p.legR*.25,0)+leg(142,p.fLx,p.legL,p.walk?-1:1,p.walk?p.legL*.7:p.legL*.2-p.tap*15,1);
 s+=body;
 // arm with a great square sleeve that hangs from it
 const limb=(S,a,b,near,op,wr)=>{const[e,h]=arm(S,a,b,A),w=Math.atan2(h[1]-e[1],h[0]-e[0]),c=near?C.sl:C.slD,ln=near?C.coD:C.slL,cu=near?C.or:C.orD,H=[h[0]+Math.cos(w)*(op>.5?21:15),h[1]+Math.sin(w)*(op>.5?21:15)],o=near?-1:1,sw=Math.max(-.5,Math.min(.5,(p.hair||0)*.012-Lr)),D=[Math.sin(-sw),Math.cos(sw)],ss=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)},P=z=>f(z[0])+' '+f(z[1]),
   // the opening of the sleeve goes across the wrist, then hangs straight down from its outer side
   n=[o*Math.sin(w)*13,-o*Math.cos(w)*13],p1=[h[0]+n[0],h[1]+n[1]],p2=[h[0]-n[0],h[1]-n[1]],out=p1[0]*o>p2[0]*o?p1:p2,inn=out===p1?p2:p1,hang=50-20*ss((h[1]-S[1]-20)/40),A2=[Math.max(p1[0]*o,p2[0]*o)*o+D[0]*hang+o*2,h[1]+13+D[1]*hang],top=[S[0]+(e[0]-S[0])*.3,S[1]+(e[1]-S[1])*.3],A3=[top[0]+D[0]*hang+o*4,Math.max(e[1]+26,A2[1]-3)],
   d=`M${P(top)}L${P(e)}L${P(inn)}L${P(out)}L${P(A2)}Q${f((A2[0]+A3[0])/2)} ${f(Math.max(A2[1],A3[1])+5)} ${P(A3)}Z`,
   wide=Math.abs(A2[0]-A3[0]),m=[A2[0]-o*Math.min(28,wide*.5+4),Math.min(A2[1],A3[1])-21],R0=11.5*ss((wide-14)/20)*ss((Math.hypot(m[0]-H[0],m[1]-H[1])-17)/12),R=R0*ss((R0-5)/2.5);
  // back to front: hanging cloth, the dark inside of the sleeve, the hand, then the sleeve and its cuff closing round the wrist
  return `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="9" stroke-linejoin="round"/><path d="M${P([top[0]-o*3,top[1]+19])}L${P([A3[0]-o*4,A3[1]+2])}" stroke="${ln}" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M${P(out)}L${P(A2)}" stroke="${cu}" stroke-width="10" stroke-linecap="round" fill="none"/>`
  +`<ellipse cx="${f(h[0]+Math.cos(w)*3)}" cy="${f(h[1]+Math.sin(w)*3)}" rx="6.5" ry="16" transform="rotate(${f(w*57.3)} ${f(h[0]+Math.cos(w)*3)} ${f(h[1]+Math.sin(w)*3)})" fill="${C.in}"/><path d="M${P(h)}L${P(H)}" stroke="${C.skin}" stroke-width="14"/>`
  +(op>.5?openHand(H[0],H[1],(w+wr)*57.3+90,C,near?1:-1):`<circle cx="${f(H[0])}" cy="${f(H[1])}" r="12.5" fill="${C.skin}"/><path d="M${f(H[0]-5)} ${f(H[1]-3)}h9M${f(H[0]-5)} ${f(H[1]+3)}h9" stroke="${C.skinD}" stroke-width="2.2" stroke-linecap="round"/>`)
  +sleeve2(S,e,[h[0]-Math.cos(w)*5,h[1]-Math.sin(w)*5],[18,17,14],c,c)
  +(R>2?`<circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(R)}" fill="none" stroke="${near?C.go:C.goD}" stroke-width="${f(R*.45)}"/><circle cx="${f(m[0])}" cy="${f(m[1])}" r="${f(R*.38)}" fill="${near?C.go:C.goD}"/>`:'')
  +`<g transform="translate(${f(h[0])} ${f(h[1])}) rotate(${f(w*57.3)})"><path d="M-3 -14Q3 0 -3 14" stroke="${cu}" stroke-width="9" stroke-linecap="round" fill="none"/></g>`};
 const far=limb(SR,p.aR,p.bR,0,p.openR,p.wR);
 const bd='M138 209Q108 211 105 234L103 304Q101 326 114 326H208Q222 326 220 304L217 234Q214 211 186 209Z',id=uid();
 s+=`<clipPath id="${id}"><path d="${bd}"/></clipPath><path d="${bd}" fill="${C.co}"/><g clip-path="url(#${id})"><path d="M172 200V330H230V200Z" fill="${C.coD}"/><path d="M132 204L163 262L194 204Z" fill="${C.or}"/><path d="M146 204L163 240L180 204Z" fill="${C.ta}"/><path d="M130 204L170 274M196 204L156 274" stroke="${C.go}" stroke-width="9"/><path d="M100 320H172" stroke="${C.or}" stroke-width="16"/><path d="M172 320H230" stroke="${C.orD}" stroke-width="16"/></g>`
  +`<path d="M104 276H219" stroke="${C.ta}" stroke-width="15"/><path d="M172 276H219" stroke="${C.taD}" stroke-width="15"/><path d="M162 276Q140 262 138 276Q140 290 162 276Q184 262 186 276Q184 290 162 276M158 280L150 302M166 280L174 302" fill="${C.ta}" stroke="${C.ta}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="162" cy="276" r="5" fill="${C.taD}"/>`;
 s+=`<path d="M150 196H176V212Q163 226 150 212Z" fill="${C.skinD}"/>`;
 // HEAD
 const j=p.hair,v=p.hairY,m=(x,y)=>{const u=Math.max(0,(y-90)/100);return f(x-j*u*-.9)+' '+f(y+v*u*.6)};
 const ht=`<g transform="translate(${f(p.hx)} ${f(p.hy-2)}) rotate(${f(p.tilt)} 162 205)">`;
 s+=ht+`<path d="M164 62Q112 56 94 104Q84 136 ${m(66,158)}Q${m(74,164)} ${m(80,162)}Q${m(74,180)} ${m(58,192)}Q${m(74,200)} ${m(88,192)}Q${m(86,208)} ${m(76,220)}Q${m(104,222)} ${m(118,206)}H${m(208,206)}Q${m(224,222)} ${m(252,218)}Q${m(242,206)} ${m(240,192)}Q${m(254,198)} ${m(270,190)}Q${m(254,178)} ${m(248,162)}Q${m(256,164)} ${m(262,156)}Q244 134 234 104Q216 56 164 62Z" fill="${C.hairD}" stroke="${C.hairD}" stroke-width="5" stroke-linejoin="round"/>`+'</g>';
 // two long locks in front of his shoulders
 let h=ht;
 // the mane behind his face: a shaggy tent
 h+=`<path d="M114 116Q164 70 214 116L216 168Q213 194 190 206Q164 217 138 206Q115 194 112 168Z" fill="${C.skin}"/>`;
 // stage paint
 h+=`<g transform="translate(164 0) scale(.86 1) translate(-164 0)"><path d="M154 134Q136 128 120 104Q114 116 118 126Q130 139 154 134ZM174 134Q192 128 208 104Q214 116 210 126Q198 139 174 134Z" fill="${C.red}" stroke="${C.red}" stroke-width="2" stroke-linejoin="round"/><path d="M138 184Q122 186 113 166Q111 186 123 199Q133 196 138 184ZM192 184Q208 186 216 166Q218 186 206 199Q197 196 192 184Z" fill="${C.red}" stroke="${C.red}" stroke-width="2" stroke-linejoin="round"/></g>`;
 const ex=[144,186],ey=160;
 if(p.happy>.5)h+=ex.map(x=>`<path d="M${x-14} ${ey+6}Q${x} ${ey-14} ${x+14} ${ey+6}" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" fill="none"/>`).join('');
 else h+=ex.map((x,i)=>`<circle cx="${x}" cy="${ey}" r="21.5" fill="${C.skinD}"/>`+eyes({...p,look:p.look*(1-p.cross)+(i?-1.15:1.15)*p.cross,ly:p.ly*(1-p.cross)+.1*p.cross,lidB:0},C,[x],ey,20)).join('');
 h+=`<path d="M165 166Q174 176 171 181Q165 185 160 181Q157 176 165 166Z" fill="${C.skinD}"/>`+(p.puff>.05?`<ellipse cx="157" cy="195" rx="${f(5+p.puff*3)}" ry="${f(5+p.puff*3)}" fill="${C.mouth}"/>`:mouth(p,C,157+p.look*3,195));
 h+=brows({...p,angry:p.cross>.4?10:4},C,ex,ey,27);
 // the front of the mane, parted in the middle
 h+=`<path d="M165 66Q116 62 102 108Q94 138 ${m(76,160)}Q${m(84,164)} ${m(90,162)}Q${m(84,180)} ${m(70,192)}Q${m(86,196)} ${m(98,186)}Q${m(96,202)} ${m(90,212)}Q${m(112,206)} ${m(120,184)}Q112 158 120 138Q134 112 165 102Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="5" stroke-linejoin="round"/>`;
 h+=`<path d="M163 66Q212 62 226 108Q234 138 ${m(250,158)}Q${m(242,163)} ${m(237,161)}Q${m(243,179)} ${m(257,190)}Q${m(241,195)} ${m(229,185)}Q${m(231,201)} ${m(238,211)}Q${m(214,206)} ${m(208,184)}Q216 158 208 138Q194 112 163 102Z" fill="${C.hairM}" stroke="${C.hairM}" stroke-width="5" stroke-linejoin="round"/>`;
 h+=`<path d="M164 68V98M148 78Q124 92 114 122Q110 142 104 156M134 74Q114 86 106 110M182 78Q204 92 214 122Q218 142 224 156" stroke="${C.hairD}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
 s+=h+'</g>';
 // both arms over the mane, the two front locks over the arms, and the thrown mane over everything
 s+=far+limb(SL,p.aL,p.bL,1,p.open,p.wL);
 const lk=(r,t,near)=>{const[x,y]=hd(...r);return strand(x,y,t,[4,10,14,15,15,13,9],13.2,{tip:13,m:2,w:4,shade:near?.25:-.1,lines:[[-.35,1,6]]})};
 s+=lk([204,186],(p.cb||Array(M).fill(-.05)).map((z,i)=>z-p.thin*(.5+i*.12)),0)+lk([121,186],(p.ca||Array(M).fill(.05)).map((z,i)=>z+p.thin*(.5+i*.12)),1);
 s+=(fore?tail:'')+'</g></g>';
 if(p.hit>0&&p.hit<1){const u=p.hit,o=f(Math.min(1,(1-u)*2));s+=[[-1,-34],[-1,-8],[-1,18],[1,-34],[1,-8],[1,18]].map(([d,a])=>{const r=a*Math.PI/180,X=160+d*Math.cos(r)*(112+u*34),Y=396+Math.sin(r)*70-u*6,l=20*(1-u*.6);return `<path d="M${f(X)} ${f(Y)}L${f(X+d*Math.cos(r)*l)} ${f(Y+Math.sin(r)*l)}" stroke="${C.go}" stroke-width="7" stroke-linecap="round" opacity="${o}"/>`}).join('')}
 return s}
const P={rest:{},look:{look:.9,tilt:-6,brow:.9,lid:.25,openR:1,fx:52,fy:-6,eR:1},
 bow:{lean:22,tilt:12,hy:4,lid:.95,hipx:4,hipy:64,eR:-1,fx:-2,fy:64},
 hello:{openR:1,brow:.95,mo:.7,tilt:5,lean:2,eR:1,fx:60,fy:-26,lid:.12},
 talk:{openR:1,brow:.8,mo:.5,tilt:-3,eR:1,fx:62,fy:4,lid:.18},
 crouch:{sq:1.5,lid:.5,lean:3,tilt:6,hipx:-36,hipy:46,fx:36,fy:46,brow:.1,fLx:112,fRx:212},
 swing:{sq:.9,happy:1,mo:.9,brow:1,thin:1,hipx:-50,hipy:36,fx:50,fy:36,eR:-1,fLx:104,fRx:220},
 up:{y:-46,sq:-.7,mo:1,brow:1,lid:.05,tilt:-4,open:1,openR:1,eL:-1,hipx:-58,hipy:-30,eR:1,fx:58,fy:-30,legL:30,legR:18,fLx:114,fRx:212},
 mie:{sq:1.1,cross:1,lid:.12,brow:0,smile:-1,tilt:-7,lean:4,open:1,openR:1,eL:-1,hipx:-70,hipy:14,eR:1,fx:62,fy:-34,fLx:94,fRx:222},
 proud:{smile:1.7,lid:.48,tilt:-5,lean:-2,brow:.9},
 oops:{sq:.4,smile:-1,lid:.3,brow:.3,tilt:3,fLx:130,fRx:194}};
const hairOf=(v,T)=>({...arms(T),hair:-(v.lean*1.8+v.tilt*2.2),hairY:-v.y*1.3-v.hy});
const S=[.17,.6],wrap=pl=>{const c=chain(N,{g:75,k:240,k0:90,d:6,hi:.42,lo:-.3}),a=chain(M,{g:70,k:170,k0:60,d:6,hi:.9,lo:-.25}),b=chain(M,{g:70,k:170,k0:60,d:6,hi:.25,lo:-.9});return(mo,t,e,h)=>{const p=pl(mo,t,e,h),l=p.lean*Math.PI/180,T=p.tilt*Math.PI/180,W=(hx,hy)=>{const X=162+p.hx+(hx-162)*Math.cos(T)-(hy-205)*Math.sin(T),Y=203+p.hy+(hx-162)*Math.sin(T)+(hy-205)*Math.cos(T)+(-10+p.y+p.sq*21);return[160+(X-160)*Math.cos(l)-(Y-326)*Math.sin(l),326+(X-160)*Math.sin(l)+(Y-326)*Math.cos(l)]};
 p.ch=c(...W(158,82),T*.4,t).map((z,i)=>z-l*.8+(p.spa?p.spa(i):0));p.ca=a(...W(121,186),.06,t).map(z=>Math.max(-.1,z-l*.9));p.cb=b(...W(204,186),-.06,t+1).map(z=>Math.min(.1,z-l*.9));return p}};
const pose=q=>draw(q.aL===undefined?{...q,...arms({...REST,...q})}:q),make=()=>wrap(player(REST,P,hairOf,{aL:S,aR:S,bL:[.15,.6],bR:[.15,.6],cross:[.3,.55],thin:[.14,.65]}));
export {pose as draw,make as player,REST,P,C};
