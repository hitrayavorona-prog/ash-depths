/* ---------- events ---------- */
let drag=null,holdDir=null,holdT=0;const joy=$('#joy');
const HSPD=2.4,HR=.3,KEYD={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0],'ц':[0,-1],'ы':[0,1],'ф':[-1,0],'в':[1,0]},keys={},mv={x:0,y:0};let bumpT=0,dmap=null,dkey=-1,dmapT=0;
/* бой и предметы (владелец 2026-12-21, вместе с ChatGPT): в бою ходьба не открывает окон. Сундук, запертый сундук, алтарь, жаровня, лестницы
   и край круга Стража — преграда и для героя, и для врага (враг сквозь них и раньше не ходил): герой скользит вдоль, как вдоль стены, и не может
   сквозь сундук в коридоре уйти от погони. Действие — только коротким нажатием на предмет (путь по нажатию ведёт прямо в него).
   Бой длится ещё 3 с после погони: враг на миг потерял героя — окно под ногами всё равно не откроется. */
const CMB_TAIL=3000,CMB_FURN={lchest:1,altar:1} /* в бою преграда — только предметы с окном; сундук, жаровня, добыча — берутся ходьбой (владелец 2026-12-22) */,TAP_MS=350;let cmbT=0,cmbM=null,noAsk=null,hintT=0;
function inCombat(){if(!S||S.surf||!inRaid())return false;if(fightOn()){cmbT=performance.now();return true}return performance.now()-cmbT<CMB_TAIL&&cmbNear()}
/* хвост боя — только если рядом видимый враг, который может вступить в бой; вокруг пусто — бой кончился сразу (владелец 2026-12-22, жалоба Тимура «лагает») */
function cmbNear(){if(!S.seen||!S.obj||!(S.px>=0))return false;const R=5;for(let dy=-R;dy<=R;dy++)for(let dx=-R;dx<=R;dx++){const X=S.px+dx,Y=S.py+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const n=Y*W+X,o=S.obj[n];if(o&&o.k==='mon'&&S.seen[n]===2&&!o.m.dummy&&!o.m.boss&&o.m.id!=='deer')return true}return false}
function cmbNow(){const t=performance.now();if(!cmbM||t-cmbM.t>30)cmbM={t,c:inCombat()};return cmbM.c}
const isStairs=n=>S.ex>=0&&n===S.ey*W+S.ex,isExitUp=n=>S.ox>=0&&n===S.oy*W+S.ox;
// край круга закрыт: в бою и после «Назад» (пока герой не отошёл от круга на 2 клетки). Нажатие внутрь круга (путь с целью в круге) — проходит к окну
const arNoAsk=()=>!!(noAsk&&noAsk.ar&&noAsk.t===S.t);
function arNear2(){for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=S.px+dx,Y=S.py+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&arIn(Y*W+X))return true}return false}
// клетка n — преграда для героя сейчас? goal — цель пути по нажатию (-1 — нет)
function cmbWall(n,goal){if(!S||S.surf||!inRaid())return false;const c=cmbNow();
  if((c||arNoAsk())&&!S.arena&&MF()&&arMap()&&arIn(n)&&!arHero()&&!(goal>=0&&arIn(goal)))return true;
  if(!c||n===goal)return false;
  /* лестница и выход наверх — пол (владелец 2026-12-21): в бою по ним проходят без окна (objQuiet), уйти — нажатием; мешают только сундуки и алтари */
  const o=S.obj[n];return !!(o&&CMB_FURN[o.k])}
const tGoal=()=>tpath&&tpath.goal!==undefined?tpath.goal:-1;
function solidAt(X,Y){if(X<0||Y<0||X>=W||Y>=H)return 2;const n=Y*W+X;if(S.t[n])return 2;if(X===S.px&&Y===S.py)return 0;const o=S.obj[n];return o&&(o.k==='mon'&&!o.m.duel||roadSolid(o))||cmbWall(n,tGoal())?1:0}
// упёрся в лестницу в бою — короткая подсказка над героем, не окно (не чаще раза в 8 с)
function cmbHint(n){if(!cmbNow())return;const t=performance.now();if(t<hintT)return;
  const s=isStairs(n)&&!(S.sealed&&arOn())?Lx('Нажми, чтобы спуститься'):isExitUp(n)?Lx('Нажми, чтобы подняться'):'';if(!s)return;hintT=t+8000;floatTxt(s,'#9fd0ff')}
// окно предмета под ногами: в бою — только если герой пришёл сюда по нажатию; вне боя — не повторять, пока не отошёл на 2 клетки
function objQuiet(n){const dl=tGoal()===n;if(dl)return false;if(cmbNow())return true;return !!(noAsk&&!noAsk.ar&&noAsk.n===n&&noAsk.t===S.t)}
function objAsked(n){noAsk={n,t:S.t}}
function noAskTick(){if(!noAsk)return;if(noAsk.t!==S.t){noAsk=null;return}if(noAsk.ar){if(!arNear2())noAsk=null;return}
  const x=noAsk.n%W,y=(noAsk.n/W)|0;if(Math.max(Math.abs(x-S.px),Math.abs(y-S.py))>=2)noAsk=null}
// нажатие на клетку, где стоишь: окно её предмета (лестница, выход, алтарь, запертый сундук)
function ownTap(n){const o=S.obj[n];
  if(isStairs(n)){if(!(S.sealed&&arOn()))askExit();return true}
  if(isExitUp(n)){askOut();return true}
  if(o&&o.k==='altar'){altarMenu(o);return true}
  if(o&&o.k==='lchest'){lockMenu(n);return true}
  return false}
