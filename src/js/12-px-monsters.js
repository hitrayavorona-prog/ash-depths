/* ---------- пиксельные монстры: сетка 50×50 (та же плотность пикселей, что у героя), контур и объём ---------- */
// пиксельный движок монстров: рисуем на сетке примитивами, потом контур и объём
function pxGrid(w,h){const g={w,h,a:new Array(w*h).fill(null)};
  g.p=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h)g.a[y*w+x]=c};
  g.r=(x,y,ww,hh,c)=>{for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)g.p(x+i,y+j,c)};
  g.e=(cx,cy,rx,ry,c)=>{for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x-cx)/(rx+.3),dy=(y-cy)/(ry+.3);if(dx*dx+dy*dy<=1)g.p(x,y,c)}};
  g.l=(x0,y0,x1,y1,c,t=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;for(let a=0;a<t;a++)for(let b=0;b<t;b++)g.p(x+a-(t>>1),y+b-(t>>1),c)}};
  g.poly=(P,c)=>{let y0=1e9,y1=-1e9;P.forEach(p=>{y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=y+.5&&b[1]>y+.5)||(b[1]<=y+.5&&a[1]>y+.5))xs.push(a[0]+(y+.5-a[1])/(b[1]-a[1])*(b[0]-a[0]))}xs.sort((a,b)=>a-b);for(let k=0;k+1<xs.length;k+=2)for(let x=Math.round(xs[k]);x<Math.round(xs[k+1]);x++)g.p(x,y,c)}};
  // камень: заливка, тёмная кромка по контуру, светлый скол сверху-слева
  g.st=(cx,cy,rx,ry,f='f',d='F',l='L')=>{const P=[];for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const dx=(x-cx)/(rx+.3),dy=(y-cy)/(ry+.3);if(dx*dx+dy*dy<=1)P.push([x,y,dx,dy])}
    const inn=(x,y)=>{const dx=(x-cx)/(rx+.3),dy=(y-cy)/(ry+.3);return dx*dx+dy*dy<=1};
    P.forEach(([x,y,dx,dy])=>{const edge=!inn(x+1,y)||!inn(x-1,y)||!inn(x,y+1)||!inn(x,y-1);g.p(x,y,edge?d:(dy<-.35&&dx<.1&&dx>-.75?l:f))})};
  g.g=(x,y)=>x>=0&&y>=0&&x<w&&y<h?g.a[y*w+x]:null;
  return g}
// объём: светлые пиксели сверху-слева, тёмные снизу-справа у края формы (по палитре [тёмный,основной,светлый])
function pxShade(g,ramps){const b=g.a.slice();for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){const c=b[y*g.w+x];if(!c)continue;const R=ramps[c];if(!R)continue;
  const up=b[(y-1)*g.w+x],lf=x>0?b[y*g.w+x-1]:null,dn=y+1<g.h?b[(y+1)*g.w+x]:null,rt=x+1<g.w?b[y*g.w+x+1]:null;
  if(y>0&&!up||!lf)g.a[y*g.w+x]=R[2];else if(!dn||!rt)g.a[y*g.w+x]=R[0]}}
