// ---------- пиксельные плитки: сетка 25×25, узор задаётся номером варианта ----------
function tRnd(s){let x=((s+1)*2654435761)>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296}}
function pxMix(a,b,k){const A=parseInt(a.slice(1),16),C=parseInt(b.slice(1),16),f=s=>Math.round(((A>>s)&255)*(1-k)+((C>>s)&255)*k).toString(16).padStart(2,'0');return'#'+f(16)+f(8)+f(0)}
function pxBlit(c,g){const m=c.getTransform(),u=100/g.w;c.save();c.setTransform(1,0,0,1,0,0);const X=x=>Math.round(m.e+m.a*x*u),Y=y=>Math.round(m.f+m.d*y*u);
  for(let y=0;y<g.h;y++)for(let x=0;x<g.w;x++){const v=g.a[y*g.w+x];if(v){c.fillStyle=v;c.fillRect(X(x),Y(y),X(x+1)-X(x),Y(y+1)-Y(y))}}c.restore()}
// плита: заливка, свет сверху-слева, тень снизу-справа, крапины и сколы по углам
function pxSlab(g,r,x,y,w,h,tone,mort){const hi=pxMix(tone,'#fff0d8',.13),lo=pxMix(tone,'#000000',.28);
  g.r(x,y,w,h,tone);g.r(x,y,w,1,hi);g.r(x,y,1,h,hi);g.r(x,y+h-1,w,1,lo);g.r(x+w-1,y,1,h,lo);
  const n=Math.round(w*h/30);for(let i=0;i<n;i++)g.p(x+1+r()*(w-2),y+1+r()*(h-2),r()<.6?pxMix(tone,'#000000',.16):pxMix(tone,'#fff0d8',.08));
  if(r()<.35)g.p(x+(r()<.5?0:w-1),y+(r()<.5?0:h-1),mort)}
// общая стена: тёмный верх, светлый ободок там, где рядом пол, лицевая сторона (рисует face) если пол снизу
function pxWallBase(g,v,m,P,r,face){const top=m&1?12:25;g.r(0,0,25,top,P.cap);
  for(let i=0;i<7;i++){const x=r()*23,y=r()*Math.max(1,top-2);g.r(x,y,2+r()*3,1+r()*2,r()<.5?P.cap2:pxMix(P.cap,'#000000',.22))}
  if(m&2)g.r(0,0,25,1,P.rim);if(m&4)g.r(24,0,1,top,P.rim);if(m&8)g.r(0,0,1,top,P.rim);
  if(m&1){g.r(0,11,25,1,P.rim);face();g.r(0,24,25,1,P.base)}}