function hitAt(x,y){const x0=Math.floor(x-HR),x1=Math.floor(x+HR),y0=Math.floor(y-HR),y1=Math.floor(y+HR);let r=-1;
  for(let Y=y0;Y<=y1;Y++)for(let X=x0;X<=x1;X++){const k=solidAt(X,Y);if(!k)continue;const cx=Math.max(X,Math.min(x,X+1)),cy=Math.max(Y,Math.min(y,Y+1));if((cx-x)**2+(cy-y)**2<HR*HR){if(k===2)return -2;r=Y*W+X}}
  return r}
let tpath=null,tst=0,tlast=0,farGoal=null,grab0=0,grabSay=0;
function tapPath(n,thru){const P=S.py*W+S.px;if(n===P||S.t[n]||!S.seen[n])return null;const PASS={food:1,potion:1,gold:1,loot:1};
  const ok=i=>!S.t[i]&&S.seen[i]&&(i===n||!S.obj[i]||PASS[S.obj[i].k]||thru&&S.obj[i].k==='mon'&&S.seen[i]===2||S.obj[i].k==='trap'&&!S.obj[i].found)&&(i===n||!cmbWall(i,n)),/* скрытая ловушка — не преграда (иначе путь её выдаёт); замеченную обходим */prev=new Int32Array(W*H).fill(-1);prev[P]=P;const q=[P];
  for(let k=0;k<q.length;k++){const c=q[k];if(c===n)break;const x=c%W,y=(c/W)|0;for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const m=Y*W+X;if(prev[m]>=0||!ok(m))continue;prev[m]=c;q.push(m)}}
  if(prev[n]<0)return null;const path=[];for(let c=n;c!==P;c=prev[c])path.push(c);return path.reverse()}
// прямой проход от точки до точки: герой (радиус HR) нигде не задевает стену и закрытые клетки — тогда путь можно спрямить
function clearLine(x0,y0,x1,y1,goal){const PASS={food:1,potion:1,gold:1,loot:1},d=Math.hypot(x1-x0,y1-y0),st=Math.max(1,Math.ceil(d/.12)),r=HR+.04;
  const bad=(x,y)=>{const X=Math.floor(x),Y=Math.floor(y);if(X<0||Y<0||X>=W||Y>=H)return true;const i=Y*W+X;if(X===S.px&&Y===S.py)return false;if(S.t[i]||!S.seen[i])return true;const o=S.obj[i];return !!(o&&!PASS[o.k]&&!(o.k==='trap'&&!o.found)&&i!==goal)};
  for(let s=1;s<=st;s++){const t=s/st,x=x0+(x1-x0)*t,y=y0+(y1-y0)*t;if(bad(x-r,y-r)||bad(x+r,y-r)||bad(x-r,y+r)||bad(x+r,y+r))return false}return true}
function stopMove(){if(drag&&drag.pad)padEnd();tpath=null;farGoal=null;mv.x=mv.y=0;drag=null; /* видео Мины 2026-12-20: без padEnd поле ходьбы «заедало» — палец числился на поле, новые касания не принимались */joy.hidden=true;for(const k in keys)delete keys[k]}
// «захват»: враг рядом бьёт тебя — сорваться с места тяжелее. Чем опаснее враг, тем сильнее держит.
// Тяжелее всего — первые 0,7 с рывка; дальше держит слабо, чтобы убежать было можно. Свойство «побег» (ботинки) и талант «Беглец» ослабляют захват.
function grabK(was){if(!MF())return 1;let q=99;for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||o.m.dummy||o.m.duel)continue;if((o.m.agg||isChasing(n))&&mfNear(n)&&!(o.m.stunT>performance.now()||o.m.pinT>performance.now()))q=Math.min(q,danger(o.m).q0)} // оглушённый, пригвождённый и манекен не держат
  if(q>=3){grab0=0;return 1}const now=performance.now();if(!was)grab0=now;
  const st=grab0&&now-grab0<700;let k=q>=1.6?(st?.85:1):q>=1?(st?.65:.92):(st?.45:.85);
  const free=Math.min(.7,(gsum('flee')+SP('flee'))/100*1.5);k=1-(1-k)*(1-free); /* бонусы комплекта и реликвии «к побегу» тоже считаются */
  if(k<.8&&now>grabSay){grabSay=now+2500;FX.push({k:'htxt',dx:0,t:Lx('Тебя держат!'),col:'#ff9a5a',t0:now})}
  return k}
// тап в туман или по стене: герой идёт к ближайшей знакомой клетке в ту сторону и разведывает путь дальше сам
const seenMons=()=>{let c=0;for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon'&&S.seen[i]===2)c++}return c};
function towardCell(n,tried){const P=S.py*W+S.px,gx=n%W+.5,gy=((n/W)|0)+.5,PASS={food:1,potion:1,gold:1,loot:1},d=new Int32Array(W*H).fill(-1);d[P]=0;const q=[P];
  const ok=i=>!S.t[i]&&S.seen[i]&&(!S.obj[i]||PASS[S.obj[i].k]),dist=i=>Math.hypot(i%W+.5-gx,((i/W)|0)+.5-gy),
    edge=i=>D4.some(([dx,dy])=>{const X=i%W+dx,Y=((i/W)|0)+dy;return X>=0&&Y>=0&&X<W&&Y<H&&!S.seen[Y*W+X]});
  const h0=dist(P);let best=-1,bs=1e9;
  for(let k=0;k<q.length;k++){const c=q[k],x=c%W,y=(c/W)|0;
    // цель: ближе к точке тапа; если прямой дороги нет — край разведанного (за ним может быть обход)
    if(c!==P&&!(tried&&tried.has(c))&&(dist(c)<h0-.5||edge(c)&&dist(c)<h0+1)){const v=dist(c)+d[c]*.35;if(v<bs){bs=v;best=c}}
    for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const m=Y*W+X;if(d[m]>=0||!ok(m))continue;d[m]=d[c]+1;q.push(m)}}
  return best}