function pxOut(g,col='#140e12'){const b=g.a.slice();for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){if(b[y*g.w+x])continue;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<g.w&&Y<g.h&&b[Y*g.w+X]&&b[Y*g.w+X]!=='#ff4a3a'){g.a[y*g.w+x]=col;break}}}}
// v: {t: ступень глубины 0..3, s: зерно косметики, el: свойство элиты -1..3, lg: легенда, dp: пришелец из глубин}
function M_skel(G,v){const g=G(50,50),B='b',K='k',W='w',s=v.s||0,wp=s%3,cl=['c','C','q'][(s>>2)%3],helm=v.t>0||v.el>=0||v.lg||(s>>4)%2===0;
  if(v.lg||v.el===3){g.l(19,18,14,44,'m',3);g.l(31,18,36,44,'m',3);g.r(16,40,19,6,'m')} // плащ: легенда или стремительность
  g.e(25,24,5,5,K);
  g.e(25,8,5,5,B);g.r(21,12,9,2,B);g.r(22,14,7,2,B);
  g.r(21,8,3,3,K);g.r(27,8,3,3,K);g.p(22,9,'E');g.p(28,9,'E');g.p(22,8,'e');g.p(28,8,'e');g.p(25,11,K);g.p(24,12,K);
  for(let x=22;x<=28;x+=2)g.p(x,14,K);
  if(helm){g.e(25,5,6,4,'h');g.r(18,6,15,2,'h');g.r(24,3,2,8,'H');if(v.t===0){g.p(20,4,'r');g.p(30,5,'r')}if(v.t>=2){g.r(19,8,2,4,'h');g.r(30,8,2,4,'h')}if(v.t===3){g.p(22,6,'o');g.p(28,6,'o')}
    if(v.lg===1){g.r(19,2,13,2,'y');g.p(19,1,'y');g.p(22,0,'y');g.p(25,0,'y');g.p(28,0,'y');g.p(31,1,'y')}
    if(v.el>=0){g.l(19,4,15,1,'n',2);g.l(15,1,14,-2,'n');g.l(31,4,35,1,'n',2);g.l(35,1,36,-2,'n')}} // рога элиты
  g.l(25,16,25,32,B,2);g.l(17,18,33,18,B,2);
  for(const y of[20,23,26]){g.l(20,y,30,y,B);g.p(19,y+1,B);g.p(31,y+1,B)}
  if(v.el===0){g.r(15,17,5,3,'h');g.r(31,17,5,3,'h')} // броня: наплечники
  g.e(25,33,5,2,B);g.p(23,33,K);g.p(27,33,K);
  g.r(21,34,9,2,cl);g.l(22,36,21,39,cl,2);g.l(28,36,29,38,cl,2);g.p(25,36,cl);g.p(25,37,cl);
  // рука с оружием
  g.l(17,19,15,26,B,2);g.l(15,26,14,31,B,2);g.r(13,31,3,2,B);
  if(wp===0){g.l(13,30,6,10,'s',2);g.l(7,11,6,10,'S');g.l(11,31,17,30,W,2);g.p(14,33,W)}
  else if(wp===1){g.l(14,34,9,12,W,2);g.e(8,14,3,4,'s');g.r(9,11,2,7,'s');g.p(5,13,'S');g.p(5,15,'S')}
  else{g.l(15,40,8,5,W,2);g.l(8,5,7,1,'s',2);g.p(9,6,'s');g.p(6,4,'s')}
  if(v.el===1){g.p(10,18,'R');g.p(9,16,'R');g.p(11,21,'R')} // бешенство: кровь на оружии
  // рука со щитом
  g.l(33,19,35,26,B,2);g.l(35,26,36,30,B,2);
  g.e(37,30,5,5,v.lg?'y':'h');g.e(37,30,4,4,W);g.r(36,29,2,2,'s');if((s>>3)%2)g.l(34,30,40,30,'h');
  // ноги (живучесть — кости массивнее)
  const lt=v.el===2?3:2;
  g.l(22,35,21,41,B,lt);g.l(28,35,29,41,B,lt);g.r(20,40,3,2,B);g.r(28,40,3,2,B);
  g.l(21,42,21,46,B,lt);g.l(29,42,29,46,B,lt);g.r(18,47,4,2,B);g.r(29,47,4,2,B);
  return g}
// общие цвета-сигналы для всех монстров
var PX_TIER=[['#3f3a38','#6a625c','#8f857c'],['#3e434b','#6e747d','#9aa0a8'],['#5a6372','#a2aab6','#dfe4ea'],['#17141b','#2f2a36','#4d4558']];
var PX_EYE=[['#d8e0ea','#ffffff'],['#ff2a1a','#ffb08a'],['#4dff5a','#c8ffc0'],['#40d8ff','#d0f6ff']]; // броня, бешенство, живучесть, стремительность
function SKEL_PAL(v){const eye=v.lg?['#ffe066','#fffbe0']:v.dp?['#b07cff','#ead8ff']:v.el>=0?PX_EYE[v.el]:['#c86a1e','#ffb050'];
  return{b:['#8a8070','#cfc6b0','#efe8d6'],k:'#1d1519',e:eye[1],E:eye[0],h:PX_TIER[v.t],H:PX_TIER[v.t][0],o:'#ff8a3d',s:['#5a5f67','#aeb3ba','#e1e6ec'],S:'#e1e6ec',w:['#4a2f1a','#6b4a2e','#8a6440'],r:'#8a4a2a',R:'#b8261e',
   c:['#4a1c1a','#6e2a26','#8a3a32'],C:['#1f3324','#2f4a34','#406248'],q:['#2a2f44','#3c4460','#525c7c'],m:['#1a1420','#2c2236','#3e3150'],y:['#9a7224','#d9a83e','#f3d27a'],n:['#9a9080','#e8e0cc','#fff8e8']}}

