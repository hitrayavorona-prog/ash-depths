/* ---------- drawing ---------- */
const cv=$('#cv'),ctx=cv.getContext('2d'),view=$('#view');
let FX=[],lock=0,FXs=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
let fogC=null,CS=48,dpr=1,camX=0,camY=0,ax=0,ay=0,snap=true,cache={},last=0;
function grad(c,x0,y0,x1,y1,a,b){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function ell(c,x,y,rx,ry,f){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=f;c.fill()}
function shadow(c){ell(c,50,88,24,6,'rgba(0,0,0,.5)')}
const TM=[['#9a7652','#4f3722','#6b4a2e'],['#b9bdc5','#5d626c','#7a5a3a'],['#e3e9f2','#7d8796','#d1a54c'],['#646b7c','#23262f','#d1a54c'],['#7a6660','#2a201e','#ff8a3d'],['#86c2cb','#2f5560','#6fe0d8'],['#6a4c8a','#1c1028','#c77dff']];
const TRC=[null,'#6aa8ff','#c77dff','#ffb347'];
function MT(it){const m=TM[it.t||0];return{a:m[0],b:m[1],tr:TRC[it.r||0]||m[2],gl:(it.t||0)>=4||(it.r||0)>=2}}
function glow(c,m){if(m.gl){c.shadowColor=m.tr;c.shadowBlur=6}}
const GEM=['#ff4a5a','#58e08a','#5aa8ff','#ffd24a','#c77dff','#ff8a3d'];
const sr=(it,k)=>(((it.s||0)*9301+k*49297)%233280)/233280;
const gemOf=it=>GEM[(it.s||0)%GEM.length];
function gem(c,x,y,r,col){c.save();c.shadowColor=col;c.shadowBlur=5;c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill();c.shadowBlur=0;c.beginPath();c.arc(x-r*.35,y-r*.35,r*.35,0,7);c.fillStyle='rgba(255,255,255,.75)';c.fill();c.restore()}
function runes(c,col,pts){c.save();c.fillStyle=col;c.shadowColor=col;c.shadowBlur=5;pts.forEach(([x,y],i)=>{if(i%3===0)c.fillRect(x-.6,y-1.6,1.2,3.2);else if(i%3===1){c.fillRect(x-1.4,y-.5,2.8,1)}else{c.beginPath();c.moveTo(x,y-1.6);c.lineTo(x+1.3,y+1.4);c.lineTo(x-1.3,y+1.4);c.closePath();c.fill()}});c.restore()}
function wraps(c,x,y0,y1,w){c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=.8;for(let y=y0;y<y1;y+=2.4){c.beginPath();c.moveTo(x-w,y);c.lineTo(x+w,y+1.2);c.stroke()}}
function gW(c,it){const m=MT(it),r=it.r||0;c.save();c.translate(70,66);c.rotate(-.3);
  if(it.v===1){c.fillStyle='#5a3d26';c.fillRect(-2,-46,4,58);wraps(c,0,2,12,2);c.fillStyle=m.tr;c.fillRect(-2.4,-1,4.8,2);glow(c,m);
    c.beginPath();c.moveTo(2,-45);c.quadraticCurveTo(21,-44,21,-27);c.quadraticCurveTo(11,-31,2,-25);c.closePath();c.fillStyle=grad(c,2,0,21,0,m.a,m.b);c.fill();c.shadowBlur=0;
    c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.beginPath();c.moveTo(20,-43);c.quadraticCurveTo(21.5,-35,20.6,-28);c.stroke();c.strokeStyle=m.tr;c.lineWidth=1.5;c.beginPath();c.moveTo(2,-45);c.quadraticCurveTo(21,-44,21,-27);c.quadraticCurveTo(11,-31,2,-25);c.closePath();c.stroke();
    if(r>=2){c.beginPath();c.moveTo(-2,-42);c.lineTo(-12,-37);c.lineTo(-2,-31);c.closePath();c.fillStyle=grad(c,-12,0,-2,0,m.b,m.a);c.fill();c.strokeStyle=m.tr;c.lineWidth=1;c.stroke();runes(c,m.tr,[[11,-38],[14,-33],[8,-31]])}
    if(r>=1)gem(c,0,-36,2.2,gemOf(it))}
  else if(it.v===2){c.fillStyle='#5a3d26';c.fillRect(-2,-34,4,46);wraps(c,0,2,12,2);c.fillStyle=m.tr;c.beginPath();c.arc(0,12.5,2.4,0,7);c.fill();glow(c,m);
    c.fillStyle=r?m.tr:m.b;for(let i=0;i<7;i++){const a=i/7*Math.PI*2;c.beginPath();c.moveTo(Math.cos(a-.25)*7,-40+Math.sin(a-.25)*7);c.lineTo(Math.cos(a)*(r>=2?15:13),-40+Math.sin(a)*(r>=2?15:13));c.lineTo(Math.cos(a+.25)*7,-40+Math.sin(a+.25)*7);c.fill()}
    c.beginPath();c.arc(0,-40,8.5,0,7);c.fillStyle=grad(c,-8,-48,8,-32,m.a,m.b);c.fill();c.shadowBlur=0;c.beginPath();c.arc(-2.5,-43,2.5,0,7);c.fillStyle='rgba(255,255,255,.25)';c.fill();
    if(r>=2){c.save();c.strokeStyle=m.tr;c.shadowColor=m.tr;c.shadowBlur=6;c.lineWidth=1;c.beginPath();c.arc(0,-40,5.5,0,7);c.stroke();c.restore()}
    if(r>=1)gem(c,0,-40,2.4,gemOf(it))}
  else{const bw=2.8+sr(it,1)*1.4,tip=-46-sr(it,2)*3;
    c.fillStyle='#3a2618';c.fillRect(-1.8,-2,3.6,12);wraps(c,0,-1,9,1.8);c.fillStyle=m.tr;c.beginPath();c.arc(0,11.5,2.7,0,7);c.fill();glow(c,m);
    c.beginPath();c.moveTo(-bw,-5);c.lineTo(-bw,tip+8);c.lineTo(0,tip);c.lineTo(bw,tip+8);c.lineTo(bw,-5);c.closePath();c.fillStyle=grad(c,-bw,0,bw,0,m.a,m.b);c.fill();c.shadowBlur=0;
    c.fillStyle='rgba(255,255,255,.28)';c.fillRect(-bw,tip+8,1,tip*-1-13);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(-.6,tip+10,1.2,-tip-18);
    if(r>=3){c.save();c.strokeStyle=m.tr;c.shadowColor=m.tr;c.shadowBlur=8;c.lineWidth=.8;c.beginPath();c.moveTo(-bw,-5);c.lineTo(-bw,tip+8);c.lineTo(0,tip);c.lineTo(bw,tip+8);c.lineTo(bw,-5);c.stroke();c.restore()}
    if(r>=2)runes(c,m.tr,[[0,-14],[0,-21],[0,-28],[0,-35]]);
    c.fillStyle=m.tr;c.beginPath();c.roundRect(-10,-6.5,20,3.6,1.6);c.fill();c.beginPath();c.arc(-10,-4.7,2,0,7);c.arc(10,-4.7,2,0,7);c.fill();
    if(r>=1)gem(c,0,-4.7,2,gemOf(it))}
  c.restore()}
function gA(c,it){const m=MT(it),r=it.r||0;c.save();glow(c,m);
  c.fillStyle=grad(c,0,46,0,60,m.a,m.b);c.beginPath();c.roundRect(28,46,10,13,4);c.roundRect(62,46,10,13,4);c.fill();
  c.beginPath();c.roundRect(34,44,32,25,7);c.fillStyle=grad(c,34,0,66,0,m.a,m.b);c.fill();c.shadowBlur=0;
  if(it.v===1){c.fillStyle='rgba(0,0,0,.3)';for(let y=48;y<62;y+=3.5)for(let x=37+(Math.round(y)%2?1.7:0);x<64;x+=3.5){c.beginPath();c.arc(x,y,.9,0,7);c.fill()}}
  else{c.strokeStyle='rgba(0,0,0,.3)';c.lineWidth=1.5;c.beginPath();c.moveTo(50,46);c.lineTo(50,62);c.stroke();c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=1;c.beginPath();c.moveTo(37,47);c.quadraticCurveTo(43,45,47,47);c.stroke()}
  if(it.v===2||r>=3){c.beginPath();c.ellipse(32,48,8,6,-.3,0,7);c.ellipse(68,48,8,6,.3,0,7);c.fillStyle=grad(c,0,42,0,54,m.a,m.b);c.fill();c.strokeStyle=m.tr;c.lineWidth=1.5;c.stroke()}
  if(r>=3){c.fillStyle=m.tr;[[26,46,-1],[74,46,1]].forEach(([x,y,d])=>{c.beginPath();c.moveTo(x,y-2);c.lineTo(x+d*-1,y-9);c.lineTo(x+d*4,y-3);c.closePath();c.fill()})}
  c.fillStyle=m.tr;c.fillRect(34,62,32,4);c.fillStyle=m.b;c.fillRect(48,62,4,4);
  if(r>=1){const e=(it.s||0)%3;c.save();c.fillStyle=m.tr;c.strokeStyle=m.tr;c.lineWidth=1.6;if(r>=2){c.shadowColor=m.tr;c.shadowBlur=5}
    if(e===0){c.fillRect(49,49,2,9);c.fillRect(46,51.5,8,2)}else if(e===1){c.beginPath();c.moveTo(44,50);c.lineTo(50,55);c.lineTo(56,50);c.stroke()}else{c.beginPath();c.arc(50,53,3.6,0,7);c.stroke()}
    c.restore();if(r>=2)gem(c,50,e===2?53:58.5,1.6,gemOf(it))}
  c.restore()}
function gH(c,it){const m=MT(it),r=it.r||0,g=grad(c,36,14,64,46,m.a,m.b);c.save();glow(c,m);
  if(it.v===2){c.beginPath();c.ellipse(50,30,15,12,0,Math.PI,2*Math.PI);c.closePath();c.fillStyle=g;c.fill();c.shadowBlur=0;c.fillStyle=m.tr;c.fillRect(35,28,30,3)}
  else if(it.v===1){c.beginPath();c.moveTo(35,32);c.quadraticCurveTo(36,20,50,12);c.quadraticCurveTo(64,20,65,32);c.closePath();c.fillStyle=g;c.fill();c.shadowBlur=0;c.fillStyle=m.tr;c.fillRect(35,30,30,3);c.fillStyle=m.b;c.fillRect(48.5,32,3,9)}
  else{c.beginPath();c.arc(50,33,15,0,7);c.fillStyle=g;c.fill();c.shadowBlur=0;c.fillStyle='#141116';c.fillRect(39,31,22,4);c.fillRect(48.5,31,3,11);
    if(r>=2){c.save();c.fillStyle=m.tr;c.shadowColor=m.tr;c.shadowBlur=6;c.fillRect(41,32,6,2);c.fillRect(53,32,6,2);c.restore()}
    c.fillStyle=m.tr;c.beginPath();c.moveTo(50,11);c.quadraticCurveTo(62,12,57,22);c.lineTo(50,19);c.closePath();c.fill()}
  c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.ellipse(44,22,3,5,-.5,0,7);c.fill();
  if(r>=1&&it.v!==0){c.fillStyle=m.tr;c.beginPath();c.moveTo(50,it.v===1?12:18);c.quadraticCurveTo(60,8,63,16);c.quadraticCurveTo(57,13,50,it.v===1?15:21);c.fill()}
  if(r>=1)gem(c,50,it.v===2?29.5:it.v===1?31.5:25,1.7,gemOf(it));
  if(r>=3){c.fillStyle=m.tr;c.shadowColor=m.tr;c.shadowBlur=6;[[42,19],[50,15],[58,19]].forEach(([x,y])=>{c.beginPath();c.moveTo(x-2.5,y+3);c.lineTo(x,y-5);c.lineTo(x+2.5,y+3);c.closePath();c.fill()})}
  c.restore()}
function gS(c,it){const m=MT(it),r=it.r||0;c.save();glow(c,m);c.beginPath();
  if(it.v===1)c.arc(27,64,12,0,7);else if(it.v===2)c.roundRect(14,44,24,42,4);
  else{c.moveTo(15,48);c.lineTo(39,48);c.lineTo(39,64);c.quadraticCurveTo(39,78,27,85);c.quadraticCurveTo(15,78,15,64);c.closePath()}
  c.fillStyle=grad(c,14,44,40,86,m.a,m.b);c.fill();c.shadowBlur=0;c.lineWidth=3;c.strokeStyle=m.tr;c.stroke();
  const cx=it.v===2?26:27,cy=64,e=(it.s||0)%3;
  if(r>=1){c.save();c.strokeStyle=m.tr;c.fillStyle=m.tr;c.lineWidth=2;if(r>=2){c.shadowColor=m.tr;c.shadowBlur=5}
    if(e===0){c.fillRect(cx-1,cy-11,2,20);c.fillRect(cx-7,cy-4,14,2)}else if(e===1){c.beginPath();c.moveTo(cx-8,cy-7);c.lineTo(cx,cy+1);c.lineTo(cx+8,cy-7);c.stroke();c.beginPath();c.moveTo(cx-8,cy);c.lineTo(cx,cy+8);c.lineTo(cx+8,cy);c.stroke()}else{c.beginPath();c.arc(cx,cy,7,0,7);c.stroke()}
    c.restore()}
  if(r>=2)runes(c,m.tr,it.v===1?[[cx-8,cy+4],[cx+8,cy+4],[cx,cy-9]]:[[cx-8,cy+12],[cx+8,cy+12],[cx,cy+16]]);
  if(r>=1)gem(c,cx,cy,r>=3?4:3,gemOf(it));else{c.fillStyle=m.tr;c.beginPath();c.arc(cx,cy,3.5,0,7);c.fill()}
  c.restore()}
function gB(c,it){const m=MT(it),r=it.r||0,top=it.v===2?70:it.v===1?80:76;c.save();glow(c,m);
  c.fillStyle=grad(c,0,top,0,90,m.a,m.b);c.beginPath();c.roundRect(38,top,10,89-top,2);c.roundRect(52,top,10,89-top,2);c.roundRect(37,85,12,5,2);c.roundRect(51,85,12,5,2);c.fill();
  c.shadowBlur=0;c.fillStyle=m.tr;c.fillRect(38,top,10,2.5);c.fillRect(52,top,10,2.5);
  if(r>=1){c.fillRect(38,82,10,1.6);c.fillRect(52,82,10,1.6);gem(c,43,82.8,1.3,gemOf(it));gem(c,57,82.8,1.3,gemOf(it))}
  if(r>=3){c.fillStyle=m.tr;c.shadowColor=m.tr;c.shadowBlur=5;[[38,-1],[62,1]].forEach(([x,d])=>{c.beginPath();c.moveTo(x,top+3);c.lineTo(x+d*6,top);c.lineTo(x+d*5,top+3);c.lineTo(x+d*6,top+6);c.lineTo(x,top+7);c.closePath();c.fill()})}
  c.restore()}
const GD={w:gW,a:gA,h:gH,s:gS,b:gB},ICB={w:[50,14,44,68],a:[26,40,48,30],h:[33,9,34,36],s:[12,42,30,46],b:[35,68,30,23]};
const IBX={};
function itemBox(it){const key=it.type+(it.v||0)+(it.r||0)+'.'+(it.s||0);if(IBX[key])return IBX[key];
  let b=ICB[it.type];try{const o=document.createElement('canvas');o.width=o.height=200;const c=o.getContext('2d');c.translate(50,50);GD[it.type](c,it);
    const d=c.getImageData(0,0,200,200).data;let x0=200,y0=200,x1=-1,y1=-1;
    for(let y=0;y<200;y++)for(let x=0;x<200;x++)if(d[(y*200+x)*4+3]>110){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1>x0&&y1>y0)b=[x0-50,y0-50,x1-x0+1,y1-y0+1]}catch(e){}
  return IBX[key]=b}
function itemIcon(cv,it){if(!it)return;const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/100,cv.height/100);
  const b=itemBox(it),k=Math.min(2.2,80/Math.max(b[2],b[3]));const rr=it.r||0;if(rr){const col=RAR[rr].c,g=c.createRadialGradient(50,50,4,50,50,62);g.addColorStop(0,col+(rr>=2?'55':'33'));g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(0,0,100,100);
    if(rr>=3){c.save();c.translate(50,50);c.fillStyle=col+'22';for(let i=0;i<8;i++){c.rotate(Math.PI/4);c.beginPath();c.moveTo(-3,0);c.lineTo(0,-50);c.lineTo(3,0);c.fill()}c.restore()}
    if(rr>=2){c.fillStyle=col;for(let i=0;i<(rr>=3?7:4);i++){const x=8+sr(it,i+5)*84,y=8+sr(it,i+20)*84,z=1+sr(it,i+40)*1.6;c.beginPath();c.moveTo(x,y-z*2);c.lineTo(x+z*.5,y-z*.5);c.lineTo(x+z*2,y);c.lineTo(x+z*.5,y+z*.5);c.lineTo(x,y+z*2);c.lineTo(x-z*.5,y+z*.5);c.lineTo(x-z*2,y);c.lineTo(x-z*.5,y-z*.5);c.closePath();c.fill()}}}
  pxIcon(c,it);
  // надлом (правило поражения): маленькая пиксельная трещина в левом верхнем углу и лёгкая вуаль — вещь видна целиком
  if(it.crk){c.fillStyle='rgba(30,10,8,.18)';c.fillRect(0,0,100,100);
    for(const P of[[[3,4],[12,13],[9,21],[17,30]],[[12,13],[22,10]]])
      for(const[w,col]of[[6,'#120806'],[2,'#ff6a3d']])for(let i=0;i<P.length-1;i++){const[x0,y0]=P[i],[x1,y1]=P[i+1],n=Math.ceil(Math.hypot(x1-x0,y1-y0)/2);c.fillStyle=col;
        for(let j=0;j<=n;j++){const x=Math.round((x0+(x1-x0)*j/n)/2)*2,y=Math.round((y0+(y1-y0)*j/n)/2)*2;c.fillRect(x-w/2,y-w/2,w,w)}}}
  if(it.up){c.font='800 22px Alegreya,"Noto Serif Thai",serif';c.textAlign='right';c.lineWidth=4;c.strokeStyle='#000';c.strokeText('+'+it.up,95,95);c.fillStyle=it.up>=4?'#ffb347':'#ffe9a8';c.fillText('+'+it.up,95,95)}}
