/* ---------- бой на карте (прототип) ---------- */
// Режим боя: 0 — старый бой на отдельном экране; 1 — каждое нажатие по врагу = удар;
// 2 — нажал на врага, и герой бьёт его сам, пока враг жив и рядом.
// Расчёт урона, награды и смерть берутся из старого боя (strike, dmgHero, win, die).
const MF=()=>S&&S.home?(S.home.mf??2):0;
const MFN=()=>[Lx('Бой: экран'),Lx('Бой: тап'),Lx('Бой: авто')];
const MF_REACH=1.45,MF_WU=420;      // досягаемость удара (в клетках) и замах врага перед ударом (мс)
const WSPD={sword:1,axe:1.2,mace:1.4}; // сек между ударами героя по виду оружия
let mfT=null,mfNext=0;               // цель героя (объект монстра) и время, когда можно снова бить
const heroCd=()=>(WSPD[wKind()]||.9)/(buff('spd')?1.25:1);
const monCd=m=>.95/Math.max(.6,spd(m));
const mfCell=o=>o?S.obj.indexOf(o):-1;
function monPos(n){const c=CH().find(c=>c.n===n);if(c&&c.fx!==undefined)return[c.fx,c.fy];const r=retAt(n);if(r&&r.fx!==undefined)return[r.fx,r.fy];return[n%W+.5,((n/W)|0)+.5]}
const mfNear=n=>{if(S.hx===undefined||Math.floor(S.hx)!==S.px||Math.floor(S.hy)!==S.py){S.hx=S.px+.5;S.hy=S.py+.5}const[x,y]=monPos(n);return Math.hypot(x-S.hx,y-S.hy)<=MF_REACH};
// враг из точки нажатия: с запасом, чтобы попасть пальцем по мелкой цели было легко
function mfPick(wx,wy){let best=-1,bd=.8;for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||S.seen[n]!==2)continue;const[x,y]=monPos(n),d=Math.hypot(x-wx,y-wy);if(d<bd){bd=d;best=n}}return best}
function mfAggro(n){const o=S.obj[n];if(!o||o.k!=='mon')return;o.m.agg=1;if(S.seen[n]<2)S.seen[n]=2;if(!o.m.boss&&!isChasing(n))CH().push({n,t:0,w:.15})}
function mfHit(o){
  const n=mfCell(o),now=performance.now();if(n<0||busy()||now<mfNext)return false;
  mfNext=now+heroCd()*1000;mfAggro(n);const[x]=monPos(n);S.face=x<S.hx?-1:1;
  const s=strike(1,Lx('Ты бьёшь'),o.m);
  FX.push({k:'mhit',o,t0:now,miss:!!s.miss,cr:!!s.cr,big:false},{k:'mtxt',o,t:s.miss?Lx('уклон'):s.pop[0]+(s.cr?'!':''),col:s.miss?'#c8d8f0':s.cr?'#ffd36a':'#fff0e0',big:!!s.cr,t0:now});
  try{navigator.vibrate&&navigator.vibrate(s.cr?40:15)}catch(e){}
  if(o.m.hp<=0){mfWin(n);return true}
  return true}
function mfWin(n){const o=S.obj[n];if(mfT===o)mfT=null;
  S.chasers=CH().filter(c=>c.n!==n);S.ret=RT().filter(r=>r.n!==n);
  F={n,m:o.m,log:[],r:1,over:false,cd:S.cd||(S.cd={}),guard:false,bleed:null,queue:[]};
  win();const d=F&&F.done;if(d)d();hud();save()}
function mfDie(m){if(F)return;mfT=null;stopMove();
  F={n:-1,m,log:[],r:0,over:false,cd:S.cd||(S.cd={}),guard:false,bleed:null,queue:[]};
  die();const d=F.done;lock=1;FX.push({k:'flash',t0:performance.now()});setTimeout(()=>{lock=0;d()},1300)}
