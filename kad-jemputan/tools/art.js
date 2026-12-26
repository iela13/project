// Melukis semua grafik kad. Jalankan: node tools/build-art.js
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+R()*(b-a),T=Math.PI*2;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.lineCap=g.lineJoin='round';return[c,g]};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),css=(c,a=1)=>`rgba(${c.map(v=>v|0)},${a})`;
const circ=(g,x,y,r)=>{g.beginPath();g.arc(x,y,Math.max(r,.1),0,T)};
// hingar licin yang boleh diulang (tile)
function noise(p,s){const t=[];seed=s;for(let i=0;i<p*p;i++)t.push(R());const f=x=>x*x*(3-2*x);
 return(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=f(x-i),v=f(y-j),q=(a,b)=>t[((b%p+p)%p)*p+(a%p+p)%p];
 return(q(i,j)*(1-u)+q(i+1,j)*u)*(1-v)+(q(i,j+1)*(1-u)+q(i+1,j+1)*u)*v}}
// cahaya timbul: base = warna + alfa, H = ketinggian (putih tinggi)
function relief(base,H,k=3,spec=.35,amb=.62,blur=.6){const w=base.width,h=base.height,[b,bg]=mk(w,h);bg.fillStyle='#000';bg.fillRect(0,0,w,h);bg.filter=`blur(${blur}px)`;bg.drawImage(H,0,0);
 const p=bg.getImageData(0,0,w,h).data,g=base.getContext('2d'),I=g.getImageData(0,0,w,h),d=I.data,at=(x,y)=>p[(Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x)))*4]/255;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=(y*w+x)*4;if(!d[o+3])continue;const nx=(at(x-1,y)-at(x+1,y))*k*4,ny=(at(x,y-1)-at(x,y+1))*k*4,l=Math.hypot(nx,ny,1),df=(-nx*.5-ny*.62+.6)/l,sp=Math.pow(Math.max(0,(-nx*.32-ny*.42+.85)/l),22)*spec;
 for(let i=0;i<3;i++)d[o+i]=d[o+i]*(amb+(1-amb)*1.55*Math.max(0,df)+.02)+sp*255}
 g.putImageData(I,0,0);return base}
const shadow=(c,b,dx,dy,col)=>{const[o,g]=mk(c.width,c.height);g.shadowBlur=b;g.shadowOffsetX=dx;g.shadowOffsetY=dy;g.shadowColor=col;g.drawImage(c,0,0);return o};
const A={};

A['kolam.jpg']=()=>{const w=900,h=1600,[c,g]=mk(w,h),n=noise(16,31),m=noise(24,77);seed=5;
 const P=['#8d8a55','#a99a68','#b98f86','#a98493','#8f7f90','#77809a','#6d7590','#756f86','#6f7a5c'].map(hex),
 col=(x,y)=>{const t=Math.min(.999,Math.max(0,y/h+(n(x/190,y/70)-.5)*.34))*(P.length-1),i=t|0;let k=mix(P[i],P[i+1]||P[i],t-i);const q=m(x/120,y/42);if(q>.62)k=mix(k,hex('#c98fa0'),(q-.62)*2);if(q<.3)k=mix(k,hex('#55704f'),(.3-q)*2.2);return k};
 g.fillStyle='#8a7f80';g.fillRect(0,0,w,h);
 for(let i=0;i<34000;i++){const x=rr(-20,w+20),y=rr(-10,h+10),L=rr(12,58)*(1-i/60000),k=col(x,y),j=rr(-20,20);g.strokeStyle=css(k.map(v=>v+j+rr(-9,9)),rr(.45,.9));g.lineWidth=rr(2,9)*(1-i/50000);g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+L/2,y+rr(-6,6),x+L,y+rr(-5,5));g.stroke()}
 for(let i=0;i<46;i++){const x=rr(0,w),y=rr(260,h),s=rr(.5,1.25),gold=R()<.16;
  for(let q=0;q<9;q++){g.fillStyle=css(mix(hex('#5f7a58'),hex('#7d8d8f'),R()),.4);g.beginPath();g.ellipse(x+rr(-46,46)*s,y+rr(4,16)*s,rr(18,36)*s,rr(3,6)*s,0,0,T);g.fill()}
  for(let q=0;q<26;q++){const a=rr(-2.9,-.24),r=rr(6,25)*s;g.strokeStyle=css(mix(hex(gold?'#d79a5c':'#cf6f8f'),hex(gold?'#f3d9a4':'#f6cfd6'),R()),.85);g.lineWidth=rr(3,7)*s;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r*1.3,y+Math.sin(a)*r*.75);g.stroke()}}
 const[H,hg]=mk(w,h);hg.filter='grayscale(1) contrast(1.7)';hg.drawImage(c,0,0);return relief(c,H,.6,.04,.52,.8)};

const paper=(a,b,s)=>()=>{const w=720,[c,g]=mk(w,w),I=g.createImageData(w,w),n1=noise(5,s),n2=noise(18,s+1),n3=noise(72,s+2),n4=noise(240,s+3);
 for(let y=0;y<w;y++)for(let x=0;x<w;x++){const v=n1(x/144,y/144)*.42+n2(x/40,y/40)*.27+n3(x/10,y/10)*.17+n4(x/3,y/3)*.14,k=mix(a,b,Math.min(1,Math.max(0,(v-.25)*2))),o=(y*w+x)*4;I.data.set([...k,255],o)}g.putImageData(I,0,0);return c};
A['hijau.jpg']=paper(hex('#98a050'),hex('#c0c282'),11);A['pink.jpg']=paper(hex('#e59db0'),hex('#f8cbd3'),21);A['krim.jpg']=paper(hex('#efd3b5'),hex('#fbeadb'),41);