// дорога есть, но на ней стоит видимый враг — говорим об этом, а не «путь не разведан» (владелец 2026-12-24)
const monBlocks=n=>!tapPath(n)&&!!tapPath(n,1),sayBlock=()=>say(Lx('Враг загораживает путь.'));
function goToward(n,tried){const c=towardCell(n,tried);if(c<0)return false;const pth=tapPath(c);if(!pth)return false;tpath=pth;tpath.t=0;tpath.goal=c;if(tried)tried.add(c);return true}
function farStep(){const g=farGoal;if(busy()){farGoal=null;return}
  if(seenMons()>g.mons){farGoal=null;say(Lx('Впереди враг — ты остановился.'));return}
  const P=S.py*W+S.px,dd=Math.hypot(P%W-g.n%W,((P/W)|0)-((g.n/W)|0));
  if(P===g.n||dd<1.5||(S.seen[g.n]&&S.t[g.n]&&dd<3))return farGoal=null;
  if(++g.legs>8||!goToward(g.n,g.tried)){farGoal=null;if(monBlocks(g.n))sayBlock();else say(Lx('Дальше в ту сторону пути не видно — попробуй другой дорогой.'),Lx('Туда пути не видно.'))}}
/* скольжение по углу (владелец 2026-12-21): упёрся в угол стены, сундука, врага — а по оси, если встать посередине своей клетки, путь свободен:
   герой сдвигается к середине клетки и проходит мимо угла. Сначала — по оси, куда джойстик отклонён сильнее */
function cornerSlide(vx,vy,sp){const cx=S.px+.5,cy=S.py+.5,ax=Math.abs(vx)>=Math.abs(vy)?['x','y']:['y','x'];
  for(const a of ax){if(a==='x'&&Math.abs(vx)>.2){const tx=S.hx+Math.sign(vx)*sp;if(hitAt(tx,cy)!==-1)continue;const d=cy-S.hy,ny=S.hy+Math.sign(d)*Math.min(Math.abs(d),sp);if(hitAt(S.hx,ny)!==-1)continue;S.hy=ny;if(hitAt(tx,ny)===-1)S.hx=tx;return true}
    if(a==='y'&&Math.abs(vy)>.2){const ty=S.hy+Math.sign(vy)*sp;if(hitAt(cx,ty)!==-1)continue;const d=cx-S.hx,nx=S.hx+Math.sign(d)*Math.min(Math.abs(d),sp);if(hitAt(nx,S.hy)!==-1)continue;S.hx=nx;if(hitAt(nx,ty)===-1)S.hy=ty;return true}}
  return false}