function M_bat(G,v){const g=G(50,50),s=v.s||0,up=s%2===0,big=v.el===2?1:0,ty=up?6:13;
  // крылья: перепонка и пальцы
  const wing=(d)=>{const X=x=>25+d*(x-25);g.poly([[X(21),19],[X(4),ty],[X(6),ty+10],[X(9),ty+15],[X(13),ty+12],[X(16),27],[X(21),26]],'m');
    g.l(X(21),19,X(4),ty,'f');g.l(X(13),20,X(9),ty+15,'f');g.l(X(17),21,X(13),ty+12,'f');g.p(X(4),ty-1,'n');g.p(X(3),ty,'n')};
  wing(1);wing(-1);
  if(v.el===3){g.l(2,ty+4,0,ty+6,'q');g.l(48,ty+4,50,ty+6,'q');g.l(3,ty+9,1,ty+11,'q');g.l(47,ty+9,49,ty+11,'q')} // стремительность: шлейф
  if(v.el>=0){g.p(4,ty-2,'n');g.p(46,ty-2,'n')}
  g.e(25,25,4+big,6+big,'f');g.e(25,16,4,4,'f');
  g.l(22,14,21,8+(s>>1)%2,'f',2);g.l(28,14,29,8,'f',2);g.p(21,10,'F');g.p(29,10,'F');
  if(v.el>=0){g.l(23,12,22,8,'n');g.l(27,12,28,8,'n');g.p(21,7,'n');g.p(29,7,'n')} // рожки элиты
  if(v.lg===1){g.r(21,9,9,2,'y');g.p(21,8,'y');g.p(25,7,'y');g.p(29,8,'y')}
  if(v.el===0){g.r(23,22,5,2,'n');g.r(23,25,5,2,'n')} // броня: костяные пластины
  g.r(22,16,2,2,'E');g.r(27,16,2,2,'E');g.p(22,16,'e');g.p(28,16,'e');
  g.p(24,19,'W');g.p(26,19,'W');if(v.el===1){g.p(24,20,'R');g.p(26,21,'R')}
  g.p(25,18,'k');g.p(23,31+big,'f');g.p(27,31+big,'f');g.p(22,32+big,'k');g.p(28,32+big,'k');
  return g}
function sigOf(v){return v.lg?['#ffd040','#fff6c0']:v.dp?['#a060ff','#ead8ff']:v.el>=0?PX_EYE[v.el]:null}
function pxDim(h,k=.6){const n=parseInt(h.slice(1),16),c=x=>Math.round(x*k).toString(16).padStart(2,'0');return'#'+c(n>>16&255)+c(n>>8&255)+c(n&255)}
const PX_EYEN=['#c86a1e','#ffb050'];function eyeOf(v){return v.lg?['#ffe066','#fffbe0']:v.dp?['#b07cff','#ead8ff']:v.el>=0?PX_EYE[v.el]:PX_EYEN}
var BAT_FUR=[['#3a241c','#5e3c2c','#7e5640'],['#2a2228','#463a40','#62545a'],['#4a4a50','#76767e','#a2a2aa'],['#120e12','#262026','#3c3238']];
function BAT_PAL(v){const e=eyeOf(v),f=BAT_FUR[v.t];
  return{f,F:f[0],m:[f[0],v.t===3?'#3a1a14':'#4a2a2c',v.t===3?'#5a2a1a':'#6a3e3c'],e:e[1],E:e[0],W:'#f4ecdc',k:'#1d1519',R:'#c8261e',n:['#9a9080','#e8e0cc','#fff8e8'],q:'#9ae8ff',y:['#9a7224','#d9a83e','#f3d27a']}}

function M_spider(G,v){const g=G(50,50),s=v.s||0,pat=s%3,big=v.el===2?2:0,lng=v.el===3?1.12:1;
  // ноги: 4 пары от головогруди, колено вверх-в сторону, лапа на земле
  const L=[[20,32,9,22,3,40],[20,34,7,27,1,44],[20,36,9,33,3,47],[21,38,13,39,8,48]];
  for(const d of[1,-1])L.forEach(([bx,by,kx,ky,fx,fy],i)=>{const X=x=>d>0?25-(25-x)*(x===bx?1:lng):25+(25-x)*(x===bx?1:lng);
    g.l(X(bx),by,X(kx),ky,'f',2);g.l(X(kx),ky,X(fx),fy,'F',i===3||v.el===3?1:2);g.p(X(fx),fy,'k')});
  // брюшко сзади-сверху, головогрудь спереди
  g.e(25,24,9+big,8+big,'f');g.e(25,36,6,5,'f');
  if(pat===0){g.r(24,19,3,2,'p');g.r(23,22,5,2,'p');g.r(24,25,3,3,'p')}
  else if(pat===1){for(const x of[20,25,30])g.l(x,18,x,29,'p')}
  else{g.p(21,20,'p');g.p(28,19,'p');g.p(25,24,'p');g.p(20,27,'p');g.p(30,27,'p')}
  if(v.t===3){g.p(25,21,'o');g.p(21,26,'o');g.p(29,25,'o')}
  if(v.el===0)g.e(25,20,6,3,'h');
  if(v.el>=0)for(const x of[19,23,27,31])g.l(x,16-big,x+(x<25?-1:1),12-big,'n');
  if(v.lg===1){g.r(20,30,11,2,'y');g.p(20,29,'y');g.p(25,28,'y');g.p(30,29,'y')}
  // глаза: два больших, два малых
  g.r(22,34,2,2,'E');g.r(27,34,2,2,'E');g.p(22,34,'e');g.p(27,34,'e');g.p(21,37,'E');g.p(29,37,'E');
  // хелицеры
  g.l(23,40,23,43,'W');g.l(27,40,27,43,'W');if(v.el===1){g.p(23,43,'R');g.p(27,43,'R');g.p(23,44,'R')}
  return g}
