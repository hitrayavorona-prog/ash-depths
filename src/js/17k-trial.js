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
function fpStart(){if(!S||fpOn)return;save();fpOn=true;
  S={mode:'home',hero:newHero(),home:newHome()};fpHero();startRaid();S.dun='crypt';enterFloor(1);fpRoom();H_().hp=maxHp();H_().potions=0;
  ['#load','#dlg','#title'].forEach(s=>{const e=$(s);if(e)e.hidden=true});LOG=[];$('#msg').textContent='';hud();mfBtn();fpUi();clearInterval(fpT);
  fpT=setInterval(()=>{if(!fpOn)return;S.torch=100;const o=S.obj.find(o=>o&&o.k==='mon'&&o.m.dummy);if(o&&o.m.hp<o.m.max/2)o.m.hp=o.m.max},500)}
function fpExit(){location.reload()}
function fpUi(){let b=$('#fpB');if(!b){b=document.createElement('div');b.id='fpB';b.innerHTML=`<b>${Lx('Герой')}</b>${FP_LOOKS.map((_,i)=>`<button data-l="${i}">${i+1}</button>`).join('')}<button data-l="x">${Lx('Выйти')}</button>`;
  b.onclick=e=>{const t=e.target.closest('button');if(!t)return;if(t.dataset.l==='x')return fpExit();fpPick(+t.dataset.l)};$('#view').append(b)}b.hidden=false;fpPick(0)}
function fpPick(i){fpLook(FP_LOOKS[i]);document.querySelectorAll('#fpB button').forEach(b=>b.classList.toggle('on',b.dataset.l===String(i)))}
// облик героя пробы — готовые картинки по сторонам (s вниз, n вверх, e вправо, w влево). Пока картинок нет, рисуется обычный герой.
// Один пиксель рисунка — целое число пикселей экрана: без размытия и дрожания.
let fpPic=null,fpDir='s',fpLx=0,fpLy=0;
function fpLook(map){fpPic=null;const P={},L=Object.entries(map||{});let k=L.length;L.forEach(([d,u])=>{const i=new Image();i.onload=()=>{P[d]=i;if(!--k)fpPic=P};i.src=u})}
const fpSide=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?(dx<0?'w':'e'):(dy<0?'n':'s');
function fpHeroDraw(X,Y){if(!fpPic)return false;const dx=S.hx-fpLx,dy=S.hy-fpLy,a=FX.find(f=>f.k==='hsw');fpLx=S.hx;fpLy=S.hy;
  if(a)fpDir=fpSide(a.dx,a.dy);else if(Math.hypot(dx,dy)>.004&&Math.hypot(dx,dy)<1)fpDir=fpSide(dx,dy);
  const im=fpPic[fpDir]||fpPic.s,u=Math.max(1,Math.round(CS*.0213*dpr))/dpr,w=im.width*u,h=im.height*u,cx=X+CS/2,by=Y+CS*.96,q=v=>Math.round(v*dpr)/dpr;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(cx,by-u,CS*.3,CS*.08,0,0,7);ctx.fill();ctx.imageSmoothingEnabled=false;ctx.drawImage(im,q(cx-w/2),q(by-h+u*2),w,h);ctx.restore();return true}
