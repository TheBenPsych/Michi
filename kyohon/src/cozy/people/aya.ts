// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Aya: paints with a giant brush, the way school calligraphy clubs do. Hakama trousers, tied-back sleeves, bamboo on her top
import {knee,armAngles,arm,sleeve2,f,uid,tube,openHand,eyes,mouth,brows,player} from './kit';
const C={art:'var(--art,#17B978)',artD:'var(--artd,#0C8F60)',artT:'var(--artt,#5BE3A8)',petal:'var(--petal,#F2A200)',skin:'#F0B58E',skinD:'#CF8B63',hair:'#17B978',hairD:'#0C8F60',hairL:'#5BE3A8',tip:'#A8F5CF',top:'#FFF7E3',topD:'#EBDDBB',leaf:'#17B978',leafD:'#0C8F60',cord:'#FFC933',belt:'#5B3FD6',pants:'#8D6BFF',pantsD:'#6E4DE6',pleat:'#5B3FD6',tabi:'#FFFFFF',tabiD:'#DDE3F3',sole:'#FFC933',soleD:'#E0A615',stick:'#FFD978',stickD:'#E3AE3C',bris:'#FFFFFF',brisD:'#DDE3F3',wet:'#9BF8D6',wetD:'#35DBA2',brow:'#0A6B49',ink:'#33323A',mouth:'#7E2430',tongue:'#FF7F8C',floor:'var(--floor,#D8D0C0)'};
const A=42,SL=[128,228],SR=[196,228],LEN=214;
const arms=p=>{const[aL,bL]=armAngles(p.hipx,p.hipy,A,p.eL,0),[aR,bR]=armAngles(p.fx,p.fy,A,p.eR,-Math.PI);return{aL:aL+(p.dAL||0),bL:bL+(p.dBL||0),aR:aR+(p.dAR||0),bR:bR+(p.dBR||0)}};
const REST={y:0,sq:0,lean:0,tilt:0,hx:0,hy:0,look:.35,ly:0,lid:.34,brow:.3,mo:0,smile:.8,eL:1,eR:1,hipx:14,hipy:66,fx:42,fy:56,br:-1.57,grip:112,spin:0,hem:0,lidB:0,back:1,open:0,wL:0,hair:0,hairY:0,legL:0,legR:0,fLx:114,fRx:204,stand:1,under:0,drop:0,dx:0,blot:0,bam:0,bamO:0,ring:0,ringO:0,pet:0,near:0};
Object.assign(REST,arms(REST));
// a bamboo leaf from (x,y), pointing at angle a
const leaf=(x,y,a,l,c)=>`<path d="M0 0Q${f(l*.35)} ${f(-l*.24)} ${f(l)} 0Q${f(l*.35)} ${f(l*.2)} 0 0Z" fill="${c}" transform="translate(${f(x)} ${f(y)}) rotate(${a})"/>`;
// what she paints: a bamboo, and the flower circle teachers draw on perfect work
const BAM=[[322,362,320,296],[320,287,322,222],[322,213,326,150],[322,289,362,262],[321,216,282,190],[326,152,366,128],[326,150,300,112]];
const ringAt=u=>{const a=-Math.PI*.6+u*Math.PI*2.9,r=u>.69?52-(u-.69)*78:52;return[296+Math.cos(a)*r,98+Math.sin(a)*r]};
// beside a speech bubble (near = 1) the circle is smaller and closer to her
const RING=near=>near?[266,62,.64]:[296,98,1],ringTip=(u,near)=>{const[x,y]=ringAt(u),[a,b,k]=RING(near);return[a+(x-296)*k,b+(y-98)*k]};
function art(p){let s='';
 if(p.bam>0&&p.bamO>.01){s+=`<g opacity="${f(p.bamO)}">`;BAM.forEach(([x,y,X,Y],i)=>{const k=Math.min(1,p.bam-i);if(k<=0)return;const ex=x+(X-x)*k,ey=y+(Y-y)*k;
  s+=i<3?`<path d="M${x} ${y}L${f(ex)} ${f(ey)}" stroke="${C.art}" stroke-width="17"/><path d="M${x+5} ${y}L${f(ex+5)} ${f(ey)}" stroke="${C.artD}" stroke-width="7"/><path d="M${x-11} ${y}h22" stroke="${C.artT}" stroke-width="5" stroke-linecap="round"/>`
   :leaf(x,y,Math.atan2(Y-y,X-x)*57.3,Math.hypot(X-x,Y-y)*k*1.15,i%2?C.art:C.artD)});s+='</g>'}
 if(p.ring>0&&p.ringO>.01){const n=Math.ceil(p.ring*60),k=p.pet;const[rx,ry,rk]=RING(p.near);s+=`<g opacity="${f(p.ringO)}" transform="translate(${rx} ${ry}) scale(${rk}) translate(-296 -98)">`;
  // eight petals, each only the part outside the circle
  if(k>.01)for(let i=0;i<8;i++){const a=i/8*Math.PI*2-.2,kk=Math.max(0,Math.min(1.1,k*1.9-i*.11)),D=44+15*kk,r=24*kk,c=(54*54-D*D-r*r)/(2*D*r||1);if(r<2||c>=1)continue;
   const o=Math.acos(Math.max(-.999,c)),at=g=>f(296+Math.cos(a)*D+Math.cos(a+g)*r)+' '+f(98+Math.sin(a)*D+Math.sin(a+g)*r);s+=`<path d="M${at(-o)}A${f(r)} ${f(r)} 0 ${o>Math.PI/2?1:0} 1 ${at(o)}" fill="none" stroke="${C.petal}" stroke-width="7"/>`}
  s+=`<path d="M${Array.from({length:n+1},(_,i)=>ringAt(Math.min(p.ring,i/60)).map(f).join(' ')).join('L')}" stroke="${C.art}" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`}
 return s}