var SPIDER_FUR=[['#3a2a1c','#5e4630','#7e6244'],['#1e1c22','#34303a','#4e4856'],['#5a5650','#86827a','#b0aaa0'],['#0e0b0e','#1e1a1e','#322a30']];
function SPIDER_PAL(v){const e=eyeOf(v),f=SPIDER_FUR[v.t];
  return{f,F:f[0],p:sigOf(v)?sigOf(v)[0]:['#8a6a3a','#6a5a40','#4a443c','#3a2a20'][v.t],o:'#ff8a3d',e:e[1],E:e[0],W:'#e8dccb',k:'#1d1519',R:'#c8261e',h:['#4a5a3a','#6e8256','#94a876'],n:['#9a9080','#e8e0cc','#fff8e8'],y:['#9a7224','#d9a83e','#f3d27a']}}
function M_ghoul(G,v){const g=G(50,50),s=v.s||0,bk=v.el===2?1:0,cl=['c','C','q'][s%3];
  // ноги согнуты
  g.l(25,33,21,39,'f',3);g.l(21,39,22,46,'f',3);g.r(19,46,5,2,'f');
  g.l(31,33,34,39,'f',3);g.l(34,39,33,46,'f',3);g.r(32,46,5,2,'f');
  // горбатая спина и торс
  g.e(28,23,8+bk,8+bk,'f');g.e(28,30,6+bk,5,'f');
  for(const y of[25,28])g.l(24,y,27,y+1,'F'); // рёбра проступают
  g.r(23,33,11,3,cl);g.l(24,36,23,39,cl,2);g.l(32,36,33,38,cl,2);
  if(v.el===0){g.r(30,15,8,3,'h');g.p(32,16,'r')} // броня: ржавый наплечник
  // длинные руки с когтями
  g.l(22,21,17,29,'f',2);g.l(17,29,14,37,'f',2);g.l(13,37,11,40,'W');g.l(14,38,13,41,'W');g.l(15,38,16,41,'W');
  g.l(34,21,38,29,'f',2);g.l(38,29,37,37,'f',2);g.l(36,37,35,40,'W');g.l(37,38,37,41,'W');g.l(38,38,39,41,'W');
  if(v.el===1){g.p(11,41,'R');g.p(13,42,'R');g.p(37,42,'R')}
  // голова вытянута вперёд
  g.e(20,15,5,5,'f');g.r(15,16,7,4,'f');
  if((s>>2)%2){g.p(22,10,'k');g.p(24,11,'F')}else{g.l(24,12,27,9,'F')} // ухо или его остаток
  if(v.el>=0){g.l(18,10,15,5,'n',2);g.l(23,10,25,5,'n',2)}
  if(v.lg===1){g.r(15,9,10,2,'y');g.p(15,8,'y');g.p(20,7,'y');g.p(24,8,'y')}
  g.r(16,13,2,2,'E');g.r(20,13,2,2,'E');g.p(16,13,'e');g.p(20,13,'e');
  // пасть
  g.r(14,18,7,3,'k');for(let x=14;x<21;x+=2){g.p(x,18,'W');g.p(x+1,20,'W')}if(v.el===1)g.p(15,21,'R');
  return g}
var GHOUL_SKIN=[['#3e4a34','#5e6e4c','#7e8e66'],['#34404a','#4e5e6a','#6e7e8a'],['#6a6660','#96908a','#bcb6ae'],['#141016','#2a2228','#40343a']];
function GHOUL_PAL(v){const e=eyeOf(v),f=GHOUL_SKIN[v.t];
  return{f,F:f[0],e:e[1],E:e[0],W:'#e8dccb',k:'#1d1519',R:'#c8261e',h:['#5c2f1a','#8a4a2a','#a8643c'],r:'#3e2010',c:['#3a2a20','#54402e','#6e563e'],C:['#2a2a2a','#404040','#585858'],q:['#3a1c1c','#562a28','#703a36'],n:['#9a9080','#e8e0cc','#fff8e8'],y:['#9a7224','#d9a83e','#f3d27a']}}

function M_shade(G,v){const g=G(50,50),s=v.s||0,bk=v.el===2?2:0,tat=s%3;
  if(v.el===3)for(const y of[22,28,34]){g.l(38,y,46,y-1,'q');g.l(40,y+2,47,y+1,'q')}
  // развевающийся плащ: колокол с рваным низом, парит над землёй
  g.poly([[25,6],[33-0,12],[36+bk,26],[38+bk,40],[12-bk,40],[14-bk,26],[17,12]],'f');
  for(let x=12-bk;x<=38+bk;x+=3){const d=((x*7+tat*5)%4);g.l(x,40,x+1,41+d,'f',2)}
  // складки
  g.l(20,18,17,38,'F');g.l(30,18,33,38,'F');g.l(25,22,25,39,'F');
  // капюшон с тьмой внутри
  g.e(25,13,6,6,'f');g.e(25,15,4,4,'k');if(sigOf(v)){g.e(25,16,3,3,'g');g.e(25,17,2,1,'G')}
  if(v.el===0){g.r(21,11,9,2,'n');g.p(21,13,'n');g.p(29,13,'n')} // броня: костяная маска
  if(v.el>=0){g.l(20,8,17,3,'n',2);g.l(30,8,33,3,'n',2)}
  if(v.lg===1){g.r(19,5,13,2,'y');g.p(19,4,'y');g.p(25,3,'y');g.p(31,4,'y')}
  g.r(22,15,2,2,'E');g.r(27,15,2,2,'E');g.p(22,15,'e');g.p(27,15,'e');
  // призрачные когти
  g.l(14,24,8,30,'f',2);g.l(8,30,6,34,'W');g.l(9,31,8,35,'W');
  g.l(36,24,42,30,'f',2);g.l(42,30,44,34,'W');g.l(41,31,42,35,'W');
  if(v.el===1){g.p(6,35,'R');g.p(44,35,'R');g.l(22,24,21,30,'R');g.l(28,26,29,32,'R')}
  return g}