function moveHero(dt){const was=S.moving;
  if(S.hx===undefined||Math.floor(S.hx)!==S.px||Math.floor(S.hy)!==S.py){S.hx=S.px+.5;S.hy=S.py+.5}
  let vx=mv.x,vy=mv.y;for(const k in keys){const d=KEYD[k];if(d){vx+=d[0];vy+=d[1]}}
  if(Math.hypot(vx,vy)>=.12||busy())farGoal=null;
  if(tpath&&(Math.hypot(vx,vy)>=.12||busy()))tpath=null;
  if(!tpath&&farGoal&&!lock)farStep();
  if(tpath&&!lock&&tpath.length>1){for(let k=tpath.length-1;k>=1;k--){const q=tpath[k];if(clearLine(S.hx,S.hy,q%W+.5,((q/W)|0)+.5,tpath.goal)){tpath.splice(0,k);break}}}
  if(tpath&&!lock){const q=tpath[0],X=q%W,Y=(q/W)|0;if(S.px===X&&S.py===Y){const dx=X+.5-S.hx,dy=Y+.5-S.hy;if(tpath.length===1||Math.hypot(dx,dy)<.18)tpath.shift()}
    if(!tpath.length)tpath=null;else{const q2=tpath[0],dx=q2%W+.5-S.hx,dy=((q2/W)|0)+.5-S.hy,d=Math.hypot(dx,dy);if(d>.001){vx=dx/d;vy=dy/d}
      const now=performance.now();if(Math.hypot(S.hx-tlast,S.hy-tst)>.02){tlast=S.hx;tst=S.hy;tpath.t=now}else if(now-(tpath.t||now)>700)tpath=null;if(tpath&&!tpath.t)tpath.t=now}}
  const l=Math.hypot(vx,vy);S.moving=0;if(l<.12||busy()||lock||trHeld(performance.now())||fpHeld(performance.now())||fpDuOn()&&fpDu.over==='lost')return; // капкан держит, дротики оглушили
  if(Math.abs(vx)>.2)S.face=vx<0?-1:1;if(l>1){vx/=l;vy/=l}
  const sp=HSPD*(buff('spd')?1.5:1)*trPutV()*grabK(was)*fpK()*dt,ox=S.px,oy=S.py,hx0=S.hx,hy0=S.hy;S.moving=1;let bump=-1,h;
  // враг мог догнать и встать вплотную, так что герой уже касается его клетки: шаг ПРОЧЬ от неё разрешён, иначе герой «прилипает» и не может убежать
  const away=(h,nx,ny)=>{const cx=h%W+.5,cy=((h/W)|0)+.5;return (nx-cx)**2+(ny-cy)**2>(S.hx-cx)**2+(S.hy-cy)**2};
  h=hitAt(S.hx+vx*sp,S.hy);if(h===-1||h>=0&&hitAt(S.hx,S.hy)===h&&away(h,S.hx+vx*sp,S.hy))S.hx+=vx*sp;else if(h>=0)bump=h;
  h=hitAt(S.hx,S.hy+vy*sp);if(h===-1||h>=0&&hitAt(S.hx,S.hy)===h&&away(h,S.hx,S.hy+vy*sp))S.hy+=vy*sp;else if(h>=0)bump=h;
  if(S.hx===hx0&&S.hy===hy0)cornerSlide(vx,vy,sp);
  const tx=Math.floor(S.hx),ty=Math.floor(S.hy);
  if(tx!==ox||ty!==oy){walking=[ty*W+tx];step();
    if(S.px!==tx||S.py!==ty){S.hx=Math.min(ox+.99,Math.max(ox+.01,S.hx));S.hy=Math.min(oy+.99,Math.max(oy+.01,S.hy));stopMove()}}
  if(bump>=0&&!busy()&&performance.now()>bumpT){const o=S.obj[bump];if(o&&roadSolid(o)){bumpT=performance.now()+700;return roadStop(o)}if(!o||o.k!=='mon')return cmbHint(bump);bumpT=performance.now()+700;
    if(MF())return mfBump(bump);
    stopMove();
    if(isChasing(bump))return caughtBy([bump]);
    if(S.seen[bump]===2)return enemyCard(bump);
    S.seen[bump]=2;say(Lt`Из тумана выходит враг «${o.m.name}»!`);fight(bump)}
}
function drawDeath(f,p,ox,oy){const X=ox+(f.n%W)*CS,Y=oy+((f.n/W)|0)*CS,sp=sprite(f.id,f.v||0),SW=sp.width,SH=sp.height,gy=Y+CS*.86,fade=p<2.6?1:Math.max(0,1-(p-2.6)/1.5);
  ctx.save();ctx.globalAlpha=fade;
  if(f.kind==='bones'){const n=4;f.pc.forEach((q,i)=>{const t=Math.max(0,p-q.dl),k=Math.min(1,t/.55),sy=i*SH/n,h=CS/n;let x=X+q.gx*CS*k,y=Y+i*h+(gy-h*.5-(Y+i*h))*Math.min(1,k*k),rot=q.vr*.25*k;
      ctx.save();ctx.translate(x+CS/2,y+h/2);ctx.rotate(rot);ctx.drawImage(sp,0,sy,SW,SH/n,-CS/2,-h/2,CS,h);ctx.restore()});
    if(p>.5){ctx.fillStyle='rgba(232,220,192,.8)';for(let i=0;i<5;i++){ctx.fillRect(X+CS*(.2+i*.13),gy-2-(i%2)*3,CS*.12,3)}}}
  else if(f.kind==='squash'){const k=Math.min(1,p/.18),sx=1+.5*k,syy=1-.78*k;
    ctx.fillStyle='rgba(110,170,60,.55)';ctx.beginPath();ctx.ellipse(X+CS/2,gy,CS*.45*Math.min(1,p/.3+.2),CS*.16,0,0,7);ctx.fill();
    for(let i=0;i<6;i++){const an=i/6*Math.PI*2,d=CS*.42*Math.min(1,p/.3);ctx.beginPath();ctx.arc(X+CS/2+Math.cos(an)*d,gy+Math.sin(an)*d*.35,CS*.04,0,7);ctx.fill()}
    ctx.drawImage(sp,X+CS/2-CS*sx/2,gy-CS*syy*.86,CS*sx,CS*syy)}
  else if(f.kind==='fall'){const k=Math.min(1,p/.55),y=Y+(gy-CS*.6-Y)*k*k;ctx.save();ctx.translate(X+CS/2,y+CS/2);ctx.rotate(k*Math.PI*1.2);ctx.globalAlpha=fade*(p<.55?1:.85);const s2=CS*(1-.35*k);ctx.drawImage(sp,-s2/2,-s2/2,s2,s2);ctx.restore();
    if(p>.5){ctx.fillStyle='rgba(120,20,30,.5)';ctx.beginPath();ctx.ellipse(X+CS/2,gy,CS*.22,CS*.07,0,0,7);ctx.fill()}}
  else if(f.kind==='crumble'){const n=3;f.pc.forEach((q,i)=>{const a=i%n,b=(i/n)|0,t=Math.max(0,p-q.dl*.6),x0=X+a*CS/n,y0=Y+b*CS/n,vx=q.vx*CS*.6,vy=q.vy*CS*.5;let x=x0+vx*t,y=y0+vy*t+CS*2.6*t*t;const yl=gy-CS/n*.5-(i%3)*3;if(y>yl){y=yl;x=x0+vx*Math.min(t,.45)}
      ctx.save();ctx.translate(x+CS/n/2,y+CS/n/2);ctx.rotate(q.vr*Math.min(t,.5));ctx.drawImage(sp,a*SW/n,b*SH/n,SW/n,SH/n,-CS/n/2,-CS/n/2,CS/n,CS/n);ctx.restore()});
    if(p<.8){ctx.fillStyle=`rgba(160,150,140,${.4*(1-p/.8)})`;ctx.beginPath();ctx.ellipse(X+CS/2,gy,CS*(.3+p*.6),CS*(.12+p*.15),0,0,7);ctx.fill()}}
  else{const k=Math.min(1,p/.9);ctx.save();ctx.globalAlpha=fade*(1-k);ctx.filter=`brightness(${1-k*.7})`;ctx.drawImage(sp,X,Y+k*CS*.15,CS,CS*(1-k*.3));ctx.restore();
    const col=f.deep?'199,125,255':f.boss?'255,140,60':'60,55,62';
    f.pt.forEach(q=>{const t=p*1.1;if(t>q.l+.6)return;const a=Math.max(0,1-t/(q.l+.6));ctx.fillStyle=`rgba(${col},${a*.8})`;ctx.beginPath();ctx.arc(X+(q.x+q.vx*t)*CS,Y+(q.y+q.vy*t)*CS,CS*.035*(1+t),0,7);ctx.fill();ctx.fillStyle=`rgba(255,150,70,${a*.6})`;ctx.fillRect(X+(q.x+q.vx*t*1.2)*CS,Y+(q.y+q.vy*t*1.3)*CS,2,2)});
    if(p>.4){ctx.fillStyle='rgba(70,64,70,.75)';ctx.beginPath();ctx.ellipse(X+CS/2,gy,CS*.3*Math.min(1,(p-.4)/.4),CS*.09,0,0,7);ctx.fill();ctx.fillStyle='rgba(255,120,50,.7)';if(Math.sin(p*9)>0){ctx.fillRect(X+CS*.42,gy-2,2,2);ctx.fillRect(X+CS*.58,gy-1,2,2)}}}
  ctx.restore()}