function draw(q){const p={...REST,...q};if(q.aL===undefined)Object.assign(p,arms(p));const air=Math.max(0,-p.y);
 let s=`<ellipse cx="160" cy="408" rx="${f(82-air*.35)}" ry="${f(20-air*.09)}" fill="${C.floor}"/>`+art(p);
 const BY=-36+p.y+p.sq*24,hipY=312+BY,hs=p.lean*.5,L=p.lean*Math.PI/180;
 s+=`<g transform="translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 330) translate(160 330) scale(${(1+p.sq*.05).toFixed(4)} ${(1-p.sq*.07).toFixed(4)}) translate(-160 -330)">`+tail(p)+'</g>';
 // hakama: two wide pleated legs that flare to the hem
 const leg=(hx,fx,lift,side,rot,near)=>{const F=[fx,384-lift],h=[fx+p.hem,384-lift],a=[hx+hs,hipY],k0=knee(a,h,96,side),mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,k=[mx+1.1*(k0[0]-mx),my+1.1*(k0[1]-my)],c=near?C.pants:C.pantsD;
  const B=(t,o)=>{const g=t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]],P=g(t),Q=g(t+.03),l=Math.hypot(Q[0]-P[0],Q[1]-P[1])||1,w=(22+11*t)*o;return f(P[0]-(Q[1]-P[1])/l*w)+' '+f(P[1]+(Q[0]-P[0])/l*w)},line=o=>'M'+[.12,.3,.5,.7,.86].map(t=>B(t,o)).join('L');
  return `<g transform="translate(${f(F[0])} ${f(F[1]+14)}) rotate(${f(rot)} -4 -8)"><path d="M-12 4V-22H8V-12Q26 -11 29 4Z" fill="${near?C.tabi:C.tabiD}"/><path d="M4 -13Q14 -8 18 1" stroke="${C.leaf}" stroke-width="5" fill="none"/><rect x="-18" y="0" width="52" height="10" rx="5" fill="${near?C.sole:C.soleD}"/></g>`+tube(a,k,h,22,33,.87,c)+`<path d="${line(-.05)}${line(-.55)}${line(.45)}" stroke="${near?C.pantsD:C.pleat}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+(near?(z=>leaf(z[0],z[1],-150,30,'#D5C8FF')+leaf(z[0],z[1],-100,34,'#fff')+leaf(z[0],z[1],-48,30,'#D5C8FF'))(B(.8,.02).split(' ').map(Number)):'')};
 s+=leg(181,p.fRx,p.legR,-1,p.legR*.25,0)+leg(140,p.fLx,p.legL,1,p.legL*.2,1);
 s+=`<g transform="translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 330)"><g transform="translate(160 330) scale(${(1+p.sq*.05).toFixed(4)} ${(1-p.sq*.07).toFixed(4)}) translate(-160 -330)">`;
 const limb=(S,a,b,near)=>{const[e,h]=arm(S,a,b,A),w=Math.atan2(h[1]-e[1],h[0]-e[0]),m=[S[0]+(e[0]-S[0])*1.02,S[1]+(e[1]-S[1])*1.02],g=Math.atan2(e[1]-S[1],e[0]-S[0]),c=near?C.top:C.topD;
  return{h,w,s:sleeve2(m,e,h,[9,10,11],near?C.skin:C.skin,near?C.skin:C.skin)+`<ellipse cx="${f(m[0])}" cy="${f(m[1])}" rx="8" ry="27" fill="${near?C.topD:'#D3C194'}" transform="rotate(${f(g*57.3)} ${f(m[0])} ${f(m[1])})"/>`+tube(S,[(S[0]+m[0])/2,(S[1]+m[1])/2],m,16,25,.98,c)+`<circle cx="${S[0]}" cy="${S[1]}" r="18" fill="${c}"/><path d="M${f(h[0]-Math.cos(w)*28)} ${f(h[1]-Math.sin(w)*28)}L${f(h[0])} ${f(h[1])}" stroke="${C.skin}" stroke-width="18" stroke-linecap="round"/>`}};
 const aL=limb(SL,p.aL,p.bL,1),aR=limb(SR,p.aR,p.bR,0),hL=[aL.h[0]+Math.cos(aL.w)*9,aL.h[1]+Math.sin(aL.w)*9],hh=[aR.h[0]+Math.cos(aR.w)*7,aR.h[1]+Math.sin(aR.w)*7];
 const handL=p.open>.5?openHand(hL[0],hL[1],(aL.w+p.wL)*180/Math.PI+90,C):`<circle cx="${f(hL[0])}" cy="${f(hL[1])}" r="12" fill="${C.skin}"/>`;
 // the giant brush, with a bamboo handle
 const ba=p.br+p.spin-L*(1-(p.tipK||0)),st=p.stand*(1-(p.tipK||0)),wy=330+BY+(hh[0]-160)*Math.sin(L)+(hh[1]-330)*Math.cos(L),g=p.grip+(402-wy-p.grip)*st,n=(d)=>[hh[0]+Math.cos(ba)*(d-g),hh[1]+Math.sin(ba)*(d-g)],bd2=ba*180/Math.PI,o=n(0);
 const mid=(p.tipK||0)>.3,under=p.under>.5&&!mid,brush=`<g transform="translate(${f(o[0])} ${f(o[1])}) rotate(${f(bd2)})"><rect x="0" y="-6" width="160" height="12" rx="5" fill="${C.stick}"/><rect x="2" y="1" width="158" height="5" rx="2.5" fill="${C.stickD}"/><path d="M34 -7V7M76 -7V7M118 -7V7" stroke="${C.stickD}" stroke-width="4" stroke-linecap="round"/><path d="M168 -14Q190 -17 ${LEN} 0Q190 17 168 14Z" fill="${C.bris}" stroke="${C.bris}" stroke-width="3" stroke-linejoin="round"/><path d="M168 3L${LEN-2} 0Q190 17 168 14Z" fill="${C.brisD}"/><path d="M190 -13Q204 -8 ${LEN+1} 0Q204 8 190 13Q196 6 190 1Q197 -6 190 -13Z" fill="${C.wetD}" stroke="${C.wetD}" stroke-width="3" stroke-linejoin="round"/><rect x="156" y="-13" width="16" height="26" rx="6" fill="${C.belt}"/></g>`;
 if(under)s+=brush;
 if(p.back>.5)s+=aL.s;
 // top: crossed collar, bamboo painted up one side, cords that hold the sleeves back
 const bd='M140 204Q114 205 111 228L120 300H200L212 230Q209 206 186 204Z',id=uid();
 s+=`<clipPath id="${id}"><path d="${bd}"/></clipPath><path d="${bd}" fill="${C.top}"/><g clip-path="url(#${id})"><path d="M182 196L172 312H230V196Z" fill="${C.topD}"/><path d="M144 200L163 236L182 200Z" fill="${C.skinD}"/>`
  
  +`<path d="M144 196L186 262L190 306" stroke="${C.leafD}" stroke-width="15" fill="none" stroke-linejoin="round"/><path d="M181 196L148 256L138 306" stroke="${C.leaf}" stroke-width="16" fill="none" stroke-linejoin="round"/><path d="M174 196L141 254" stroke="${C.tip}" stroke-width="4" fill="none"/></g>`;
 s+=`<path d="M126 205Q112 218 116 236M194 205Q210 218 206 236" stroke="${C.cord}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
 // sash and bow
 s+=`<path d="M118 288H203L204 308Q182 312 174 326H148Q140 312 117 308Z" fill="${C.pants}"/><path d="M174 288H203L204 308Q190 312 173 313Z" fill="${C.pantsD}"/><rect x="115" y="282" width="91" height="15" rx="6" fill="${C.belt}"/><path d="M160 290L142 281V300ZM160 290L178 281V300Z" fill="${C.belt}" stroke="${C.pantsD}" stroke-width="3" stroke-linejoin="round"/><path d="M157 293L150 316M163 293L169 318" stroke="${C.belt}" stroke-width="7" stroke-linecap="round"/>`;
 if(mid)s+=brush;
 // HEAD: blunt fringe, straight side locks, long tail tied high
 s+=`<rect x="150" y="186" width="26" height="30" rx="10" fill="${C.skinD}"/>`;
 let h=`<g transform="translate(${f(p.hx)} ${f(p.hy-12)}) rotate(${f(p.tilt)} 162 205)">`;
 h+=`<path d="M119 96H209L208 172Q206 197 187 206Q164 214 142 206Q121 197 120 172Z" fill="${C.skin}"/>`;
 const ex=[149,186],ey=155;
 h+=eyes(p,C,ex,ey,19)+`<path d="M169 161Q177 173 174 178Q168 183 162 178Q160 173 169 161Z" fill="${C.skinD}"/>`+mouth(p,C,157+p.look*3,192);
 h+=`<path d="M184 181Q193 175 196 181Q199 188 190 190Q181 189 184 181Z" fill="${C.wetD}"/>`;
 const sw=p.hair,lock=(x,w,y1,c)=>`<path d="M${x} 118L${f(x+w)} 118L${f(x+w+sw)} ${y1}L${f(x+sw)} ${y1+7}Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`;
 h+=lock(112,14,196,C.hairD)+lock(209,8,182,C.hair);
 h+=`<path d="M110 134Q106 72 164 70Q222 72 218 134L209 132L207 124H123L121 136Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="4" stroke-linejoin="round"/><path d="M110 134Q106 74 160 70Q132 88 128 124H123L121 136Z" fill="${C.hairD}" stroke="${C.hairD}" stroke-width="4" stroke-linejoin="round"/><path d="M150 108V122M172 104V122M193 109V122" stroke="${C.hairD}" stroke-width="4.5" stroke-linecap="round"/><path d="M152 86Q174 80 194 92" stroke="${C.hairL}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
 h+=brows(p,C,ex,ey,22);
 if(p.blot>.02)h+=`<path d="M138 78Q132 56 160 60Q170 48 184 62Q204 62 196 80Q206 92 192 94V${f(94+34*p.blot)}a5 5 0 0 1 -10 0V96Q176 98 172 94V${f(94+72*p.blot)}a5.5 5.5 0 0 1 -11 0V94Q156 98 152 92V${f(92+20*p.blot)}a4.5 4.5 0 0 1 -9 0V90Q130 90 138 78Z" fill="${C.wet}" opacity="${f(Math.min(1,p.blot*4))}"/>`;
 h+='</g>';s+=h;
 if(!under&&!mid)s+=brush;
 s+=aR.s+`<g transform="translate(${f(hh[0])} ${f(hh[1])}) rotate(${f(bd2+90)})"><rect x="-13" y="-10" width="25" height="21" rx="10" fill="${C.skin}"/><path d="M-6 -4H3M-6 2H3" stroke="${C.skinD}" stroke-width="2.4" stroke-linecap="round"/></g>`;
 if(p.back<=.5)s+=aL.s+handL;
 s+='</g></g>';
 if(p.drop>0)s+=`<path d="M${f(p.dx)} ${f(p.drop-12)}q9 12 0 18q-9 -6 0 -18z" fill="${C.wet}"/>`;
 return s}
// the long tail of hair: a weighted chain, like Kenji's tie
const N=14;function tail(p){const W=[10,19,25,22,11,21,24,20,10,18,17,8,13,9,2],Lk=15.5,t=p.tilt*Math.PI/180;let x=126-162,y=84-205;[x,y]=[162+x*Math.cos(t)-y*Math.sin(t)+p.hx,205+x*Math.sin(t)+y*Math.cos(t)+p.hy-12];
 const P=[];for(let i=0;i<=N;i++){const a=Math.PI/2+(p.ch?p.ch[Math.min(i,N-1)]:[1.45,1.2,.85,.55,.3,.13,.06,.02,0,0,0,-.02,-.05,-.08][Math.min(i,N-1)]);P.push([x,y,W[i],a]);x+=Math.cos(a)*Lk;y+=Math.sin(a)*Lk}
 const at=(i,k)=>{const[q,w,W0,g]=P[i];return f(q-Math.sin(g)*W0*k)+' '+f(w+Math.cos(g)*W0*k)},side=(k,a0,b0)=>{const o=[];for(let i=a0;a0<b0?i<=b0:i>=b0;i+=a0<b0?1:-1)o.push(at(i,k));return o[0]+o.slice(1).map((z,j)=>{const n=o[j+2];if(!n)return'L'+z;const[a,b]=z.split(' ').map(Number),[c,d]=n.split(' ').map(Number);return`Q${z} ${f((a+c)/2)} ${f((b+d)/2)}`}).join('')},path=(a,b,i,j,c)=>`<path d="M${side(a,i,j)}L${side(b,j,i)}Z" fill="${c}" stroke="${c}" stroke-width="3" stroke-linejoin="round"/>`;
 const T=P[0],d=p.tilt,B=[4,8,11],tie=B.map(i=>{const[x,y,w,a]=P[i];return`<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a*57.3-90)})">`+(i<11?leaf(i==4?-10:10,0,i==4?158:24,i==4?34:30,i==4?C.hairL:C.tip):'')+`<rect x="${f(-W[i]-3)}" y="-5" width="${f(2*W[i]+6)}" height="10" rx="5" fill="${C.cord}"/></g>`}).join('');
 return path(1,-1,0,N,C.hair)+path(1,.15,0,N,C.hairD)+path(1,-1,11,N,C.tip)+[[1,3],[5,7],[9,10]].map(([a,b])=>`<path d="M${at(a,-.45)}L${at(b,-.45)}" stroke="${C.hairL}" stroke-width="5" stroke-linecap="round"/>`).join('')+tie
  +`<g transform="translate(${f(T[0])} ${f(T[1])}) rotate(${f(d-20)})">`+leaf(-4,-6,-128,38,C.hairL)+leaf(-2,-6,-84,42,C.tip)+leaf(2,-6,-42,30,C.hairL)+`<rect x="-16" y="-11" width="29" height="19" rx="8" fill="${C.cord}"/></g>`}