var SHADE_CLOAK=[['#1c2234','#2c3450','#40486a'],['#22162e','#36244a','#4c3466'],['#2e2e34','#4a4a52','#6a6a74'],['#0a080c','#18121a','#2a1e26']];
function SHADE_PAL(v){const e=eyeOf(v),f=SHADE_CLOAK[v.t],sg=sigOf(v)||['#000','#000'];
  return{g:pxDim(sg[0]),G:pxDim(sg[0],.55),f,F:f[0],e:e[1],E:e[0],W:'#b8c4d8',k:'#06040a',R:'#c8261e',n:['#9a9080','#e8e0cc','#fff8e8'],q:'#9ae8ff',y:['#9a7224','#d9a83e','#f3d27a']}}
function M_dknight(G,v){const g=G(50,50),s=v.s||0,wp=s%2,cl=['c','C','q'][(s>>1)%3],bk=v.el===2?1:0;
  if(v.lg||v.el===3)g.poly([[17,17],[33,17],[38,46],[12,46]],'m');
  // ноги в латах, с зазором
  g.r(19,34,5,11,'h');g.r(27,34,5,11,'h');g.r(18,44,7,4,'h');g.r(26,44,7,4,'h');g.r(19,38,5,2,'H');g.r(27,38,5,2,'H');
  // кираса: широкая грудь, узкая талия
  g.poly([[16-bk,17],[35+bk,17],[32,33],[19,33]],'h');g.r(19,32,13,3,'H');g.p(25,33,'Y');
  // табард
  g.poly([[21,20],[30,20],[30,41],[21,41]],cl);g.l(21,41,22,43,cl);g.l(30,41,29,43,cl);g.r(24,24,3,6,'Y');g.r(23,25,5,2,'Y');
  // горжет и шлем
  g.r(21,15,9,2,'k');
  g.r(20,3,11,12,'h');g.r(21,2,9,2,'h');g.r(20,8,11,2,sigOf(v)?'g':'k');g.r(25,10,1,4,sigOf(v)?'g':'k');g.r(22,8,2,2,'E');g.r(27,8,2,2,'E');g.p(22,8,'e');g.p(27,8,'e');
  g.l(25,3,25,7,'H');
  if(v.t===3){g.p(21,5,'o');g.p(30,12,'o');g.p(18,25,'o')}
  if(v.el>=0){g.l(20,6,15,2,'n',2);g.l(15,2,14,-1,'n');g.l(30,6,35,2,'n',2);g.l(35,2,36,-1,'n')}
  if(v.lg===1){g.r(19,1,13,2,'y');[19,22,25,28,31].forEach(x=>g.p(x,0,'y'))}
  // наплечники
  const pw=v.el===0?6:5;g.e(15-bk,18,pw,4,'h');g.e(36+bk,18,pw,4,'h');g.l(10-bk,20,20-bk,20,'H');g.l(31+bk,20,41+bk,20,'H');
  if(v.el===0){g.l(12,15,10,11,'n');g.l(39,15,41,11,'n');g.p(15,16,'n');g.p(36,16,'n')}
  // руки
  g.r(12-bk,21,4,9,'h');g.r(35+bk,21,4,9,'h');g.r(12-bk,29,4,3,'H');g.r(35+bk,29,4,3,'H');
  if(wp===0){g.r(9,30,9,2,'w');g.r(12,25,3,5,'w');g.l(13,32,13,47,'s',3);g.p(13,48,'s')}
  else{g.l(13,31,7,11,'s',2);g.r(10,30,7,2,'w');g.e(39,32,6,7,'h');g.e(39,32,4,5,cl);g.r(38,29,2,6,'Y')}
  if(v.el===1){g.p(13,40,'R');g.p(12,43,'R');g.p(9,17,'R')}
  return g}
function DKNIGHT_PAL(v){const e=eyeOf(v),h=PX_TIER[v.t],sg=sigOf(v);
  return{h,H:h[0],k:'#0e0a0c',g:sg?pxDim(sg[0],.7):'#0e0a0c',e:e[1],E:e[0],o:'#ff8a3d',s:['#5a5f67','#aeb3ba','#e1e6ec'],w:['#3a2414','#5a3a22','#7a5432'],R:'#b8261e',Y:sg?sg[0]:'#a8987a',
   c:['#4a1c1a','#6e2a26','#8a3a32'],C:['#1f3324','#2f4a34','#406248'],q:['#2a2f44','#3c4460','#525c7c'],m:['#1a1420','#2c2236','#3e3150'],y:['#9a7224','#d9a83e','#f3d27a'],n:['#9a9080','#e8e0cc','#fff8e8']}}
