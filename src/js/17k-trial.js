/* ---------- «Проба боя» (6а, решение владельца 2026-12-24): комната, герой с мечом, манекен ---------- */
// Настоящая игра не меняется: перед пробой она сохраняется, во время пробы save() молчит, а выход перезагружает страницу — игра поднимается из сохранения.
// Герой, снаряжение и комната всегда одинаковые, чтобы сравнивать только ощущение боя.
const FP_X0=6,FP_X1=14,FP_Y0=6,FP_Y1=16,FP_COL=[[8,11],[12,11]];let fpT=0;
function fpHero(){const h=H_(),L=10,mk=(ty,v)=>{const it=makeItem(ty,3,0,v,3);if(ty!=='w')it.mt='p';it.s=7;return it};
  Object.assign(h,{lvl:L,str:5+(L-1)*ST_UP,agi:5+(L-1)*ST_UP,int:5+(L-1)*ST_UP,vit:5+(L-1)*ST_UP});S.home.lvShown=L;
  h.weapon=mk('w',0);h.armor=mk('a',0);h.helmet=mk('h',0);h.boots=mk('b',2);h.shield=null}
function fpRoom(){for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0;S.t[i]=x>=FP_X0&&x<=FP_X1&&y>=FP_Y0&&y<=FP_Y1?0:1;S.obj[i]=null;S.seen[i]=2;if(S.dec)S.dec[i]=0}
  FP_COL.forEach(([x,y])=>S.t[y*W+x]=1);
  walking=null;stopMove();S.px=10;S.py=13;S.hx=10.5;S.hy=13.5;S.face=1;S.ex=S.ey=S.ox=S.oy=-5;S.mood=0;S.known=0;S.torch=100;S.chasers=[];S.ret=[];
  const m=mkMon(MON.find(q=>q.id==='dknight'),1);Object.assign(m,{sk:'tdum',name:Lx('Манекен'),dummy:1,coward:false,xp:0,gold:0,elite:null,deep:0,max:9999,hp:9999});S.obj[10*W+10]={k:'mon',m};ax=S.px;ay=S.py;snap=true}
function fpStart(){if(!S||fpOn)return;save();try{fpReal=JSON.parse(JSON.stringify(S))}catch(e){fpReal=null}fpOn=true;
  S={mode:'home',hero:newHero(),home:newHome()};fpHero();startRaid();S.dun='crypt';enterFloor(1);fpRoom();H_().hp=maxHp();H_().potions=0;
  ['#load','#dlg','#title'].forEach(s=>{const e=$(s);if(e)e.hidden=true});LOG=[];$('#msg').textContent='';hud();mfBtn();fpUi();clearInterval(fpT);
  fpT=setInterval(()=>{if(!fpOn)return;S.torch=100;const o=S.obj.find(o=>o&&o.k==='mon'&&o.m.dummy);if(o&&o.m.hp<o.m.max/2)o.m.hp=o.m.max},500)}
function fpExit(){location.reload()}
function fpUi(){let b=$('#fpB');if(!b){b=document.createElement('div');b.id='fpB';b.innerHTML=`<b>${Lx('Проба боя')}</b><button data-l="x">${Lx('Выйти')}</button>`;
  b.onclick=e=>{if(e.target.closest('button'))fpExit()};$('#view').append(b)}b.hidden=false;fpLoad()}
