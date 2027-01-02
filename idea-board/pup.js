// Nim as one flexible line. Head, spine and tail are a single chain of angles: every joint follows the one in front
// of it a moment later, so a turn or a flip starts at the nose and rolls all the way out to the tip of the tail.
const lerp=(a,b,u)=>a+(b-a)*u,clamp01=u=>Math.max(0,Math.min(1,u)),smooth01=u=>{u=clamp01(u);return u*u*(3-2*u)};
const LOOKS={
spirit:{name:'Spirit',head:1.06,legs:1.04,body:.92,tail:25,coat:.72,eye:'round',ear:'swept',fin:'plume',gill:1},
salamander:{name:'Salamander',head:1.16,legs:.66,body:1.1,tail:20,coat:.55,eye:'round',ear:'small',fin:'paddle',gill:1.5},
brindle:{name:'Brindle',head:1,legs:1.02,body:1.06,tail:23,coat:1,eye:'husky',ear:'folded',fin:'fork',gill:.85}};
let LOOK='salamander';
const STANCE={ // foot targets below the hip or shoulder: [front x,y, hind x,y], neck lift
stand:{f:[1,36],h:[-3,36],n:-.95},slide:{f:[25,23],h:[19,26],n:-.6},rise:{f:[22,13],h:[-31,16],n:-.42},fall:{f:[19,27],h:[-17,28],n:-.5},tuck:{f:[9,15],h:[11,14],n:-.05},swim:{f:[-19,12],h:[-34,7],n:-.14},dash:{f:[27,5],h:[-36,4],n:-.14}};
const NB=9; // joints 0-8 are the spine, the rest are the tail
class Pup{
constructor(u,look){this.u=u;this.L=LOOKS[look||LOOK];this.n=NB+this.L.tail;this.t=0;this.q=null;this.P=null}
step(F,dt){const u=this.u,L=this.L,n=this.n,W=F.w,g=k=>W[k]||0,sl=5.5*u*L.body,tl=5.9*u;this.t+=dt;const t=this.t,run=g('run'),sw=g('swim'),tk=g('tuck'),st=g('stand');
 if(!this.q){this.q=Array(n).fill(F.h);this.ha=F.h;this.e1=F.h;this.e2=F.h;this.spd=0}
 const q=this.q,old=this.P;q[0]=F.h;
 for(let i=1;i<n;i++){const tau=i<NB?.0125+.0075*tk:.0185+.006*(i-NB)/n;q[i]+=(q[i-1]-q[i])*(1-Math.exp(-dt/tau))}
 // gallop: gather and stretch the spine with the legs, and let the same wave run on down the tail
 const p=F.ph*TAU,A=q.map((v,i)=>{const e=i/(NB-1)-.5,b=i<NB,k=b?1:Math.max(0,1-(i-NB)/n);let d=0;
  if(b)d+=-run*e*.72*Math.cos(p-2.4)+st*e*.2-g('rise')*e*.3+g('fall')*e*.25-g('slide')*e*.35;else d+=-run*.36*Math.cos(p-2.4)*k+st*.1;
  const amp=sw*(.1+.3*i/n)+run*(b?0:.05+.3*(i-NB)/n)+(b?0:(st*.2+.1)*(i-NB)/n);
  return v+d+amp*Math.sin((sw?t*8.2:run>.3?p:t*2.1)-i*.3)});
 const bob=(run*2.2*Math.cos(p-2.2)-g('slide')*12-(1-L.legs)*36*(run+g('slide')))*u,up=[Math.sin(F.h),-Math.cos(F.h)],S=[];S[4]=[F.x+up[0]*bob,F.y+up[1]*bob];
 for(let i=3;i>=0;i--)S[i]=[S[i+1][0]+Math.cos(A[i])*sl,S[i+1][1]+Math.sin(A[i])*sl];
 const lift=st*.34+run*.16+g('slide')*.3,drag=1-tk;
 for(let i=5;i<n;i++){let a=A[i];if(i>=NB){const e=(i-NB)/(n-NB);a+=lift*Math.sin(Math.PI*Math.min(1,e*1.25))*(1-e*.9)*1.5;
   // towards the tip, the tail also drifts through the air it has just passed
   if(old){const w=Math.atan2(S[i-1][1]-old[i][1],S[i-1][0]-old[i][0]);let d=(w-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;const k=.72*e*drag*(1-st*.8);a+=d*k;q[i]+=d*k*(1-Math.exp(-dt*5))}}
  const l=i<NB?sl:tl;S[i]=[S[i-1][0]-Math.cos(a)*l,S[i-1][1]-Math.sin(a)*l]}
 this.P=S.map(a=>[a[0],a[1]]);
 // holding on: the tail leaves the body along the spine, then arcs up to its anchor
 const hw=F.aw||0;if(hw>.01&&F.anchor){const o=S[NB-1],b=A[NB-1],H=F.anchor,d=Math.hypot(H[0]-o[0],H[1]-o[1])*.42,c1=[o[0]-Math.cos(b)*d,o[1]-Math.sin(b)*d],c2=[H[0]-d*.15,H[1]+d*.7],m=n-NB-5;for(let i=NB;i<n;i++){const j=i-NB+1;let x,y;if(j<=m){const e=j/m,f=1-e;[x,y]=[0,1].map(k=>f*f*f*o[k]+3*f*f*e*c1[k]+3*f*e*e*c2[k]+e*e*e*H[k])}else{const a=1.9+(j-m)*1.15,r=7*u;x=H[0]+Math.cos(a)*r;y=H[1]+Math.sin(a)*r}S[i]=[lerp(S[i][0],x,hw),lerp(S[i][1],y,hw)]}}
 this.S=S;this.A=A;
 // neck and head lead the turn
 let sum=run,nx=run*-.66,f=[0,0],h=[0,0];for(const s in STANCE){const w=g(s),c=STANCE[s];sum+=w;nx+=w*c.n;for(const k of[0,1]){f[k]+=w*c.f[k];h[k]+=w*c.h[k]}}sum=sum||1;
 const nk=A[0]+nx/sum,hh=(F.hl==null?F.h:F.hl)+(run*.07*Math.cos(p-1)+st*.04+tk*.25*Math.sign(F.spin||1)+(F.look||0));
 this.ha+=(hh-this.ha)*(1-Math.exp(-dt*38));this.neck=[S[0][0]+Math.cos(nk)*9*u,S[0][1]+Math.sin(nk)*9*u];const na=lerp(nk,this.ha,.45);this.head=[this.neck[0]+Math.cos(na)*9.5*u,this.neck[1]+Math.sin(na)*9.5*u];
 this.e1+=(this.ha-this.e1)*(1-Math.exp(-dt*17));this.e2+=(this.e1-this.e2)*(1-Math.exp(-dt*15));this.spd+=((F.v||0)/(900)-this.spd)*(1-Math.exp(-dt*6));
 // feet: planted while they carry weight, then a smooth reach through the air
 const foot=(c,A0)=>{c=((c%1)+1)%1;const D=.27;if(c<D)return[A0*(1-2*c/D),0];const e=(c-D)/(1-D),m=-2*A0/D*(1-D),e2=e*e,e3=e2*e;return[-A0*(2*e3-3*e2+1)+m*(e3-2*e2+e)+A0*(3*e2-2*e3)+m*(e3-e2),Math.sin(Math.PI*e)**1.5]};
 const leg=(front,near)=>{const j=front?1:NB-2,b=lerp(A[j],F.h,.6),c=Math.cos(b),s=Math.sin(b),H=[S[j][0]-s*3*u+(near?0:c*2*u),S[j][1]+c*3*u+(near?0:s*2*u)],[rx,ry]=foot(F.ph+(front?0:-.45)+(near?0:.09),27),T=front?f:h,sp=(near?-1:1)*(run?0:0)+(near?-3.4:3.4)*(1-run*.6);
  let x=(run*(rx+(front?3:-2))+T[0])/sum+sp,y=(run*(36-ry*(front?19:16))+T[1])/sum;x+=sw*6*Math.cos(t*8.2+(near?0:1.6)+(front?0:2));y+=sw*4*Math.sin(t*8.2+(near?0:1.6)+(front?0:2));x*=u*L.legs;y*=u*L.legs;const m=39*u*L.legs,d=Math.hypot(x,y);if(d>m){x*=m/d;y*=m/d}return{H,F:[H[0]+c*x-s*y,H[1]+s*x+c*y],b}};
 this.legs=[leg(1,0),leg(0,0),leg(1,1),leg(0,1)]}
// ---- drawing
static smooth(g,P,close){g.beginPath();const n=P.length,M=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];if(close){g.moveTo(...M(P[n-1],P[0]));for(let i=0;i<n;i++)g.quadraticCurveTo(P[i][0],P[i][1],...M(P[i],P[(i+1)%n]));g.closePath()}else{g.moveTo(P[0][0],P[0][1]);for(let i=1;i<n-1;i++)g.quadraticCurveTo(P[i][0],P[i][1],...M(P[i],P[i+1]));g.lineTo(P[n-1][0],P[n-1][1])}}
static edges(P,wf){const n=P.length,L=[],R=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/d,y=(b[0]-a[0])/d,w=wf(i/(n-1),i);const[l,r]=w.length?w:[w,w];L.push([P[i][0]+x*l,P[i][1]+y*l]);R.push([P[i][0]-x*r,P[i][1]-y*r])}return[L,R]}
static ribbon(g,P,wf){const[L,R]=Pup.edges(P,wf);Pup.smooth(g,[...L,...R.reverse()],1)}
static leaf(g,x,y,a,bend,len,w){const P=[[x,y]];for(let i=1;i<=7;i++){a+=bend/7;P.push([P[i-1][0]+Math.cos(a)*len/7,P[i-1][1]+Math.sin(a)*len/7])}Pup.ribbon(g,P,e=>w*Math.pow(Math.sin(Math.PI*(.1+.9*e)),.85)+.15);return P}
draw(g,o={}){const u=this.u,L=this.L,S=this.S,n=this.n,pw=o.power==null?.7:o.power,H=this.head,m=S[4],sc=Math.hypot(g.getTransform().a,g.getTransform().b),halo=(c,b)=>{g.shadowColor=c;g.shadowBlur=b*u*sc},noHalo=()=>{g.shadowBlur=0;g.shadowColor='transparent'};
 g.save();g.lineJoin=g.lineCap='round';glow(g,m[0],m[1],95*u,'150,210,255',.2+.16*pw);
 const T=S.slice(NB-3),tn=T.length;
 // ---- tail: one solid tapering line of light, with a fin that grows out of the same line
 const fin=(a,z,wf,al)=>{const Q=T.slice(a,z);if(Q.length<4)return;const[E,R]=Pup.edges(Q,wf);for(let k=0;k<2;k++){const l=g.createRadialGradient(Q[0][0],Q[0][1],0,Q[0][0],Q[0][1],Math.max(40*u,Math.hypot(Q[Q.length-1][0]-Q[0][0],Q[Q.length-1][1]-Q[0][1])));l.addColorStop(0,`rgba(165,235,255,${al*.35})`);l.addColorStop(.5,`rgba(120,190,255,${al})`);l.addColorStop(1,`rgba(190,140,255,${al*.8})`);g.fillStyle=l;Pup.smooth(g,[...Q,...(k?R:E).slice().reverse()],1);g.fill()}
  g.strokeStyle=`rgba(215,240,255,${al*.55})`;g.lineWidth=.55*u;for(let i=2;i<Q.length-3;i+=2)for(const X of[E,R]){const e=X[i+2];g.beginPath();g.moveTo(Q[i][0],Q[i][1]);g.quadraticCurveTo(lerp(Q[i+1][0],e[0],.35),lerp(Q[i+1][1],e[1],.35),e[0],e[1]);g.stroke()}};
 const sn=(e,p)=>Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(e,p))),.9),w=this.t*3;
 if(L.fin==='plume')fin(9,tn,(e,i)=>[sn(e,1.15)*(10+1.6*Math.sin(w-i*.5))*u,sn(e,1.15)*(10+1.6*Math.sin(w-i*.5+1))*u],.5);
 if(L.fin==='paddle')fin(0,tn,(e,i)=>[sn(e,.8)*(13+1.3*Math.sin(w-i*.5))*u,sn(e,1)*(9+Math.sin(w-i*.5))*u],.55);
 const far=Math.max(50*u,...T.map(p=>Math.hypot(p[0]-T[0][0],p[1]-T[0][1]))),tc=g.createRadialGradient(T[0][0],T[0][1],0,T[0][0],T[0][1],far);tc.addColorStop(0,'#f4faff');tc.addColorStop(.26,'#eef8ff');tc.addColorStop(.5,'#b4eaff');tc.addColorStop(1,'#bda0ff');
 const tail=(Q,w0,w1)=>{g.fillStyle=tc;Pup.ribbon(g,Q,e=>lerp(w0,w1,Math.pow(e,.55))*u);g.fill()};
 halo('rgba(130,205,255,.9)',9);
 if(L.fin==='fork'){for(const s of[1,-1]){const Q=T.map((p,i)=>{const e=Math.max(0,(i-7)/(tn-7)),a=T[Math.max(0,i-1)],b=T[Math.min(tn-1,i+1)],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=s*(Math.sin(e*2.1)*11+e*3*Math.sin(w*1.3-i*.4+s))*u;return[p[0]-(b[1]-a[1])/d*k,p[1]+(b[0]-a[0])/d*k]});tail(Q,5.6,.4)}}else tail(T,6.2,.3);
 noHalo();
 // ---- legs
 const limb=(Q,near,hind)=>{const{H:h,F:f,b}=Q,l=19.5*u*L.legs,dx=f[0]-h[0],dy=f[1]-h[1],d=Math.min(2*l-.01,Math.max(6*u,Math.hypot(dx,dy))),a=Math.atan2(dy,dx),sn=Math.sin(Math.acos(clamp01(d/(2*l)))),dr=[Math.cos(a),Math.sin(a)],bk=[-dr[1],dr[0]],P=[],K=(k,z)=>[h[0]+dr[0]*d*k+bk[0]*z*u,h[1]+dr[1]*d*k+bk[1]*z*u],c1=hind?K(.4,-sn*18-2):K(.4,sn*13),c2=hind?K(.64,sn*20+2.5):K(.72,sn*7);
  for(let i=0;i<=11;i++){const e=i/11,m=1-e;P.push([0,1].map(k=>m*m*m*h[k]+3*m*m*e*c1[k]+3*m*e*e*c2[k]+e*e*e*f[k]))}
  const c=g.createLinearGradient(h[0],h[1],f[0]+.1,f[1]+.1);if(near){c.addColorStop(0,'rgba(240,247,255,0)');c.addColorStop(.3,'rgba(240,248,255,1)');c.addColorStop(1,'#ffffff')}else{c.addColorStop(0,'#5d7ba6');c.addColorStop(1,'#9dbfe6')}g.fillStyle=c;Pup.ribbon(g,P,e=>lerp(hind?7.6:5.2,1.7,Math.pow(e,hind?.5:.62))*u*Math.sqrt(L.body));g.fill();
  const pa=Math.atan2(P[11][1]-P[9][1],P[11][0]-P[9][0]),fa=lerp(b,b+Math.atan2(Math.sin(pa-b),Math.cos(pa-b)),.42);g.save();g.translate(f[0],f[1]);g.rotate(fa);g.fillStyle=near?'#fff':'#9dbfe6';g.beginPath();g.ellipse(1.5*u,-.2*u,3.4*u,1.8*u,0,0,TAU);g.fill();g.restore()};
 limb(this.legs[0],0,0);limb(this.legs[1],0,1);
 // ---- head parts behind the skull
 const ha=this.ha,cl=v=>Math.max(-1.1,Math.min(1.1,v)),s1=cl(this.e1-ha),s2=cl(this.e2-this.e1),air=Math.min(1,this.spd),ht=()=>{g.translate(H[0],H[1]);g.rotate(ha);g.scale(u*L.head,u*L.head)},t=this.t;
 const ear=far=>{const k=far?.5:1,c=g.createLinearGradient(-2,-8,-24,-18);if(far){c.addColorStop(0,'#5a6a90');c.addColorStop(1,'#93aed6')}else{const b=L.coat;c.addColorStop(0,b>.8?'#7d4d36':'#9a6a50');c.addColorStop(.6,b>.8?'#8f5c42':'#c3a08f');c.addColorStop(1,'#f3f3ff')}g.fillStyle=c;const x=far?2.5:-2.5,y=far?-9.5:-8.6,sway=s1*.7+.05*Math.sin(t*3+k);
  if(L.ear==='swept')Pup.leaf(g,x,y,-2.45-air*.42+sway,-.55-air*.1+s2*.9,27,4.4);else if(L.ear==='small')Pup.leaf(g,x,y,-2.2-air*.4+sway,-.3+s2*.8,15,4.2);else Pup.leaf(g,x,y,-2.5-air*.3+sway,-1.5+s2*.9,20,5);g.fill()};
 const gills=far=>{for(let i=0;i<3;i++){const a=Math.PI+(i-1)*-(.46-air*.2)+.12+s1*.85+.06*Math.sin(t*3.4+i*1.3),len=[19,20,16][i]*L.gill,x=-7-(far?-2:0),y=-1+i*4.4-(far?3:0),c=g.createLinearGradient(x,y,x+Math.cos(a)*len,y+Math.sin(a)*len);c.addColorStop(0,far?'#c0708f':'#ff8ea2');c.addColorStop(1,far?'rgba(200,140,190,.4)':'rgba(255,196,222,.75)');g.fillStyle=c;const P=Pup.leaf(g,x,y,a,(1-i)*.35+s2*1.1,len,2.1);g.fill();g.strokeStyle=c;g.lineWidth=.6;for(let j=1;j<7;j++)for(const s of[1,-1]){const d=Math.atan2(P[j][1]-P[j-1][1],P[j][0]-P[j-1][0])+s*.8,l=4.6*L.gill*Math.sin(Math.PI*(.25+j/9));g.beginPath();g.moveTo(P[j][0],P[j][1]);g.lineTo(P[j][0]+Math.cos(d)*l,P[j][1]+Math.sin(d)*l);g.stroke()}}};
 g.save();ht();ear(1);gills(1);g.restore();
 // ---- body: chest, waist and hip in one line that is already tapering into the tail
 const C=[H,this.neck,...S.slice(0,NB+3)],rad=[7.5,7.4,9.3,10.6,10.9,10.3,9.2,8.3,8,8.2,7.7,5.8,4.2,2.6],N=C.length,[DN,UP]=(()=>{const[a,b]=Pup.edges(C,(e,i)=>rad[i]*u*L.body);const q=Math.sin(this.A[4])*0;return[b,a]})();
 // on this chain (head first) the left edge is the back
 const back=UP,belly=DN,poly=()=>Pup.smooth(g,[...back,...belly.slice().reverse()],1),a4=this.A[4],nx=Math.sin(a4)*12*u,ny=-Math.cos(a4)*12*u,bl=g.createLinearGradient(m[0]+nx,m[1]+ny,m[0]-nx,m[1]-ny);bl.addColorStop(0,'#ffffff');bl.addColorStop(.5,'#eff7ff');bl.addColorStop(1,'#9fc0ea');
 halo('rgba(150,215,255,.95)',10);g.fillStyle=bl;poly();g.fill();noHalo();
 // which edge is uppermost for the animal: the one on the spine side
 const sd=(back[4][0]-C[4][0])*Math.sin(a4)-(back[4][1]-C[4][1])*Math.cos(a4)>0?back:belly;
 g.save();poly();g.clip();for(let e=3;e<N-1.4;e+=.5){const i=e|0,f=e-i,k=.2+.2*Math.sin(e*2.3),x=lerp(lerp(sd[i][0],sd[i+1][0],f),lerp(C[i][0],C[i+1][0],f),k),y=lerp(lerp(sd[i][1],sd[i+1][1],f),lerp(C[i][1],C[i+1][1],f),k),R=(8+2.6*Math.sin(e*1.9))*u*L.body*(L.coat>.8?1.25:1),al=L.coat*clamp01((e-2.6)/1.2)*clamp01((N-2.2-e)/3),c=g.createRadialGradient(x,y,0,x,y,R);c.addColorStop(0,`rgba(146,94,66,${.85*al})`);c.addColorStop(.5,`rgba(150,100,72,${.55*al})`);c.addColorStop(1,'rgba(170,120,95,0)');g.fillStyle=c;g.fillRect(x-R,y-R,2*R,2*R)}
 g.strokeStyle=`rgba(74,42,32,${.5*L.coat})`;for(let k=0;k<13;k++){const e=3.4+k*.52,i=Math.min(N-2,e|0),f=e-i,A0=lerp(sd[i][0],sd[i+1][0],f),B0=lerp(sd[i][1],sd[i+1][1],f),j=Math.min(N-1,i+1),z=.45+.3*Math.sin(k*2.4);g.lineWidth=(.7+.4*Math.sin(k*1.7))*u;g.beginPath();g.moveTo(A0,B0);g.quadraticCurveTo(lerp(A0,C[i][0],z*.6),lerp(B0,C[i][1],z*.6),lerp(A0,C[j][0],z),lerp(B0,C[j][1],z));g.stroke()}g.restore();
 limb(this.legs[2],1,0);limb(this.legs[3],1,1);
 // ---- head
 g.save();ht();gills(0);const hg=g.createLinearGradient(0,-12,0,11);hg.addColorStop(0,'#ffffff');hg.addColorStop(.6,'#f2f8ff');hg.addColorStop(1,'#a9c6ec');
 const sk=()=>{g.beginPath();if(L.eye==='round'){g.moveTo(-12,0);g.bezierCurveTo(-12,-9,-5,-12.6,2,-12.2);g.bezierCurveTo(8,-12,12,-8,14.5,-4.5);g.bezierCurveTo(18.5,-3.2,19.6,1,18,4.2);g.bezierCurveTo(14,8.8,6,10.4,0,10);g.bezierCurveTo(-7,9.6,-12,6,-12,0)}else{const z=L.eye==='husky'?1.5:0;g.moveTo(-11,0);g.bezierCurveTo(-11,-8.5,-4.6,-12,1.4,-11.6);g.bezierCurveTo(6.6,-11.3,9.6,-8.4,12,-5.2);g.bezierCurveTo(15,-3.6,19,-3.4,21.4,-1.4);g.bezierCurveTo(23.2,.4,22.6,3.6+z,19.4,5+z);g.bezierCurveTo(13,7.4+z,6,9.6,0,9.4);g.bezierCurveTo(-6.6,9,-11,5.6,-11,0)}g.closePath()};
 halo('rgba(150,215,255,.9)',8);g.fillStyle=hg;sk();g.fill();noHalo();
 g.save();sk();g.clip();g.translate(1,-5);g.rotate(.35);g.scale(1,.68);const ep=g.createRadialGradient(0,0,1,0,0,15),ca=.55+.45*L.coat;ep.addColorStop(0,`rgba(126,78,56,${ca})`);ep.addColorStop(.55,`rgba(138,88,62,${ca*.9})`);ep.addColorStop(1,'rgba(170,120,95,0)');g.fillStyle=ep;g.fillRect(-16,-16,32,32);g.restore();
 g.fillStyle='#1c2436';g.beginPath();g.ellipse(L.eye==='round'?18:21.3,-.9,1.9,1.5,.5,0,TAU);g.fill();g.strokeStyle='rgba(70,90,135,.4)';g.lineWidth=.5;g.beginPath();if(L.eye==='round'){g.moveTo(18,3);g.quadraticCurveTo(13.5,6.6,8.6,4.4)}else{g.moveTo(21,2.8);g.quadraticCurveTo(17,5,12.6,3.6)}g.stroke();
 const bk=o.blink?.12:1;
 if(L.eye==='round'){g.save();g.translate(7.6,-2.4);g.scale(1,bk);g.fillStyle='#2a1c26';g.beginPath();g.ellipse(0,0,3.9,4.2,0,0,TAU);g.fill();const c=g.createRadialGradient(.2,.8,.6,.2,.2,3.5);c.addColorStop(0,'#16304f');c.addColorStop(.42,'#1d4468');c.addColorStop(.56,'#a8e6ff');c.addColorStop(1,'#dff8ff');g.fillStyle=c;g.beginPath();g.ellipse(.2,.1,3.1,3.4,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(1.2,-1.3,1,0,TAU);g.fill();g.restore()}
 else{g.save();g.translate(8.2,-3.1);g.rotate(.26);g.scale(1,bk);const al=k=>{g.beginPath();g.moveTo(-3.9*k,-.5*k);g.bezierCurveTo(-2*k,-3.1*k,2.2*k,-2.9*k,3.3*k,.7*k);g.bezierCurveTo(2*k,2.9*k,-2.4*k,2.7*k,-3.9*k,-.5*k);g.closePath()};g.fillStyle='rgba(52,28,30,.8)';al(1.2);g.fill();const c=g.createRadialGradient(.2,0,.3,0,0,3.8);c.addColorStop(0,'#ffffff');c.addColorStop(.55,'#dbf7ff');c.addColorStop(1,'#7fcfff');g.fillStyle=c;al(1);g.fill();if(L.eye==='husky'){g.save();al(1);g.clip();g.fillStyle='#17304c';g.beginPath();g.arc(.5,-.3,1.15,0,TAU);g.fill();g.restore()}g.restore()}
 glow(g,8.2,-3,9,'160,225,255',L.eye==='glow'?.6:.3);
 const hn=g.createLinearGradient(3,-10,13,-33);hn.addColorStop(0,'#e8e6ff');hn.addColorStop(1,'#ffffff');halo('rgba(160,220,255,1)',6+6*pw);g.fillStyle=hn;g.beginPath();g.moveTo(1.6,-11);g.bezierCurveTo(4,-19,8,-26,15,-33);g.bezierCurveTo(11.6,-25,9,-18,6.4,-9.6);g.quadraticCurveTo(4,-10,1.6,-11);g.fill();noHalo();g.strokeStyle='rgba(125,150,220,.5)';g.lineWidth=.5;for(let i=0;i<5;i++){const e=i/5.4,x=lerp(4.3,11.6,e),y=lerp(-12.6,-28,e),w=2.2*(1-e*.75);g.beginPath();g.moveTo(x-w,y-.3);g.quadraticCurveTo(x+.3,y+1,x+w,y-1.2);g.stroke()}glow(g,14,-31,10+12*pw,'175,225,255',.4+.4*pw);
 ear(0);g.restore();g.restore()}}
// Stills: run the same motion in place until it settles, then draw. (x,y) is the ground point, s the height.
const nim=(g,x,y,s,o={})=>{const u=s*1.0/80,p=o.pose||'stand',rot=o.rot||0,c=new Pup(u,o.look),w={};w[p==='leap'?'rise':p==='cling'?'run':p]=1;const air=p==='leap'||p==='swim',V=(p==='stand'?0:p==='swim'?330:620)*u,off=(air?30:p==='stand'?38.5*c.L.legs:38.5)*u,X=x+Math.sin(rot)*off,Y=y-Math.cos(rot)*off,n=200,dt=1/120,t=o.t==null?2.2:o.t;c.t=t;for(let i=0;i<n;i++){const q=(i-n+1)*dt,a=rot+(p==='leap'?-q*1.1:p==='swim'?Math.sin(q*3.2)*-.3:0);c.step({x:X+Math.cos(rot)*V*q,y:Y+Math.sin(rot)*V*q+(p==='leap'?q*q*400*u:0),h:a,hl:a+(p==='leap'?-.1:0),w,ph:t+q*3.2*(w.run?1:0),v:p==='stand'?150:600},dt)}c.draw(g,{power:o.power})};