// цифры над героем не наезжают друг на друга: каждая следующая — со сдвигом по времени и вбок
let htxtN=0;const htxtAt=()=>{const now=performance.now();return now+Math.min(2,FX.filter(f=>f.k==='htxt'&&f.t0>now-300).length)*300};const htxtDx=()=>(htxtN++%2?-.32:.3);
function mfEnemyHit(n,o){const m=o.m,z=dmgHero(m,false),now=htxtAt();
  if(z.dodge){FX.push({k:'htxt',dx:htxtDx(),t:Lx('уклон'),col:'#c8d8f0',t0:now});return}
  const h=H_();h.hp-=z.d;FX.push({k:'htxt',dx:htxtDx(),t:'−'+z.d+(z.cr?'!':''),col:z.cr?'#ffd36a':'#ff5a4f',t0:now},{k:'edge',t0:now});
  if(z.bk)FX.push({k:'htxt',dx:htxtDx(),t:Lx('блок'),col:'#9cc2f0',t0:now+120});
  try{navigator.vibrate&&navigator.vibrate(z.cr?70:30)}catch(e){}
  hud();if(h.hp<=0)mfDie(m)}
// нажатие по врагу на карте
function mfTap(n){const o=S.obj[n];if(!o||o.k!=='mon')return;
  if(MF()===2)mfT=o;
  if(mfNear(n)){if(!mfHit(o)&&MF()===1)FX.push({k:'mcd',t0:performance.now()})}
  else{mfAggro(n);const pth=tapPath(n);if(pth){tpath=pth;tpath.t=0;tpath.goal=n}}}
// упёрся во врага на ходу
function mfBump(n){const o=S.obj[n];if(!o||o.k!=='mon')return;
  if(S.seen[n]!==2)say(Lt`Из тумана выходит враг «${o.m.name}»!`);
  if(MF()===2)mfT=o;mfHit(o)||mfAggro(n)}
// каждый кадр: враги рядом замахиваются и бьют, герой в режиме «авто» бьёт свою цель
function mapFightTick(){
  if(!inRaid()||!MF()||busy()||F)return;const now=performance.now();
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon')continue;const m=o.m;if(m.at&&Math.abs(m.at-now)>5000)m.at=m.wu=0;
    if(!(m.agg||isChasing(n))||!mfNear(n)){m.at=0;m.wu=0;continue}
    if(!m.at){m.at=now+480;                      // подошёл — короткая пауза перед первым ударом
      if(!S.home.mfTip){S.home.mfTip=1;say(MF()===2?Lx('Враг рядом! Нажми на него — герой будет бить сам. Красный «!» над врагом: сейчас ударит, можно отойти.'):Lx('Враг рядом! Нажимай на него, чтобы бить. Красный «!» над врагом: сейчас ударит, можно отойти.'))}}
    if(!m.wu&&now>=m.at-MF_WU)m.wu=now;           // замах: видно красную метку
    if(now>=m.at){m.wu=0;m.at=now+monCd(m)*1000;mfEnemyHit(n,o);if(F||busy())return}}
  if(MF()===2&&mfT){const n=mfCell(mfT);if(n<0)mfT=null;else if(mfNear(n)&&now>=mfNext)mfHit(mfT)}}
