// The movement preview. One continuous line built from real arcs: falls are true parabolas, the swing is a pendulum,
// ground contact follows the terrain curve, and speed carries from one move into the next. Not playable.
const RUN=(()=>{
const WW=6400,WH=2100,VW=1600,VH=800,DT=1/120,U=1.1,G=1350,cv=document.getElementById('run'),g=cv.getContext('2d');cv.width=VW;cv.height=VH;
// ---- curves
const spl=(P,n=26)=>{const o=[];for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],c=P[i+1],d=P[i+2]||c;for(let k=0;k<n;k++){const t=k/n,t2=t*t,t3=t2*t;o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3)))}}o.push(P[P.length-1]);return o};
const offs=(P,d)=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0]+(b[1]-a[1])/l*d,p[1]-(b[0]-a[0])/l*d]});
const T1=spl([[-260,752],[-80,748],[120,770],[360,752],[600,800],[840,960],[1080,1150],[1310,1250],[1520,1232],[1660,1150]]); // ridge, slope and lip
const T2=spl([[2930,1180],[3010,1060],[3040,900],[3030,740],[3036,580],[3044,420],[3100,250]]);                       // the curved wall
const T3=spl([[5560,1150],[5700,1085],[5900,1060],[6120,1072],[6400,1050],[6620,1056]]);                        // far bank
const WY=1420;                                                                                                    // water level
// ---- build the line
const F=[];let px=0,py=0,sp=0;const push=(x,y,s,o={})=>{F.push({x,y,s,...o});px=x;py=y};
const along=(P,v0,v1,s,m,o={})=>{const L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));const T=L[L.length-1];let d=0,i=1;while(d<T){const e=d/T,v=lerp(v0,v1,e*e*(3-2*e));d+=v*DT;while(i<L.length-1&&L[i]<d)i++;const f=Math.min(1,(d-L[i-1])/(L[i]-L[i-1]));const S=typeof s==='function'?s(e):s;push(lerp(P[i-1][0],P[i][0],f),lerp(P[i-1][1],P[i][1],f),S,{m:typeof m==='function'?m(e):m,tan:1,e,...o})}};
const fly=(x,y,T,flip,m,o={})=>{const x0=px,y0=py,n=Math.round(T/DT),gr=o.g||G,vy=(y-y0)/T-gr*T/2;for(let i=1;i<=n;i++){const t=i*DT,e=i/n,v=vy+gr*t;push(x0+(x-x0)*e,y0+vy*t+gr*t*t/2,flip&&e>.16&&e<.8?'tuck':o.s||(v<60?'rise':'fall'),{m:typeof m==='function'?m(e):m,flip:flip?flip*clamp01((e-.02)/.94):0,e,air:1,...o.x})}};
const H=38*U,near=(P,f)=>P.slice(Math.round(P.length*f[0]),Math.round(P.length*f[1]));
along(offs(T1,H),620,1120,e=>e<.44?'run':e<.95?'slide':'rise',e=>e<.44?0:1);
fly(1975,925,.66,1,2);
{// pendulum on the tail, hung from a glowing bloom
 const A=[2130,715],r0=Math.hypot(px-A[0],py-A[1]),a0=Math.atan2(py-A[1],px-A[0]),a1=.72,n=Math.round(.66/DT);for(let i=1;i<=n;i++){const e=i/n,q=e-.0*Math.sin(e*TAU),E=lerp(e,.5-.5*Math.cos(Math.PI*e),.28),a=lerp(a0,a1,E),r=r0+Math.sin(Math.PI*e)*22;push(A[0]+Math.cos(a)*r,A[1]+Math.sin(a)*r,'rise',{m:3,tan:1,anchor:A,e:q})}}
