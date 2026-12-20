/* ---------- «Вспышка» — вспышка факела, когда героя зажали (замысел владельца 2026-12-18; в замысле — «Прорыв», но это слово уже занято наградой за глубину) ----------
   Кнопка появляется, только когда герой зажат: шагнуть некуда, или рядом двое и больше врагов, а свободна одна клетка.
   Огня не тратит, перезарядка 15 с (шаг 7, владелец 2026-12-19; было 20 огня и 10 с). Вспышка ослепляет всех видимых врагов в 2 клетках на 2,5 с (было 1,5)
   (привыкание — как у оглушения) и отбрасывает их на клетку; голем не сдвигается; Страж не слепнет и не сдвигается; один Страж кнопку не вызывает.
   Если и после вспышки шагнуть некуда — герой проскальзывает мимо ослеплённого соседа (меняется с ним местами).
   Урона нет. */
const BRK_CD=15,BRK_R=2,BRK_MS=2500;
var brkT=0,brkShown=0; // когда «Вспышка» снова готова; когда кнопка появилась (performance.now)
const BRK_GUARD=300; // мс после появления кнопки, пока она не нажимается: тап по карте в этом месте не сожжёт огонь
const brkFree=()=>D4.filter(([a,b])=>leapFree(S.px+a,S.py+b)).length;
// живые враги вокруг героя на расстоянии r клеток (по большей из осей)
function brkFoes(r){const L=[];for(let y=S.py-r;y<=S.py+r;y++)for(let x=S.px-r;x<=S.px+r;x++){if(x<0||y<0||x>=W||y>=H)continue;const n=y*W+x,o=S.obj[n];if(o&&o.k==='mon'&&o.m.hp>0)L.push(n)}return L}
function brkPinned(){if(!inRaid()||!MF()||S.surf||!S.obj)return false;const L=brkFoes(1),a=L.length;if(!a||L.every(n=>S.obj[n].m.boss))return false;const f=brkFree();return f===0||a>=2&&f<=1}
function brkUse(){const now=performance.now();if(!inRaid()||!MF()||busy()||F||now<brkT||now<trStun||!brkPinned())return false;
  brkT=now+BRK_CD*1000;mfHero();
  // сначала дальних — чтобы ближним было куда отлететь
  const L=brkFoes(BRK_R).filter(n=>S.seen[n]===2).sort((p,q)=>Math.hypot(q%W-S.px,((q/W)|0)-S.py)-Math.hypot(p%W-S.px,((p/W)|0)-S.py));
  for(const n0 of L){const o=S.obj[n0];if(!o||o.m.boss)continue;const m=o.m;knockMon(n0,o,1,1);const n=mfCellM(m);if(n<0)continue;
    const rep=m.drT>now?(m.drN||0)+1:0;
    if(rep>=2){FX.push({k:'mtxt',o,t:Lx('устоял'),col:'#c8d8f0',t0:now+120,up:.35});continue}
    const ms=rep===1?BRK_MS/2:BRK_MS;m.drN=rep;m.blindT=now+ms;stunMon(n,o,ms,Lx('ослеплён'));m.drT=m.stunT+6000}
  if(brkFree()===0)brkSlip();
  FX.push({k:'brk',x:S.hx,y:S.hy,t0:now});fxDust(S.hx,S.hy+.35,10,'#ffb04a');
  if(!S.home.brkTip2){S.home.brkTip2=1;hint(Lx('Вспышка ослепила врагов на 2,5 с — уходи! Снова — через 15 с. Стража не берёт.'),Lx('враги ослеплены — уходи!'))}
  tkSig='';hud();return true}
// проскользнуть мимо ослеплённого соседа: герой и враг меняются местами
function brkSlip(){const now=performance.now(),P=S.py*W+S.px;
  for(const[a,b]of D4){const X=S.px+a,Y=S.py+b,n=Y*W+X,o=S.obj[n];if(!o||o.k!=='mon'||!(o.m.stunT>now)||arCross(n))continue;
    S.obj[P]=o;S.obj[n]=null;const c=CH().find(c=>c.n===n);if(c){c.n=P;c.fx=S.px+.5;c.fy=S.py+.5}const r=retAt(n);if(r){r.n=P;r.fx=S.px+.5;r.fy=S.py+.5}
    const fx=S.px,fy=S.py;stopMove();tpath=null;S.px=X;S.py=Y;S.hx=X+.5;S.hy=Y+.5;reveal(X,Y);fxJump(fx,fy,180,.25);
    FX.push({k:'mtxt',o,t:Lx('проскользнул'),col:'#ffd08a',t0:now+150,up:.35});return true}
  return false}
// кнопка «Вспышка» рядом с дугой приёмов: пока зажат — видна
function brkBtn(){if(!brkPinned()){brkShown=0;return{h:'',s:''}}if(!brkShown)brkShown=performance.now();const now=performance.now(),cd=Math.max(0,(brkT-now)/1000),low=false,p=cd>0?1-cd/BRK_CD:1;
  if(!S.home.brkTip){S.home.brkTip=1;hint(Lx('Зажали? Вспышка факела ослепит и отбросит врагов.'),Lx('зажали? Вспышка факела'))}
  return{s:'brk'+Math.ceil(cd*4)+(low?'l':''),h:`<button data-t="brk" class="brk${tkPr==='brk'?' pr':''}${cd>0?' cd':''}${low?' low':''}${!cd&&!low?' hot':''}" style="right:${ctlC('brk')[0]-48}px;bottom:${ctlC('brk')[1]-22}px" aria-label="${Lx('Вспышка')}">${tkImg({id:'brk'},low)}<b><span>${low?Lx('мало огня'):Lx('Вспышка')}</span><span>${cd>0?Math.ceil(cd)+' '+Lx('с'):''}</span></b></button>`}}
