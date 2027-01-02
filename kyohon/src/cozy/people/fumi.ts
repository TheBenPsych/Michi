// @ts-nocheck: a drawing in numbers. Everything that other files use is typed in index.ts.
// Grandma Fumi: knits without looking. Lilac hair in a bun with a hanging wisteria hairpin, white kappogi apron, baggy monpe work trousers
import {knee,armAngles,arm,sleeve2,f,uid,tube,openHand,eyes,mouth,brows,player,chain} from './kit';
const C={skin:'#F6C6A2',skinD:'#DB9A72',hair:'#CDB2FF',hairD:'#A584EE',hairL:'#EADDFF',wis:'#8B45F0',wisL:'#B98BFF',wisW:'#F3E9FF',leaf:'#2FCF8E',pin:'#FFC933',ap:'#FFFFFF',apD:'#DCE4F2',apL:'#B9C6DE',kim:'#8B45F0',kimD:'#6B2CCB',pants:'#12B3A0',pantsD:'#0B8C80',mark:'#C9FFF4',slip:'#FF7FA8',slipD:'#E0557F',sole:'#FFD9E5',y1:'#FFC933',y2:'#FF8A3D',yD:'#E0A615',need:'#8B45F0',needD:'#D9A441',gl:'#FFC933',brow:'#7E5BD0',ink:'#33323A',mouth:'#7E2430',tongue:'#FF7F8C',floor:'var(--floor,#D8D0C0)'};
const A=38,SL=[120,240],SR=[202,240];
const arms=p=>{const[aL,bL]=armAngles(p.hipx,p.hipy,A,p.eL,0),[aR,bR]=armAngles(p.fx,p.fy,A,p.eR,-Math.PI);return{aL:aL+(p.dAL||0),bL:bL+(p.dBL||0),aR:aR+(p.dAR||0),bR:bR+(p.dBR||0)}};
const REST={y:0,sq:0,lean:2,tilt:2,hx:0,hy:0,look:.35,ly:.55,lid:.3,brow:.55,mo:0,smile:1.3,happy:0,eL:1,eR:-1,hipx:20,hipy:48,fx:-14,fy:48,open:0,wL:0,knit:1,nA:0,nB:0,len:1,gl:0,ball:0,hair:0,legL:0,legR:0,fLx:132,fRx:190,walk:0,pet:0,petO:0};
Object.assign(REST,arms(REST));
const leaf=(x,y,a,l,c)=>`<path d="M0 0Q${f(l*.4)} ${f(-l*.28)} ${f(l)} 0Q${f(l*.4)} ${f(l*.24)} 0 0Z" fill="${c}" transform="translate(${f(x)} ${f(y)}) rotate(${a})"/>`;
function petals(p){if(p.petO<.01||!p.pet)return'';let s=`<g opacity="${f(p.petO)}">`;for(let i=0;i<22;i++){const h=n=>{const v=Math.sin(i*78.2+n*37.7)*43758.5;return v-Math.floor(v)},k=p.pet-h(1)*.5;if(k<0)continue;const x=-20+h(2)*360+Math.sin(k*3+i)*16,y=-60+k*(150+h(3)*70);if(y>398)continue;s+=`<path d="M0 -8Q9 -3 0 9Q-9 -3 0 -8Z" fill="${[C.wis,C.wisL,C.wisW][i%3]}" transform="translate(${f(x)} ${f(y)}) rotate(${f(i*50+Math.sin(k*4+i)*50)})"/>`}return s+'</g>'}
function draw(q){const p={...REST,...q};if(q.aL===undefined)Object.assign(p,arms(p));const air=Math.max(0,-p.y);
 let s=petals(p)+`<ellipse cx="160" cy="408" rx="${f(84-air*.35)}" ry="${f(20-air*.09)}" fill="${C.floor}"/>`;
 const BY=-2+p.y+p.sq*18,hipY=312+BY,hs=p.lean*.35;
 const leg=(hx,fx,lift,side,rot,near)=>{const h=[fx,384-lift],a=[hx+hs,hipY],k0=knee(a,h,76,side),mx=(a[0]+h[0])/2,my=(a[1]+h[1])/2,k=[mx+1.3*(k0[0]-mx),my+1.3*(k0[1]-my)],g=t=>[(1-t)*(1-t)*a[0]+2*t*(1-t)*k[0]+t*t*h[0],(1-t)*(1-t)*a[1]+2*t*(1-t)*k[1]+t*t*h[1]],W=t=>t<.72?25+7*Math.sin(t/.72*Math.PI*.8):25+7*Math.sin(Math.PI*.8)-(t-.72)/.2*15,c=near?C.pants:C.pantsD,P=(t,o)=>{const z=g(t),q=g(t+.03),l=Math.hypot(q[0]-z[0],q[1]-z[1])||1;return[z[0]-(q[1]-z[1])/l*W(t)*o,z[1]+(q[0]-z[0])/l*W(t)*o]},T=[0,.12,.25,.38,.5,.6,.7,.8,.87,.92],E=g(.92),x=(t,o)=>{const[a,b]=P(t,o);return`<path d="M${f(a-5)} ${f(b)}h10M${f(a)} ${f(b-5)}v10" stroke="${near?C.mark:'#8FE3D6'}" stroke-width="3.6" stroke-linecap="round"/>`};
  return `<path d="M${f(E[0])} ${f(E[1]-4)}L${f(h[0])} ${f(h[1]+4)}" stroke="${C.ap}" stroke-width="17"/><g transform="translate(${f(h[0])} ${f(h[1]+14)}) rotate(${f(rot)} -4 -8)"><path d="M-14 4V-8Q-12 -15 -2 -15Q8 -19 18 -17Q34 -14 34 4Z" fill="${near?C.slip:C.slipD}"/><rect x="-17" y="0" width="53" height="9" rx="4.5" fill="${C.sole}"/></g>`
  +`<path d="M${[...T.map(t=>P(t,1)),...T.slice().reverse().map(t=>P(t,-1))].map(z=>f(z[0])+' '+f(z[1])).join('L')}Z" fill="${c}" stroke="${c}" stroke-width="5" stroke-linejoin="round"/>`+x(.42,-.4)+x(.62,.35)+x(.72,-.45)};
 s+=leg(181,p.fRx,p.legR,-1,p.legR*.3,0)+leg(143,p.fLx,p.legL,p.walk>.5?-1:1,p.walk>.5?p.legL*.3:-p.legL*.2,1);
 // ball of wool on the floor
 const bx=262+p.ball*52,br=p.ball*160;
 const body=`translate(0 ${f(BY)}) rotate(${f(p.lean)} 160 322)`,sc=`translate(160 322) scale(${(1+p.sq*.06).toFixed(4)} ${(1-p.sq*.08).toFixed(4)}) translate(-160 -322)`;
 s+=`<g transform="${body}"><g transform="${sc}">`;
 const limb=(S,a,b,near)=>{const[e,h]=arm(S,a,b,A),w=Math.atan2(h[1]-e[1],h[0]-e[0]),c=near?C.ap:C.apD;return{h,w,H:[h[0]+Math.cos(w)*9,h[1]+Math.sin(w)*9],s:sleeve2(S,e,h,[19,20,15],c,near?C.apD:C.apL)+`<path d="M${f(h[0]-Math.cos(w)*4-Math.sin(w)*11)} ${f(h[1]-Math.sin(w)*4+Math.cos(w)*11)}L${f(h[0]-Math.cos(w)*4+Math.sin(w)*11)} ${f(h[1]-Math.sin(w)*4-Math.cos(w)*11)}" stroke="${near?C.apD:C.apL}" stroke-width="5" stroke-linecap="round"/>`}};
 const L=limb(SL,p.aL,p.bL,1),R=limb(SR,p.aR,p.bR,0);
 // round little body in a kappogi: square neck, big pockets, purple kimono collar
 const bd='M138 214Q108 216 101 250L88 316Q86 334 104 336Q160 346 216 336Q234 334 232 316L221 250Q214 216 184 214Z',id=uid();
 s+=`<clipPath id="${id}"><path d="${bd}"/></clipPath><path d="${bd}" fill="${C.ap}"/><g clip-path="url(#${id})"><path d="M190 204L184 350H240V204Z" fill="${C.apD}"/><path d="M134 206H190V240Q162 246 134 240Z" fill="${C.kim}"/><path d="M146 206L163 236L180 206Z" fill="${C.skinD}"/><path d="M143 204L166 240" stroke="${C.hairL}" stroke-width="7"/><path d="M183 204L158 241" stroke="${C.wisL}" stroke-width="7"/><path d="M134 206V240Q162 246 190 240V206" stroke="${C.apL}" stroke-width="4" fill="none"/><path d="M106 294h34v26q-17 9 -34 0Z" fill="${C.apD}"/><path d="M106 294h34" stroke="${C.apL}" stroke-width="4" stroke-linecap="round"/></g>`+leaf(117,293,-120,16,C.leaf)+[[126,284],[133,287],[122,279]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.6" fill="${C.wisL}"/>`).join('');
 s+=`<rect x="150" y="200" width="28" height="24" rx="10" fill="${C.skinD}"/>`;
 // HEAD: wide and soft, carried a little forward
 let h=`<g transform="translate(${f(p.hx+5)} ${f(p.hy+8)}) rotate(${f(p.tilt)} 162 206)">`;
 h+=`<circle cx="143" cy="52" r="27" fill="${C.hairD}"/><path d="M143 25A27 27 0 0 1 143 79Q158 66 158 52Q158 36 143 25Z" fill="${C.hair}"/><path d="M130 46Q138 36 150 42" stroke="${C.hairL}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
 h+=`<path d="M104 150Q90 82 142 70Q160 64 182 70Q236 80 222 150L212 168H112Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="4" stroke-linejoin="round"/><path d="M104 150Q90 82 142 70Q112 96 120 150L122 170H112Z" fill="${C.hairD}" stroke="${C.hairD}" stroke-width="4" stroke-linejoin="round"/>`;
 h+=`<path d="M112 118H214L217 166Q217 192 196 204Q164 216 131 204Q110 192 110 166Z" fill="${C.skin}"/><circle cx="110" cy="164" r="11" fill="${C.skin}"/><circle cx="110" cy="177" r="4.5" fill="${C.wis}"/><circle cx="217" cy="164" r="9" fill="${C.skinD}"/>`;
 const ex=[145,187],ey=157;
 if(p.happy>.5)h+=ex.map(x=>`<path d="M${x-13} ${ey+5}Q${x} ${ey-13} ${x+13} ${ey+5}" stroke="${C.ink}" stroke-width="5.5" stroke-linecap="round" fill="none"/>`).join('');else h+=eyes(p,C,ex,ey,18.5);
 // reading glasses that slide down her nose
 const gy=ey+3+p.gl*15;h+=`<path d="M163 ${f(gy)}Q166 ${f(gy-6)} 169 ${f(gy)}M123 ${f(gy-3)}L112 ${f(ey-1)}M209 ${f(gy-3)}L216 ${f(ey-1)}" stroke="${C.gl}" stroke-width="4" fill="none" stroke-linecap="round"/>`+ex.map(x=>`<circle cx="${x}" cy="${f(gy)}" r="21.5" stroke="${C.gl}" stroke-width="4.5" fill="none"/>`).join('');
 h+=`<ellipse cx="166" cy="178" rx="7" ry="5.5" fill="${C.skinD}"/>`+mouth(p,C,160+p.look*2,193)+`<path d="M122 186q5 5 11 4M205 186q-5 5 -11 4" stroke="${C.skinD}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
 h+=`<path d="M108 136Q112 104 150 100Q168 98 178 104Q214 108 218 138Q196 134 180 116Q150 134 108 136Z" fill="${C.hair}" stroke="${C.hair}" stroke-width="4" stroke-linejoin="round"/><path d="M180 116Q172 100 150 92M200 122Q200 104 184 90" stroke="${C.hairD}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M136 88Q156 78 178 82" stroke="${C.hairL}" stroke-width="6" fill="none" stroke-linecap="round"/>`+brows(p,C,ex,ey,25);
 // wisteria hairpin: three strings of flowers with weight
 const th=p.w||Array(8).fill(0),base=(p.lean+p.tilt)*Math.PI/180;
 h+=`<path d="M212 80L232 66" stroke="${C.pin}" stroke-width="6" stroke-linecap="round"/>`+leaf(222,76,-35,28,C.leaf)+leaf(218,74,-95,24,C.leaf);
 [[207,84,6,1.06],[224,82,9,1],[240,78,6,.93]].forEach(([x,y,n,m])=>{let X=x,Y=y,g='';for(let i=0;i<n;i++){const u=i/(n-1),a=Math.PI/2+th[Math.min(i,7)]*m-base,r=8.4-u*4.6,c=u<.3?C.wisW:u<.65?C.wisL:C.wis;X+=Math.cos(a)*(r*.75+3.6);Y+=Math.sin(a)*(r*.75+3.6);const o=(i%2?1:-1)*r*.35;g+=`<circle cx="${f(X+o-r*.4)}" cy="${f(Y)}" r="${f(r*.72)}" fill="${c}"/><circle cx="${f(X+o+r*.5)}" cy="${f(Y+2)}" r="${f(r*.72)}" fill="${u<.3?C.hair:u<.65?'#A06BFA':'#7433DB'}"/>`}h+=g});
 h+='</g>';s+=h;
 // knitting: both needles, the scarf that hangs from them, wool running down to the ball
 const k=Math.max(0,Math.min(1,p.knit))*Math.max(0,Math.min(1,(95-Math.hypot(L.H[0]-R.H[0],L.H[1]-R.H[1]))/45)),mix=(a,b)=>[b[0]+(a[0]-b[0])*k,b[1]+(a[1]-b[1])*k],HL=mix(L.H,[R.H[0]-7,R.H[1]]),a1=-.75*k-1.75*(1-k)+p.nA,a2=-2.35*k-1.45*(1-k)+p.nB,pt=(o,a,d)=>[o[0]+Math.cos(a)*d,o[1]+Math.sin(a)*d];
 const needle=(o,a)=>{const b=pt(o,a,-15),e=pt(o,a,54);return`<path d="M${f(b[0])} ${f(b[1])}L${f(e[0])} ${f(e[1])}" stroke="${C.need}" stroke-width="6" stroke-linecap="round"/><circle cx="${f(b[0])}" cy="${f(b[1])}" r="6.5" fill="${C.pin}"/>`};
 const m1=pt(HL,a1,24),m2=pt(R.H,a2,24),top=[(m1[0]+m2[0])/2,(m1[1]+m2[1])/2],ch=p.sc||Array(8).fill(0),Lb=p.lean*Math.PI/180;let X=top[0],Y=top[1];const N=8,Lk=11.5*p.len,pts=[[X,Y,0]];for(let i=0;i<N;i++){const a=Math.PI/2+ch[i]-Lb;X+=Math.cos(a)*Lk;Y+=Math.sin(a)*Lk;pts.push([X,Y,a-Math.PI/2])}
 const W=17,e=(i,o)=>f(pts[i][0]-Math.cos(pts[i][2])*W*o)+' '+f(pts[i][1]-Math.sin(pts[i][2])*W*o);let sc2='';for(let i=0;i<N;i++)sc2+=`<path d="M${e(i,1)}L${e(i+1,1)}L${e(i+1,-1)}L${e(i,-1)}Z" fill="${i%4<2?C.y1:C.y2}" stroke="${i%4<2?C.y1:C.y2}" stroke-width="2.5" stroke-linejoin="round"/>`;
 const last=pts[N],fr=[-.8,-.4,0,.4,.8].map(o=>{const a=last[2]+Math.PI/2,x=last[0]-Math.cos(last[2])*W*o,y=last[1]-Math.sin(last[2])*W*o;return`<path d="M${f(x)} ${f(y)}L${f(x+Math.cos(a)*9)} ${f(y+Math.sin(a)*9)}" stroke="${C.y1}" stroke-width="4" stroke-linecap="round"/>`}).join('');
 const wdx=bx-160,wdy=392-322-BY,bx2=160+wdx*Math.cos(Lb)+wdy*Math.sin(Lb),by2=322+wdy*Math.cos(Lb)-wdx*Math.sin(Lb),wool=`<path d="M${f(top[0]+10)} ${f(top[1]+4)}C${f(top[0]+50)} ${f(top[1]+50)} ${f(bx2-46)} ${f(by2+8)} ${f(bx2)} ${f(by2-12)}" stroke="${C.y1}" stroke-width="3.6" fill="none" stroke-linecap="round"/>`;
 const hand=H=>`<circle cx="${f(H[0])}" cy="${f(H[1])}" r="12" fill="${C.skin}"/>`,fing=H=>`<path d="M${f(H[0]-4)} ${f(H[1]-4)}h7M${f(H[0]-4)} ${f(H[1]+2)}h7" stroke="${C.skinD}" stroke-width="2.4" stroke-linecap="round"/>`;
 s+=wool+sc2+fr+R.s+(k>.5?L.s:'')+needle(R.H,a2)+needle(HL,a1)+hand(R.H)+fing(R.H)+(k>.5?hand(L.H)+fing(L.H):L.s+(p.open>.5?openHand(L.H[0],L.H[1],(L.w+p.wL)*57.3+90,C):hand(L.H)))+'</g></g>';
 s+=`<g transform="translate(${f(bx)} 384) rotate(${f(br)})"><circle r="21" fill="${C.y1}"/><path d="M-17 -8Q0 -16 17 -6M-20 3Q0 -6 19 6M-14 14Q2 4 13 15" stroke="${C.yD}" stroke-width="4" fill="none" stroke-linecap="round"/></g>`;
 return `<g transform="translate(160 408) scale(.9) translate(-160 -408)">${s}</g>`}
const P={rest:{},look:{look:.2,ly:-.1,lid:.2,brow:.9,tilt:-3,smile:1.5},
 bow:{lean:22,tilt:12,hy:4,lid:.95,hipx:24,hipy:44,fx:-16,fy:46},
 hello:{knit:0,open:1,happy:0,lid:.18,ly:0,brow:.9,mo:.55,tilt:-4,eL:-1,hipx:-52,hipy:-30,eR:-1,fx:6,fy:52},
 talk:{knit:0,open:1,lid:.2,ly:0,brow:.8,mo:.5,tilt:3,eL:-1,hipx:-62,hipy:2,fx:6,fy:52},
 crouch:{sq:1.4,lean:4,lid:.5,ly:0,brow:.2,fLx:126,fRx:196},
 up:{y:-54,sq:-.8,happy:1,mo:1,brow:1,tilt:-4,knit:0,open:1,eL:-1,hipx:-46,hipy:-52,eR:1,fx:44,fy:-52,legL:40,legR:52,fLx:112,fRx:208},
 proud:{happy:1,smile:1.6,tilt:-5,lean:0,sq:.1,brow:.8},
 oops:{knit:0,open:0,gl:1,lid:.12,ly:.5,look:.7,smile:-.9,brow:1,tilt:-6,lean:0,eL:-1,hipx:-7,hipy:-42,fx:6,fy:52,len:.3,ball:1}};
const hairOf=(v,T)=>({...arms(T)});
const S=[.17,.6],wrap=pl=>{const w=chain(8,{g:70,k:200,k0:40,d:5}),c=chain(8,{g:60,k:150,k0:70,d:7});return(m,t,e,h)=>{const p=pl(m,t,e,h),l=p.lean*Math.PI/180,q=l+p.tilt*Math.PI/180,by=-2+p.y+p.sq*18;
 const hx=223-162,hy=84-206,X=167+hx*Math.cos(q)-hy*Math.sin(q),Y=214+hx*Math.sin(q)+hy*Math.cos(q),ax=160+(X-160)*Math.cos(l)-(Y-322)*Math.sin(l),ay=322+by+(X-160)*Math.sin(l)+(Y-322)*Math.cos(l);
 return{...p,w:w(ax,ay+p.hy,0,t),sc:c(160+p.lean*1.2+(p.knit<.5?20:0),270+by,0,t)}}};
const pose=q=>draw(q.aL===undefined?{...q,...arms({...REST,...q})}:q),make=()=>wrap(player(REST,P,hairOf,{aL:S,aR:S,bL:[.11,.62],bR:[.13,.62],knit:[.3,.5],len:[.06,.8],gl:[.2,.6],ball:[.05,.85]}));
export {pose as draw,make as player,REST,P,C};