const W2=offs(T2,31*U),wi=W2.reduce((b,p,i)=>Math.abs(p[1]-(py-250))<Math.abs(W2[b][1]-(py-250))?i:b,0);fly(W2[wi][0],W2[wi][1],Math.sqrt(500/G)+.02,0,3);
along(W2.slice(wi),980,800,'run',4);
fly(3590,150,.98,-1,5);
{// a held breath at the top while the horn charges, then the dash
 const x=px,y=py,n=Math.round(.3/DT);for(let i=1;i<=n;i++){const e=i/n;push(x+70*e*(1-.35*e),y-7*Math.sin(Math.PI*e)+5*e,'rise',{m:6,charge:e,face:.42,air:1})}
 const P=spl([[px,py],[px+190,py+120],[px+390,py+290],[px+560,py+450]]);along(P,500,1650,'dash',6,{dash:1})}
const B=[px+150,py+18,205];
along(spl([[px,py],[B[0]-40,B[1]+75],[B[0]+75,B[1]+85],[B[0]+125,B[1]-10],[B[0]+55,B[1]-95],[B[0]-60,B[1]-80],[B[0]-95,B[1]+10],[B[0]-10,B[1]+70],[B[0]+110,B[1]+20],[B[0]+215,B[1]-95]]),1050,1180,'swim',7,{bub:1});
fly(4760,WY,1.14,1,e=>e<.5?8:9,{g:1700});
along(spl([[px,py],[4835,1600],[4960,1740],[5110,1790],[5235,1720],[5220,1600],[5120,1545],[5020,1610],[5050,1730],[5170,1745],[5250,1610],[5290,WY]]),900,1180,'swim',e=>e<.8?10:11,{wet:1});
{const t=offs(T3,H)[52];fly(t[0],t[1],1.28,1,11)}
along(offs(T3,H).slice(52),640,660,'run',12);
const MV=[['Run','Loose, quick and always building speed'],['Slope slide','Downhill turns into speed'],['Lip flip','The ramp throws you, the flip keeps it alive'],['Tail swing','The tail catches a bloom and whips you round'],['Wall run','Speed carries you straight up the cliff'],['Crest flip','Over the edge with everything you had'],['Horn dash','Hang for a breath, aim, go'],['Tide bubble','Swim a loop in mid-air'],['Burst','Out faster than you went in'],['Dive','Tuck, straighten, slip into the water'],['Deep swim','Full freedom in every direction'],['Breach','Up through the surface and over'],['Run','One line, no stops']];
// ---- heading, pose weights and camera, all smoothed so nothing snaps
const gs=(a,s)=>{const r=Math.ceil(s*2.6),k=[];let t=0;for(let i=-r;i<=r;i++){const w=Math.exp(-i*i/2/s/s);k.push(w);t+=w}return a.map((_,i)=>{let v=0;for(let j=-r;j<=r;j++)v+=a[Math.max(0,Math.min(a.length-1,i+j))]*k[j+r];return v/t})};
{// soften corners where one move hands over to the next, then re-time the whole line so speed never jumps
 const N0=F.length,tight=gs(F.map(f=>f.air||f.wet||f.bub||f.anchor?1:0),12),xa=gs(F.map(f=>f.x),6),ya=gs(F.map(f=>f.y),6),xb=gs(F.map(f=>f.x),15),yb=gs(F.map(f=>f.y),15),X=xa.map((v,i)=>lerp(v,xb[i],tight[i])),Y=ya.map((v,i)=>lerp(v,yb[i],tight[i]));
 const L=[0];for(let i=1;i<N0;i++)L.push(L[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]));const V=gs(L.map((v,i)=>Math.log(Math.max(60,(L[Math.min(N0-1,i+1)]-L[Math.max(0,i-1)])/DT/(i&&i<N0-1?2:1)))),15),O=[];let d=0,i=1;while(d<L[N0-1]){while(i<N0-1&&L[i]<d)i++;const f=clamp01((d-L[i-1])/(L[i]-L[i-1]||1)),a=F[i-1],b=F[i];O.push({...b,x:lerp(X[i-1],X[i],f),y:lerp(Y[i-1],Y[i],f),e:lerp(a.e||0,b.e||0,a.m===b.m?f:1),flip:a.flip&&b.flip?lerp(a.flip,b.flip,f):b.flip});d+=Math.exp(lerp(V[i-1],V[i],f))*DT}F.length=0;for(const o of O)F.push(o)}