// ===== Pixel hero (32x48) =====
const PXW=32,PXH=48;
const PXM=[ // metal by tier: base, light, dark, accent
 ['#7d6e60','#9c8b77','#52473e',null],['#878c94','#aeb3ba','#5a5f67',null],['#b3bbc6','#e1e6ec','#7a8392',null],
 ['#4d5970','#7d8eae','#2c3343',null],['#5f5753','#877c74','#38312f','#ff8a3d'],['#8ea2b7','#c7d8e8','#5a6c82','#6fe3ff'],['#3d3150','#634f7a','#221a2d','#b07cff']];
const PXL=[['#7a5232','#9a6c44','#52361f'],['#5e3d24','#7c5534','#3e2716'],['#4c3020','#6a4530','#2f1d12'],['#2f2b33','#4a4552','#1a171d'],['#4a3d37','#6a5850','#2e2522'],['#3b3757','#5b5680','#24213a'],['#2a2138','#463858','#17111f']];
const PXC=[['#8a2f2c','#b0453f','#5c1d1b'],['#2f4f8a','#4a70b4','#1d335c'],['#2f6b3f','#44915a','#1d4528'],['#7a5a1c','#a8822e','#503a10'],['#5a2a6a','#7d3f91','#3a1a46'],['#6b6258','#8f857a','#463f38']];
const PXGOLD=['#d9a83e','#f3d27a','#9a7224'];
const PXR=['#d8d0c4','#6aa8ff','#c77dff','#ffb347'];
function pxTint(p,m){if(!m)return p;const t=m===1?'#c08040':'#4070c0';return p.map(c=>c&&c[0]==='#'?pxMix(c,t,.12):c)}
function pxMat(it,kind){const t=Math.min(6,it.t||0);/* материал брони красит вещь: ткань — сукно, кожа — кожа, латы — как раньше */if(it.mt==='c'||it.mt==='l'){const P=it.mt==='c'?PXC[t%PXC.length]:PXL[t];return it.r===3?[...pxTint(P,it.m).slice(0,3),'#ffcf5a']:pxTint(P,it.m)}if(it.r===3)return kind==='leather'?pxTint(PXL[t],it.m):[...pxTint(PXM[t],it.m).slice(0,3),'#ffcf5a'];
  return kind==='leather'?pxTint(PXL[t],it.m):pxTint(PXM[t],it.m)}