/* ---------- живой герой пробы: восемь сторон, шаги по пройденному пути, дыхание в покое ---------- */
// Правила боя и скорость героя здесь не меняются — только то, как он нарисован.
// Листы FP_HERO: строки — стороны по кругу (В, ЮВ, Ю, ЮЗ, З, СЗ, С, СВ), столбцы — кадры. У всех кадров одна опора (px, py): герой не прыгает при смене стороны и кадра.
// Один пиксель рисунка — целое число пикселей экрана: без размытия и дрожания.
const FP_TURN=.045,FP_IN=.07,FP_OUT=.16,FP_BREATH=3.4,FP_RUN_ON=1.75,FP_RUN_OFF=1.45;
let fpImg=null;const fpA={d:2,td:2,tt:FP_TURN,ph:0,amt:0,run:0,rb:0,it:0,vx:0,vy:0,lx:0,ly:0,lt:0};
function fpLoad(){if(fpImg!==null)return;fpImg=false;const P={},L=['idle','walk','run'].filter(a=>FP_HERO[a]);let k=L.length;L.forEach(a=>{const i=new Image();i.onload=()=>{P[a]=i;if(!--k)fpImg=P};i.src=FP_HERO[a].src})}
function fpDbg(){return Object.assign({ok:!!fpImg},fpA)}
function fpHeroDraw(X,Y){if(!fpImg){fpLoad();return false}
  const A=fpA,H=FP_HERO,now=performance.now(),dt=Math.min(.05,Math.max(.001,(now-A.lt)/1000));A.lt=now;
  let dx=S.hx-A.lx,dy=S.hy-A.ly,ds=Math.hypot(dx,dy);A.lx=S.hx;A.ly=S.hy;if(ds>.6)dx=dy=ds=0; /* героя перенесли — это не шаг */
  const k=Math.min(1,dt*20);A.vx+=(dx/dt-A.vx)*k;A.vy+=(dy/dt-A.vy)*k;const v=Math.hypot(A.vx,A.vy),mov=ds>1e-4;
  // куда смотреть: при ударе — на цель, в движении — по ходу. На границе двух сторон сторона меняется с запасом 8°, чтобы не дрожала
  const sw=FX.find(f=>f.k==='hsw'&&now>=f.t0&&now-f.t0<260),ang=sw?Math.atan2(sw.dy,sw.dx):mov&&v>.25?Math.atan2(A.vy,A.vx):null;
  if(ang!==null){const c=A.td*Math.PI/4,df=Math.atan2(Math.sin(ang-c),Math.cos(ang-c));if(sw||Math.abs(df)>Math.PI/8+.14)A.td=Math.round(ang/(Math.PI/4))&7}
  // поворот идёт через соседние стороны, по одной за 45 мс: первый кадр поворота — сразу, разворот назад — 0,18 с. Сам герой при этом уже идёт куда велено
  if(A.d!==A.td){A.tt+=dt;while(A.tt>=FP_TURN&&A.d!==A.td){A.tt-=FP_TURN;A.d=(A.d+(((A.td-A.d+8)&7)<=4?1:7))&7}}else A.tt=FP_TURN;
  // шаги считаются от пройденного пути, а не от времени: ноги не скользят, на малой скорости шаг реже
  if(H.run){if(v>FP_RUN_ON)A.run=1;else if(v<FP_RUN_OFF)A.run=0;A.rb+=Math.sign(A.run-A.rb)*Math.min(Math.abs(A.run-A.rb),dt/.12)}
  A.ph=(A.ph+ds/(H.walk.len+(H.run?(H.run.len-H.walk.len)*A.rb:0)))%1;
  A.amt=mov?Math.min(1,A.amt+dt/FP_IN):Math.max(0,A.amt-dt/FP_OUT);A.it+=dt;
  const u=Math.max(1,Math.round(CS*.0213*dpr))/dpr,q=z=>Math.round(z*dpr)/dpr,x0=q(X+CS/2-H.px*u),y0=q(Y+CS*.96-H.py*u),w=H.cw*u,h=H.ch*u;
  const put=(a,f,al)=>{if(al<=.01)return;ctx.globalAlpha=Math.min(1,al);ctx.drawImage(fpImg[a],f*H.cw,A.d*H.ch,H.cw,H.ch,x0,y0,w,h)},fr=a=>(((A.ph+(H[a].off||0))%1)*H[a].n)|0;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.96-u,CS*.3,CS*.08,0,0,7);ctx.fill();ctx.imageSmoothingEnabled=false;
  // покой: кадры дыхания плавно перетекают один в другой; ходьба проявляется поверх за 0,07 с и уходит за 0,16 с
  if(A.amt<1){const n=H.idle.n,p=(A.it/FP_BREATH%1)*n,i=p|0,f=p-i,e=f<.35?0:(f-.35)/.65;put('idle',i,1);put('idle',(i+1)%n,e*e*(3-2*e))}
  if(A.amt>0){if(A.rb<1)put('walk',fr('walk'),A.amt);if(A.rb>0)put('run',fr('run'),A.amt*A.rb)}
  ctx.restore();return true}