const N=F.length;
let un=0,pv=null,base=0;const hd=F.map((f,i)=>{const a=F[Math.max(0,i-1)],b=F[Math.min(N-1,i+1)],vx=(b.x-a.x)/DT/2,vy=(b.y-a.y)/DT/2;f.v=Math.hypot(vx,vy);let h=Math.atan2(vy,vx);if(pv!=null){while(h-pv>Math.PI)h-=TAU;while(h-pv<-Math.PI)h+=TAU}pv=h;return h});
// flips add whole turns on top of the travel direction
let turns=0,last=0;const hh=F.map((f,i)=>{const fl=f.flip||0;if(!fl&&last){turns+=Math.round(last)}const e=Math.abs(fl),s=lerp(e,e*e*(3-2*e),.8)*Math.sign(fl);last=fl;let h=hd[i];if(f.face!=null)h=lerp(h,Math.round(h/TAU)*TAU+f.face,.75);else if(f.air)h=Math.round(h/TAU)*TAU+(h-Math.round(h/TAU)*TAU)*.82;return h+(turns+s)*TAU});
const hs=gs(hh,11),KEY=['stand','run','slide','rise','fall','tuck','swim','dash'],WT={};for(const k of KEY)WT[k]=gs(F.map(f=>f.s===k?1:0),13);
let ph=0;F.forEach((f,i)=>{f.h=hs[i];f.w={};for(const k of KEY)if(WT[k][i]>.004)f.w[k]=WT[k][i];ph+=f.v*DT/(200*U);f.ph=ph;f.hl=hs[Math.min(N-1,i+8)];f.spin=f.flip||0});
const aw=gs(F.map(f=>f.anchor?1:0),13),cx=gs(F.map((f,i)=>{const q=F[Math.min(N-1,i+30)];return lerp(f.x,q.x,.75)}),42),cy=gs(F.map((f,i)=>{const q=F[Math.min(N-1,i+26)];return lerp(f.y,q.y,.6)}),44),zm=gs(F.map(f=>f.bub?1.22:f.charge?1.24:f.wet?1.14:f.dash?1.04:f.v>1000?1:1.12),70);const AN=(F.find(f=>f.anchor)||{}).anchor;
F.forEach((f,i)=>{f.aw=aw[i];f.anchor=aw[i]>.02?AN:null;f.look=0});
// ---- painting: organic land in overlapping layers
const R=rng(12),blurOK='filter'in g;
const land=(c,P,o)=>{c.beginPath();Pup.smooth(c,P,1);c.fillStyle=grad(c,o.y0,o.y1,o.c);c.fill();c.save();c.clip();for(let k=0;k<16;k++){c.strokeStyle=`rgba(${o.in||'120,225,235'},${.04-k*.0021})`;c.lineWidth=10+k*13;Pup.smooth(c,P,1);c.stroke()}c.restore();c.strokeStyle=o.rim||'rgba(190,250,240,.8)';c.lineWidth=o.rw||3.5;Pup.smooth(c,P,1);c.stroke()};
const grass=(c,P,o={})=>{const r=rng(o.s||3);for(let i=2;i<P.length-2;i++){const a=P[i-1],b=P[i+1],d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/d,ny=-(b[0]-a[0])/d;const m=Math.max(2,d/7|0);for(let k=0;k<m;k++){const e=r(),x=lerp(a[0],b[0],e),y=lerp(a[1],b[1],e),h=(8+r()*r()*(o.h||34)),l=(r()-.35)*h*.9;c.strokeStyle=['#1f6f6d','#2f9a8c','#57c7ab','#173f4c'][(r()*4)|0];c.lineWidth=1.4+r()*2;c.beginPath();c.moveTo(x-nx*3,y-ny*3);c.quadraticCurveTo(x+nx*h*.6,y+ny*h*.6,x+nx*h+l*Math.abs(ny),y+ny*h+l*nx);c.stroke()}if(r()<(o.f||.05)){const h=18+r()*26,x=b[0]+nx*h,y=b[1]+ny*h;c.strokeStyle='#2f8f8a';c.lineWidth=2;c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo(b[0]+nx*h*.5+6,b[1]+ny*h*.5,x,y);c.stroke();glow(c,x,y,34,r()>.5?'255,170,190':'150,240,255',.8);c.fillStyle='#fff';c.beginPath();c.arc(x,y,3.2,0,TAU);c.fill()}}};
const vine=(c,x,y,l,w,col,sd,leaf=1)=>{const r=rng(sd),P=[];for(let i=0;i<=14;i++){const e=i/14;P.push([x+Math.sin(e*3+sd)*l*.07,y+l*e])}c.fillStyle=col;Pup.ribbon(c,P,e=>w*(1-e*.75));c.fill();if(leaf)for(let i=2;i<15;i++){const[a,b]=P[Math.min(14,i)],s=i%2?1:-1,L=10+r()*16;c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+s*L*.8,b-L*.3,a+s*L,b+L*.7);c.quadraticCurveTo(a+s*L*.2,b+L*.6,a,b);c.fill()}};
const trunk=(c,x,y,h,w,lean,c1,c2,sd)=>{const P=[];for(let i=0;i<=16;i++){const e=i/16;P.push([x+lean*e*e+Math.sin(e*4+sd)*w*.6,y-h*e])}c.fillStyle=grad(c,y-h,y,[c1,c2]);Pup.ribbon(c,P,e=>w*(.5+.9*Math.pow(1-e,3)+.5*Math.pow(e,6)));c.fill();const r=rng(sd);for(let k=0;k<5;k++){const e=.35+r()*.5,i=(e*16)|0,[a,b]=P[i],s=r()>.5?1:-1,Q=[];for(let j=0;j<=8;j++){const q=j/8;Q.push([a+s*w*(q*(4.6+r()*.3)),b-w*(.6*q+2.2*q*q)+w*3*q*q*q])}Pup.ribbon(c,Q,q=>w*.3*(1-q*.8));c.fill()}};
// paint a layer sharp, then soften the finished layer once: blurring every stroke takes seconds
const soften=(c,g,b)=>{if(!blurOK)return;const[d,e]=mk(c.width,c.height);e.drawImage(c,0,0);g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.filter=`blur(${b}px)`;g.drawImage(d,0,0);g.restore()};
const[bgc,bg]=mk(1700,VH),[l1,a1]=mk(2300,VH),[l2,a2]=mk(2900,VH+60);
sky(bg,1700,VH,['#071a33','#0e3d5c','#1f7485','#7cc4b4','#f6d7b4']);stars(bg,1700,330,150,5);glow(bg,1040,500,620,'255,225,180',.55);glow(bg,1040,470,190,'255,250,225',.8);bg.fillStyle='#fffbe9';bg.beginPath();bg.arc(1040,470,44,0,TAU);bg.fill();for(let i=0;i<22;i++){bg.fillStyle=`rgba(210,240,240,${.03+R()*.06})`;bg.beginPath();bg.ellipse(R()*1700,300+R()*330,160+R()*240,12+R()*26,0,0,TAU);bg.fill()}
ridge(a1,2300,VH,560,120,4,'#4f9da0','#8cc6b8',1.2);for(let i=0;i<9;i++)trunk(a1,120+i*270+R()*90,VH+20,900+R()*120,17+R()*12,(R()-.5)*190,'#2d7486','#63aaa9',i+2);ribs(a1,1180,640,150,'#79b3b0','#d7efdf');fog(a1,2300,700,190,'190,232,214',.6);
ridge(a2,2900,VH+60,690,90,9,'#1d5d70','#2f7f86',1.3);for(let i=0;i<9;i++)trunk(a2,60+i*350+R()*140,VH+70,1000+R()*120,26+R()*20,(R()-.5)*260,'#0f3d55','#236b7a',i+20);for(let i=0;i<26;i++)vine(a2,R()*2900,-20,180+R()*330,4,'#12455b',i+3);fog(a2,2900,800,150,'110,200,196',.45);
soften(l1,a1,3);soften(l2,a2,1.6);
// play layer in tiles
const TW=1600,TOP=320,tiles=[];for(let i=0;i<4;i++){const[c,d]=mk(TW,WH+TOP);d.translate(-i*TW,TOP);tiles.push([c,d])}
const paint=f=>tiles.forEach(t=>f(t[1]));
const thin=(P,k)=>P.filter((_,i)=>i%k===0),DK=['#14536a','#0b3247','#051826','#030f1a'],dk={y0:600,y1:2000,c:DK};
paint(c=>{
 // overhanging canopy the bloom hangs from
 land(c,[[1660,-400],[1700,-60],[1760,180],[1880,330],[2050,400],[2180,420],[2330,370],[2470,250],[2600,120],[2760,60],[2900,-60],[2940,-400]],{y0:-60,y1:460,c:['#04121f','#0a2c40','#14536a'],rim:'rgba(150,230,230,.55)'});for(let i=0;i<15;i++)vine(c,1800+i*62+((i*37)%30),i<3?230+i*60:i<9?390:280-(i-9)*36,90+((i*71)%190),4.5,'#0e4152',i+5);
 vine(c,2130,410,297,5,'#1d6a73',4,0);
 land(c,[...thin(T1,8),[1672,1200],[1640,1330],[1600,1500],[1640,1720],[1560,2200],[-500,2200],[-500,800]],dk);
 land(c,[[1830,2200],[1870,1900],[1960,1780],[2120,1720],[2300,1740],[2480,1700],[2680,1560],[2820,1380],[2900,1240],...thin(T2,10),[3190,188],[3320,198],[3410,300],[3440,560],[3480,920],[3620,1180],[3850,1330],[4100,1390],[4350,1380],[4540,1370],[4660,1400],[4705,1500],[4740,1680],[4850,1850],[5060,1920],[5260,1890],[5400,1760],[5440,1560],[5470,1330],[5500,1210],...thin(T3,9),[6900,2200]],{...dk,y0:400});
 // rock arches and roots
 for(const[x,y,l,a]of[[1610,1480,260,1],[3470,900,300,1],[2905,1290,280,-1]]){const P=[];for(let i=0;i<=12;i++){const e=i/12;P.push([x+a*l*Math.sin(e*2.1)*.55,y+l*e*e*.9])}c.fillStyle='#0d3a4e';Pup.ribbon(c,P,e=>15*(1-e*.85));c.fill()}
 grass(c,thin(T1,3),{s:4,h:40,f:.16});grass(c,thin(T3,3),{s:7,h:42,f:.16});const q=spl([[3120,226],[3190,192],[3320,200],[3405,290]],10);grass(c,q,{s:9,h:46,f:.3});grass(c,spl([[3620,1180],[3850,1330],[4100,1390],[4350,1380],[4540,1370],[4660,1400]],12),{s:11,h:60,f:.14});grass(c,spl([[1960,1780],[2120,1720],[2300,1740],[2480,1700],[2680,1560]],12),{s:12,h:70,f:.2});
 const r=rng(8);for(let i=0;i<9;i++)coral(c,4800+i*66,1830+Math.sin(i*.8)*-10+(i>1&&i<7?60:0),26+r()*26,-1.57,9,['#ff8fa0','#ffb98a','#b69bff','#7fe6dc'][i%4],r);});