// jaring renda
function net(g,x,y,w,h,s,lw,col){g.strokeStyle=col;g.lineWidth=lw;g.beginPath();for(let i=-h;i<w+h;i+=s){g.moveTo(x+i,y);g.lineTo(x+i+h*.6,y+h);g.moveTo(x+i,y);g.lineTo(x+i-h*.6,y+h)}g.stroke()}
function flower(g,x,y,r,n=6){for(let i=0;i<n;i++){const a=i/n*T;g.beginPath();g.ellipse(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6,r*.42,r*.25,a,0,T);g.fill()}circ(g,x,y,r*.2);g.fill()}
function walk(pts,step){const o=[];let L=0,seg=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);seg.push([a,b,L,l]);L+=l}const n=Math.round(L/step);for(let i=0;i<n;i++){const d=i/n*L,s=seg.find(s=>d>=s[2]&&d<s[2]+s[3])||seg[0],t=(d-s[2])/s[3];o.push([s[0][0]+(s[1][0]-s[0][0])*t,s[0][1]+(s[1][1]-s[0][1])*t,Math.atan2(s[1][1]-s[0][1],s[1][0]-s[0][0])-Math.PI/2])}return o}
const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],oval=(x,y,a,b)=>Array.from({length:180},(_,i)=>[x+Math.cos(i/180*T)*a,y+Math.sin(i/180*T)*b]);
// tepi beralun: kipas + cincin + mata renda
function scallop(g,pts,step,r,col){for(const[x,y,a]of walk(pts,step)){g.save();g.translate(x,y);g.rotate(a+Math.PI/2);g.strokeStyle=g.fillStyle=col;
 g.lineWidth=r*.11;g.beginPath();g.arc(0,0,r*.98,Math.PI,T);g.stroke();g.lineWidth=r*.07;g.beginPath();g.arc(0,0,r*.72,Math.PI,T);g.stroke();g.beginPath();g.arc(0,0,r*.34,Math.PI,T);g.stroke();
 for(let i=0;i<=8;i++){const q=Math.PI+i/8*Math.PI;g.beginPath();g.moveTo(Math.cos(q)*r*.34,Math.sin(q)*r*.34);g.lineTo(Math.cos(q)*r*.72,Math.sin(q)*r*.72);g.stroke();circ(g,Math.cos(q)*r*.85,Math.sin(q)*r*.85,r*.075);g.fill();circ(g,Math.cos(q)*r*1.06,Math.sin(q)*r*1.06,r*.085);g.fill()}g.restore()}}

A['sapu-tangan.webp']=()=>{const w=760,h=1000,[c,g]=mk(w,h),I='#f4f1e8';
 const out=new Path2D(),pts=rect(52,52,w-104,h-104);out.rect(52,52,w-104,h-104);g.save();g.clip(out);net(g,40,40,w-80,h-80,9,1.5,'rgba(244,241,232,.92)');g.restore();
 scallop(g,pts,54,34,I);g.fillStyle=g.strokeStyle=I;
 for(const[x,y]of walk(rect(86,86,w-172,h-172),54)){flower(g,x,y,19);g.lineWidth=2.4;circ(g,x,y,23);g.stroke()}
 for(const[x,y]of walk(rect(62,62,w-124,h-124),13)){circ(g,x,y,3.4);g.fill()}
 g.fillStyle='#eae7de';g.fillRect(122,122,w-244,h-244);
 const n=noise(9,3);seed=9;for(let i=0;i<9000;i++){const x=rr(122,w-122),y=rr(122,h-122),v=n(x/90,y/120)>.5;g.fillStyle=`rgba(${v?'255,255,255':'120,112,96'},.06)`;R()<.5?g.fillRect(x,y,Math.min(rr(10,60),w-122-x),1):g.fillRect(x,y,1,Math.min(rr(10,60),h-122-y))}
 const f=g.createLinearGradient(122,122,w-122,h-122);[0,.18,.3,.5,.62,.8,1].forEach((s,i)=>f.addColorStop(s,i%2?'rgba(255,255,255,.3)':'rgba(120,112,95,.1)'));g.fillStyle=f;g.fillRect(122,122,w-244,h-244);
 for(const[x,y,a]of walk(rect(122,122,w-244,h-244),8)){g.save();g.translate(x,y);g.rotate(a);g.fillStyle='#fbf9f2';g.beginPath();g.ellipse(0,0,5.5,3,0.5,0,T);g.fill();g.restore()}
 g.fillStyle='rgba(150,110,100,.62)';for(const o of[170,176])for(const[x,y]of walk(rect(o,o,w-2*o,h-2*o),7)){circ(g,x,y,1.5);g.fill()}
 const[H,hg]=mk(w,h);hg.filter='grayscale(1)';hg.globalAlpha=.6;hg.drawImage(c,0,0);return shadow(relief(c,H,1,.05,.74),9,3,7,'rgba(50,25,35,.45)')};

A['renda.webp']=()=>{const w=132,h=112,[c,g]=mk(w,h);const D='#a9526f',L='#f5bccb';
 g.fillStyle='#eeb0c1';g.fillRect(0,0,w,34);net(g,0,4,w,24,6,1.6,'#b8627e');g.fillStyle=L;g.fillRect(0,0,w,5);g.fillRect(0,27,w,7);
 for(let x=3;x<w;x+=6){circ(g,x,30,1.3);g.fillStyle=D;g.fill()}
 for(const x of[-66,66,198]){g.fillStyle=L;for(let i=0;i<=12;i++){const a=i/12*Math.PI;circ(g,x+Math.cos(a)*62,34+Math.sin(a)*62,9);g.fill()}g.beginPath();g.arc(x,34,63,0,Math.PI);g.fill();
  g.strokeStyle=D;g.fillStyle=D;for(const[r,lw]of[[58,1.5],[44,2],[30,1.6],[14,2]]){g.lineWidth=lw;g.beginPath();g.arc(x,34,r,0,Math.PI);g.stroke()}
  for(let i=1;i<16;i++){const a=i/16*Math.PI;circ(g,x+Math.cos(a)*51,34+Math.sin(a)*51,3);g.fill();g.lineWidth=1.3;g.beginPath();g.moveTo(x+Math.cos(a)*30,34+Math.sin(a)*30);g.lineTo(x+Math.cos(a)*44,34+Math.sin(a)*44);g.stroke();if(i%2){circ(g,x+Math.cos(a)*22,34+Math.sin(a)*22,2.4);g.fill()}}}
 return c};