function caughtBy(caught){S.chasers=CH().filter(c=>!caught.includes(c.n));const t0=performance.now();caught.forEach(n=>FX.push({k:'lunge',n,id:skOf(S.obj[n].m),v:monV(S.obj[n].m),t0}));FX.push({k:'flash',t0:t0+200});lock=1;walking=null;stopMove();try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}
  say(caught.length>1?Lx('Тебя догнали!'):Lt`Враг «${S.obj[caught[0]].m.name}» догнал тебя!`);setTimeout(()=>{lock=0;ambush(caught)},550)}
/* мелочь на полу (зелье, монеты, еда, масло, добыча) — не стена для врага: он проходит, вещь остаётся у него за спиной */
const chPass=o=>!!o&&(o.k==='potion'||o.k==='gold'||o.k==='food'||o.k==='oil'||o.k==='loot'||o.k==='relic');
const LEAN_D=.95,LEAN_M=.42; // подшаг: держит героя на 0,95 клетки, не дальше 0,42 от центра своей клетки
function chaseMove(dt){
  const L=CH();if(!L.length||busy())return;
  const P=S.py*W+S.px,now=performance.now();if(dkey!==P||!dmap||now-dmapT>500){dmap=bfs(S.t.map((v,i)=>v||(i!==P&&((S.obj[i]&&S.obj[i].k!=='mon'&&!chPass(S.obj[i]))||(i%W===S.ex&&((i/W)|0)===S.ey)||(i%W===S.ox&&((i/W)|0)===S.oy)))?1:0),P);dkey=P;dmapT=now}
  const caught=[];
  for(const c of L){const o=S.obj[c.n];if(!o||o.k!=='mon'||o.m.ch)continue; // Страж во время замаха рывка стоит
    if(o.m.hn===undefined)o.m.hn=c.n;
    if(c.fx===undefined){const r=retAt(c.n);c.fx=r&&r.fx!==undefined?r.fx:c.n%W+.5;c.fy=r&&r.fy!==undefined?r.fy:((c.n/W)|0)+.5}
    if(c.w===undefined)c.w=.5;if(c.w>0){c.w-=dt;continue}
    const v=HSPD*spd(o.m)*.85*dt*(o.m.slowT>performance.now()?.5:1),x=c.n%W,y=(c.n/W)|0;let tx=x+.5,ty=y+.5;
    const wt=MF()&&atkFull&&!o.m.tok&&!o.m.boss; /* без места в очереди на атаку — ждёт в двух шагах от героя (по диагонали «в шаге» выглядело бы вплотную); подошёл ближе — отступает */
    if(wt&&dmap[c.n]<=2&&Math.hypot(tx-c.fx,ty-c.fy)<.06){for(const[dx,dy]of D4){const X=x+dx,Y=y+dy,q=Y*W+X;if(X<0||Y<0||X>=W||Y>=H||S.t[q]||dmap[q]!==dmap[c.n]+1||S.obj[q]||(X===S.ex&&Y===S.ey)||(X===S.ox&&Y===S.oy)||(arOn()&&arIn(q)!==arIn(c.n)))continue;S.obj[q]=o;S.obj[c.n]=null;c.n=q;tx=X+.5;ty=Y+.5;break}}
    else if(dmap[c.n]<=1||(wt&&dmap[c.n]<=3)){if(MF()){tx=x+.5;ty=y+.5;
      /* подшаг (2026-12-21, находка тестера): рядом стоящий враг тянется за героем внутри своей клетки, держа дистанцию удара.
         Без этого герой «качался» у дальнего края своей клетки — враг стоял, его замах сбрасывался, и любой враг бил в пустоту. Уйти можно только сменив клетку — честным отходом */
      if(dmap[c.n]<=1&&!wt&&!o.m.dummy){const hx=S.hx-tx,hy=S.hy-ty,hd=Math.hypot(hx,hy);if(hd>LEAN_D){const k=(hd-LEAN_D)/hd;tx+=Math.max(-LEAN_M,Math.min(LEAN_M,hx*k));ty+=Math.max(-LEAN_M,Math.min(LEAN_M,hy*k))}}}else{tx=S.hx;ty=S.hy}}
    else if(Math.hypot(tx-c.fx,ty-c.fy)<.06){let best=-1,bd=dmap[c.n],be=1e9; // при равном пути — клетка ближе к герою по прямой (иначе вдоль стены враг бежал параллельно и не сближался)
      for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;
        const e=Math.hypot(X+.5-S.hx,Y+.5-S.hy);if(S.t[q]||dmap[q]<0||dmap[q]>bd||dmap[q]>=dmap[c.n]||(dmap[q]===bd&&e>=be))continue;if(o.m.boss?arMap()&&!arIn(q):arOn()&&arIn(q)&&!arIn(c.n))continue;/* Страж не выходит из круга, чужие не входят */if(q!==P&&((S.obj[q]&&!chPass(S.obj[q]))||(X===S.ex&&Y===S.ey)||(X===S.ox&&Y===S.oy)))continue;best=q;bd=dmap[q];be=e}
      if(best===P){if(!MF()){tx=S.hx;ty=S.hy}}else if(best>=0){const u=S.obj[best];S.obj[best]=o;S.obj[c.n]=chPass(u)?u:null;c.n=best;tx=best%W+.5;ty=((best/W)|0)+.5}}
    const dx=tx-c.fx,dy=ty-c.fy,l=Math.hypot(dx,dy);if(l>0){const k=Math.min(1,v/l);c.fx+=dx*k;c.fy+=dy*k}
    if(!MF()&&Math.hypot(S.hx-c.fx,S.hy-c.fy)<.75)caught.push(c.n)}
  if(caught.length)caughtBy(caught)}
