// The connected world. Rooms are laid out by region from a fixed seed, joined by passages, and gated by abilities.
const WORLD=(()=>{
const CW=100,CH=66,U=28,W=CW*U,H=CH*U;
const AB=[['Run, jump, flip','Just what you start with. Everything lit up is open to you.'],
['Tide bubble','Throw a ball of sea and swim through it. Opens the way out of the Last Pool.'],
['Wall run','Run straight up cliffs and kick off. The Kelp Cathedral becomes climbable and leads to town.'],
['Tail swing','Hook poles, roots and ropes, then fling yourself. Opens the shafts under Keelhaven.'],
['Deep swim','Dive, dash and breach. The Sunken Gardens turn into a shortcut across half the map.'],
['Air dash','Cross wide gaps and smash thin walls in the Wreck Canyons.'],
['Horn strike','Stick to crystal ceilings and drill soft ground. Opens the Glass Flats.'],
['Skim','Sprint across water, even up waterfalls. That is the way into the sky.'],
['Gill glide','Open your gills and ride the wind between floating reefs.'],
['Second bubble','Chain two bubbles over open air. Opens the long drop into the Trench.'],
['Pell’s light','See in total darkness and wake hidden platforms. Leads on to the Ember Vents.'],
['Geyser ride','Launch off boiling vents. Carries you from the deepest point back to the surface.'],
['Call the tide','Raise and lower the water anywhere. Opens the Bell Lighthouse.'],
['Third bubble','Almost flying. Every last secret on the map is open.']];
const RG={
pool:{n:'The Last Pool',b:[3,46,16,52],c:['#f3a58e','#7a5a6c','#2f2a40'],k:6},
kelp:{n:'Kelp Cathedral',b:[2,19,20,44],c:['#d9ee9e','#4b9a78','#154a48'],k:22},
wave:{n:'The Standing Wave',b:[9,5,34,16.5],c:['#f2fffb','#7fd3d8','#257f94'],k:18},
keel:{n:'Keelhaven',b:[35,22,53,32],c:['#ffcf8a','#6e7a5a','#1f4440'],k:12},
garden:{n:'Sunken Gardens',b:[20,35,55,48],c:['#6fe0d8','#1b8c9a','#0c4257'],k:26},
wreck:{n:'Wreck Canyons',b:[56,14,80,31],c:['#ffd090','#c4704a','#5a2b2c'],k:22},
sky:{n:'Skyreef',b:[38,1,70,10.5],c:['#ffffff','#9cc9ec','#e79c9c'],k:20},
glass:{n:'Glass Flats',b:[59,33.5,98,42],c:['#f3c1dc','#7a55a8','#2b2158'],k:20},
trench:{n:'The Trench',b:[21,50.5,57,64.5],c:['#1f6a72','#0b2f3a','#03141b'],k:24},
ember:{n:'Ember Vents',b:[61,45,97,63.5],c:['#ffb05a','#b53f2e','#3a1626'],k:26},
bell:{n:'The Bell Lighthouse',b:[84,3,94,31],c:['#fff0cc','#7f9494','#2a3c46'],k:11}};
// abilities found in each region; gate = ability needed to pass between two regions
const SHR={pool:[1],kelp:[2],keel:[3],garden:[4],wreck:[5,6],glass:[7],sky:[8],wave:[9],trench:[10,12],ember:[11],bell:[13]};
const LN=[['pool','kelp',1],['kelp','keel',2],['keel','garden',3],['garden','wreck',4],['keel','wreck',5],['pool','garden',4],['kelp','garden',4],['wreck','glass',6],['wreck','sky',7],['sky','wave',8],['wave','kelp',9],['garden','trench',9],['trench','ember',10],['ember','glass',11],['wreck','bell',12],['glass','bell',12],['garden','glass',8]];
const r=rng(77),rooms=[],edges=[],SZ=[[2,5],[5,2],[6,2],[3,3],[4,3],[2,3],[3,2],[2,2],[3,5],[2,7],[7,3]];
const gap=(a,b)=>Math.max(Math.max(a.x,b.x)-Math.min(a.x+a.w,b.x+b.w),Math.max(a.y,b.y)-Math.min(a.y+a.h,b.y+b.h));
const dist=(a,b)=>{const dx=Math.max(0,Math.max(a.x,b.x)-Math.min(a.x+a.w,b.x+b.w)),dy=Math.max(0,Math.max(a.y,b.y)-Math.min(a.y+a.h,b.y+b.h));return Math.hypot(dx,dy)};
for(const id in RG){const q=RG[id],[x0,y0,x1,y1]=q.b,mine=[],tall=id==='kelp'||id==='bell'||id==='trench',wide=id==='glass'||id==='sky';for(let t=0;t<2600&&mine.length<q.k;t++){const big=mine.length<(q.k>13?3:1)&&t<500;let[w,h]=big?[[9,5],[6,7],[10,4],[7,5]][(r()*4)|0]:SZ[(r()*SZ.length)|0];if(id==='bell'&&big){w=5;h=6}if(tall&&w>h&&r()<.6||wide&&h>w&&r()<.75)[w,h]=[h,w];w+=r()*.8;h+=r()*.6;const o={id,x:x0+r()*(x1-x0-w),y:y0+r()*(y1-y0-h),w,h};if(o.x<x0||o.y<y0)continue;const ex=(o.x+w/2-(x0+x1)/2)/((x1-x0)/2),ey=(o.y+h/2-(y0+y1)/2)/((y1-y0)/2);if(Math.abs(ex)**3+Math.abs(ey)**3>.95)continue;if(mine.every(m=>gap(m,o)>.6))mine.push(o)}
 // spanning tree by nearest neighbour, then a few loops
 const inn=[mine[0]],out=mine.slice(1);while(out.length){let b=[1e9];for(const a of inn)for(const c of out){const d=dist(a,c);if(d<b[0])b=[d,a,c]}edges.push({a:b[1],b:b[2],g:0});inn.push(b[2]);out.splice(out.indexOf(b[2]),1)}
 for(const a of mine)for(const c of mine)if(a!==c&&rooms.length>=0&&dist(a,c)<1.7&&r()<.22&&!edges.some(e=>e.a===a&&e.b===c||e.a===c&&e.b===a))edges.push({a,b:c,g:0});q.rooms=mine;rooms.push(...mine)}
for(const[a,b,g]of LN){let m=[1e9];for(const p of RG[a].rooms)for(const q of RG[b].rooms){const d=dist(p,q);if(d<m[0])m=[d,p,q]}m[1].door=m[2].door=1;edges.push({a:m[1],b:m[2],g,main:1})}
const deg=o=>edges.filter(e=>e.a===o||e.b===o);
// shrines go in big, well-connected rooms; some dead ends become later secrets
for(const id in SHR){const c=RG[id].rooms.slice().sort((a,b)=>(deg(b).length*3+b.w*b.h)-(deg(a).length*3+a.w*a.h));SHR[id].forEach((k,i)=>{c[i].shrine=k})}
const ord=['pool','kelp','keel','garden','wreck','glass','sky','wave','trench','ember','bell'];
for(const o of rooms){const d=deg(o);if(d.length===1&&!o.door&&!o.shrine){d[0].g=Math.min(13,SHR[o.id][0]+1+((r()*6)|0));o.secret=1}}
const start=RG.pool.rooms.slice().sort((a,b)=>b.w*b.h-a.w*a.h)[0];
const reach=k=>{const S=new Set([start]),Q=[start];while(Q.length){const o=Q.pop();for(const e of edges)if(e.g<=k){const n=e.a===o?e.b:e.b===o?e.a:0;if(n&&!S.has(n)){S.add(n);Q.push(n)}}}return S};
const problems=[];for(const o of rooms)if(o.shrine&&!reach(o.shrine-1).has(o))problems.push([o.id,o.shrine]);if(reach(13).size!==rooms.length)problems.push('unreachable rooms');
// ---- painting
const blob=(o,pad=0)=>{const q=rng((o.x*91+o.y*57)|0),x=o.x*U-pad,y=o.y*U-pad,w=o.w*U+pad*2,h=o.h*U+pad*2,P=[],R=Math.min(w,h)*.3,n=Math.max(3,(w/22)|0),m=Math.max(3,(h/22)|0),j=()=>(q()-.5)*9;for(let i=0;i<=n;i++)P.push([x+R*.5+(w-R)*i/n,y+j()]);for(let i=1;i<m;i++)P.push([x+w+j(),y+h*i/m]);for(let i=0;i<=n;i++)P.push([x+w-R*.5-(w-R)*i/n,y+h+j()]);for(let i=1;i<m;i++)P.push([x+j(),y+h-h*i/m]);const p=new Path2D(),M=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=M(P[P.length-1],P[0]);p.moveTo(...s);P.forEach((a,i)=>p.quadraticCurveTo(a[0],a[1],...M(a,P[(i+1)%P.length])));p.closePath();return p};
const mid=(a,b)=>{const f=(p,w,q,v)=>{const l=Math.max(p,q),h=Math.min(p+w,q+v);return h>l?[(l+h)/2,(l+h)/2]:p<q?[p+w-.6,q+.6]:[p+.6,q+v-.6]};const X=f(a.x,a.w,b.x,b.w),Y=f(a.y,a.h,b.y,b.h);return[X[0]*U,Y[0]*U,X[1]*U,Y[1]*U]};
const pass=e=>{const[x,y,X,Y]=mid(e.a,e.b),p=new Path2D(),dx=X-x,dy=Y-y;p.moveTo(x,y);if(Math.abs(dx)>Math.abs(dy))p.bezierCurveTo(x+dx*.5,y,x+dx*.5,Y,X,Y);else p.bezierCurveTo(x,y+dy*.5,X,y+dy*.5,X,Y);return p};
rooms.forEach(o=>o.p=blob(o));edges.forEach(e=>e.p=pass(e));
const DEC={
pool:(g,x,y,w,h,q)=>{g.fillStyle='#5fe0da';g.beginPath();g.ellipse(x+w/2,y+h-9,w*.3,8,0,0,TAU);g.fill();glow(g,x+w/2,y+h-12,w*.4,'90,230,220',.6)},
kelp:(g,x,y,w,h,q)=>{for(let i=0;i<w/15;i++)kelp(g,x+8+i*15+q()*6,y+h+6,h*(.55+q()*.5),2.6,(q()-.5)*16,i%2?'#1c5a50':'#2f7a62',0,(q()*99)|0)},
wave:(g,x,y,w,h,q)=>{for(let i=0;i<w/11;i++){crystal(g,x+i*11+4,y+h+3,10+q()*h*.35,8,(q()-.5)*.5,'#fff','#8fdce4','#fff');if(q()>.5)crystal(g,x+i*11,y-3,8+q()*h*.28,7,3.14+(q()-.5)*.4,'#fff','#8fdce4','#fff')}},
keel:(g,x,y,w,h,q)=>{for(let j=0;j<h/30;j++){g.fillStyle='#3a2c28';g.fillRect(x,y+h-6-j*30,w,5)}for(let i=0;i<w*h/620;i++){const a=x+6+q()*(w-12),b=y+6+q()*(h-16);g.fillStyle='#ffd98f';g.fillRect(a,b,5,7);glow(g,a+2,b+3,17,'255,185,100',.5)}},
garden:(g,x,y,w,h,q)=>{g.fillStyle='rgba(20,130,155,.35)';g.fillRect(x-9,y-9,w+18,h+18);for(let i=0;i<w/24;i++)coral(g,x+12+i*24,y+h+2,8+q()*9,-1.57,4,['#ff8f8a','#ffb56b','#c77dd6','#7fe0c8'][(q()*4)|0],q);for(let i=0;i<w*h/900;i++)fish(g,x+q()*w,y+q()*h*.7,5,.1,'#ffe0bd')},
wreck:(g,x,y,w,h,q)=>{if(w>90)ship(g,x+w/2,y+h-14,Math.min(34,h*.4),(q()-.5)*.3,'#8f4a37','#3a1f24','#ffcf94');g.strokeStyle='#3a1f24';g.lineWidth=2;for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+q()*w,y-6);g.quadraticCurveTo(x+q()*w,y+h*.5,x+q()*w,y+h*.35);g.stroke()}},
sky:(g,x,y,w,h,q)=>{for(let i=0;i<3+w/50;i++){const a=x+q()*w,b=y+h*.25+q()*h*.6,z=9+q()*15;g.fillStyle='#c9706f';g.beginPath();g.moveTo(a-z,b);g.quadraticCurveTo(a,b-5,a+z,b);g.quadraticCurveTo(a,b+z*1.1,a-z,b);g.fill();coral(g,a,b-1,5,-1.57,2,'#a9505a',q)}},
glass:(g,x,y,w,h,q)=>{for(let i=0;i<w*h/160;i++){g.fillStyle=`rgba(255,240,255,${.3+q()*.7})`;g.fillRect(x+q()*w,y+q()*h,1.6,1.6)}g.fillStyle='#ffe0ee';g.fillRect(x-9,y+h*.6,w+18,1.5)},
trench:(g,x,y,w,h,q)=>{for(let i=0;i<2+w*h/2600;i++){const a=x+q()*w,b=y+q()*h;glow(g,a,b,20,q()>.4?'110,235,225':'255,140,120',.8);g.fillStyle='#fff';g.fillRect(a-1,b-1,2,2)}},
ember:(g,x,y,w,h,q)=>{g.fillStyle='#ffb347';g.fillRect(x-9,y+h-7,w+18,16);glow(g,x+w/2,y+h,w*.6,'255,140,60',.7);for(let i=0;i<w/40;i++){const a=x+12+q()*(w-24);g.fillStyle='#2a121c';g.beginPath();g.moveTo(a-12,y+h+4);g.lineTo(a-4,y+h-20);g.lineTo(a+4,y+h-20);g.lineTo(a+12,y+h+4);g.fill();for(let k=0;k<5;k++){g.fillStyle='rgba(255,235,220,.22)';g.beginPath();g.arc(a+(q()-.5)*9,y+h-24-k*9,4+k*1.5,0,TAU);g.fill()}}},
bell:(g,x,y,w,h,q)=>{g.strokeStyle='#22323b';g.lineWidth=4;for(let j=0;j<h/18;j++){g.beginPath();g.moveTo(x-6,y+h-j*18);g.lineTo(x+w+6,y+h-j*18-12);g.stroke()}glow(g,x+w/2,y+h*.4,46,'255,225,160',.6)}};
const terrain=(g,o,x,y,w,h,q)=>{const c=RG[o.id].c[2];g.fillStyle=c;if(h>95&&o.id!=='keel'&&o.id!=='bell')for(let i=0;i<h/46;i++){const L=q()>.5,l=w*(.22+q()*.26),b=y+34+i*42+q()*10;if(b>y+h-16)break;g.beginPath();g.moveTo(L?x-9:x+w+9,b);g.quadraticCurveTo(L?x+l*.7:x+w-l*.7,b-4,L?x+l:x+w-l,b+1);g.quadraticCurveTo(L?x+l*.5:x+w-l*.5,b+12,L?x-9:x+w+9,b+15);g.fill()}g.beginPath();g.moveTo(x-12,y+h+12);for(let a=-12;a<=w+12;a+=12)g.lineTo(x+a,y+h-3-q()*9);g.lineTo(x+w+12,y+h+12);g.fill()};
const[base,bg]=mk(W,H),[lit,lg]=mk(W,H);
// cross-section: dusk sky, seabed cliffs, rock, abyss
sky(bg,W,H*.42,['#4b86b8','#9cc4d2','#ffd3b4','#f2a58c','#c47f7a']);stars(bg,W,90,60,2);glow(bg,W*.56,H*.3,620,'255,220,170',.7);ridge(bg,W,H*.42,H*.33,40,5,'#b98783','#a8747a');
{const top=[[0,17],[4,15],[7,3.6],[12,2.8],[24,2.6],[33,3.8],[36.5,10],[39,18.5],[46,19.6],[53,19],[56,11.8],[68,12],[80,11.6],[82.5,20],[83,26],[95,26],[97,30],[100,31]].map(p=>[p[0]*U,p[1]*U]);bg.beginPath();bg.moveTo(0,H);bg.lineTo(...top[0]);for(let i=1;i<top.length;i++){const a=top[i-1],b=top[i];bg.quadraticCurveTo(a[0]+(b[0]-a[0])*.35,a[1]+(b[1]-a[1])*.1,(a[0]+b[0])/2,(a[1]+b[1])/2);bg.lineTo(...b)}bg.lineTo(W,H);bg.closePath();bg.fillStyle=grad(bg,0,H,['#476b72','#274f5a','#16343f','#0c1f29','#050f16']);bg.fill();bg.strokeStyle='#ffd9b5';bg.lineWidth=4;bg.stroke();bg.save();bg.clip();const q=rng(4);for(let i=0;i<46;i++){const y=i*42+q()*20;bg.strokeStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.12)';bg.lineWidth=3+q()*10;bg.beginPath();bg.moveTo(0,y);for(let x=0;x<=W;x+=140)bg.lineTo(x,y+Math.sin(x/300+i)*26);bg.stroke()}for(let i=0;i<240;i++){bg.fillStyle=`rgba(0,0,0,${q()*.12})`;bg.beginPath();bg.ellipse(q()*W,q()*H,8+q()*34,5+q()*16,q()*3,0,TAU);bg.fill()}bg.restore()}
// tower around the lighthouse rooms, reef cloud around the sky rooms
bg.fillStyle=grad(bg,0,31*U,['#5b6f74','#2c444e']);bg.beginPath();bg.moveTo(82*U,31*U);bg.lineTo(83.4*U,3*U);bg.lineTo(94.6*U,3*U);bg.lineTo(96*U,31*U);bg.fill();bg.beginPath();bg.moveTo(83*U,3*U);bg.quadraticCurveTo(89*U,-1.4*U,95*U,3*U);bg.fill();glow(bg,89*U,2.4*U,170,'255,240,200',.9);
{const q=rng(8);for(let i=0;i<60;i++){bg.fillStyle=`rgba(255,240,236,${.05+q()*.12})`;bg.beginPath();bg.ellipse((36+q()*36)*U,(1+q()*11)*U,40+q()*110,12+q()*28,0,0,TAU);bg.fill()}}
lg.drawImage(base,0,0);
const line=(g,w,c,set,al=1)=>{g.globalAlpha=al;g.lineCap='round';g.strokeStyle=c;for(const e of edges){g.lineWidth=(e.main?24:15)+w;g.stroke(e.p)}g.lineWidth=w;for(const o of rooms)g.stroke(o.p);g.globalAlpha=1};
// unexplored look
line(bg,7,'#9fb9bb',0,.34);bg.fillStyle='#0a1d26';for(const e of edges){bg.strokeStyle='#0a1d26';bg.lineWidth=e.main?22:13;bg.stroke(e.p)}for(const o of rooms){bg.fill(o.p)}
// lit look
line(lg,16,'#06161d',0,.5);line(lg,7,'#fff0d8');for(const e of edges){const c=RG[e.a.id].c,d=RG[e.b.id].c,[x,y,X,Y]=mid(e.a,e.b),l=lg.createLinearGradient(x,y,X+.1,Y+.1);l.addColorStop(0,c[1]);l.addColorStop(1,d[1]);lg.strokeStyle=l;lg.lineWidth=e.main?22:13;lg.stroke(e.p)}
for(const o of rooms){const x=o.x*U,y=o.y*U,w=o.w*U,h=o.h*U,c=RG[o.id].c,q=rng((o.x*31+o.y*17)|0);lg.save();lg.clip(o.p);lg.fillStyle=grad(lg,y,y+h,c.slice(0,2));lg.fillRect(x-12,y-12,w+24,h+24);DEC[o.id](lg,x,y,w,h,q);terrain(lg,o,x,y,w,h,q);lg.restore()}
// ---- view
const cv=document.getElementById('map'),g=cv.getContext('2d'),rg=document.getElementById('abil'),nm=document.getElementById('abn'),ds=document.getElementById('abd'),ct=document.getElementById('abc');let z=1,cx=W/2,cy=H/2,k=6,vw=0,vh=0,S,view=mk(W,H);
const compose=()=>{S=reach(k);const[c,v]=view;v.globalCompositeOperation='source-over';v.clearRect(0,0,W,H);v.fillStyle='#000';v.strokeStyle='#000';v.lineCap='round';for(const o of rooms)if(S.has(o)){v.fill(o.p);v.lineWidth=8;v.stroke(o.p)}for(const e of edges)if(e.g<=k&&S.has(e.a)&&S.has(e.b)){v.lineWidth=(e.main?22:13)+8;v.stroke(e.p)}v.globalCompositeOperation='source-in';v.drawImage(lit,0,0);v.globalCompositeOperation='source-over';
 for(const e of edges)if(e.g>k&&(S.has(e.a)||S.has(e.b))){const[x,y,X,Y]=mid(e.a,e.b),a=(x+X)/2,b=(y+Y)/2;v.fillStyle='#ff6f5c';v.strokeStyle='#fff';v.lineWidth=2.5;v.beginPath();v.arc(a,b,e.main?19:9,0,TAU);v.fill();v.stroke();if(e.main){v.fillStyle='#fff';v.font='700 26px "Alegreya Sans",sans-serif';v.textAlign='center';v.fillText(e.g,a,b+9)}}
 for(const o of rooms)if(o.shrine){const x=(o.x+o.w/2)*U,y=(o.y+o.h/2)*U,h=o.shrine<=k;glow(v,x,y,48,h?'150,230,255':'255,220,140',S.has(o)||h?.9:.35);v.save();v.translate(x,y);v.rotate(Math.PI/4);v.fillStyle=h?'#bff0ff':'#ffd98a';v.strokeStyle='#10303a';v.lineWidth=3;v.fillRect(-17,-17,34,34);v.strokeRect(-17,-17,34,34);v.restore();v.fillStyle='#10303a';v.font='700 27px "Alegreya Sans",sans-serif';v.textAlign='center';v.fillText(o.shrine,x,y+9)}
 nim(v,(start.x+start.w*.8)*U,(start.y+start.h)*U-5,46,{pose:'stand'});
 nm.textContent=AB[k][0];ds.textContent=AB[k][1];ct.textContent=`${S.size} of ${rooms.length} areas open`};
const fit=()=>Math.min(vw/W,vh/H),clamp=()=>{const s=fit()*z;cx=vw/s>=W?W/2:Math.min(W-vw/2/s,Math.max(vw/2/s,cx));cy=vh/s>=H?H/2:Math.min(H-vh/2/s,Math.max(vh/2/s,cy))};
const draw=()=>{clamp();const D=Math.min(2,devicePixelRatio||1),s=fit()*z;g.setTransform(1,0,0,1,0,0);g.fillStyle='#071f23';g.fillRect(0,0,cv.width,cv.height);g.setTransform(D*s,0,0,D*s,D*(vw/2-cx*s),D*(vh/2-cy*s));g.imageSmoothingQuality='high';g.drawImage(base,0,0);g.drawImage(view[0],0,0);g.setTransform(D,0,0,D,0,0);g.textAlign='center';g.lineJoin='round';const fs=Math.max(13,Math.min(24,15*Math.sqrt(s/.42)));g.font=`${fs}px Gloock,Georgia,serif`;for(const id in RG){const b=RG[id].b,x=((b[0]+b[2])/2*U-cx)*s+vw/2,y=(b[1]*U-cy)*s+vh/2-3;g.lineWidth=5;g.strokeStyle='#071f23e6';g.fillStyle=RG[id].rooms.some(o=>S.has(o))?'#fff6e6':'#a9bdbd';const Y=Math.max(y,fs+2);g.strokeText(RG[id].n,x,Y);g.fillText(RG[id].n,x,Y)}};
const size=()=>{vw=cv.clientWidth;vh=cv.clientHeight;const D=Math.min(2,devicePixelRatio||1);cv.width=vw*D;cv.height=vh*D;draw()};
const zoom=f=>{z=Math.min(7,Math.max(1,z*f));draw()};
rg.addEventListener('input',()=>{k=+rg.value;compose();draw()});
document.getElementById('zin').addEventListener('click',()=>zoom(1.5));document.getElementById('zout').addEventListener('click',()=>zoom(1/1.5));document.getElementById('zall').addEventListener('click',()=>{z=1;draw()});
const pt=new Map();cv.addEventListener('pointerdown',e=>{pt.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!pt.has(e.pointerId))return;const o=pt.get(e.pointerId),s=fit()*z;if(pt.size===1){cx-=(e.clientX-o[0])/s;cy-=(e.clientY-o[1])/s}else{const q=[...pt].find(a=>a[0]!==e.pointerId)[1],d=Math.hypot(o[0]-q[0],o[1]-q[1]),n=Math.hypot(e.clientX-q[0],e.clientY-q[1]);if(d>8)z=Math.min(7,Math.max(1,z*n/d))}pt.set(e.pointerId,[e.clientX,e.clientY]);draw()});
for(const t of['pointerup','pointercancel'])cv.addEventListener(t,e=>pt.delete(e.pointerId));
cv.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(e.deltaY<0?1.15:1/1.15)}},{passive:false});
cv.addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m){e.preventDefault();const s=fit()*z;cx+=m[0]*60/s;cy+=m[1]*60/s;draw()}else if(e.key==='+'||e.key==='=')zoom(1.3);else if(e.key==='-')zoom(1/1.3)});
k=+rg.value;compose();if(innerWidth<700){z=3.2;cx=44*U;cy=30*U}const ro=new ResizeObserver(size);ro.observe(cv);document.fonts?.ready.then(()=>{compose();draw()});
return{rooms,edges,reach,problems,set:n=>{rg.value=k=n;compose();draw()},view:(a,b,c)=>{z=a;cx=b*U;cy=c*U;draw()}}})();