function M_golem(G,v){const g=G(50,50),bk=v.el===2?1:0,cr='o',s=v.s||0;
  if(v.el===3)for(const y of[22,30,38]){g.l(44,y,47,y-1,'q');g.l(3,y,6,y-1,'q')}
  // ноги-тумбы и таз
  g.st(19,42,4,5);g.st(31,42,4,5);g.st(25,35,8,4);
  // руки за торсом: плечевые глыбы, предплечья, кулаки
  for(const d of[-1,1]){const X=x=>25+d*(x-25);g.st(X(11),27,4,6);g.st(X(10),37,5+bk,5+bk)}
  // торс — большая глыба, в груди тлеет сердце
  g.st(25,25,10+bk,9+bk);
  g.e(25,25,3,3,'o');g.e(25,25,1,1,'O');g.p(24,23,'O');
  const sh=(s%3)-1;g.l(22,25,17,20+sh,cr);g.l(28,25,33,21,cr);g.l(24,28,21,33,cr);g.l(27,28,30,32+sh,cr);
  // плечи выше головы
  g.st(14,17,6,5);g.st(36,17,6,5);
  // голова низко между плеч
  g.st(25,15,4,4);g.r(22,15,7,2,'k');g.r(23,15,2,1,'o');g.r(27,15,2,1,'o');
  // костяшки на кулаках
  g.p(8,40,'F');g.p(11,41,'F');g.p(42,40,'F');g.p(39,41,'F');
  if(v.t===3){g.p(14,15,'o');g.p(37,16,'o');g.p(19,42,'o')}
  if(v.el===0){g.l(16,21,34,21,'h');g.l(16,30,34,30,'h');g.p(20,21,'H');g.p(30,30,'H')}
  if(v.el>=0){g.l(22,12,19,7,'n',2);g.l(28,12,31,7,'n',2)}
  if(v.lg===1){g.r(20,9,11,2,'y');g.p(20,8,'y');g.p(25,7,'y');g.p(30,8,'y')}
  return g}
var GOLEM_STONE=[['#4a4440','#6e665e','#928a80'],['#26262c','#3c3c44','#56565e'],['#7a7672','#a8a49e','#cecac2'],['#0c0a0e','#1c1820','#2e2832']];
// сердце голема — его примета: цвет света в груди, трещинах и глазах вместо цвета глаз
const GOLEM_CORE=[['#d8e0ea','#ffffff'],['#ff2a1a','#ffb08a'],['#3ce04a','#c8ffc0'],['#30c8ff','#d0f6ff']];
function GOLEM_PAL(v){const f=GOLEM_STONE[v.t],c=v.lg?['#ffd040','#fff6c0']:v.dp?['#a060ff','#ead8ff']:v.el>=0?GOLEM_CORE[v.el]:['#ff8a2a','#ffe08a'];
  return{f:f[1],F:f[0],L:f[2],k:'#120c0a',o:c[0],O:c[1],h:['#3e434b','#6e747d','#9aa0a8'],H:'#2a2e34',q:'#9ae8ff',n:['#9a9080','#e8e0cc','#fff8e8'],y:['#9a7224','#d9a83e','#f3d27a']}}
function M_horror(G,v){const g=G(50,50),s=v.s||0;
  // щупальца из тьмы
  const T=[[14,36,4,44],[19,40,13,48],[31,40,37,48],[36,36,46,44],[12,28,2,30],[38,28,48,31]];
  T.forEach(([a,b,c,d],i)=>{g.l(a,b,(a+c)/2+(i%2?2:-2),(b+d)/2,'f',3);g.l((a+c)/2+(i%2?2:-2),(b+d)/2,c,d,'f',2)});
  // бесформенная масса
  g.e(25,28,13,12,'f');g.e(25,18,9,8,'f');g.e(18,33,6,5,'f');g.e(32,33,6,5,'f');
  g.e(25,24,10,8,'F');g.e(25,20,7,5,'f');
  // пасть с зубами
  g.e(25,32,7,3,'k');for(let x=19;x<=31;x+=2){g.p(x,30,'W');g.p(x+1,34,'W')}
  // много глаз: россыпь по зерну
  const E=[[20,17],[29,17],[25,13],[16,23],[34,23],[22,24],[28,24],[18,28],[32,28]];
  E.forEach(([x,y],i)=>{if(i<3||((s>>i)&1)){g.r(x,y,2,2,'E');g.p(x,y,'e')}});
  if(v.t===3){g.p(14,30,'o');g.p(36,27,'o');g.p(25,40,'o')}
  return g}