function fitTiles(){const L=[...document.querySelectorAll('.tile b')];if(!L.length)return;L.forEach(b=>{b.style.fontSize='';b.style.letterSpacing=''});
  let f=12;const over=()=>L.some(b=>b.scrollWidth>b.parentNode.clientWidth-6);while(over()&&f>10){f-=.5;L.forEach(b=>b.style.fontSize=f+'px')}
  if(over())L.forEach(b=>{if(b.scrollWidth>b.parentNode.clientWidth-6)b.style.letterSpacing='-.05em'})}
addEventListener('resize',()=>{if(document.querySelector('.tile'))fitTiles()});try{document.fonts&&document.fonts.ready.then(()=>{if(document.querySelector('.tile'))fitTiles()})}catch(e){}
function retMove(dt){const R=RT();if(!R.length||busy())return;const P=S.py*W+S.px;
  for(const r of R.slice()){const o=S.obj[r.n];if(!o||o.k!=='mon'||o.m.hn===undefined||isChasing(r.n)){R.splice(R.indexOf(r),1);continue}
    if(r.fx===undefined){r.fx=r.n%W+.5;r.fy=((r.n/W)|0)+.5}
    if(r.w>0){r.w-=dt;continue}
    const x=r.n%W,y=(r.n/W)|0,cx=x+.5,cy=y+.5;
    if(Math.hypot(cx-r.fx,cy-r.fy)<.06){r.fx=cx;r.fy=cy;if(r.n===o.m.hn){R.splice(R.indexOf(r),1);continue}
      if(!r.d||r.dt>3){const ex=S.ey*W+S.ex,ou=S.oy*W+S.ox;r.d=bfs(S.t.map((v,i)=>v||(i!==r.n&&i!==o.m.hn&&((S.obj[i]&&S.obj[i].k!=='mon'&&!chPass(S.obj[i]))||(S.ex>=0&&i===ex)||(S.ox>=0&&i===ou)))?1:0),o.m.hn);r.dt=0}
      let best=-1,bd=r.d[r.n]<0?1e9:r.d[r.n];
      for(const[dx,dy]of D4){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const q=Y*W+X;if(S.t[q]||r.d[q]<0||r.d[q]>=bd||q===P||(arOn()&&arIn(q)!==arIn(r.n))||(S.obj[q]&&!chPass(S.obj[q]))||(X===S.ex&&Y===S.ey)||(X===S.ox&&Y===S.oy))continue;best=q;bd=r.d[q]}
      if(best<0){r.dt=(r.dt||0)+dt;r.st=(r.st||0)+dt;if(r.st>6){o.m.hn=r.n;R.splice(R.indexOf(r),1)}continue}r.st=0;
      {const u=S.obj[best];S.obj[best]=o;S.obj[r.n]=chPass(u)?u:null}if(S.seen[best]<2&&S.seen[r.n]===2)o.m.spotted=0;r.n=best;r.dt=0}
    const tx=r.n%W+.5,ty=((r.n/W)|0)+.5,dx=tx-r.fx,dy=ty-r.fy,l=Math.hypot(dx,dy),v=HSPD*spd(o.m)*.45*dt;if(l>0){const k=Math.min(1,v/l);r.fx+=dx*k;r.fy+=dy*k}}}
function joyShow(){if(!drag||!drag.moved){joy.hidden=true;return}const r=$('#view').getBoundingClientRect();joy.hidden=false;
  joy.style.left=(drag.x-r.left)+'px';joy.style.top=(drag.y-r.top)+'px';const dx=drag.cx-drag.x,dy=drag.cy-drag.y,l=Math.hypot(dx,dy),k=Math.min(1,34/(l||1));
  joy.firstChild.style.transform=`translate(${dx*k}px,${dy*k}px)`}