glow(tiles[1][1],AN[0],AN[1],120,'255,190,215',.9);paint(c=>{for(let i=0;i<7;i++){const a=i/7*TAU;c.fillStyle=i%2?'#ffd0de':'#ff9fbd';c.beginPath();c.ellipse(AN[0]+Math.cos(a)*15,AN[1]+Math.sin(a)*15,15,8,a,0,TAU);c.fill()}c.fillStyle='#fffbe6';c.beginPath();c.arc(AN[0],AN[1],9,0,TAU);c.fill()});
// out-of-focus foreground
const[fgc,f0]=mk(4000,VH);for(let i=0;i<9;i++){const x=i*460+R()*160;if(i%2)for(let k=0;k<4;k++)vine(f0,x+k*46,-30,170+R()*220,13,'#020c16',i*4+k);else kelp(f0,x,VH+70,170+R()*70,20,(R()-.5)*160,'#020c16',0,i+60)}
soften(fgc,f0,7);
const dust=Array.from({length:90},()=>[R()*VW*1.4,R()*VH*1.4,.3+R()*.9,R()*9]);
// ---- playback
let pup,tick=0,parts=[],on=false,vis=false,raf=0,lastT=0;const cap=document.getElementById('cap'),use=document.getElementById('use'),btn=document.getElementById('play');
// the run is sampled between ticks, so motion is even on a 60, 120, 144 or any other Hz screen
const END=N-10,at=q=>{const i=Math.max(0,Math.min(N-2,q|0)),e=clamp01(q-i),a=F[i],b=F[i+1],o={...a};for(const k of['x','y','h','hl','ph','v','aw'])o[k]=lerp(a[k],b[k],e);return o};
let tf=0;const reset=()=>{pup=new Pup(U);tick=0;tf=0;parts=[];for(let i=0;i<90;i++)pup.step({...F[0],x:F[0].x-(90-i)*4.2,ph:F[0].ph-(90-i)*4.2/(200*U)},DT)};
const advance=dt=>{const n=Math.max(1,Math.ceil(dt/DT-.01)),h=dt/n;for(let i=0;i<n;i++){tf+=h/DT;pup.step(at(tf),h);while(tick+1<=tf){step();tick++}}if(tf>=END)reset()};
const spray=(x,y,n,s,c,up)=>{for(let i=0;i<n;i++){const a=up?-Math.PI/2+(Math.random()-.5)*1.5:Math.random()*TAU,v=s*(.3+Math.random()*.9);parts.push([x,y,Math.cos(a)*v,Math.sin(a)*v,.5+Math.random()*.6,c,up?1500:0,1+Math.random()*2.2])}};
const step=()=>{const f=F[tick],p=F[Math.max(0,tick-1)];if(f.charge&&tick%3===0){const a=Math.random()*TAU;parts.push([pup.head[0]+Math.cos(a)*70,pup.head[1]-30+Math.sin(a)*70,-Math.cos(a)*190,-Math.sin(a)*190,.35,'190,230,255',0,2.4])}if(f.dash&&!p.dash)spray(f.x,f.y,34,520,'190,225,255');if(f.wet&&!p.wet)spray(f.x,WY,54,760,'225,252,255',1);if(!f.wet&&p.wet)spray(f.x,WY,60,820,'225,252,255',1);if(!f.bub&&p.bub||f.bub&&!p.bub)spray(f.x,f.y,30,430,'190,250,255');if(f.s==='slide'&&tick%3===0)parts.push([pup.legs[3].F[0],pup.legs[3].F[1],-120+Math.random()*80,-70-Math.random()*130,.5,'190,250,225',300,2.5]);if((f.v>1000||f.wet)&&tick%4===0){const s=pup.S[8];parts.push([s[0],s[1],(Math.random()-.5)*50,(Math.random()-.5)*50,.8,f.wet?'210,255,255':'190,200,255',f.wet?-120:0,2])}
 for(const q of parts){q[0]+=q[2]*DT;q[1]+=q[3]*DT;q[3]+=q[6]*DT;q[4]-=DT}parts=parts.filter(q=>q[4]>0)};