const PXT={
  flag:{
    floor(g,v,P,sd=0){const r=tRnd(sd*1013+v*97+11),L=[[[0,0,12,12],[12,0,13,12],[0,12,12,13],[12,12,13,13]],[[0,0,25,12],[0,12,12,13],[12,12,13,13]],[[0,0,12,25],[12,0,13,12],[12,12,13,13]],[[0,0,25,25]],[[0,0,13,12],[13,0,12,12],[0,12,25,13]],[[0,0,12,12],[12,0,13,25],[0,12,12,13]]][v%6];
      g.r(0,0,25,25,P.mort);L.forEach(([x,y,w,h])=>pxSlab(g,r,x+1,y+1,w-1,h-1,P.fl[Math.floor(r()*P.fl.length)],P.mort));
      const s=v>>3;// редкие: трещина, щебень, стёртая середина, высеченный знак
      if(s===1){let x=4+r()*16,y=3+r()*6;for(let i=0;i<9;i++){g.p(x,y,P.mort);x+=r()<.5?1:r()<.5?-1:0;y+=1}}
      if(s===2){for(let i=0;i<3;i++){const x=3+r()*18,y=4+r()*16;g.r(x,y,2,1,P.peb);g.p(x+1,y+1,P.mort)}}
      if(s===3){g.e(12,12,5,3,pxMix(P.fl[0],'#fff0d8',.06))}
      if(s===4){const k=pxMix(P.fl[1],'#000000',.25);g.l(9,8,15,8,k);g.l(12,8,12,16,k);g.l(9,16,15,16,k)}},
    wall(g,v,m,P){const r=tRnd(v*131+7),face=m&1,top=face?12:25;
      g.r(0,0,25,top,P.cap);
      // верх кладки: неровные пятна чуть светлее и темнее, без полос
      for(let i=0;i<7;i++){const x=r()*23,y=r()*Math.max(1,top-2);g.r(x,y,2+r()*3,1+r()*2,r()<.5?P.cap2:pxMix(P.cap,'#000000',.22))}
      if(m&2)g.r(0,0,25,1,P.rim);if(m&4)g.r(24,0,1,top,P.rim);if(m&8)g.r(0,0,1,top,P.rim);
      if(!face)return;
      // кромка и лицевая кладка: три ряда крупных кирпичей вразбежку
      g.r(0,11,25,1,P.rim);
      for(let c=0;c<3;c++){const y=12+c*4,o=(c+v)%2?4:0;g.r(0,y,25,1,P.mort2);
        for(let x=-o;x<25;x+=8){const t=P.br[Math.floor(r()*P.br.length)];g.r(x+1,y+1,7,3,t);g.r(x+1,y+1,7,1,pxMix(t,'#fff0d8',.16));g.r(x+1,y+3,7,1,pxMix(t,'#000000',.18));g.r(x,y+1,1,3,P.mort2)}}
      g.r(0,12,25,1,P.lipS);g.r(0,24,25,1,P.base);
      if(v%3===1){let x=6+r()*12;for(let y=13;y<24;y++){g.p(x,y,P.mort2);x+=r()<.5?1:-1}}
      if(v%3===2){const k='#a49a90',sd=r()<.5;[[1,13],[2,14],[3,15],[1,15],[2,16],[4,13],[3,14],[5,13],[1,17]].forEach(([x,y])=>g.p(sd?x:24-x,y,k))}
      if(v===5){g.r(10,14,5,6,P.base);g.r(11,15,3,4,pxMix(P.base,'#000000',.5));g.p(12,17,'#e8dcc4');g.p(11,17,'#e8dcc4');g.p(13,17,'#e8dcc4')}}
  },
  cobble:{ // затопленные пещеры: мокрые валуны, лужи; в стенах кристаллы
    floor(g,v,P,sd=0){const r=tRnd(sd*1013+v*89+5);g.r(0,0,25,25,P.mort);
      const C=[[6,6],[18,5],[5,18],[17,17],[12,12]];C.forEach(([x,y],i)=>{if(i===4&&r()<.5)return;const rx=4+r()*2.5,ry=3.5+r()*2,t=P.fl[Math.floor(r()*P.fl.length)];
        g.e(x+r()*2-1,y+r()*2-1,rx,ry,pxMix(t,'#000000',.3));g.e(x+r()*2-1-.5,y-.8,rx-.8,ry-.8,t);g.r(x-2,y-ry+.5,2+r()*2,1,pxMix(t,'#d8fff8',.18))});
      for(let i=0;i<4;i++)g.p(r()*25,r()*25,pxMix(P.acc,'#ffffff',.3)+'');
      const s=v>>3;if(s===1||s===2){const x=8+r()*8,y=9+r()*7;g.e(x,y,6,3,'#0c262c');g.e(x,y,5,2,'#123a42');g.r(x-3,y-1,3,1,pxMix(P.acc,'#ffffff',.2));g.p(x+2,y+1,P.acc)}
      if(s===3){[[6,8],[16,14],[10,19]].forEach(([x,y])=>{g.p(x,y,P.acc);g.p(x,y-1,pxMix(P.acc,'#ffffff',.5))})}},
    wall(g,v,m,P){const r=tRnd(v*131+3);pxWallBase(g,v,m,P,r,()=>{
      g.r(0,12,25,12,P.br[1]);for(let i=0;i<6;i++){const x=r()*25,y=13+r()*8,t=P.br[Math.floor(r()*3)];g.e(x,y,3+r()*2,2+r(),pxMix(t,'#000000',.25));g.e(x-.5,y-.5,2.5+r()*2,1.5+r(),t);g.r(x-1,y-2,2,1,pxMix(t,'#d8fff8',.2))}
      g.r(0,12,25,1,P.lipS);
      if(v%3===1){const x0=4+r()*15;[[0,0,6],[3,1,4],[-3,2,4]].forEach(([dx,dy,hh])=>{const x=x0+dx;g.l(x,23-dy,x+1,23-dy-hh,pxMix(P.acc,'#003030',.35),2);g.l(x+1,23-dy,x+1,23-dy-hh+1,P.acc);g.p(x+1,23-dy-hh,'#e8fffc')})}})}
  },
  mud:{ // гнилые топи: грязь, кочки с травой, лужи; стены — земляной откос с корнями
    floor(g,v,P,sd=0){const r=tRnd(sd*1013+v*83+9),t0=P.fl[0];g.r(0,0,25,25,t0);
      for(let i=0;i<40;i++)g.p(r()*25,r()*25,r()<.5?pxMix(t0,'#000000',.15):pxMix(t0,'#e8ffb0',.07));
      for(let i=0;i<3;i++){const x=r()*25,y=r()*25;g.e(x,y,3+r()*3,1.5+r(),pxMix(t0,'#000000',.22))}
      for(let i=0;i<3;i++){const x=2+r()*21,y=5+r()*18,k=pxMix('#6a8a2a','#c4e85a',r()*.5);g.p(x,y,k);g.p(x-1,y-1,k);g.p(x+1,y-2,k);g.p(x,y-1,pxMix(k,'#000000',.2))}
      const s=v>>3;if(s===1||s===2){const x=9+r()*7,y=10+r()*6;g.e(x,y,6,3,'#1a2410');g.e(x,y,5,2,'#24331a');g.r(x-2,y-1,3,1,pxMix(P.acc,'#24331a',.45));g.p(x+2,y+1,pxMix(P.acc,'#24331a',.3))}
      if(s===3){const x=6+r()*13,y=8+r()*10;g.r(x,y,1,3,'#d8d0b0');g.r(x-1,y-1,3,1,'#a03a2a');g.p(x,y-1,'#c85a3a')}
      if(s===4){for(let i=0;i<5;i++){const x=4+r()*17,y=4+r()*17;g.p(x,y,pxMix(P.acc,'#ffffff',.2))}}},
    wall(g,v,m,P){const r=tRnd(v*131+5);pxWallBase(g,v,m,P,r,()=>{
      for(let y=12;y<24;y++)g.r(0,y,25,1,P.br[((y-12)/3|0)%3]);
      for(let i=0;i<10;i++)g.p(r()*25,13+r()*10,pxMix(P.br[0],'#000000',.3));
      g.r(0,12,25,1,'#3e5a1e');for(let x=0;x<25;x++)if(r()<.4)g.p(x,13,'#2e4a16');
      for(let i=0;i<3+(v%3);i++){let x=1+r()*23,len=4+r()*7;for(let y=13;y<13+len&&y<23;y++){g.p(x,y,'#5a3e22');if(r()<.25)x+=r()<.5?1:-1}g.p(x,13+len>22?22:13+len,'#7a5a32')}})}
  },
  basalt:{ // огненные недра: базальтовые плиты, в щелях тлеет лава; стены — столбы базальта
    floor(g,v,P,sd=0){const r=tRnd(sd*1013+v*79+13),glow=v%4===0||v>>3===1;g.r(0,0,25,25,P.mort);
      const cx=11+r()*3,cy=11+r()*3,Q=[[[0,0],[13+r()*4,0],[cx,cy],[0,10+r()*4]],[[14,0],[25,0],[25,12],[cx,cy]],[[0,12],[cx,cy],[12,25],[0,25]],[[cx,cy],[25,13],[25,25],[13,25]]];
      Q.forEach(q=>{const t=P.fl[Math.floor(r()*P.fl.length)];const c=q.reduce((a,p)=>[a[0]+p[0]/q.length,a[1]+p[1]/q.length],[0,0]);g.poly(q.map(([x,y])=>[x+(c[0]-x)*.1,y+(c[1]-y)*.1]),t);
        g.poly(q.map(([x,y])=>[x+(c[0]-x)*.25,y+(c[1]-y)*.25-1]),pxMix(t,'#ffd0b0',.06));for(let i=0;i<3;i++)g.p(c[0]+r()*6-3,c[1]+r()*6-3,pxMix(t,'#000000',.25))});
      if(glow){for(let k=0;k<1+(v&1);k++){let x=3+r()*19,y=2+r()*4,dx=r()<.5?1:-1;const P2=[];for(let i=0;i<18+r()*12&&y<23;i++){P2.push([x,y]);if(r()<.55)y++;else x+=dx;if(r()<.2)dx=-dx;x=Math.max(1,Math.min(23,x))}
        P2.forEach(([x,y])=>{g.p(x+1,y,'#3a120a');g.p(x,y+1,'#3a120a')});P2.forEach(([x,y],i)=>g.p(x,y,i%4===2?'#ffc050':'#e0581a'))}}
      if(v>>3===2){g.p(6+r()*12,6+r()*12,'#ff8a3d');g.p(6+r()*12,6+r()*12,'#ffcf6a')}},
    wall(g,v,m,P){const r=tRnd(v*131+9);pxWallBase(g,v,m,P,r,()=>{
      for(let x=0,i=0;x<25;x+=5,i++){const t=P.br[(i+v)%3],hh=r()<.5?1:0;g.r(x,12+hh,5,12-hh,t);g.r(x,12+hh,1,12-hh,pxMix(t,'#ffd0b0',.15));g.r(x+4,12+hh,1,12-hh,pxMix(t,'#000000',.35));g.r(x,12+hh,5,1,pxMix(t,'#ffd0b0',.22))}
      if(v%3===1){let x=5+r()*14;for(let y=13;y<24;y++){g.p(x,y,'#ff7a2a');if(r()<.4)x+=r()<.5?1:-1}}})}
  },
  grass:{ // тихая долина: трава с цветами; препятствия — деревья и валуны
    floor(g,v,P,sd=0){const r=tRnd(sd*1013+v*71+17),t0=P.fl[0];g.r(0,0,25,25,t0);
      for(let i=0;i<55;i++)g.p(r()*25,r()*25,r()<.5?pxMix(t0,'#0a2008',.18):pxMix(t0,'#d8ff9a',.1));
      for(let i=0;i<5;i++){const x=1+r()*23,y=3+r()*21,k=pxMix(t0,'#c8f080',.3);g.p(x,y,k);g.p(x-1,y-1,k);g.p(x+1,y-1,k);g.p(x,y+1,pxMix(t0,'#0a2008',.25))}
      const s=v>>3;if(s>=1&&s<=3){const fc=['#f4f0e8','#ffd84a','#c890ff'][s-1];for(let i=0;i<3;i++){const x=3+r()*19,y=3+r()*19;g.p(x,y,fc);g.p(x,y+1,'#3a6a22')}}
      if(s===4){const x=8+r()*8,y=8+r()*8;g.e(x,y,4,2.5,'#7a6a4a');g.e(x,y-.5,3,1.5,'#8e7e5a')}},
    wall(G0,v,m,P){const r=tRnd(v*61+23);PXT.grass.floor(G0,v%8,P);G0.e(12.5,22,8,2,pxMix(P.fl[0],'#000000',.35));const g=pxGrid(25,25),T=(x,y,rx,ry,c)=>g.e(x,y,rx,ry,c);
      if(v%3<2){g.r(11,15,3,8,'#5a3a22');g.r(11,15,1,8,'#7a5432');
        const k=['#1c4218','#2a5c22','#3e7a2e','#62a040'];[[12.5,11,9,7,0],[12.5,9.5,8,6,1],[11,8,6,4.5,2],[10,6.5,3,2,3]].forEach(([x,y,rx,ry,i])=>T(x+(v%2),y,rx,ry,k[i]));
        for(let i=0;i<6;i++)g.p(5+r()*15,6+r()*9,'#1c4218');if(v===4)[[8,10],[15,8],[13,12]].forEach(([x,y])=>g.p(x,y,'#d83a2a'))}
      else{g.e(12.5,16,9,6.5,'#4a4a46');g.e(12,15,8,5.5,'#76766e');g.e(10,13,5,3,'#9a9a90');g.e(14,11,5,2,'#5e8a36');g.r(8,19,9,1,'#3a3a36')}
      pxOut(g);g.a.forEach((c,i)=>{if(c)G0.a[i]=c})}
  }
};
function pxPal(){const fl=B.fl,[a,b]=B.wl,mud=B.style==='mud';return{fl:fl.map(c=>mud?pxMix(c,'#6e6040',.45):pxMix(c,'#7a6a5a',.12)),mort:B.g,peb:pxMix(fl[2],'#fff0d8',.2),
  cap:mud?pxMix(B.g,'#000000',.2):pxMix(B.g,b,.35),cap2:mud?pxMix(B.g,'#203a10',.3):pxMix(B.g,b,.45),rim:pxMix(b,B.wt,.35),lipS:pxMix(B.g,'#000000',.3),mort2:pxMix(B.g,b,.2),br:[a,pxMix(a,b,.4),pxMix(a,B.wt,.3)],base:pxMix(B.g,'#000000',.4),acc:B.acc}}
const heroSig=()=>{const h=S&&S.hero;return h?SLOTS.map(([k])=>{const i=h[k];return i?[i.type,i.t,i.r,i.v,i.nm,i.m,i.s,i.sf].join('.'):'-'}).join('|'):'0'};
const ART={
  floor(c,v){const g=pxGrid(25,25);PXT[B.style].floor(g,v&63,pxPal(),v>>6);return pxBlit(c,g)},
  wall(c,v){const g=pxGrid(25,25);PXT[B.style].wall(g,v>>4,v&15,pxPal());return pxBlit(c,g)},
  relic(c,v){shadow(c);c.save();c.translate(0,-4);relicDraw(c,RELICS[v][0]);c.restore()},
};
for(const id in PXMON)ART[id]=(c,v)=>pxMon(c,id,v);