cv.addEventListener('pointerdown',e=>{if(!onMap())return;drag={x:e.clientX,y:e.clientY,cx:e.clientX,cy:e.clientY,moved:false,t0:performance.now()};try{cv.setPointerCapture(e.pointerId)}catch(_){}const nb=ctlNear(e.clientX,e.clientY);if(nb){drag.near=nb;nb.classList.add('pr');return}if(padFloat(e))drag.pad=1});
cv.addEventListener('pointermove',e=>{if(!drag)return;drag.cx=e.clientX;drag.cy=e.clientY;const dx=drag.cx-drag.x,dy=drag.cy-drag.y,l=Math.hypot(dx,dy);
  if(drag.near){drag.near.classList.toggle('pr',ctlNear(e.clientX,e.clientY)===drag.near);return}
  if(l>10)drag.moved=true;if(drag.pad){if(l>PAD_DZ){tpath=null;farGoal=null}padSet(e);return} /* плавающее поле ходьбы: палец ведёт героя, тап-путь отменён */
  if(l>10)drag.moved=true;if(!drag.moved)return;const k=l<10?0:Math.min(1,l/40)/l;mv.x=dx*k;mv.y=dy*k;joyShow()});
const dragEnd=()=>{if(drag&&drag.near)drag.near.classList.remove('pr');if(drag&&drag.pad)padEnd();mv.x=mv.y=0;drag=null;joy.hidden=true};
cv.addEventListener('pointercancel',dragEnd);
cv.addEventListener('pointerup',e=>{const moved=drag&&drag.moved,held=drag?performance.now()-drag.t0:0,nb=drag&&drag.near,pd=drag&&drag.pad;dragEnd();if(pd&&fpPadTap())return; /* проба, режим «касание»: нажатие на поле ходьбы — удар, а не путь к этой клетке */if(nb){if(ctlNear(e.clientX,e.clientY)===nb)ctlNearFire(nb);return}if(!onMap()||moved||busy())return;const r=cv.getBoundingClientRect(),wx=(e.clientX-r.left+camX)/CS,wy=(e.clientY-r.top+camY)/CS,X=Math.max(0,Math.min(W-1,Math.floor(wx))),Y=Math.max(0,Math.min(H-1,Math.floor(wy)));farGoal=null;const n=Y*W+X,o=S.obj[n];
  if(MF()){const m=mfPick(wx,wy);if(m>=0){if(held>450)enemyCard(m);else mfTap(m);return}}
  const longC=held>TAP_MS&&fightOn(); /* после боя долгое нажатие — как обычное (владелец 2026-12-22) */ /* в бою долгое удержание — не нажатие на предмет и не путь (карточка врага и «что это» у добычи — остаются) */
  if(!longC&&n===S.py*W+S.px&&ownTap(n))return;
  if(o&&o.k==='mon'&&S.seen[n]===2)enemyCard(n);else if(o&&o.k==='loot'&&S.seen[n]&&(o.L.t==='gear'||held>450))lootCard(n);/* вещь — карточка (сравнить с надетым); мелочь — герой идёт и берёт сам, долгое нажатие — что это */else if(longC)return;else if(n!==S.py*W+S.px){let pth=tapPath(n);
    if(!pth&&S.t[n]&&(S.seen[n]||D4.some(([dx,dy])=>{const XX=X+dx,YY=Y+dy;return XX>=0&&YY>=0&&XX<W&&YY<H&&S.seen[YY*W+XX]&&!S.t[YY*W+XX]}))){let b=-1,bd=2.3;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const XX=X+i,YY=Y+j;if(XX<0||YY<0||XX>=W||YY>=H)continue;const m=YY*W+XX;if(S.t[m]||!S.seen[m]||m===S.py*W+S.px)continue;const dd=Math.hypot(XX+.5-wx,YY+.5-wy);if(dd<bd&&tapPath(m)){bd=dd;b=m}}if(b>=0)pth=tapPath(b)}
    if(pth){tpath=pth;tpath.t=0;tpath.goal=pth[pth.length-1]}else{const tried=new Set(),bl=monBlocks(n);if(goToward(n,tried))farGoal={n,mons:seenMons(),tried,legs:0};if(bl)sayBlock();else if(!farGoal)say(Lx('Туда не пройти: путь туда ещё не разведан.'))}}});