const P={rest:{},look:{look:-1,tilt:-3,brow:.6},paint:{lid:.14,brow:.5,look:1,smile:.3,tilt:2,back:1,fLx:100,fRx:216},
 bow:{back:0,lean:28,tilt:12,hy:4,hipx:8,hipy:78,fx:66,fy:26,lid:.95,smile:.8,brow:.2,fLx:127},
 hello:{back:0,open:1,brow:.7,mo:.55,tilt:-3,eL:-1,hipx:-70,hipy:-26,lid:.2},
 talk:{back:0,open:1,brow:.6,mo:.5,tilt:3,eL:-1,hipx:-70,hipy:8,lid:.24},
 proud:{back:0,lid:1,smile:1.5,tilt:-6,lean:-3,brow:.7,eL:1,hipx:-6,hipy:62,fx:44,fy:52,under:1},
 oops:{lid:.42,ly:-1,look:.1,smile:-1,brow:.1,tilt:0,fx:46,fy:-44,br:-2.02,grip:84,stand:0,sq:.3}};
const hairOf=(v,T)=>({...arms(T),hair:-(v.lean*1.2+v.tilt*1.6),hem:Math.max(-12,Math.min(12,-v.lean*3))});
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
const wrap=pl=>{const th=Array.from({length:N},(_,i)=>Math.max(0,1.1-i*.22)),w=Array(N).fill(0);let px,py,vx=0,vy=0,gx=0,gy=1,K=0,last,GG;
 return(m,t,e,h)=>{const p={...pl(m,t,e,h)},l=p.lean*Math.PI/180,q=l+p.tilt*Math.PI/180;
  // painting: the hand follows the tip of the brush
  K=cl(K+(e.tip?1:-1)/20,0,1);if(e.tip)last=e.tip;
  if(K>0){const wx=last[0]-160,wy=last[1]-(294+p.y+p.sq*24),q0=[160+(wx*Math.cos(l)+wy*Math.sin(l))/(1+p.sq*.05),330+(wy*Math.cos(l)-wx*Math.sin(l))/(1-p.sq*.07)],k=K*K*(3-2*K),dx=q0[0]-SR[0],dy=q0[1]-SR[1],d=Math.hypot(dx,dy),u=Math.atan2(dy,dx),r=cl(d-122,24,81),[a,b]=armAngles(Math.cos(u)*r,Math.sin(u)*r,A,1,-Math.PI),H=[SR[0]+Math.cos(u)*(r+5),SR[1]+Math.sin(u)*(r+5)];
   p.aR=mix(p.aR,a,k);p.bR=mix(p.bR,b,k);p.br=mix(p.br,Math.atan2(q0[1]-H[1],q0[0]-H[0]),k);p.grip+=(LEN-Math.hypot(q0[0]-H[0],q0[1]-H[1])-p.grip)*k;p.tipK=k;const G=[H[0]-Math.cos(u)*52-SL[0],H[1]-Math.sin(u)*52-SL[1]],g0=Math.hypot(...G)||1,g1=Math.max(g0,40)/g0;GG=GG?[GG[0]+(G[0]*g1-GG[0])*.2,GG[1]+(G[1]*g1-GG[1])*.2]:G;const [c,e2]=armAngles(GG[0],GG[1],A,1,0);p.aL=mix(p.aL,c,k);p.bL=mix(p.bL,e2,k);if(K>.45)p.back=0}
  const hx=126-160,hy=72-330,ax=160+hx*Math.cos(l)-hy*Math.sin(l)+p.tilt*2,ay=294+p.y+p.sq*24+hx*Math.sin(l)+hy*Math.cos(l);if(px===undefined){px=ax;py=ay}
  const nx=(ax-px)*60,ny=(ay-py)*60;px=ax;py=ay;gx+=(cl((nx-vx)*60/3500,-.7,.7)-gx)*.35;gy+=(cl(1-(ny-vy)*60/9000,.5,1.8)-gy)*.35;vx=nx;vy=ny;
  for(let z=0;z<4;z++){const d=1/240;for(let i=0;i<N;i++){const up=i?th[i-1]:q+1.5,dn=i<N-1?th[i+1]:th[i],br=.05*Math.sin(t*1.7-i*.35);w[i]+=d*(48*((gx+br)*Math.cos(th[i])-gy*Math.sin(th[i]))+(i?150:700)*(up-th[i])+150*(dn-th[i])-(8-3*i/N)*w[i])}
   for(let i=0;i<N;i++){w[i]=cl(w[i],-5.5,5.5);th[i]+=w[i]*d;const lo=l-.45,hi=l+1.7;if(th[i]<lo){th[i]=lo;w[i]*=-.1}if(th[i]>hi){th[i]=hi;w[i]*=-.1}}}
  return{...p,ch:th.map(a=>a-l)}}};
const pose=q=>draw(q.aL===undefined?{...q,...arms({...REST,...q})}:q),make=()=>wrap(player(REST,P,hairOf,{aL:[.17,.58],aR:[.17,.58],bL:[.15,.58],bR:[.15,.58],br:[.15,.6],grip:[.15,.6]}));
export {pose as draw,make as player,REST,P,C,BAM,ringTip};