const draw=()=>{const f=at(tf),i=Math.min(N-2,tf|0),fq=clamp01(tf-i),mid=a=>lerp(a[i],a[i+1],fq),z=mid(zm),vw=VW/z,vh=VH/z,x=Math.max(0,Math.min(WW-vw,mid(cx)-vw*.46)),y=Math.max(-TOP,Math.min(WH-vh,mid(cy)-vh*.5)),px=x/(WW-vw),py=(y+TOP)/(WH+TOP-vh),t=tf*DT;
 g.setTransform(1,0,0,1,0,0);g.drawImage(bgc,-px*100,-0);g.drawImage(l1,-px*700,-py*60,2300,VH+60);g.drawImage(l2,-px*1300,-py*90,2900,VH+90);
 g.save();g.globalCompositeOperation='lighter';for(let k=0;k<5;k++){const X=((k*390-px*900)%2000+2000)%2000-200,q=g.createLinearGradient(0,0,0,VH);q.addColorStop(0,`rgba(190,240,230,${.1+.04*Math.sin(t*.7+k)})`);q.addColorStop(1,'rgba(190,240,230,0)');g.fillStyle=q;g.beginPath();g.moveTo(X,0);g.lineTo(X+70+k*12,0);g.lineTo(X-120,VH);g.lineTo(X-330,VH);g.fill()}g.restore();
 g.setTransform(z,0,0,z,-x*z,-y*z);for(let k=0;k<4;k++)if((k+1)*TW>x&&k*TW<x+vw)g.drawImage(tiles[k][0],k*TW,-TOP);
 // bubble
 const bi=F.findIndex(q=>q.bub),bo=F.length-1-[...F].reverse().findIndex(q=>q.bub);if(x+vw>B[0]-260&&tick<bo+14){const k=clamp01((tick-bi+75)/40),r=B[2]*(k*k*(3-2*k))*(tick>bo?1+(tick-bo)*.03:1);if(r>4){g.globalAlpha=tick>bo?Math.max(0,1-(tick-bo)/14):1;bubble(g,B[0],B[1],r,3+t*.8,7);g.globalAlpha=1}}
 // water
 if(x+vw>4650){g.save();const X0=4660,X1=5475,wv=X=>WY+Math.sin(X*.022+t*2.4)*4+Math.sin(X*.051-t*3.1)*2.4;g.beginPath();g.moveTo(X0,wv(X0));for(let X=X0;X<=X1;X+=10)g.lineTo(X,wv(X));g.lineTo(5430,1700);g.bezierCurveTo(5390,1880,5230,1915,5060,1920);g.bezierCurveTo(4880,1900,4740,1760,4712,1540);g.closePath();const q=g.createLinearGradient(0,WY,0,1920);q.addColorStop(0,'rgba(110,235,235,.42)');q.addColorStop(.4,'rgba(30,140,170,.28)');q.addColorStop(1,'rgba(8,50,90,.5)');g.fillStyle=q;g.fill();g.clip();g.globalCompositeOperation='lighter';for(let k=0;k<7;k++){for(let e=0;e<4;e++){const X=4700+k*120+Math.sin(t*.6+k)*22,z=e*9,l=g.createLinearGradient(0,WY,0,1850);l.addColorStop(0,'rgba(190,255,245,.045)');l.addColorStop(1,'rgba(190,255,245,0)');g.fillStyle=l;g.beginPath();g.moveTo(X-10+z*.8,WY);g.lineTo(X+50-z*.8,WY);g.lineTo(X-30-z*1.6,1880);g.lineTo(X-150+z*1.6,1880);g.fill()}}g.restore();}
 // a ribbon of light along the line just travelled, stronger with speed
 {const K=34,Q=[];for(let j=0;j<=K;j+=2){const q=at(tf-j*1.25);Q.push([q.x,q.y])}const al=smooth01((f.v-560)/620)*.34*(1-(f.aw||0))*(1-(f.w.slide||0));if(al>.01){const e=Q[Q.length-1],l=g.createLinearGradient(f.x,f.y,e[0]+.1,e[1]);l.addColorStop(0,`rgba(170,225,255,${al})`);l.addColorStop(1,'rgba(170,150,255,0)');g.save();g.globalCompositeOperation='lighter';g.fillStyle=l;Pup.ribbon(g,Q,e=>10*U*Math.sin(Math.PI*Math.pow(e,.6)));g.fill();g.restore()}}
 pup.draw(g,{power:clamp01(.35+f.v/1500+(f.charge||0)),air:f.air});
 const ps=at(tf-22),pq=at(tf-34);pell(g,lerp(ps.x,pq.x,.5)-34,lerp(ps.y,pq.y,.5)-74+Math.sin(t*3.4)*9,13);
 g.save();g.globalCompositeOperation='lighter';for(const q of parts){g.fillStyle=`rgba(${q[5]},${Math.min(1,q[4]*1.7)})`;g.beginPath();g.arc(q[0],q[1],q[7]*Math.min(1,q[4]*2+.3),0,TAU);g.fill()}g.restore();
 if(x+vw>4650){const wv=X=>WY+Math.sin(X*.022+t*2.4)*4+Math.sin(X*.051-t*3.1)*2.4;g.strokeStyle='rgba(235,255,252,.9)';g.lineWidth=2.6;g.beginPath();for(let X=4680;X<=5458;X+=10)g.lineTo(X,wv(X));g.stroke()}
 g.setTransform(1,0,0,1,0,0);g.fillStyle='#e9fff8';for(const d of dust){const X=((d[0]-x*z*d[2]*.8+t*12)%(VW+40)+VW+40)%(VW+40)-20,Y=((d[1]-y*z*d[2]*.8+Math.sin(t+d[3])*14)%(VH+40)+VH+40)%(VH+40)-20;g.globalAlpha=.25+.3*Math.sin(t*1.7+d[3])**2;g.beginPath();g.arc(X,Y,d[2]*2,0,TAU);g.fill()}g.globalAlpha=1;
 g.drawImage(fgc,-px*(4000-VW),0);vig(g,VW,VH,.5);const fd=Math.max(0,1-tick/50,1-(END-tick)/40);if(fd>0){g.fillStyle=`rgba(5,18,34,${fd})`;g.fillRect(0,0,VW,VH)}
 const m=MV[f.m||0];if(cap.textContent!==m[0]){cap.textContent=m[0];use.textContent=m[1]}};