addEventListener('keydown',e=>{
  const d=KEYD[e.key];if(d){e.preventDefault();keys[e.key]=1}
  if(/^[1-4]$/.test(e.key)&&typeof techList==='function'&&$('#dlg').hidden){const t=techList()[+e.key-1];if(t){e.preventDefault();techUse(t.id)}}
  if(e.key===' '&&!e.repeat&&typeof mfAtk==='function'&&!$('#atkB').hidden&&$('#dlg').hidden&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();mfAtk()}
});
addEventListener('keyup',e=>{delete keys[e.key]});
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});['gesturestart','gesturechange'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
addEventListener('blur',()=>{for(const k in keys)delete keys[k]});
$('#hit').onclick=()=>fTap(()=>round());
$('#sE').onclick=()=>{if(!F||F.over)return;const o=S.home;if(!o.tapE){o.tapE=1;const t=$('#tapE');if(t)t.remove()}fTap(()=>round())};
$('#sk').onclick=e=>{const b=e.target.closest('[data-k]');if(b&&!b.disabled)fTap(()=>round(b.dataset.k))};
$('#fpot').onclick=()=>potMenu(true);
$('#flee').onclick=()=>{const m=F.m;if(Math.random()<fleeNow()){const all=[F.n,...F.queue].filter(n=>S.obj[n]);all.forEach(n=>{const c=CH().find(c=>c.n===n);if(c)c.w=1.4;else if(!S.obj[n].m.boss)CH().push({n,t:0,w:1.4})});closeFight();say(all.length>1?Lt`Ты вырвался! За тобой гонятся: ${all.map(n=>S.obj[n].m.name).join(', ')}.`:Lt`Ты вырвался! Враг «${m.name}» (${SPEEDTXT(m)}) бросается в погоню.`);hud();save()}else{F.r++;entry(Lx('Раунд ')+F.r,Lx('<span>Ты пытаешься убежать, но враг не отпускает.</span>')+enemyHits());after()}};
/* кнопки под вторым пальцем (комментарий владельца 2026-12-15): пока первый палец ведёт героя по экрану, телефон не превращает касание
   второго пальца в «нажатие» (click). Срабатываем на само касание (touchstart); мышь и проверки — по click */
function tapBtn(el,fn){let tT=-1e9;el.addEventListener('touchstart',e=>{if(el.disabled)return;if(e.cancelable)e.preventDefault();tT=performance.now();fn()},{passive:false});
  el.addEventListener('click',()=>{if(performance.now()-tT<1500)return;fn()})}
/* кнопки боя «по отпусканию» (решение владельца 2026-12-18): срабатывают, когда палец отпущен внутри кнопки;
   увёл палец за край — нажатие отменено. Каждый палец ведётся отдельно (второй палец, пока первый ведёт героя).
   Край кнопки на 6 pt шире видимого: промах мимо кнопки — всё равно нажатие (карта не теряет полос для движения).
   pick(target) — кнопка под пальцем или null; look(k) — живая кнопка по ключу (дугу перерисовывают на ходу); hold(k|null) — подсветка */
const REL_PAD=18; /* видео Мины 2026-12-20: палец толще кнопки — касание у края засчитывалось кнопке, а отпускание в 6+ pt от края — уже «увёл палец», нажатие пропадало. Запас как у касания рядом с кнопкой (NEAR_PAD) */
/* long(k,el) — долгое нажатие (0,45 с): показать название; отпускание после него приём не жмёт */
function relBtn(root,pick,look,fire,hold,long){let P=null,mT=-1e9;const key=b=>b.dataset.t||'1',hl=k=>{if(hold)hold(k);else{const el=look(P?P.k:k);if(el)el.classList.toggle('pr',!!k)}};
  const inR=(el,x,y)=>{if(!el||el.hidden||el.disabled)return false;const r=el.getBoundingClientRect(),cx=(r.left+r.right)/2,cy=(r.top+r.bottom)/2;/* размер без «утопленного» сжатия */return Math.abs(x-cx)<=el.offsetWidth/2+REL_PAD&&Math.abs(y-cy)<=el.offsetHeight/2+REL_PAD};
  root.addEventListener('touchstart',e=>{const b=pick(e.target);if(!b)return;if(e.cancelable)e.preventDefault();if(P||b.disabled)return;const t=e.changedTouches[0],p={id:t.identifier,k:key(b),out:false};P=p;hl(P.k);if(long)p.tm=setTimeout(()=>{if(P===p&&!p.out){p.long=1;long(p.k,look(p.k))}},450)},{passive:false});
  // слушаем документ: кнопку могли перерисовать, пока палец на ней, — касание старой кнопки до неё уже не дойдёт
  document.addEventListener('touchmove',e=>{if(!P)return;for(const t of e.changedTouches)if(t.identifier===P.id){const o=!inR(look(P.k),t.clientX,t.clientY);if(o!==P.out){P.out=o;hl(o?null:P.k)}}},{passive:true});
  const end=(e,cancel)=>{if(!P)return;for(const t of e.changedTouches)if(t.identifier===P.id){const k=P.k,ok=!cancel&&!P.long&&inR(look(k),t.clientX,t.clientY);clearTimeout(P.tm);hl(null);P=null;mT=performance.now();if(ok)fire(k)}};
  /* кнопка исчезла, пока палец на ней («Вспышка» пропала — героя уже не зажимают): отпускание до неё не дойдёт — снимаем нажатие сами.
     Вызывается каждый кадр (rc()) и при каждом новом касании */
  root._fire=fire; // касание рядом с кнопкой (ctlNear, 17a-ctl.js) нажимает её тем же путём
  root._rc=()=>{if(P&&!look(P.k)){clearTimeout(P.tm);hl(null);P=null}};
  document.addEventListener('touchstart',e=>{if(P&&![...e.touches].some(t=>t.identifier===P.id)){clearTimeout(P.tm);hl(null);P=null}},{capture:true,passive:true});
  document.addEventListener('touchend',e=>end(e,false));document.addEventListener('touchcancel',e=>end(e,true));
  // мышь и проверки: click (браузер сам не даст click, если отпустили вне кнопки)
  root.addEventListener('click',e=>{if(performance.now()-mT<800)return;const b=pick(e.target);if(b&&!b.disabled)fire(key(b))})}
tapBtn($('#pot'),()=>potMenu(false));tapBtn($('#rq'),hintOpen);{const q=$('#qpot');relBtn(q,t=>t.closest&&t.closest('#qpot'),()=>q,()=>{potMenu(false);hud()})}tapBtn($('#rMenu'),rMenu);tapBtn($('#rHand'),()=>{if(inRaid())ctlSwitch()});tapBtn($('#rLv'),sheet);$('#rmsg').onclick=journal;tapBtn($('#me'),sheet);