var HORROR_MASS=[['#100c1c','#1e1832','#30284a'],['#1a0c14','#2e1626','#44223a'],['#141416','#26262a','#3a3a40'],['#060406','#100a0e','#1e1418']];
function HORROR_PAL(v){const f=HORROR_MASS[v.t];return{f,F:f[0],k:'#020103',W:'#d8d0c0',e:'#fff6c0',E:'#d8c040',o:'#ff6a2a'}}

function M_mimic(G,v){const g=G(50,50),s=v.s||0;
  // корпус сундука
  g.r(11,31,28,13,'w');for(let y=34;y<44;y+=3)g.l(12,y,38,y,'W');
  g.r(10,30,30,2,'b');g.r(10,43,30,2,'b');g.r(10,30,3,15,'b');g.r(37,30,3,15,'b');
  // крышка откинута назад: видна изнанка — плоть
  g.poly([[11,28],[39,28],[36,13],[14,13]],'f');g.poly([[14,13],[36,13],[35,9],[15,9]],'w');g.r(14,9,22,2,'b');g.r(13,9,2,6,'b');g.r(35,9,2,6,'b');
  g.e(25,21,8,5,'F');
  // глаза в глубине
  g.r(20,19,3,2,'E');g.r(28,19,3,2,'E');g.p(21,19,'e');g.p(29,19,'e');
  // зубы — крупные клинья на кромке крышки и корпуса
  for(let x=12;x<38;x+=4){g.poly([[x,28],[x+3,28],[x+1.5,24]],'T')}
  for(let x=13;x<37;x+=4){g.poly([[x,30],[x+3,30],[x+1.5,34]],'T')}
  // язык вываливается вперёд
  g.poly([[22,30],[29,30],[31,36],[30,42],[27,46],[24,44],[25,38]],'t');g.l(27,32,27,43,'U');g.p(28,47,'d');g.p(28,48,'d');
  // замок
  g.r(16,35,4,5,'y');g.p(17,37,'k');
  if(v.t===3){g.p(12,33,'o');g.p(38,40,'o')}
  return g}
function MIMIC_PAL(v){const e=eyeOf(v),b=PX_TIER[v.t];
  return{w:['#3e2414','#6a4426','#8a5e36'],W:'#4e2e18',b,k:'#140808',f:['#3a0a12','#5a1420','#7a1e2c'],F:'#1a0408',T:['#b8ac94','#efe4cc','#fffaf0'],t:['#7a1a24','#b0303a','#d05660'],U:'#6a0e18',d:'#c8d8e0',e:e[1],E:e[0],y:['#9a7224','#d9a83e','#f3d27a'],o:'#ff8a3d'}}

function M_boss(G,v){const g=G(50,50),s=v.s||0;
  // крылья, сложенные за плечами
  for(const d of[1,-1]){const X=x=>25+d*(x-25);g.poly([[X(19),14],[X(9),3],[X(6),10],[X(7),22],[X(10),30],[X(15),26]],'m');g.l(X(19),14,X(9),3,'M');g.l(X(17),18,X(8),23,'M')}
  // длинный плащ за ногами
  g.poly([[16,18],[34,18],[39,47],[11,47]],'c');g.l(16,30,13,46,'C');g.l(34,30,37,46,'C');
  // ноги в латах
  g.r(18,35,6,10,'h');g.r(27,35,6,10,'h');g.r(17,44,8,4,'h');g.r(26,44,8,4,'h');g.r(18,39,6,2,'H');g.r(27,39,6,2,'H');
  // кираса с тлеющими швами и пояс с черепом
  g.poly([[15,16],[36,16],[33,33],[18,33]],'h');g.l(25,18,25,31,'o');g.l(19,22,31,22,'H');g.l(20,27,30,27,'H');g.p(22,25,'o');g.p(28,25,'o');
  g.r(18,32,15,3,'H');g.r(23,31,5,4,'n');g.p(24,32,'k');g.p(26,32,'k');g.p(25,34,'k');
  // наплечники с шипами
  g.e(14,16,6,5,'h');g.e(36,16,6,5,'h');g.l(11,13,9,8,'n',2);g.l(15,12,14,7,'n');g.l(39,13,41,8,'n',2);g.l(35,12,36,7,'n');g.l(9,18,19,18,'H');g.l(31,18,41,18,'H');
  // горжет и шлем с забралом
  g.r(21,13,9,2,'k');
  g.poly([[20,4],[30,4],[31,9],[29,13],[21,13],[19,9]],'h');g.l(25,4,25,7,'H');g.r(21,8,9,2,'k');g.r(22,8,2,2,'E');g.r(27,8,2,2,'E');g.p(22,8,'e');g.p(27,8,'e');
  for(let x=22;x<=28;x+=2)g.p(x,11,'k');
  // огненный венец
  [[21,1],[23,0],[25,0],[27,0],[29,1]].forEach(([x,y])=>{g.l(x,4,x,y+1,'o');g.p(x,y,'O')});
  // руки сжимают топор поперёк тела
  g.r(10,20,5,9,'h');g.r(36,20,5,9,'h');
  g.l(12,30,38,6,'w',2);g.poly([[34,2],[42,4],[43,12],[37,9]],'s');g.l(37,4,41,10,'S');g.r(10,28,5,4,'H');g.r(35,27,5,4,'H');
  if(v.t===3){g.p(17,29,'o');g.p(33,20,'o');g.p(20,42,'o')}
  return g}