function pxRnd(it,k){const x=Math.sin(((it.s||0)+1)*12.9898+k*78.233)*43758.5453;return x-Math.floor(x)}
function pxBuild(h,back,icon){
  const B=new Array(PXW*PXH).fill(null),O=new Array(PXW*PXH).fill(null);let cur=null;
  const set=(x,y,c)=>{if(x<0||y<0||x>=PXW||y>=PXH||!c)return;B[y*PXW+x]=c;O[y*PXW+x]=cur};
  const R=(x,y,w,hh,c)=>{for(let j=0;j<hh;j++)for(let i=0;i<w;i++)set(x+i,y+j,c)};
  const box=(x,y,w,hh,M)=>{R(x,y,w,hh,M[0]);for(let j=0;j<hh;j++){set(x,y+j,M[1]);set(x+w-1,y+j,M[2])}for(let i=1;i<w-1;i++)set(x+i,y+hh-1,M[2])};
  const rows=(y,spans,M)=>spans.forEach((s,j)=>{if(s)box(s[0],y+j,s[1]-s[0]+1,1,M)});
  const shade=(y0,spans,M)=>spans.forEach((s,j)=>{if(!s)return;const y=y0+j;for(let x=s[0];x<=s[1];x++)set(x,y,x===s[0]?M[1]:x>=s[1]-0?M[2]:M[0])});
  const disc=(cx,cy,r,M)=>{for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){const d=x*x+y*y;if(d<=r*r+r*.6)set(cx+x,cy+y,d>=(r-1)*(r-1)+r*.6&&x>=0&&y>=0?M[2]:x<0&&y<0&&d>=(r-1)*(r-1)?M[1]:M[0])}};
  const SK=['#d9a07a','#ecbb94','#a8714f'],HR=['#4a2f1e','#6b4529','#2b1a10'],SH=['#7d6a52','#9a8466','#594a38'],PN=['#4a3d31','#5f4f40','#32291f'];
  const W=h.weapon,Sd=h.shield,Hm=h.helmet,A=h.armor,Bt=h.boots;
  // --- legs / pants
  cur='body';shade(30,[[11,20],[11,20]],PN);for(let y=32;y<42;y++){shade(y,[[11,14]],PN);shade(y,[[17,20]],PN)}
  // bare feet
  R(11,42,4,2,SK[2]);R(17,42,4,2,SK[2]);R(10,43,5,1,SK[0]);R(17,43,5,1,SK[0]);
  // --- boots
  if(Bt){cur='boots';const L=pxMat(Bt,'leather'),M=pxMat(Bt,'metal'),v=Bt.v||0,n=Bt.nm||0;
    const boot=(top,M2)=>{for(const[a,b,c] of [[10,14,11],[17,21,17]]){for(let y=top;y<44;y++)shade(y,[[y>=42?a:c,y>=42?b:c+3]],M2);}};
    if(v===0){boot(n===1?32:37,L);if(n===1){R(11,32,4,1,L[1]);R(17,32,4,1,L[1])}if(n===2){set(9,38,'#e9f4ff');set(8,37,'#bcd8f0');set(22,38,'#e9f4ff');set(23,37,'#bcd8f0')}}
    else if(v===1){boot(n===2?40:41,L);if(n===1){set(12,42,PXGOLD[0]);set(18,42,PXGOLD[0])}if(n===2){set(9,43,L[0]);set(22,43,L[0])}}
    else{boot(40,L);const gr=(y0,y1)=>{for(let y=y0;y<=y1;y++)shade(y,[[11,14]],M),shade(y,[[17,20]],M)};gr(n===1?33:34,41);if(n===1){box(11,32,4,2,M);box(17,32,4,2,M)}if(n===2){boot(41,M)}}
    if(M[3]&&(Bt.t||0)>=4){set(12,36+Math.floor(pxRnd(Bt,1)*4),M[3]);set(19,36+Math.floor(pxRnd(Bt,2)*4),M[3])}}
  // --- torso shirt + arms
  cur='body';shade(16,[[10,21],[10,21]],SH);for(let y=18;y<30;y++)shade(y,[[11,20]],SH);
  for(let y=17;y<29;y++){shade(y,[[8,10]],SH);shade(y,[[21,23]],SH)}
  if(!back){set(15,16,SK[0]);set(16,16,SK[0]);set(15,17,SK[2]);set(16,17,SK[2])}
  // belt
  R(11,28,10,2,'#4a311d');R(11,28,10,1,'#5e4128');if(!back){R(15,28,2,2,PXGOLD[0]);set(15,28,PXGOLD[1])}
  // --- armour
  if(A){cur='armor';const M=pxMat(A,'metal'),L=pxMat(A,'leather'),v=A.v||0,n=A.nm||0,set_=A.sf>=12&&A.sf<=14,cl=PXC[Math.floor(pxRnd(A,3)*PXC.length)];
    const torso=(y0,y1,MM)=>{for(let y=y0;y<=y1;y++)shade(y,[[y<=17?10:11,y<=17?21:20]],MM)};
    const sleeves=(y1,MM)=>{for(let y=17;y<=y1;y++){shade(y,[[8,10]],MM);shade(y,[[21,23]],MM)}};
    if(v===0){torso(16,27,M);if(n!==2){sleeves(n===1?27:19,M)}else{sleeves(18,L)}
      if(!back){for(let y=18;y<27;y++)set(15,y,M[1]);for(let y=19;y<26;y++)set(16,y,M[2])}
      if(n===1){box(7,15,5,4,M);box(20,15,5,4,M);R(7,18,5,1,M[2]);R(20,18,5,1,M[2]);torso(30,33,M);for(let y=30;y<34;y+=2)R(11,y,10,1,M[2])}
      if(n===2){R(11,24,10,1,L[0]);R(11,26,10,2,L[2])}}
    else if(v===1){const ch=(x,y)=>((x+y)%2?M[0]:M[2]);const yb=n===1?35:30;
      for(let y=16;y<=yb;y++)for(let x=(y<=17?10:11);x<=(y<=17?21:20);x++)if(y<30||(x<15||x>16)||y<32)set(x,y,ch(x,y));
      const sy=n===0?22:27;for(let y=17;y<=sy;y++){for(let x=8;x<=10;x++)set(x,y,ch(x,y));for(let x=21;x<=23;x++)set(x,y,ch(x,y))}
      if(n===1)for(let y=30;y<=35;y++){for(let x=11;x<=14;x++)set(x,y,ch(x,y));for(let x=17;x<=20;x++)set(x,y,ch(x,y))}
      if(n===2){torso(16,29,cl);sleeves(22,cl);if(!back)for(let y=18;y<28;y+=3)for(let x=12;x<=19;x+=3)set(x,y,M[1])}}
    else{if(n===0){torso(16,30,M);for(let y=18;y<=30;y+=2)R(11,y,10,1,M[2]);sleeves(21,M);for(let y=18;y<=21;y+=2){R(8,y,3,1,M[2]);R(21,y,3,1,M[2])}}
      else if(n===1){torso(16,30,M);for(let y=17;y<=30;y++)for(let x=11;x<=20;x++)if((x+(y%2))%3===0)set(x,y,M[2]);sleeves(23,M)}
      else{torso(16,30,L);for(let y=17;y<=30;y++)for(let x=12;x<=19;x+=2)set(x,y,L[2]);sleeves(26,L)}}
    if(set_&&!back){const sc={12:['#3c8a4a','#5fd38a','#245a2f'],13:['#2a6a8a','#5fb7d3','#183f52'],14:['#7a2a2a','#d35f5f','#4a1717']}[A.sf];for(let y=17;y<=31;y++)shade(y,[[14,17]],sc);set(15,32,sc[0]);set(16,32,sc[2])}
    if(M[3]&&(A.t||0)>=4&&!back)for(let i=0;i<3;i++)set(12+Math.floor(pxRnd(A,10+i)*8),19+Math.floor(pxRnd(A,20+i)*8),M[3]);
    R(11,28,10,2,'#3e2a1a');R(11,28,10,1,'#55391f');if(!back){R(15,28,2,2,PXGOLD[0]);set(15,28,PXGOLD[1])}}
  // hands
  cur='body';box(8,29,3,3,SK);box(23,29,3,3,SK);
  // --- head
  cur='body';for(let y=15;y<=16;y++)shade(y,[[14,17]],[SK[2],SK[0],SK[2]]);
  shade(5,[[13,18]],SK);for(let y=6;y<=13;y++)shade(y,[[12,19]],SK);shade(14,[[13,18]],SK);
  if(!back){set(14,10,'#21140c');set(17,10,'#21140c');set(14,9,'#3a2616');set(17,9,'#3a2616');set(15,11,SK[2]);set(15,13,'#8c5a44');set(16,13,'#8c5a44')}
  // hair
  if(!Hm){R(12,4,8,3,HR[0]);R(13,3,6,1,HR[0]);R(13,3,3,1,HR[1]);R(12,7,1,4,HR[0]);R(19,7,1,4,HR[2]);set(18,7,HR[2]);set(13,7,HR[0]);if(back)R(12,4,8,10,HR[0])}
  // --- helmet
  if(Hm){cur='helmet';const M=pxMat(Hm,'metal'),v=Hm.v||0,n=Hm.nm||0,ac=M[3]||(Hm.r>=2?PXR[Hm.r]:null);
    const dome=(y0,y1,x0,x1)=>{for(let y=y0;y<=y1;y++){const k=y===y0?1:0;shade(y,[[x0+k,x1-k]],M)}};
    if(v===0){dome(n===2?1:3,14,11,20);if(n===2){R(14,1,4,1,M[0]);R(15,0,2,1,M[0]);R(13,11,6,3,M[0]);set(15,14,M[2]);set(16,14,M[2])}
      if(!back){const ey=n===1?8:9;R(12,ey,8,1,'#0d0a0c');const gl=Hm.r>=2?PXR[Hm.r]:ac;if(gl){set(14,ey,gl);set(17,ey,gl)}if(n===0)for(let y=11;y<14;y+=2){set(13,y,M[2]);set(18,y,M[2])}if(n===1){R(15,4,2,10,M[1])}}}
    else if(v===1){if(n===0){dome(3,8,11,20);for(let y=0;y<3;y++)R(15-Math.floor(y/2),3-y-0,2+Math.floor(y/2)*0,1,M[1]);set(15,0,M[1]);set(16,1,M[0]);R(15,1,2,2,M[0]);R(11,8,10,1,M[2])}
      else if(n===1){dome(3,7,11,20);R(11,7,10,1,M[2]);if(!back)R(15,7,2,5,M[0]);box(11,8,2,6,M);box(19,8,2,6,M);R(13,14,6,1,M[2])}
      else{dome(3,6,12,19);R(9,7,14,1,M[0]);R(9,7,1,1,M[1]);R(10,8,12,1,M[2])}}
    else{if(n===0){dome(3,7,12,19);R(12,7,8,1,M[2])}else if(n===1){dome(3,7,11,20);box(11,8,2,6,M);box(19,8,2,6,M)}else{dome(3,6,12,19);const C=['#8a8f97','#5a5f67'];for(let y=7;y<=16;y++)for(let x=11;x<=20;x++)if((y>=7&&(x<=12||x>=19))||y>=14){set(x,y,(x+y)%2?C[0]:C[1])}}}
    if(back)for(let y=5;y<=13;y++)shade(y,[[12,19]],M);
    if(M[3]&&(Hm.t||0)>=4&&!back){set(13,5,M[3]);set(18,5,M[3])}}
  // кинжал: короткий клинок, рукоять на x=gx (правая рука 24, левая 9)
  const dagger=(D,gx)=>{const M=pxMat(D,'metal'),n=D.nm||0,G=D.r>=2||(D.t||0)>=3?PXGOLD:M;const bot=n===1?42:n===2?39:40,bw=n===1?1:2; // обратный хват: клинок вниз из кулака
    R(gx,27,1,4,'#3a2414');set(gx,26,G[1]);R(gx-1,31,3+(bw-1),1,G[0]);set(gx-1,31,G[2]);
    for(let y=32;y<=bot;y++){if(bw===1)set(gx,y,y===bot?M[1]:M[0]);else{set(gx,y,M[1]);if(y<bot)set(gx+1,y,M[2])}}if(n===2)set(gx+1,bot-1,M[0]);if(M[3]&&(D.t||0)>=4)set(gx,35,M[3])};
  if(Sd&&!back&&Sd.type==='w'){cur='shield';dagger(Sd,9);if(!icon)box(8,29,3,3,SK)}
  // --- shield (left side)
  if(Sd&&!back&&Sd.type==='s'){cur='shield';const M=pxMat(Sd,'metal'),n=Sd.nm||0,wood=(Sd.t||0)<=1&&Sd.r<3,face=wood?['#7a5634','#9a7048','#52381f']:M,paint=PXC[Math.floor(pxRnd(Sd,4)*PXC.length)],em=Math.floor(pxRnd(Sd,5)*4);
    const setC=Sd.sf>=12&&Sd.sf<=14?{12:'#5fd38a',13:'#5fb7d3',14:'#d35f5f'}[Sd.sf]:PXGOLD[0];
    /* форма = вид щита (утверждено владельцем 2026-12-20), не название, редкость или набор: баклер — маленький круглый, боевой — треугольный средний, башенный — большой прямоугольный */
    const sk=itSk(Sd);let shape;// spans list from y0
    if(sk==='b')shape='r'+[4,4,5][n];
    else if(sk==='t')shape=n===0?{y:17,s:Array.from({length:20},(_,i)=>i===0?[3,12]:[2,13])}:n===1?{y:16,s:Array.from({length:22},(_,i)=>i===0||i===21?[3,12]:[2,13])}:{y:14,s:Array.from({length:26},(_,i)=>i===0?[2,14]:[1,15])};
    else shape=n===0?{y:20,s:[[3,13],[3,13],[3,13],[3,13],[3,13],[3,13],[3,13],[4,12],[4,12],[5,11],[6,10],[7,9],[8,8]]}:n===1?{y:19,s:[[4,12],[3,13],[3,13],[3,13],[3,13],[4,12],[4,12],[5,11],[5,11],[6,10],[6,10],[7,9],[7,9],[8,8]]}:{y:18,s:[[4,12],[3,13],[3,13],[3,13],[3,13],[3,13],[4,12],[4,12],[4,12],[5,11],[5,11],[6,10],[6,10],[7,9],[7,9],[8,8]]};
    if(typeof shape==='string'){const r=+shape.slice(1),cy=27;disc(8,cy,r,wood?face:M);if(n===1)disc(8,cy,r-1,paint);disc(8,cy,Math.max(1,Math.floor(r/3)),M);if(n===2){set(8,cy-r+1,M[1]);set(8,cy+r-1,M[2])}}
    else{const sp=shape.s;shade(shape.y,sp,wood?face:M);const inner=sp.map((s,i)=>i===0||i===sp.length-1||s[1]-s[0]<3?null:[s[0]+1,s[1]-1]);shade(shape.y,inner,wood&&sk!=='t'?face:paint);
      const cy=shape.y+Math.floor(sp.length*.42),cx=8;if(em===0){for(let i=-3;i<=3;i++){set(cx+i,cy,setC);set(cx,cy+i,setC)}}else if(em===1){for(let i=0;i<4;i++){set(cx-i,cy-2+i,setC);set(cx+i,cy-2+i,setC)}}else if(em===2){disc(cx,cy,2,[setC,setC,setC])}else{for(let y=shape.y+1;y<shape.y+sp.length-1;y++)set(cx,y,setC)}}
    if(M[3]&&(Sd.t||0)>=4){set(5,24,M[3]);set(11,30,M[3])}}
  // --- weapon (right side), grip x24
  if(W&&!back){cur='weapon';const M=pxMat(W,'metal'),v=W.v||0,n=W.nm||0,WD=['#6b4a2c','#8a6238','#47301b'],G=W.r>=2||(W.t||0)>=3?PXGOLD:pxMat(W,'metal');
    if(v===5)dagger(W,24);
    else if(v===3){for(let y=4;y<=30;y++){const o=Math.round(3*Math.sin(Math.PI*(y-4)/26));set(24+o,y,y%4?WD[0]:WD[2]);set(25+o,y,WD[1])}for(let y=5;y<=29;y++)set(23,y,'#e8dcc4');R(26,16,2,3,'#3a2414');set(24,3,M[1]);set(24,31,M[1]);if(n===2){set(27,10,M[0]);set(27,22,M[0])}}
    else if(v===4){for(let y=8;y<=33;y++)set(24,y,y%3?WD[0]:WD[2]);for(let y=10;y<=30;y+=6)set(25,y,WD[1]);const C=n===0?['#9fd0ff','#4a7ad0','#eef8ff']:n===1?['#c79dff','#7044d0','#f4ecff']:['#ff9a6a','#c0442a','#fff0e4'];
      R(23,3,3,4,C[0]);set(24,2,C[2]);set(23,3,C[2]);set(23,4,C[2]);R(22,4,1,2,C[1]);R(26,4,1,2,C[1]);set(24,7,C[1]);R(22,7,5,1,G[0]);set(22,7,G[2]);set(26,7,G[2])}
    else if(v===0){const bw=n===1?2:n===2?4:3,x0=24-Math.floor(bw/2),top=n===1?3:n===2?8:6;for(let y=top;y<=26;y++)for(let i=0;i<bw;i++)set(x0+i,y,i===0?M[1]:i===bw-1?M[2]:M[0]);if(n!==2){set(24,top-1,M[1])}else{R(x0,top-1,bw-1,1,M[0])}
      if(bw>=3)for(let y=top+2;y<24;y++)set(24,y,M[1]);R(21,27,7,1,G[0]);set(21,27,G[2]);set(27,27,G[2]);R(24,28,1,4,'#3a2414');set(24,32,G[1])}
    else{const hTop=v===1?7:n===1?4:9;for(let y=hTop;y<=33;y++)set(24,y,y%3?WD[0]:WD[2]);
      if(v===1){if(n===0)for(let y=8;y<=13;y++)R(25,y,y<10||y>11?3:4,1,M[0]),set(25+(y<10||y>11?2:3),y,M[2]),set(25,y,M[1]);
        else if(n===1){for(let y=6;y<=16;y++){const w=4-Math.abs(y-11)*.35|0;R(25,y,w+1,1,M[0]);R(23-w,y,w,1,M[0]);set(25+w,y,M[2]);set(23-w,y,M[1])}}
        else{for(let y=7;y<=12;y++){R(25,y,4,1,M[0]);set(28,y,M[2]);set(25,y,M[1])}R(22,8,2,4,M[2])}}
      else{if(n===0){box(22,7,5,6,M);set(22,6,M[1]);set(26,6,M[2])}else if(n===1){for(let y=4;y<=14;y++){const w=y<8?2:y<12?3:2;R(24-w+1,y,w*2-1,1,y<8?WD[1]:WD[0])}for(const[x,y]of[[22,6],[26,6],[21,10],[27,10],[22,13],[26,13]])set(x,y,M[1])}else{box(23,8,3,6,M);for(let y=8;y<=13;y++){set(21,y,M[0]);set(27,y,M[2]);set(22,y,M[2]);set(26,y,M[1])}set(24,7,M[1])}}}
    // двуручное: длинная рукоять (у меча ещё и клинок длиннее)
    if(W.th&&v!==3){if(v===0){const tp=n===1?3:n===2?8:6;for(let y=Math.max(0,tp-5);y<tp;y++){set(23,y,M[1]);set(24,y,M[0]);set(25,y,M[2])}for(let y=32;y<=37;y++)set(24,y,y%2?'#3a2414':'#5a3a20');set(24,38,G[1])}
      else{for(let y=34;y<=42;y++)set(24,y,y%3?WD[0]:WD[2]);set(24,43,G[1])}}
    if(M[3]&&(W.t||0)>=4&&v!==5)for(let i=0;i<3;i++)set(24,10+i*5,M[3]);}
  if(!back&&!icon){cur='body';box(23,29,3,3,SK)}
  return {B,O};
}
function pxOutline(B,O,items){const out=new Array(PXW*PXH).fill(null);
  const at=(x,y)=>x>=0&&y>=0&&x<PXW&&y<PXH?y*PXW+x:-1;
  for(let y=0;y<PXH;y++)for(let x=0;x<PXW;x++){const i=y*PXW+x;if(B[i]){out[i]=B[i];const l=at(x-1,y),u=at(x,y-1);if((l<0||!B[l])||(u<0||!B[u]))out[i]=pxMix(B[i],'#ffd8a0',.28);continue}
    let nb=-1;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=at(x+dx,y+dy);if(j>=0&&B[j]){nb=j;break}}
    if(nb>=0){const it=items[O[nb]],r=it&&it.r||0;out[i]=r>=1?pxMix(PXR[r],'#120c10',r>=2?.25:.45):pxMix(B[nb],'#0a0608',.72)}}
  // outer glow ring for epic+/unique
  const glow=new Array(PXW*PXH).fill(null);
  for(let y=0;y<PXH;y++)for(let x=0;x<PXW;x++){const i=y*PXW+x;if(out[i])continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=at(x+dx,y+dy);if(j>=0&&out[j]&&!B[j]){let o=-1;for(const[ex,ey]of[[1,0],[-1,0],[0,1],[0,-1]]){const k=at(x+dx+ex,y+dy+ey);if(k>=0&&B[k]){o=k;break}}const it=o>=0?items[O[o]]:null;if(it&&it.r>=2){glow[i]=PXR[it.r];break}}}}
  return {out,glow}}