// рисование поверх карты: полоски здоровья, замах, цель, вспышки и цифры урона
function mfDraw(ox,oy,ts){
  if(!MF())return;const now=performance.now(),u=Math.max(2,Math.round(CS/22));
  for(let n=0;n<W*H;n++){const o=S.obj[n];if(!o||o.k!=='mon'||S.seen[n]!==2)continue;const m=o.m,[fx,fy]=monPos(n),X=ox+(fx-.5)*CS,Y=oy+(fy-.5)*CS;
    if(o===mfT){ctx.setLineDash([4,3]);ctx.strokeStyle='rgba(255,214,110,.9)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.86,CS*.44,CS*.16,0,0,7);ctx.stroke();ctx.setLineDash([])}
    if(m.wu){const q=Math.min(1,(now-m.wu)/MF_WU);ctx.fillStyle=`rgba(230,40,30,${.3+.3*q})`;ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.86,CS*(.3+.18*q),CS*(.11+.06*q),0,0,7);ctx.fill();
      if(!RM){ctx.save();ctx.globalAlpha=.55*q;ctx.filter='sepia(1) saturate(6) hue-rotate(-40deg) brightness(1.2)';ctx.drawImage(sprite(m.id,monV(m)),X,Y,CS,CS);ctx.restore()}
      const uu=PXU(),sc=q<.3?q/.3:1;if(sc>0){const us=Math.max(1,Math.round(uu*sc));pxStamp(ctx,STA_BUB,{k:'#1a0707',w:'#fff4e0',r:'#e2241a'},Math.round(X+CS/2-us*3.5),Math.round(Y-us*11),us)}}
    if(m.hp<m.max||m.agg){const bw=Math.round(CS*.7),bx=Math.round(X+CS*.15),by=Math.round(Y-u*2),k=Math.max(0,m.hp/m.max);
      ctx.fillStyle='#120a0c';ctx.fillRect(bx-1,by-1,bw+2,u+2);ctx.fillStyle='#4a1a1a';ctx.fillRect(bx,by,bw,u);ctx.fillStyle=k>.5?'#d8463a':k>.25?'#e07a2a':'#f0b030';ctx.fillRect(bx,by,Math.round(bw*k),u)}}
  for(const f of FX){const p=(now-f.t0)/1000;if(p<0)continue;
    if(f.k==='mhit'&&p<.35){const n=mfCell(f.o);if(n<0)continue;const[fx,fy]=monPos(n),X=ox+(fx-.5)*CS,Y=oy+(fy-.5)*CS;
      if(!f.miss&&p<.16){ctx.save();ctx.globalAlpha=.85*(1-p/.16);ctx.filter='brightness(3) saturate(0)';ctx.drawImage(sprite(f.o.m.id,monV(f.o.m)),X,Y,CS,CS);ctx.restore()}
      if(!RM){const q=Math.min(1,p/.18),a=1-p/.35;ctx.save();ctx.strokeStyle=f.miss?`rgba(200,216,240,${a*.7})`:`rgba(255,244,220,${a})`;ctx.lineWidth=f.cr?5:3;ctx.lineCap='round';ctx.beginPath();
        const sx=X+CS*.18,sy=Y+CS*.2,ex=X+CS*.82,ey=Y+CS*.8;ctx.moveTo(sx,sy);ctx.lineTo(sx+(ex-sx)*q,sy+(ey-sy)*q);ctx.stroke();
        if(f.cr){ctx.beginPath();ctx.moveTo(ex,sy);ctx.lineTo(ex+(sx-ex)*q,sy+(ey-sy)*q);ctx.stroke()}ctx.restore()}}
    if(f.k==='mtxt'&&p<1){const n=mfCell(f.o),pos=n>=0?monPos(n):f.pos;if(!pos)continue;f.pos=pos;const X=ox+pos[0]*CS,Y=oy+(pos[1]-.55)*CS-p*CS*.7;
      ctx.save();ctx.globalAlpha=p>.65?Math.max(0,(1-p)/.35):1;ctx.font=`800 ${Math.round(CS*(f.big?.42:.32))}px "Alegreya Sans",sans-serif`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.fillStyle=f.col;ctx.strokeText(f.t,X,Y);ctx.fillText(f.t,X,Y);ctx.restore()}
    if(f.k==='htxt'&&p<1){const X=ox+(ax+.5+(f.dx||.3))*CS,Y=oy+(ay-.05)*CS-p*CS*.7;
      ctx.save();ctx.globalAlpha=p>.65?Math.max(0,(1-p)/.35):1;ctx.font=`800 ${Math.round(CS*.32)}px "Alegreya Sans",sans-serif`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.fillStyle=f.col;ctx.strokeText(f.t,X,Y);ctx.fillText(f.t,X,Y);ctx.restore()}
    if(f.k==='mcd'&&p<.3){const X=ox+(ax+.5)*CS,Y=oy+(ay+.5)*CS;ctx.save();ctx.strokeStyle=`rgba(200,200,200,${.6*(1-p/.3)})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(X,Y,CS*(.45+p),0,7);ctx.stroke();ctx.restore()}}
  // круг перезарядки удара героя
  if(now<mfNext){const k=1-(mfNext-now)/(heroCd()*1000),X=ox+(ax+.5)*CS,Y=oy+(ay+.5)*CS;ctx.save();ctx.strokeStyle='rgba(255,226,154,.55)';ctx.lineWidth=2;ctx.beginPath();ctx.arc(X,Y+CS*.36,CS*.14,-Math.PI/2,-Math.PI/2+k*Math.PI*2);ctx.stroke();ctx.restore()}}
function mfBtn(){const b=$('#mfB');if(b){b.hidden=!inRaid();b.textContent=MFN()[MF()]}}
$('#mfB').onclick=()=>{S.home.mf=(MF()+1)%3;mfT=null;save();mfBtn();
  say([Lx('Старый бой: при встрече открывается отдельный экран боя.'),Lx('Бой на карте, «тап»: каждое нажатие по врагу рядом — один удар. Долгое нажатие — оценить врага.'),Lx('Бой на карте, «авто»: нажми на врага — герой подойдёт и будет бить сам, пока враг жив. Долгое нажатие — оценить врага.')][MF()])};