A['alas.webp']=()=>{const w=880,h=640,[c,g]=mk(w,h),[H,z]=mk(w,h);g.fillStyle='#e3c39a';
 const o=oval(440,320,368,254),W=walk(o,46);for(const[x,y]of W){circ(g,x,y,29);g.fill()}g.beginPath();g.ellipse(440,320,376,262,0,0,T);g.fill();
 z.drawImage(c,0,0);z.globalCompositeOperation='source-in';z.fillStyle='#888';z.fillRect(0,0,w,h);z.globalCompositeOperation='source-over';
 for(const[x,y,a]of W){z.save();z.translate(x,y);z.rotate(a+Math.PI/2);z.strokeStyle='#eee';z.lineWidth=4;z.beginPath();z.arc(0,2,22,Math.PI,T);z.stroke();z.lineWidth=2.5;for(let i=1;i<8;i++){const q=Math.PI+i/8*Math.PI;z.beginPath();z.moveTo(0,0);z.lineTo(Math.cos(q)*19,Math.sin(q)*19);z.stroke()}z.restore()}
 const ring=(a,b,l,k)=>{z.strokeStyle=k;z.lineWidth=l;z.beginPath();z.ellipse(440,320,a,b,0,0,T);z.stroke()};ring(362,248,7,'#eee');ring(346,233,3,'#444');ring(336,224,3,'#ddd');z.setLineDash([9,7]);ring(312,202,3.5,'#333');
 seed=4;for(let i=0;i<5000;i++){z.fillStyle=R()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';z.fillRect(rr(100,780),rr(90,550),rr(6,40),1.5)}
 return shadow(relief(c,H,1.6,.05,.6),12,-3,8,'rgba(30,18,25,.6)')};

A['teratai.webp']=()=>{const w=600,[c,g]=mk(w,w);seed=12;
 const petal=(a,L,W,sh)=>{const[p,q]=mk(w,w);q.translate(300,300);q.rotate(a);const e=new Path2D();const N=26,up=[],dn=[];for(let i=0;i<=N;i++){const t=i/N,b=Math.pow(Math.sin(Math.PI*Math.pow(t,.82)),.8)*W;const wv=t>.2&&t<.96?Math.sin(t*34+a)*5:0;up.push([t*L,-b-wv+Math.sin(t*3)*8]);dn.push([t*L,b+wv+Math.sin(t*3)*8])}e.moveTo(0,0);[...up,...dn.reverse()].forEach(v=>e.lineTo(...v));e.closePath();
  const f=q.createLinearGradient(0,0,L,0);[[0,'#d9d98c'],[.16,'#e8607f'],[.45,'#ef86a2'],[.8,'#f8bccb'],[1,'#fbdbe1']].forEach(s=>f.addColorStop(...s));q.fillStyle=f;q.fill(e);q.save();q.clip(e);
  q.filter='blur(7px)';q.strokeStyle='rgba(255,240,242,.95)';q.lineWidth=20;q.stroke(e);q.filter='blur(6px)';q.strokeStyle='rgba(203,24,68,.75)';q.lineWidth=20;q.beginPath();q.moveTo(20,0);q.quadraticCurveTo(L*.4,8,L*.76,5);q.stroke();q.filter='none';
  for(let i=0;i<26;i++){q.strokeStyle=R()<.5?'rgba(255,255,255,.2)':'rgba(190,50,90,.14)';q.lineWidth=rr(1,2.6);const y=rr(-1,1);q.beginPath();q.moveTo(8,y*8);q.quadraticCurveTo(L*.45,y*W*1.3,L,y*8+3);q.stroke()}
  q.strokeStyle='rgba(150,15,50,.55)';q.lineWidth=2.5;q.beginPath();q.moveTo(20,0);q.quadraticCurveTo(L*.4,8,L*.85,6);q.stroke();
  for(let i=0;i<46;i++){const t=rr(.16,.62);q.fillStyle='rgba(165,14,50,.85)';q.beginPath();q.ellipse(t*L,rr(-1,1)*W*.62*(1.1-t)+5,rr(2,4.6),rr(1.6,2.8),0,0,T);q.fill()}
  q.restore();q.strokeStyle='rgba(190,70,105,.55)';q.lineWidth=1.6;q.stroke(e);g.save();g.shadowBlur=sh;g.shadowOffsetY=5;g.shadowColor='rgba(100,15,45,.55)';g.drawImage(p,0,0);g.restore()};
 for(let i=0;i<3;i++)petal(-.45+i*T/3,rr(248,268),50,14);for(let i=0;i<3;i++)petal(.6+i*T/3,rr(238,262),74,18);
 let f=g.createRadialGradient(300,300,2,300,300,46);f.addColorStop(0,'#a8b548');f.addColorStop(.5,'rgba(190,200,100,.8)');f.addColorStop(1,'rgba(220,210,130,0)');g.fillStyle=f;circ(g,300,300,46);g.fill();
 g.shadowBlur=5;g.shadowOffsetY=4;g.shadowColor='rgba(90,10,30,.5)';for(let i=0;i<7;i++){const a=-1.15+i*.33,L=i==3?142:rr(98,128),x=300+Math.cos(a)*L,y=300+Math.sin(a)*L;g.strokeStyle='#c9d08a';g.lineWidth=4.5;g.beginPath();g.moveTo(300,300);g.quadraticCurveTo(300+Math.cos(a+.22)*L*.6,300+Math.sin(a+.22)*L*.6,x,y);g.stroke();g.fillStyle=i==3?'#a4506a':'#bd5a1c';g.beginPath();g.ellipse(x,y,i==3?7:13,i==3?7:5,a+1.3,0,T);g.fill()}
 return shadow(c,14,5,10,'rgba(45,20,35,.5)')};
A['daun.webp']=()=>{const[c,g]=mk(260,420);g.strokeStyle='#59683a';g.lineWidth=7;g.beginPath();g.moveTo(120,0);g.quadraticCurveTo(170,200,110,410);g.stroke();for(const[x,y,a,L]of[[140,100,.5,120],[143,160,2.5,130],[135,240,.7,115],[124,310,2.3,110]]){g.save();g.translate(x,y);g.rotate(a);const f=g.createLinearGradient(0,-20,0,20);f.addColorStop(0,'#8a9a58');f.addColorStop(.5,'#5d7040');f.addColorStop(1,'#43562f');g.fillStyle=f;g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(L*.45,-34,L,0);g.quadraticCurveTo(L*.45,34,0,0);g.fill();g.strokeStyle='#a5b377';g.lineWidth=2;g.beginPath();g.moveTo(0,0);g.lineTo(L*.9,0);g.stroke();g.restore()}return shadow(c,8,4,7,'rgba(30,25,30,.45)')};

function bow(z,x,y,s,k='#fff'){z.save();z.translate(x,y);z.scale(s,s);z.fillStyle=k;for(const m of[-1,1]){z.save();z.scale(m,1);z.beginPath();z.moveTo(2,0);z.bezierCurveTo(22,-34,62,-40,60,-12);z.bezierCurveTo(62,16,26,16,2,0);z.fill();z.beginPath();z.moveTo(2,2);z.bezierCurveTo(12,20,20,34,40,48);z.lineTo(26,54);z.bezierCurveTo(12,38,4,22,-2,6);z.fill();z.strokeStyle='#777';z.lineWidth=2.5;z.beginPath();z.moveTo(8,-2);z.quadraticCurveTo(28,-14,46,-14);z.moveTo(9,1);z.quadraticCurveTo(28,-3,42,-3);z.stroke();z.restore()}z.beginPath();z.ellipse(0,0,8,10,0,0,T);z.fill();z.restore()}
const seal=(col,s)=>()=>{const w=420,[c,g]=mk(w,w),[H,z]=mk(w,w),n=noise(7,s),e=new Path2D();for(let i=0;i<=160;i++){const a=i/160*T,r=176+(n(i/160*7,2)-.5)*48;e.lineTo(210+Math.cos(a)*r,210+Math.sin(a)*r)}g.fillStyle=col;g.fill(e);
 z.save();z.filter='blur(9px)';z.fillStyle='#c4c4c4';z.save();z.translate(210,210);z.scale(.94,.94);z.translate(-210,-210);z.fill(e);z.restore();z.restore();
 z.save();z.filter='blur(4px)';z.fillStyle='#7b7b7b';circ(z,210,210,134);z.fill();z.restore();z.strokeStyle='#a5a5a5';z.lineWidth=4;circ(z,210,210,118);z.stroke();
 z.fillStyle='#b4b4b4';for(let i=0;i<44;i++){const a=i/44*T;z.save();z.translate(210+Math.cos(a)*97,210+Math.sin(a)*97);z.rotate(a+Math.PI/2+(i%2?.6:-.6));z.beginPath();z.ellipse(0,0,13,5,0,0,T);z.fill();z.restore()}
 bow(z,210,204,1.02,'#bcbcbc');return shadow(relief(c,H,2.6,.42,.5,1.6),14,3,9,'rgba(60,10,25,.55)')};
A['meterai.webp']=seal('#bd4f67',3);A['meterai2.webp']=seal('#c78490',8);

const pearls=(w,h,r,paths)=>()=>{const[c,g]=mk(w,h);for(const d of paths){const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',d);const L=e.getTotalLength(),n=Math.round(L/(r*2.02));for(let i=0;i<=n;i++){const p=e.getPointAtLength(i/n*L);g.save();g.shadowBlur=r*.6;g.shadowOffsetY=r*.6;g.shadowColor='rgba(60,35,45,.5)';const f=g.createRadialGradient(p.x-r*.35,p.y-r*.4,r*.1,p.x,p.y,r);f.addColorStop(0,'#fff');f.addColorStop(.5,'#f6f0ec');f.addColorStop(.85,'#d5cbcb');f.addColorStop(1,'#e9e0e2');g.fillStyle=f;circ(g,p.x,p.y,r);g.fill();g.restore()}}return c};
A['mutiara-reben.webp']=pearls(900,260,9,['M450 125C340 40 270 -10 262 45C250 110 270 175 330 180C390 180 420 150 450 125','M450 125C560 40 630 -10 638 45C650 110 630 175 570 180C510 180 480 150 450 125','M450 125C340 190 240 200 190 150C130 90 50 90 42 190','M450 125C560 190 660 200 710 150C770 90 850 90 858 190']);
A['mutiara.webp']=pearls(700,400,8,['M20 380C10 190 40 90 130 70C230 60 220 190 380 190C520 190 560 70 480 30C410 0 350 60 420 110C490 150 560 110 610 60']);

function dove(g,z,x,m){for(const q of[g,z]){q.save();q.translate(x,150);q.scale(m,1);const C=q===g?()=>'#b8954a':v=>`rgb(${v},${v},${v})`;
 const fe=(px,py,a,L,W,v)=>{q.save();q.translate(px,py);q.rotate(a);q.fillStyle=C(v);q.beginPath();q.moveTo(0,-W/2);q.quadraticCurveTo(L*.6,-W,L,0);q.quadraticCurveTo(L*.6,W,0,W/2);q.fill();q.restore()};
 for(let i=0;i<6;i++)fe(-58,26,2.35+i*.17,86,9,90+i*18);
 for(let i=0;i<9;i++)fe(-6-i*3,-8,-2.75+i*.13,142-i*6,10,80+(i%2)*60+i*6);
 q.fillStyle=C(190);q.beginPath();q.moveTo(-72,34);q.bezierCurveTo(-40,-14,0,-22,34,-26);q.bezierCurveTo(44,-48,76,-46,78,-26);q.lineTo(94,-18);q.lineTo(76,-14);q.bezierCurveTo(66,26,10,58,-72,34);q.fill();
 for(let i=0;i<8;i++)fe(12-i*4,2,.95+i*.17,108-i*4,10,110+(i%2)*70);
 for(let i=0;i<6;i++)fe(14-i*4,0,1.05+i*.18,52,10,215-(i%2)*50);
 q.fillStyle=C(40);circ(q,62,-29,2.6);q.fill();q.strokeStyle=C(150);q.lineWidth=3;q.beginPath();q.moveTo(92,-18);q.quadraticCurveTo(100,-60,96,-96);q.stroke();for(let i=0;i<4;i++){fe(98,-36-i*17,-.5,26,8,200);fe(98,-36-i*17,-2.5,24,8,170)}q.restore()}}
A['merpati.webp']=()=>{const[c,g]=mk(600,280),[H,z]=mk(600,280);dove(g,z,178,1);dove(g,z,422,-1);return shadow(relief(c,H,2.2,.3,.5),5,2,4,'rgba(80,40,30,.4)')};

A['kertas-renda.webp']=()=>{const w=800,h=1360,[c,g]=mk(w,h),[H,z]=mk(w,h),P=rect(46,46,w-92,h-92),W=walk(P,62);g.fillStyle='#dfc79e';for(const[x,y]of W){circ(g,x,y,37);g.fill()}g.fillRect(40,40,w-80,h-80);
 z.fillStyle='#8a8a8a';z.fillRect(0,0,w,h);z.fillStyle='#2c2c2c';for(let y=34,r=0;y<h-30;y+=10,r++)for(let x=34+(r%2)*6;x<w-30;x+=12){circ(z,x,y,3.4);z.fill()}
 z.lineWidth=5;z.strokeStyle='#e0e0e0';for(const[x,y,a]of W){z.save();z.translate(x,y);z.rotate(a+Math.PI/2);z.beginPath();z.arc(0,0,32,Math.PI,T);z.stroke();z.restore()}
 z.fillStyle='#fff';for(const[x,y]of walk(rect(34,34,w-68,h-68),21)){circ(z,x,y,5.5);z.fill()}
 z.fillStyle='#cfcfcf';for(const[x,y]of walk(rect(82,82,w-164,h-164),74)){flower(z,x,y,25,7)}
 const sc=(x,y,s,m)=>{z.save();z.translate(x,y);z.scale(m*s,s);z.strokeStyle='#e4e4e4';z.lineWidth=9;z.beginPath();for(let t=0;t<11;t+=.15){const r=3+t*5.2;z.lineTo(Math.cos(t)*r,Math.sin(t)*r)}z.bezierCurveTo(60,-80,120,-60,190,-10);z.stroke();z.fillStyle='#d8d8d8';for(let i=0;i<6;i++){z.save();z.translate(60+i*22,-52+i*8);z.rotate(-1.2+i*.2);z.beginPath();z.ellipse(16,0,20,7,0,0,T);z.fill();z.restore()}z.restore()};
 for(const y of[h-104])for(const m of[-1,1])sc(400+m*215,y,.8,-m);z.fillStyle='#d9d9d9';z.beginPath();z.moveTo(250,h-120);z.quadraticCurveTo(400,h-50,550,h-120);z.lineTo(540,h-84);z.quadraticCurveTo(400,h-24,260,h-84);z.fill();for(const m of[-1,1])sc(400+m*200,66,.5,-m);flower(z,400,70,38,8);
 relief(c,H,1.8,.1,.55);g.fillStyle='#ecd8b2';g.shadowBlur=8;g.shadowColor='rgba(110,75,35,.55)';g.fillRect(112,118,w-224,h-250);g.shadowColor='transparent';return shadow(c,12,3,8,'rgba(50,50,15,.5)')};

A['bingkai.webp']=()=>{const w=760,h=1040,[c,g]=mk(w,h),[H,z]=mk(w,h),cx=380,cy=520,W=walk(oval(cx,cy,318,452),84);g.fillStyle='#fbe9ec';for(const[x,y]of W){circ(g,x,y,44);g.fill()}for(const y of[74,966]){g.beginPath();g.ellipse(cx,y,86,58,0,0,T);g.fill()}for(const x of[62,698]){g.beginPath();g.ellipse(x,cy,46,72,0,0,T);g.fill()}g.beginPath();g.ellipse(cx,cy,326,460,0,0,T);g.fill();g.globalCompositeOperation='destination-out';g.beginPath();g.ellipse(cx,cy,246,376,0,0,T);g.fill();g.globalCompositeOperation='source-over';
 z.fillStyle='#777';z.fillRect(0,0,w,h);const el=(a,b,l,k)=>{z.strokeStyle=k;z.lineWidth=l;z.beginPath();z.ellipse(cx,cy,a,b,0,0,T);z.stroke()};el(262,392,16,'#ddd');el(284,414,4,'#333');z.fillStyle='#fff';for(const[x,y]of walk(oval(cx,cy,252,382),12)){circ(z,x,y,4);z.fill()}
 W.forEach(([x,y,a],i)=>{z.save();z.translate(x,y);z.rotate(a+Math.PI/2);z.scale(i%2?1:-1,1);z.strokeStyle='#e8e8e8';z.lineWidth=8;z.beginPath();for(let t=0;t<9;t+=.15){const r=2+t*3.5;z.lineTo(Math.cos(t+2)*r,Math.sin(t+2)*r-4)}z.quadraticCurveTo(44,34,66,2);z.stroke();z.fillStyle='#d2d2d2';for(let k=0;k<5;k++){z.save();z.rotate(-2.6+k*.5);z.beginPath();z.ellipse(37,0,13,5,0,0,T);z.fill();z.restore()}z.restore()});
 for(const[x,y]of[[cx,76],[cx,964],[62,cy],[698,cy]]){z.fillStyle='#555';circ(z,x,y,46);z.fill();z.fillStyle='#eee';flower(z,x,y,46,9);z.fillStyle='#bbb';flower(z,x,y,27,6)}
 relief(c,H,1.7,.1,.5);const I=g.getImageData(0,0,w,h),d=I.data;for(let i=0;i<d.length;i+=4){const l=Math.min(1,(d[i]+d[i+1]+d[i+2])/690),k=mix(hex('#df7d98'),hex('#fffafa'),Math.min(1,Math.max(0,(l-.5)*2)));d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2]}g.putImageData(I,0,0);return shadow(c,12,3,8,'rgba(60,60,20,.5)')};

A['baju.webp']=()=>{const w=560,h=760,[c,g]=mk(w,h);seed=3;
 const cloth=(d,k,pat)=>{const p=new Path2D(d);g.save();g.shadowBlur=9;g.shadowOffsetX=3;g.shadowOffsetY=6;g.shadowColor='rgba(40,45,10,.5)';g.fillStyle=k;g.fill(p);g.restore();g.save();g.clip(p);g.filter='blur(6px)';for(let i=0;i<16;i++){g.strokeStyle=i%2?'rgba(255,255,255,.2)':'rgba(20,40,30,.16)';g.lineWidth=rr(4,10);const x=rr(0,w);g.beginPath();g.moveTo(x,0);g.quadraticCurveTo(x+rr(-22,22),h/2,x+rr(-14,14),h);g.stroke()}g.strokeStyle='rgba(20,30,20,.3)';g.lineWidth=9;g.stroke(p);g.filter='none';pat&&pat();g.restore()};
 const G='#86ac8c',K='#e08aa9',lace=()=>{for(let i=0;i<330;i++){g.fillStyle='rgba(255,215,226,.5)';flower(g,rr(290,550),rr(20,760),rr(4,10),5)}g.strokeStyle='rgba(255,220,230,.35)';g.lineWidth=1;for(let i=0;i<90;i++){const x=rr(290,550),y=rr(0,740);g.beginPath();g.arc(x,y,rr(8,18),rr(0,6),rr(0,6)+2);g.stroke()}};
 cloth('M78 420L72 738Q104 748 128 738L140 470L152 738Q178 748 208 738L202 420Z',G);
 cloth('M82 74Q48 88 40 130L18 330Q34 342 62 336L78 190Z',G);cloth('M198 74Q232 88 240 130L262 330Q246 342 218 336L202 190Z',G);
 cloth('M112 58Q140 72 168 58L204 78L212 290Q140 306 68 290L76 78Z',G);cloth('M112 60L110 38Q140 28 170 38L168 60Q140 74 112 60Z','#789e80');
 g.strokeStyle='rgba(40,75,50,.6)';g.lineWidth=2;g.strokeRect(131,66,18,98);for(let i=0;i<5;i++){circ(g,140,76+i*20,3.6);g.fillStyle='#f3eccf';g.fill()}
 cloth('M66 256Q140 272 214 256L224 482Q200 494 166 500L62 484Z','#d9c4a3',()=>{g.strokeStyle='rgba(150,110,65,.45)';g.lineWidth=1.3;g.beginPath();for(let i=-300;i<560;i+=15){g.moveTo(i,240);g.lineTo(i+270,510);g.moveTo(i,510);g.lineTo(i+270,240)}g.stroke()});g.strokeStyle='rgba(110,80,45,.6)';g.lineWidth=2.5;g.beginPath();g.moveTo(206,262);g.quadraticCurveTo(190,400,168,498);g.stroke();
 cloth('M374 372L354 724Q430 756 502 724L484 372Z',K,lace);cloth('M376 84Q344 96 338 140L318 338Q334 350 354 344L376 200Z',K,lace);cloth('M480 84Q512 96 520 140L544 338Q526 350 506 344L482 200Z',K,lace);
 cloth('M398 66Q428 96 458 66L492 84Q480 180 478 230Q496 330 502 404Q490 416 478 406T454 408T430 408T406 408T380 406T356 404Q362 320 380 230Q376 160 366 84Z',K,lace);
 cloth('M372 78Q398 70 408 84Q398 240 392 380Q392 470 382 560Q366 548 362 520Q346 520 342 488Q328 480 326 444Q314 430 318 400Q350 240 372 78Z','#efa6bd');g.strokeStyle='rgba(190,80,115,.45)';g.lineWidth=2.5;for(let i=0;i<4;i++){g.beginPath();g.moveTo(380+i*7,90);g.quadraticCurveTo(350+i*14,300,338+i*14,460+i*22);g.stroke()}g.fillStyle='#fff3d6';flower(g,394,104,11,6);return c};

A['rumah.webp']=()=>{const w=1100,h=700,[c,g]=mk(w,h);seed=17;const K='#5b5450';
 const ln=(a,b,x,y,l=1.8,k=K)=>{g.strokeStyle=k;g.lineWidth=l;for(let i=0;i<2;i++){g.beginPath();g.moveTo(a+rr(-1.5,1.5),b+rr(-1.5,1.5));g.quadraticCurveTo((a+x)/2+rr(-2,2),(b+y)/2+rr(-2,2),x+rr(-2,2),y+rr(-1.5,1.5));g.stroke()}},
 wash=(P,k,a=1)=>{g.fillStyle=k;g.globalAlpha=a;g.beginPath();P.forEach(p=>g.lineTo(...p));g.closePath();g.fill();g.save();g.clip();for(let i=0;i<14;i++){const q=P[(R()*P.length)|0];g.globalAlpha=.07;g.fillStyle=R()<.6?'#806a5a':'#fff';circ(g,q[0]+rr(-90,90),q[1]+rr(-50,50),rr(20,80));g.fill()}g.restore();g.globalAlpha=1},
 box=(x,y,W,H,k,l)=>{const P=rect(x,y,W,H);wash(P,k);P.forEach((p,i)=>ln(...p,...P[(i+1)%4],l))},
 arch=(x,y,W,H,n)=>{const p=new Path2D(`M${x} ${y+H}V${y+W/2}A${W/2} ${W/2} 0 0 1 ${x+W} ${y+W/2}V${y+H}Z`);g.fillStyle='#fffdf8';g.fill(p);g.save();g.clip(p);for(let i=0;i<n;i++)for(let j=0;j<H/20;j++){g.fillStyle=['#4e6271','#65798a','#3d4d5a','#8296a0'][R()*4|0];g.fillRect(x+4+i*(W-6)/n,y+4+j*20,(W-6)/n-4,15)}g.restore();g.strokeStyle=K;g.lineWidth=2.4;g.stroke(p);g.strokeStyle='rgba(90,80,70,.5)';g.lineWidth=5;g.save();g.translate(x+W/2,y+H/2);g.scale(1.12,1.05);g.translate(-x-W/2,-y-H/2);g.lineWidth=1.4;g.stroke(p);g.restore()},
 bush=(x,y,r,k='#5f7f3d')=>{for(let i=0;i<r*3;i++){const a=rr(0,T),d=rr(0,r);g.fillStyle=css(hex(k).map(v=>v+rr(-32,42)),.8);circ(g,x+Math.cos(a)*d,y+Math.sin(a)*d*.8,rr(2,r*.24));g.fill()}};
 for(let i=0;i<26;i++){g.strokeStyle=css(mix(hex('#a9c464'),hex('#cfdc92'),R()),.75);g.lineWidth=rr(9,20);g.beginPath();g.moveTo(rr(20,140),rr(640,672));g.lineTo(rr(960,1080),rr(640,672));g.stroke()}
 wash([[30,606],[1070,606],[1080,638],[20,638]],'#ddb2a4');
 const palm=(x,b,t)=>{for(let y=b;y>t;y-=8){g.fillStyle=css([150+rr(-20,20),120+rr(-20,20),84],.95);g.fillRect(x-9-(y-t)*.02,y-9,18+(y-t)*.04,9);ln(x-9,y,x+9,y-3,1)}for(let i=0;i<20;i++){const a=rr(-3.5,.4),L=rr(56,98);for(let j=0;j<13;j++){const s=j/13,px=x+Math.cos(a)*L*s,py=t+Math.sin(a)*L*s+s*s*44;g.strokeStyle=css(mix(hex('#4f6d33'),hex('#a5b956'),R()),.9);g.lineWidth=2.4;g.beginPath();g.moveTo(px,py);g.lineTo(px+rr(-13,13),py+rr(9,25));g.stroke()}}};
 palm(80,606,330);palm(1026,606,350);
 box(320,92,58,96,'#f7f0e6');box(722,92,58,96,'#f7f0e6');wash([[170,226],[262,152],[838,152],[930,226]],'#84ac74');for(let i=0;i<150;i++){const x=rr(190,910),y=rr(158,220);if(x>170+(226-y)&&x<930-(226-y))ln(x,y,x+12,y+1,1,'#4c7446')}
 box(180,224,740,28,'#fbf6ee');box(204,252,692,350,'#f4ebdf');box(204,252,692,130,'#ded4c8');
 for(const x of[266,360,680,774]){box(x,284,48,82,'#5f7480');ln(x+24,284,x+24,366,3,'#fff');ln(x,322,x+48,322,3,'#fff');box(x-15,284,12,82,'#51665a',1);box(x+51,284,12,82,'#51665a',1)}arch(508,272,84,110,4);
 for(let x=212;x<890;x+=13){g.fillStyle='#fffaf2';g.fillRect(x,384,7,34);ln(x+3,384,x+3,418,1.1)}box(200,376,700,9,'#fffaf2',1.4);box(194,418,712,16,'#fbf5ec');
 for(const x of[204,326,444,634,752,874]){const r=x-6;box(r,252,24,126,'#fffaf3',1.5);box(r-5,250,34,9,'#fff',1.2);box(r,434,26,168,'#fbf4e9',1.5)}
 arch(246,458,68,144,4);arch(366,458,68,144,4);arch(666,458,68,144,4);arch(790,458,68,144,4);arch(480,442,140,160,8);ln(550,470,550,602,4,'#fff');box(470,600,160,8,'#d8cfc6');box(456,608,188,9,'#e6ddd2');
 wash([[256,226],[550,46],[844,226]],'#fdf8f0');for(const[a,b]of[[[256,226],[550,46]],[[550,46],[844,226]],[[256,226],[844,226]]]){ln(...a,...b,3)}ln(302,214,550,64);ln(550,64,798,214);ln(302,214,798,214);circ(g,550,150,34);g.fillStyle='#fff';g.fill();g.strokeStyle=K;g.lineWidth=2.4;g.stroke();circ(g,550,150,23);g.fillStyle='#566a78';g.fill();g.stroke();for(let i=0;i<8;i++){const a=i/8*T;ln(550,150,550+Math.cos(a)*23,150+Math.sin(a)*23,1.8,'#fff')}
 for(let x=212;x<892;x+=32)if(x<440||x>650)bush(x,600,15);bush(130,592,42,'#4f7038');bush(970,592,44,'#4f7038');bush(1030,604,30);
 const[o,q]=mk(w,h);q.shadowColor='#fffdf6';q.shadowBlur=9;for(let i=0;i<7;i++)q.drawImage(c,0,0);return o};

A['renda-rsvp.webp']=()=>{const w=820,h=1120,[c,g]=mk(w,h),I='#fdf9f3',cx=410,cy=560;const P=[];for(let i=0;i<240;i++){const a=i/240*T,s=v=>Math.sign(v)*Math.pow(Math.abs(v),.62),q=1+.045*Math.cos(a*8);P.push([cx+s(Math.cos(a))*345*q,cy+s(Math.sin(a))*492*q])}
 const e=new Path2D();P.forEach(p=>e.lineTo(...p));e.closePath();g.save();g.clip(e);net(g,0,0,w,h,10,1.7,'rgba(253,249,243,.9)');g.restore();g.strokeStyle=I;g.lineWidth=7;g.stroke(e);scallop(g,P,28,18,I);g.fillStyle=g.strokeStyle=I;
 for(const mx of[-1,1])for(const my of[-1,1]){g.save();g.translate(cx,cy);g.scale(mx,my);g.lineWidth=8;for(const[x,y,s,r]of[[262,-372,1,0],[196,-432,.7,1.4],[300,-268,.75,-1]]){g.save();g.translate(x,y);g.scale(s,s);g.rotate(r);g.beginPath();for(let t=0;t<9;t+=.15){const k=4+t*5;g.lineTo(Math.cos(t)*k,Math.sin(t)*k)}g.stroke();g.restore()}flower(g,254,-374,17,6);flower(g,314,-196,24,6);flower(g,126,-456,22,6);flower(g,316,-100,17,5);for(let i=0;i<7;i++){g.save();g.translate(300-i*18,-330-i*20);g.rotate(-.9+i*.12);g.beginPath();g.ellipse(18,0,15,6,0,0,T);g.fill();g.restore()}g.restore()}
 g.beginPath();g.ellipse(cx,cy,268,412,0,0,T);g.fillStyle='#fffcfb';g.fill();g.strokeStyle=I;for(const[x,y]of walk(oval(cx,cy,272,416),17)){circ(g,x,y,7);g.fillStyle=I;g.fill()}
 return shadow(c,10,3,7,'rgba(80,25,40,.45)')};

A['koyak.webp']=()=>{const w=1000,h=520,[c,g]=mk(w,h),n=noise(64,51),n2=noise(200,52),e=(dy)=>{const p=new Path2D();for(let x=-10;x<=w+10;x+=3)p.lineTo(x,60-dy+(n(x/62,1)-.5)*70+(n2(x/11,3)-.5)*16);for(let x=w+10;x>=-10;x-=3)p.lineTo(x,450+dy+(n(x/70,9)-.5)*80+(n2(x/11,7)-.5)*16);p.closePath();return p};g.fillStyle='#fff9f0';g.shadowBlur=12;g.shadowOffsetY=5;g.shadowColor='rgba(40,20,40,.5)';g.fill(e(7));g.shadowColor='transparent';g.save();g.clip(e(-3));const t=A['krim.jpg']();g.drawImage(t,0,0,1000,1000);g.restore();return c};

// gambar sementara: anak beruang di studio
const foto=(girl)=>()=>{const w=700,h=860,[c,g]=mk(w,h);seed=girl?8:5;g.fillStyle='#8d93a6';g.fillRect(0,0,w,h);g.filter='blur(7px)';for(let i=0;i<54;i++){const x=i*13.5;g.fillStyle=i%2?css([222,226,238],rr(.15,.6)):css([48,52,72],rr(.15,.6));g.beginPath();g.moveTo(x,0);g.lineTo(x+rr(7,20),0);g.lineTo(x+rr(-6,34),h);g.lineTo(x-10,h);g.fill()}g.filter='none';
 const B=girl?'#d9a982':'#a9754e',D=girl?'#c08a64':'#88583a',M='#f6e3cb',fur=(x,y,a,b,k)=>{const f=g.createRadialGradient(x-a*.3,y-b*.4,a*.1,x,y,Math.max(a,b)*1.1);f.addColorStop(0,css(hex(k).map(v=>v+26)));f.addColorStop(1,css(hex(k).map(v=>v-24)));g.fillStyle=f;g.beginPath();g.ellipse(x,y,a,b,0,0,T);g.fill();for(let i=0;i<a*3;i++){const q=rr(0,T),r=rr(.7,1);g.strokeStyle=css(hex(k).map(v=>v+rr(-30,34)),.5);g.lineWidth=1.6;const px=x+Math.cos(q)*a*r,py=y+Math.sin(q)*b*r;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(q)*8,py+Math.sin(q)*8+3);g.stroke()}};
 g.save();g.filter='blur(16px)';g.fillStyle='rgba(25,25,40,.45)';g.beginPath();g.ellipse(390,600,190,260,0,0,T);g.fill();g.restore();
 fur(350,800,190,250,girl?'#f0bccb':'#7f9f86');for(const x of[180,520])fur(x,770,56,130,girl?'#eab0c1':'#77977e');
 if(!girl){g.strokeStyle='rgba(40,70,50,.6)';g.lineWidth=3;g.strokeRect(332,600,36,150);for(let i=0;i<3;i++){circ(g,350,625+i*42,6);g.fillStyle='#f3e6b8';g.fill()}}else{g.fillStyle='rgba(255,246,249,.8)';for(let i=0;i<34;i++)flower(g,rr(200,500),rr(640,860),9,5)}
 for(const x of[228,472]){fur(x,300,52,52,B);fur(x,303,28,28,M)}fur(350,420,170,152,B);fur(350,474,76,56,M);
 g.fillStyle='#3a2a24';for(const x of[282,418]){circ(g,x,408,14);g.fill();g.fillStyle='#fff';circ(g,x+4,403,4.5);g.fill();g.fillStyle='#3a2a24'}g.beginPath();g.ellipse(350,448,19,13,0,0,T);g.fill();g.strokeStyle='#3a2a24';g.lineWidth=5;g.beginPath();g.moveTo(350,460);g.lineTo(350,474);g.moveTo(318,472);g.quadraticCurveTo(334,496,350,474);g.quadraticCurveTo(366,496,382,472);g.stroke();
 g.fillStyle='rgba(232,110,120,.38)';for(const x of[242,458]){g.beginPath();g.ellipse(x,456,27,18,0,0,T);g.fill()}
 if(girl){const[b,z]=mk(w,h),[H,q]=mk(w,h);bow(z,440,278,1.35,'#d96a8a');bow(q,440,278,1.35,'#ccc');g.drawImage(shadow(relief(b,H,1.5,.2,.6,3),8,2,5,'rgba(60,20,30,.5)'),0,0)}else{g.fillStyle='#22242e';g.beginPath();g.moveTo(236,304);g.lineTo(256,196);g.quadraticCurveTo(350,166,444,196);g.lineTo(464,304);g.quadraticCurveTo(350,262,236,304);g.fill();g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(350,196,92,18,0,0,T);g.fill()}
 const v=g.createRadialGradient(350,420,260,350,430,640);v.addColorStop(0,'rgba(20,20,40,0)');v.addColorStop(1,'rgba(20,20,40,.6)');g.fillStyle=v;g.fillRect(0,0,w,h);return c};
A['foto-anas.jpg']=foto(false);A['foto-shuhada.jpg']=foto(true);
window.render=n=>A[n]().toDataURL(n.endsWith('jpg')?'image/jpeg':'image/webp',.86);window.names=Object.keys(A);