function BOSS_PAL(v){const h=PX_TIER[v.t];
  return{h,H:h[0],m:['#3a0a10','#6a1420','#8a2030'],M:'#2a0408',c:['#3a0810','#621420','#82202e'],C:'#2a0408',k:'#0a0404',e:'#fff0a0',E:'#ff6a1a',o:'#ff7a1a',O:'#ffe08a',n:['#9a9080','#e8e0cc','#fff8e8'],w:['#3a2414','#5a3a22','#7a5432'],s:['#5a5f67','#aeb3ba','#e1e6ec'],S:'#2a2e34'}}
const PXMON={skel:[M_skel,SKEL_PAL],bat:[M_bat,BAT_PAL],spider:[M_spider,SPIDER_PAL],ghoul:[M_ghoul,GHOUL_PAL],shade:[M_shade,SHADE_PAL],dknight:[M_dknight,DKNIGHT_PAL],golem:[M_golem,GOLEM_PAL],horror:[M_horror,HORROR_PAL],mimic:[M_mimic,MIMIC_PAL],boss:[M_boss,BOSS_PAL]},pxMonC={},PXFUR={bat:1,spider:1,ghoul:1,shade:1,golem:1,horror:1};
// облик конкретного монстра: ступень глубины (металл), косметика по зерну, элита (рога + цвет глаз), легенда (корона), пришелец (фиолетовые глаза)
const pxTier=f=>f<=3?0:f<=6?1:f<=9?2:3;
function monV(m){if(!m||!PXMON[m.id])return 0;return[pxTier(m.f||S.floor||1),m.vs||0,m.elite?AFX.findIndex(a=>a[0]===m.elite):-1,m.legend?1:0,m.deep?1:0].join('.')}
function pxMonGrid(id,vs){const key=id+'|'+vs;if(pxMonC[key])return pxMonC[key];const q=String(vs||'0.0.-1.0.0').split('.').map(Number),v={t:q[0]||0,s:q[1]||0,el:q[2]===undefined?-1:q[2],lg:q[3]||0,dp:q[4]||0};
  const[f,palF]=PXMON[id],pal=palF(v),g=f(pxGrid,v),ramps={};for(const k in pal)if(Array.isArray(pal[k]))ramps[k]=pal[k];
  pxShade(g,ramps);for(let j=0;j<g.a.length;j++){const x=g.a[j];if(x&&pal[x]!==undefined)g.a[j]=Array.isArray(pal[x])?pal[x][1]:pal[x]}pxOut(g);return pxMonC[key]=g}
// рисует в 100×100 единицах текущей трансформации, но по целым пикселям экрана — без размытия
function pxMon(c,id,vs){const g=pxMonGrid(id,vs),m=c.getTransform(),u=100/g.w;c.save();c.setTransform(1,0,0,1,0,0);
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(m.e+m.a*50,m.f+m.d*95.5,m.a*u*8,m.d*u*1.6,0,0,7);c.fill();
  const oy=98.5-g.h*u,X=x=>Math.round(m.e+m.a*x*u),Y=y=>Math.round(m.f+m.d*(oy+y*u));
  for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){const v=g.a[y*g.w+x];if(v){c.fillStyle=v;c.fillRect(X(x),Y(y),X(x+1)-X(x),Y(y+1)-Y(y))}}c.restore()}
function pxDraw(c,h,back){const {B,O}=pxBuild(h,back);const items={weapon:h.weapon,shield:h.shield,helmet:h.helmet,armor:h.armor,boots:h.boots};const {out,glow}=pxOutline(B,O,items);
  const Wd=c.canvas.width;c.save();c.setTransform(1,0,0,1,0,0);const cell=Wd*.0198,ox=(Wd-PXW*cell)/2,oy=Wd*.985-PXH*cell;
  c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(Wd/2,oy+46*cell,cell*8,cell*1.6,0,0,7);c.fill();
  const X=x=>Math.round(ox+x*cell),Y=y=>Math.round(oy+y*cell);
  c.globalAlpha=.45;for(let y=0;y<PXH;y++)for(let x=0;x<PXW;x++){const g=glow[y*PXW+x];if(g){c.fillStyle=g;c.fillRect(X(x),Y(y),X(x+1)-X(x),Y(y+1)-Y(y))}}c.globalAlpha=1;
  for(let y=0;y<PXH;y++){let x=0;while(x<PXW){const col=out[y*PXW+x];if(!col){x++;continue}let e=x+1;while(e<PXW&&out[y*PXW+e]===col)e++;c.fillStyle=col;c.fillRect(X(x),Y(y),X(e)-X(x),Y(y+1)-Y(y));x=e}}
  c.restore()}