let avg=1/60;const loop=t=>{raf=0;if(!on||!vis)return;let dt=Math.min(.05,Math.max(0,(t-lastT)/1000));lastT=t;avg=lerp(avg,dt,.08);if(Math.abs(dt-avg)<.005)dt=avg;if(dt)advance(dt);draw();raf=requestAnimationFrame(loop)};
const go=()=>{if(on&&vis&&!raf){lastT=performance.now();raf=requestAnimationFrame(loop)}};
const set=v=>{on=v;btn.textContent=v?'Pause':'Play the run';go()};btn.addEventListener('click',()=>set(!on));
const io=new IntersectionObserver(e=>{vis=e[0].isIntersecting;go()},{threshold:.1});io.observe(cv);
const seek=s=>{reset();const n=Math.min(END-1,Math.round(s/DT));while(tick<n)advance(DT);draw()};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;set(!still);seek(still?2.86:0);
return{seek,set,draw,scr:()=>{const z=zm[tick],vw=VW/z,vh=VH/z;return[(F[tick].x-Math.max(0,Math.min(WW-vw,cx[tick]-vw*.46)))*z,(F[tick].y-Math.max(-TOP,Math.min(WH-vh,cy[tick]-vh*.5)))*z]},relook(){const p=pup;pup=new Pup(U);for(let i=90;i>0;i--)pup.step(at(tf-i),DT);if(!on)draw()},len:N*DT,F}})();