const PXSL={w:'weapon',s:'shield',h:'helmet',a:'armor',b:'boots'};
function pxIcon(c,it,box){const sl=PXSL[it.type],h={[sl]:it},{B,O}=pxBuild(h,false,true),B2=B.map((v,i)=>O[i]===sl?v:null),{out}=pxOutline(B2,O,{[sl]:it});
  let x0=PXW,y0=PXH,x1=-1,y1=-1;out.forEach((v,i)=>{if(!v)return;const x=i%PXW,y=(i/PXW)|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});if(x1<0)return;
  const Wd=c.canvas.width,bw=x1-x0+1,bh=y1-y0+1,cell=Math.min(Wd*.78/bw,Wd*.78/bh,Wd*.16),ox=(Wd-bw*cell)/2,oy=(Wd-bh*cell)/2;c.save();c.setTransform(1,0,0,1,0,0);
  const X=x=>Math.round(ox+(x-x0)*cell),Y=y=>Math.round(oy+(y-y0)*cell);
  for(let y=y0;y<=y1;y++){let x=x0;while(x<=x1){const col=out[y*PXW+x];if(!col){x++;continue}let e=x+1;while(e<=x1&&out[y*PXW+e]===col)e++;c.fillStyle=col;c.fillRect(X(x),Y(y),X(e)-X(x),Y(y+1)-Y(y));x=e}}c.restore()}
