/* ---------- fight ---------- */
function fight(n,queue=[],log){
  if(!S.home.tapE&&!$('#tapE'))$('#sE').insertAdjacentHTML('beforeend','<small id="tapE">'+Lx('нажми на врага, чтобы ударить')+'</small>');
  queue=queue.slice();const P0=S.py*W+S.px,adj=q=>Math.abs(q%W-P0%W)+Math.abs(((q/W)|0)-((P0/W)|0))===1;
  for(const c of CH())if(c.n!==n&&!queue.includes(c.n)&&S.obj[c.n]&&S.obj[c.n].k==='mon'&&adj(c.n))queue.push(c.n);
  S.chasers=CH().filter(c=>c.n!==n&&!queue.includes(c.n));
  F={n,m:S.obj[n].m,log:log||[],r:0,over:false,cd:S.cd||(S.cd={}),guard:false,bleed:null,queue};
  $('.vs').textContent=queue.length?Lt`против · ещё ${queue.length}`:Lx('против');
  $('#fEn').textContent=F.m.name;
  portrait($('#pH'),'hero');portraitE(F.m);
  entry(log?Lx('Следующий враг'):Lx('Начало боя'),`<span>${log?Lt`В бой вступает «${F.m.name}».`:Lt`Перед тобой враг «${F.m.name}». Нажимай на врага или «Удар».`}${queue.length?Lt` Рядом ещё: ${queue.map(q=>S.obj[q].m.name).join(', ')} — они будут бить сбоку, пока ждут очереди.`:''}</span>`);
  $('#fight').hidden=false;document.body.classList.add('infight');fui();
}
function entry(t,body){F.log.unshift(`<li><b>${t}</b>${body}</li>`);F.log=F.log.slice(0,60);$('#flog').innerHTML=F.log.join('');$('#flog').scrollTop=0}
function pop(side,text,cls){const dl=side==='#sH'&&F&&F.vd?F.vd:0;if(dl)return setTimeout(()=>{if(F)pop0(side,text,cls)},dl);pop0(side,text,cls)}
function pop0(side,text,cls){const e=document.createElement('div');e.className='dmg '+(cls||'');e.textContent=text;$(side).appendChild(e);setTimeout(()=>e.remove(),1250)}
function fui(){
  const h=H_(),m=F.m,mh=maxHp(),o=F.over;
  $('#fHh').style.width=Math.max(0,h.hp/mh*100)+'%';$('#fHt').textContent=`${Math.max(0,h.hp)} / ${mh}`;
  $('#fEh').style.width=Math.max(0,m.hp/m.max*100)+'%';$('#fEt').textContent=`${Math.max(0,m.hp)} / ${m.max}`;
  $('#hit').innerHTML=o?Lx('Продолжить'):I('sword')+Lx('Удар');
  skUi(true);
  const pr=potReady();setH($('#fpot'),I('potion')+Lx('Зелья ×')+potCount(h)+(!pr&&h.potions?` · ${potWait(true)}`:''));$('#fpot').disabled=o||!potCount(h)||(!(h.ps||h.pm)&&(h.hp>=mh||!pr));$('#flee').disabled=o;$('#flee').innerHTML=I('exit')+(o?Lx('Бежать'):Lt`Бежать · ${Math.round(fleeNow()*100)}%`);
}
function enemyHits(){
  const h=H_(),m=F.m;
  if(F.stun&&!F.amb){F.stun=0;return Lt`<span class="blk">${m.name} оглушён и пропускает удар.</span>`+sideHits()}
  const vd=F.vd||0;fxCls('#pE','lunge',Math.max(0,vd-80));
  const z=dmgHero(m,F.guard);
  if(z.dodge){pop('#sH',Lx('уклон'),'k');xfx('H','whoosh',vd);return Lt`<span class="blk">${m.name} атакует — ты уклонился.</span>`}
  const{d,cr,note}=z;h.hp-=d;if(F&&F.m&&!F.m.beast)S.lastBy=F.m.name;pop('#sH','−'+d,cr?'c':'');fxCls('#pH','hitF',vd);xfx('H','claw',vd);if(note)xfx('H','block',vd+60);if(cr)fxCls('#fight .card','crit',vd);
  return Lt`<span class="hurt">${m.name} бьёт: −${d} тебе${cr?Lx(', сокрушительный удар'):''}${note}.</span>`+(F.amb?'':sideHits());
}
// урон врага по герою: уклон, крит, броня, щит, оборона (общий для боя на экране и на карте)
function dmgHero(m,guard){
  if(admGodOn||m.dummy)return{dodge:1}; // админ-панель: бессмертие; манекен тренировки не ранит
  if(Math.random()<dodge()+(typeof tkDodgeT!=='undefined'&&performance.now()<tkDodgeT?.3:0))return{dodge:1}; // «Выпад с отходом»: +30% уворота на 1,5 с
  const cr=Math.random()<.06;let d=R(m.min,m.mx)*PACE().dmg*(1-red(armorPts()+(typeof tkArmT!=='undefined'&&F==null&&performance.now()<tkArmT?tkArmV:0),m.f)); /* «Трофейная броня» */if(cr)d*=1.7;if(m._k)d*=m._k; // _k — множитель особого удара (рывок Стража)
  if(S.bl==='ward')d*=.8;d*=1-SP('dr');d*=trRubK();d*=tmStoneK(); // «Последний рубеж»; «Каменная закалка»
  let note='';const bk=blk();if(bk&&Math.random()<bk/100){d*=.5;note=Lx(', щит принял удар')}if(guard){d*=.3;note+=Lx(', оборона поглотила большую часть');}if(typeof tkDrT!=='undefined'&&performance.now()<tkDrT)d*=.6; // «Вихрь-заслон»
  if(typeof tkInK!=='undefined'&&F==null)d*=tkInK(m); // 5в: «Изнуряющая рана», «Бережливый выплеск»
  return{d:Math.max(1,Math.round(d)),cr,note,bk:!!note,otp:!!note&&trBlock()}; // «Ответ» — блок готовит крит
}
function sideHits(){
  let t='';for(const q of F.queue){const o=S.obj[q];if(!o||o.k!=='mon'||Math.random()>.35)continue;const m=o.m;
    if(Math.random()<dodge()){t+=Lt`<span class="blk">${m.name} заходит сбоку — ты уклонился.</span>`;continue}
    const d=Math.max(1,Math.round(R(m.min,m.mx)*(1-red(armorPts(),m.f))*(F.guard?.3:1)*(1-SP('dr'))));H_().hp-=d;pop('#sH','−'+d);
    t+=Lt`<span class="hurt">${m.name} бьёт сбоку: −${d}.</span>`}
  return t;
}
// уворот зависит от врага: ловкий уворачивается чаще, тяжёлый почти никогда. Оглушённый и пригвождённый не уворачивается, замедленный — вдвое реже; манекен тоже
const DODGE={bat:.12,shade:.12,spider:.08,horror:.06,ghoul:.04,skel:.03,dknight:.02,golem:0};
function dodgeCh(m){if(!m||m.dummy||m.duel)return 0;const now=performance.now();if(m.stunT>now||m.pinT>now)return 0;
  return ((DODGE[m.id]===undefined?.04:DODGE[m.id])+(m.elite&&m.elite===AFX[3][0]?.06:0))*(m.slowT>now?.5:1)} // замедленный уворачивается вдвое реже
function strike(mult,label,m=F.m,stk){let st=stk||null;
  if(Math.random()<dodgeCh(m))return{t:Lt`<span class="blk">${label}: враг увернулся.</span>`,pop:[Lx('уклон'),'k'],miss:1};
  if(has('b_bers'))mult*=1+.5*Math.max(0,1-2*H_().hp/maxHp()); // В3: Берсерк — с половины здоровья (25% здоровья → +25%, у нуля → +50%)
  let mkL=0;if(m.mk){mkL=Math.min(3,m.mk);mult*=1+[.4,.5,.6][mkL-1];m.mk=0;st=st||'mark'}
  if(F==null){if(m.brn&&has('f_fan')){mult*=1.25;st=st||'burn'} /* 6г: Раздуть пламя */if(has('s_dag')&&helpless(m))mult*=1.15} /* 6г: Беспощадность */ // 6в, Печать Пелены: метка — следующий удар сильнее (Жатва растит её до ×3)
  {const now=performance.now();if(m.pinX&&m.pinT>now){mult*=1.3;st=st||'pin'} /* «Мишень» */if(typeof tkNxT!=='undefined'&&now<tkNxT&&F==null){tkNxT=0;mult*=tkNxK} /* «Прицельный отскок»: следующий удар ×2 */}
  if(buff('mgt'))mult*=1.35;{const wk=wKind();if(wk)mult*=1+.01*mLvl(wk)}mult*=1+SP('dmg');if(S.bl==='might')mult*=1.2;else if(S.bl==='weak')mult*=.8;
  let cr=!fpClean()&&Math.random()<crit(),trc=null;if(F==null&&trFirst(m)){cr=true;trc='per'}if(F==null&&!m.dummy&&trOtpCrit()){cr=true;trc=trc||'otp'}if(tgCrit&&F==null){cr=true;tgCrit--} /* 6г: Шаг в сторону */let d=(fpClean()?+FP_SET.hd:R(atkMin(),atkMax()))*mult*(1-redM((m.crush?0:m.sund&&m.sund>performance.now()?m.def*(m.sundK||.5):m.def)*4)); /* «Раскол брони» — броня вдвое слабее */if(cr)d*=1.5;d=Math.max(1,Math.round(d));if(!st&&!m.crush&&m.sund>performance.now()&&m.def>0)st='sund';
  m.hp-=d;if(mkL&&m.hp<=0)m.reap=mkL; /* 6г: Жатва — убил удар метки */const ls=SP('ls'),hl=ls?Math.max(1,Math.round(d*ls)):0;if(hl)H_().hp=Math.min(maxHp(),H_().hp+hl);
  return{t:Lt`<span class="hit">${label}: −${d} врагу${cr?Lx(', критический удар'):''}${hl?Lt`, +${hl} тебе`:''}.</span>`,pop:['−'+d,cr?'c':''],d,cr,st,tr:trc};
}
// ---------- эффекты боя: вспышка портрета, выпад, пиксельные росчерки поверх ----------
let fLock=0;const fTap=fn=>{if(performance.now()<fLock)return;fn()};
function fxCls(sel,c,dl=0){const go=()=>{const el=$(sel);if(!el)return;el.classList.remove(c);void el.offsetWidth;el.classList.add(c);setTimeout(()=>el.classList.remove(c),620)};dl?setTimeout(go,dl):go()}
const XFX={E:[],H:[]};let xfxRaf=0;
function xfx(side,kind,dl=0,o={}){if(RM)return;const add=()=>{XFX[side].push(Object.assign({kind,t0:performance.now(),dur:XDUR[kind]||400},o));if(!xfxRaf)xfxRaf=requestAnimationFrame(xfxDraw)};dl?setTimeout(add,dl):add()}
const XDUR={slash:460,slash2:460,sparks:560,claw:510,drops:700,block:560,whoosh:400};
// сетка 48×48 поверх портрета
function xLine(c,u,x0,y0,x1,y1,p,core,edge,w=2.2){const h=Math.min(1,p/.4),a=p<.4?1:Math.max(0,1-(p-.4)/.6),dx=x1-x0,dy=y1-y0,L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;c.globalAlpha=a;
  for(let i=0;i<=L;i++){const t=i/L;if(t>h||t<h-.7)continue;const x=x0+dx*t,y=y0+dy*t,th=Math.sin(t*Math.PI)*w+.4;for(let k=-th;k<=th;k+=.7){c.fillStyle=Math.abs(k)<th*.45?core:edge;c.fillRect(Math.round(x+nx*k)*u,Math.round(y+ny*k)*u,u,u)}}c.globalAlpha=1}
const XDRAW={
  slash:(c,p,u,f)=>xLine(c,u,40,6,8,42,p,'#ffffff','#ffd36a',f.big?3.4:2.2),
  slash2:(c,p,u)=>xLine(c,u,8,8,40,40,p,'#ffffff','#ffb040',2.6),
  sparks:(c,p,u)=>{const a=1-p;for(let i=0;i<10;i++){const an=i/10*6.28+.4,r=4+p*18*(1-p*.4);c.globalAlpha=a;c.fillStyle=i%2?'#fff0b0':'#ffb040';c.fillRect(Math.round(24+Math.cos(an)*r)*u,Math.round(24+Math.sin(an)*r)*u,u,u)}c.globalAlpha=1},
  claw:(c,p,u)=>{[[-6,0],[0,-2],[6,0]].forEach(([dx,dy],i)=>xLine(c,u,12+dx,8+dy,30+dx,40+dy,Math.max(0,p-i*.08),'#ffd8c8','#e2483f',1.6))},
  drops:(c,p,u)=>{c.fillStyle='#c8261e';c.globalAlpha=1-p*.6;[[20,18],[28,22],[24,14]].forEach(([x,y],i)=>{const yy=y+p*16+i*2;c.fillRect(x*u,Math.round(yy)*u,u,u*2);c.fillRect((x-1)*u,Math.round(yy+1)*u,u*3,u)});c.globalAlpha=1},
  block:(c,p,u)=>{c.globalAlpha=p<.6?1:1-(p-.6)/.4;pxStamp(c,['.kkkkk.','kwwwwwk','kwbbbwk','kwbbbwk','.kwbwk.','..kwk..','...k...'],{k:'#1a2030',w:'#e8f0ff',b:'#7aa0d8'},18*u,(16-p*4)*u|0,u*2);c.globalAlpha=1},
  whoosh:(c,p,u)=>{c.globalAlpha=1-p;c.fillStyle='#c8d8f0';for(let i=0;i<3;i++)c.fillRect(Math.round(10+p*20+i*3)*u,(18+i*6)*u,u*6,u);c.globalAlpha=1}
};
function xfxDraw(now){xfxRaf=0;let any=false;for(const s of ['E','H']){const cv=$('#x'+s);if(!cv)continue;const c=cv.getContext('2d'),u=cv.width/48;c.clearRect(0,0,cv.width,cv.height);
    XFX[s]=XFX[s].filter(f=>now-f.t0<f.dur);for(const f of XFX[s]){any=true;XDRAW[f.kind](c,(now-f.t0)/f.dur,u,f)}
    if(s==='E'&&F&&F.stun&&!F.over&&!$('#fight').hidden){any=true;for(let i=0;i<3;i++){const an=now/380+i*2.09,x=24+Math.cos(an)*10,y=8+Math.sin(an)*3;c.fillStyle='#ffe066';c.fillRect(Math.round(x)*u,Math.round(y)*u,u,u);c.fillRect(Math.round(x-1)*u,Math.round(y)*u,u*3,u/2|0||1)}}}
  if(any&&!RM)xfxRaf=requestAnimationFrame(xfxDraw)}
// побеждённый враг рассыпается на пиксели
function dissolve(cv,dl=180){const myF=F;setTimeout(()=>{if(!cv||F!==myF||RM){return}const c=cv.getContext('2d'),W0=cv.width,H0=cv.height,img=c.getImageData(0,0,W0,H0).data,B=6,P=[];
  for(let y=0;y<H0;y+=B)for(let x=0;x<W0;x+=B){const i=((y+B/2|0)*W0+(x+B/2|0))*4;if(img[i+3]>40)P.push({x,y,c:`rgb(${img[i]},${img[i+1]},${img[i+2]})`,vx:(Math.random()-.5)*1.6,vy:-Math.random()*1.8,d:Math.random()*.25+(1-y/H0)*.15})}
  const t0=performance.now(),step=now=>{if(F!==myF||$('#fight').hidden)return;const t=(now-t0)/1100;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,W0,H0);let live=0;
    for(const p of P){const q=Math.max(0,t-p.d);if(q>=1)continue;live++;c.globalAlpha=q<.1?1:1-q;const k=q*60;c.fillStyle=p.c;c.fillRect(Math.round(p.x+p.vx*k),Math.round(p.y+p.vy*k+.09*k*k),B,B)}
    c.globalAlpha=1;if(live)requestAnimationFrame(step)};requestAnimationFrame(step)},dl)}
function round(kind){
  if(F.over)return F.done();
  const m=F.m;F.r++;F.guard=false;let lines='';
  let s;
  if(kind==='power'){s=strike(2,Lx('Мощный удар'));setCd('power')}
  else if(kind==='guard'){F.guard=true;s=strike(.5,Lx('Ты бьёшь из обороны'));setCd('guard')}
  else if(kind==='bleed'){s=strike(1,Lx('Рваная рана'));if(s.d){F.bleed={n:3,d:Math.max(2,Math.round(power()*.35))};s.t+=Lx('<span class="hit">Враг истекает кровью.</span>')}setCd('bleed')}
  else s=strike(1,Lx('Ты бьёшь'));
  lines+=s.t;pop('#sE',...s.pop);fLock=performance.now()+700;fxCls('#pH','lunge');
  if(s.miss)xfx('E','whoosh',140);else{fxCls('#pE','hitF',140);xfx('E','slash',110,{big:kind==='power'});if(s.cr){xfx('E','slash2',230);xfx('E','sparks',190);pop('#sE',Lx('крит!'),'cl');fxCls('#fight .card','crit',140);try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}}}
  if(s.d&&m.hp>0){const wk=wKind();
    if(wk==='axe'&&!F.bleed&&Math.random()<mRank('axe')*.08){F.bleed={n:3,d:Math.max(2,Math.round(power()*.3))};lines+=Lx('<span class="hit">Топор рассекает плоть: кровотечение.</span>')}
    if(wk==='mace'&&Math.random()<mRank('mace')*.06){F.stun=1;lines+=Lx('<span class="hit">Булава оглушает врага!</span>');pop('#sE',Lx('оглушён'),'s');xfx('E','sparks',320)}}
  if(F.bleed&&m.hp>0&&kind!=='bleed'){m.hp-=F.bleed.d;{const bd=F.bleed.d;setTimeout(()=>{if(F)pop0('#sE','−'+bd,'bl')},380)}xfx('E','drops',340);lines+=Lt`<span class="hit">Кровотечение: −${F.bleed.d}.</span>`;if(--F.bleed.n<=0)F.bleed=null}
  if(m.hp<=0){entry(Lx('Раунд ')+F.r,lines);dissolve($('#pE'));return win()}
  F.vd=640;const eh=enemyHits();F.vd=0;entry(Lx('Раунд ')+F.r,lines+eh);after();
}
function after(){S.fr=(S.fr||0)+1;if(H_().hp<=0)return die();fui();hud();save()}
function heroAttack(n){const o=S.obj[n];if(!o||o.k!=='mon')return;if(MF())return mfTap(n);const t0=performance.now();FX.push({k:'hl',n,t0},{k:'imp',n,t0:t0+300},{k:'flash',t0:t0+300});lock=1;stopMove();try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}
  setTimeout(()=>{lock=0;if(S.obj[n]===o)fight(n)},620)}
let DEATHQ=[];
const DKIND=id=>({deer:'fall',boar:'fall',skel:'bones',dknight:'bones',spider:'squash',bat:'fall',gob:'fall',cut:'fall',rsk:'bones',golem:'crumble',mimic:'crumble'})[id]||'ash';
function closeFight(){$('#fight').hidden=true;document.body.classList.remove('infight');F=null;flushPend();const t0=performance.now();DEATHQ.forEach(d=>FX.push(deathFx(d,t0)));DEATHQ=[]}
function deathFx(d,t0){const r=(a,b)=>a+Math.random()*(b-a),k=DKIND(d.id),f={k:'death',n:d.n,id:d.id,v:d.v||0,kind:k,t0,deep:d.deep,boss:d.boss};
  f.pc=Array.from({length:k==='crumble'?9:4},(_,i)=>({vx:r(-1.4,1.4),vy:r(-2.2,-.8),vr:r(-6,6),dl:i*.05,gx:r(-.35,.35)}));
  f.pt=Array.from({length:k==='ash'?26:12},()=>({x:r(.25,.75),y:r(.3,.85),vx:r(-.25,.25),vy:r(-.9,-.3),l:r(.6,1.3)}));return f}
// добыча охоты в долине (решение автора: без новых вещей): кабаний жир — фляга масла, рога и клыки кузнец берёт как окалину, редко — мясо на паёк
const BEAST_DROP={deer:{oil:0,scale:.25,food:.08},boar:{oil:.7,scale:.3,food:.12}}; // окалина урезана после замера «фермера» (tools/vale-farm.js): при 60/50% долина давала 4,3 окалины за заход — вдвое больше ранней вылазки
function beastDrop(m){const b=S.bag,p=BEAST_DROP[m.id]||{},t=[];
  if(Math.random()<p.oil){b.oil=(b.oil||0)+1;t.push(Lx('жир — масло для факела'));floatTxt(Lx('+1 масло'),'#e8c06a')}
  if(Math.random()<p.scale){if(!b.mat)b.mat={};b.mat.scale=(b.mat.scale||0)+1;t.push(m.id==='deer'?Lx('рога — кузнецу как окалина'):Lx('клыки — кузнецу как окалина'));floatTxt('+1 '+MATN.scale[0].toLowerCase(),MATN.scale[1])}
  if(Math.random()<p.food){b.food++;t.push(Lx('мясо — паёк'));floatTxt(Lx('+1 паёк'),'#e3b98a')}
  return t.length?' '+Lx('Охота: ')+t.join(', ')+'.':' '+Lx('Добычи с него нет.')}
let upPending=false;
function win(){
  const h=H_(),m=F.m,triv=!m.boss&&danger(m,true).q0>=TRIV;if(triv){m.xp=Math.max(1,Math.round(m.xp*.2));m.gold=Math.max(1,Math.round(m.gold*.3))}m.gold=S.rsc?0:gm(m.gold); /* спасательная: враги ничего не роняют */h.xp+=m.xp;S.bag.gold+=m.gold;h.kills++;if(S.rs){S.rs.k++;S.rs.xp+=m.xp}
  let mup='';{const X=h.mx||(h.mx={}),g=mxGainOf(m,triv),gain=k=>{const l0=mLvl(k);X[k]=(X[k]||0)+g*mxCatch(k);const l1=mLvl(k);if(l1>l0)mup+=mxUpTxt(k,l0,l1)};const wk=wKind();if(g){if(wk)gain(wk);if(hasShield())gain('shield')}if(mup&&MF())setTimeout(()=>say(mup.trim()),0)}
  DEATHQ.push({n:F.n,id:skOf(m),v:monV(m),deep:m.deep,boss:m.boss});S.obj[F.n]=null;const marD=m.mar&&S.rsc?rscMarDrop(F.n):''; /* 3г: Мародёр роняет вещь */
  const q=F.queue.filter(n=>S.obj[n]&&S.obj[n].k==='mon');
  if(!m.beast)oqKill(m,triv);let drop='',chestDrop=false,fmGot='';if(!S.rsc){if(m.beast){drop+=beastDrop(m);if(m.id==='boar'&&S.rs)S.rs.vb=1}if(m.boss){S.sealed=false;{const gl=((S.home.bg||{})[S.dun||S.biome])||[];dLog('boss',{N:S.floor,O:gl.includes(S.floor+1)?undefined:S.floor+1})}const o=S.home,gf=S.floor+1,bk=S.dun||S.biome;o.bg=o.bg||{};const GL=o.bg[bk]=o.bg[bk]||[],first=!GL.includes(gf);if(first){GL.push(gf);drop+=Lt` Аванпост отбит: теперь вылазку на этот фронт можно начать с ${gf}-го рубежа!`;if(gf===PF_MAX+2)drop+=Lx(' Дальше пройденные рубежи не сохраняются: глубже начать можно только с аванпоста — его держит Страж каждого 5-го рубежа.')}drop=Lx(' Печать с лестницы снята!')+drop+Lx(' Трофей: ')+dropG(first?(S.floor>=10&&Math.random()<.15?3:2):(Math.random()<BOSS_REP_EPIC?2:1),F.n)}else if(m.elite&&Math.random()<ELITE_DROP)drop=Lx(' Трофей: ')+dropG(rollRar(S.floor,2,.35),F.n,1);if(m.deep)drop+=Lx(' Трофей пришельца из глубин: ')+dropG(Math.random()<.12?2:1,F.n);
  if(m.boss&&S.floor>=ORE_BOSS_F&&!S.surf){bagOre(1);drop+=Lx(' Страж охранял жилу: +1 руда.')}
  if(m.boss){fmGot=fmBoss();if(fmGot)drop+=' '+fmTxt(fmGot)} /* 4д: материал фронта — раз с каждого Стража, сразу в лагерь */
  if(m.legend)drop+=Lx(' Трофей легенды: ')+dropG(Math.random()<.25?3:2,F.n);
  {const K=S.home.kc||(S.home.kc={});K[m.id]=(K[m.id]||0)+1}
  if(m.boss||m.legend)hsWorn(x=>{if(m.boss)x.g=(x.g||0)+1;else x.l=(x.l||0)+1});
  if(m.boss||m.legend){(S.bag.heads=S.bag.heads||[]).push({id:skOf(m),lg:m.legend||0,f:S.floor,bio:S.dun||S.biome,r:F.r,hp:Math.min(100,Math.max(1,Math.round(h.hp/maxHp()*100))),ts:Date.now()});drop+=Lx(' Голова врага теперь в рюкзаке. Донеси её до убежища — и она займёт место в Зале трофеев.')}
  if(triv&&!m.beast)drop+=Lx(' Враг слишком слаб для тебя: награда мала. Спускайся глубже.');
  if(!m.boss&&!triv&&!m.beast){const r=Math.random(),hor=m.id==='horror';
    if(Math.random()<(m.elite?.35:.06)){chestDrop=true;drop+=Lx(' Враг охранял запертый сундук!')}
    if(m.elite&&S.floor>=FM_F&&fmHere()&&Math.random()<FM_ELITE_P){const fk=bagFm(1);drop+=Lx(' Добыча: ')+MATN[fk][0]+'.'}
    if(hor?Math.random()<.5:r<.1){S.torch=Math.min(100,S.torch+25);drop+=hor?Lx(' Тварь оставила сгусток масла: факел +25.'):Lx(' У врага была фляга масла: факел +25.')}
    else if(r<.14){PEND.push({n:F.n,L:{t:Math.random()<.8?'potion':Math.random()<.5?'ps':'pm'}});drop+=Lx(' На землю упало зелье.')}
    else if(r<.20){PEND.push({n:F.n,L:{t:'picks',c:1}});drop+=Lx(' На землю упала отмычка.')}
    else if(!m.elite&&r<.26)drop+=Lx(' Добыча: ')+dropG(undefined,F.n);
    else if(!m.elite&&r<.32){const L={t:'mat',k:S.floor>=20&&Math.random()<.3?'moon':'scale',c:1};PEND.push({n:F.n,L});drop+=Lx(' Добыча: ')+lootName(L)+'.'}}
  if(m.id==='mimic')drop+=Lx(' Из пасти мимика выпало: ')+dropG(S.floor>=3&&Math.random()<.15?2:1,F.n);}
  if(chestDrop)S.obj[F.n]={k:'lchest',tier:lockTier(S.floor)};
  else if(!q.length){reveal(F.n%W,(F.n/W)|0)}
  let up=false,perkUp=false;while(h.xp>=need(h.lvl)){h.xp-=need(h.lvl);h.lvl++;stUp(h);up=true;dLog('lvl',{L:h.lvl},{once:1});if(PERK_LV.includes(h.lvl)&&(h.perks||[]).length+(h.perkPts||0)<PERK_LV.length){h.perkPts=(h.perkPts||0)+1;perkUp=true}}
  drop+=marD+mup;
  if(up){h.hp=maxHp();upPending=true}
  entry(Lx('Победа'),S.rsc?Lt`<span class="end">Враг «${m.name}» повержен: +${m.xp} опыта.${drop}${up?Lt` Новый уровень ${h.lvl}!`:''}</span>`:Lt`<span class="end">Враг «${m.name}» повержен: +${m.xp} опыта, +${m.gold} золота в рюкзак.${drop}${up?Lt` Новый уровень ${h.lvl}!`:''}</span>`);
  F.over=true;
  const fn=F.n;F.done=q.length?()=>{const log=F.log;closeFight();fight(q[0],q.slice(1),log)}:()=>{closeFight();
    const lvlUp=()=>{upPending=false;lvFlash(h.lvl,perkUp)}; /* в вылазке — только вспышка над героем; полный экран — в лагере (lvScreen) */
    if(m.boss){spot();const gf=S.floor+1;dialog(Lx('Страж повержен'),Lt`<p>Печать с лестницы снята. Аванпост теперь за Орденом: вылазку на этот фронт можно начинать сразу с ${gf}-го рубежа.</p><p>Можно вернуться в убежище прямо сейчас — трофей Стража заберёшь с собой. Или спуститься глубже.</p>${(fmGot?`<p style="color:${MATN[fmGot][1]}">${fmTxt(fmGot)}</p>`:'')+(up?Lt`<p style="color:var(--gold)">Новый уровень ${h.lvl}! Подробности — в лагере.</p>`:'')}`,
      [[Lx('В убежище'),()=>{upPending=false;flushPend();const bx=fn%W,by=(fn/W)|0;for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='loot'&&Math.max(Math.abs(i%W-bx),Math.abs(((i/W)|0)-by))<=4){grantLoot(o.L);S.obj[i]=null}}extract()}],[Lx('Идти дальше'),()=>{if(upPending)lvlUp();else say(Lx('Лестница вниз открыта.'))}]]);return}
    if(upPending)lvlUp();
    else say(m.mar&&S.rsc?Lt`Мародёр повержен: +${m.xp} опыта.`+drop:drop?drop.trim():S.rsc?Lt`Враг «${m.name}» повержен. +${m.xp} опыта.`:Lt`Враг «${m.name}» повержен. +${m.xp} опыта, +${m.gold} золота.`);
    spot();
    if(S.px===S.ex&&S.py===S.ey&&$('#dlg').hidden)askExit()};
  $('#hit').textContent=q.length?Lx('Следующий враг'):Lx('Продолжить');
  fui();if(q.length)$('#hit').textContent=Lx('Следующий враг');hud();save();
}
// Поражение и гибель (решение 2026-12-14). Поражение — здоровье кончилось не глубже рекорда (рекорд — на выходе из убежища: o.best меняется
// только по возвращении), а первые 5 рубежей всегда под Пеленой: Пелена вытаскивает к костру, сумка потеряна, надетое надломлено,
// зелья, отмычки и стрелы остаются. Гибель — глубже, «за пределами Пелены»: вариант В (шаг 3) — см. die().
// Граница — своя в каждом подземелье (решение владельца 2026-12-15): самый глубокий рубеж, на котором герой был в ЭТОМ подземелье
// (S.home.bd, обновляется ТОЛЬКО по возвращении — закреплённый рубеж). Цены, торговец, заказы — по закреплённому (holdF), рекорд o.best — слава.
const PELENA_SAFE=5,bdOf=b=>(S.home&&S.home.bd&&S.home.bd[b])||0,pelenaReach=()=>Math.max(PELENA_SAFE,S.dun?bdOf(S.dun):0);
/* закреплённый рубеж (шаг 3): bd — самый глубокий рубеж подземелья, с которого вернулся живым; holdF — наибольший по всем подземельям.
   От него — цены, товары торговца, заказы, бестиарий, оружие Ордена (иначе нарочная гибель на глубине открывала бы лучшие товары).
   Рекорд глубины o.best — только слава: двигается и при гибели */
const holdF=()=>{const o=S&&S.home;let m=1;if(o)for(const k in o.bd||{})m=Math.max(m,o.bd[k]||0);return m};
// трофеи (замечание владельца 2026-12-15: цвет обесценился, замер ботом): Страж — эпическая за первую победу, повторно — редкая и 15% эпическая;
// элита роняет вещь в 40% случаев, с удвоенной удачей (не ниже 35% редкой) — раньше редкая была всегда, а элиты на глубине до половины врагов
const BOSS_REP_EPIC=.15,ELITE_DROP=.4;
function bdSave(){const o=S.home;o.bd=o.bd||{};for(const k in S.dmx||{})o.bd[k]=Math.max(o.bd[k]||0,S.dmx[k])}
// Своё (взятое из убежища, S.rs.own) остаётся надломленным, даже если лежит в сумке; найденное в этой вылазке пропадает вместе с сумкой,
// даже если надето (просьба автора 2026-12-14: иначе через поражение можно без риска выносить находки). Старое сохранение без own — всё надетое своё.
function defeat(dfl){const fm=F&&F.m; /* для статистики: к F.done бой уже закрыт */dLog('defeat',{N:dfl||undefined});const h=H_(),o=S.home,rs=S.rs||{k:0,xp:0,lv:h.lvl},bg=S.bag||{gold:0,food:0,items:[]};
  const own=rs.own?new Set(rs.own):null,isOwn=it=>!own||own.has(it.id),fnd=SLOTS.filter(([k])=>h[k]&&!isOwn(h[k])).map(([k])=>[k,h[k]]);
  const bgIt=(bg.items||[]).filter(it=>!(own&&own.has(it.id))),home=own?(bg.items||[]).filter(it=>own.has(it.id)):[];
  const crk=SLOTS.map(([k])=>h[k]).filter(it=>it&&isOwn(it)).concat(home),kept=[];if(potCount(h))kept.push(Lx('зелья: ')+potCount(h));if(S.picks)kept.push(Lx('отмычки: ')+S.picks);if(S.arrows)kept.push(Lx('стрелы: ')+S.arrows);
  const sd={soft:1,fl:dfl,k:rs.k,xp:rs.xp,lv:h.lvl-rs.lv,lvl:h.lvl,gold:bg.gold,food:bg.food,mat:bg.mat,heads:(bg.heads||[]).length,items:bgIt.concat(fnd.map(x=>x[1])),fnd:fnd.length,crk:crk.slice(),kept,extra:[],back:[],ordLost:ordLost(),gc:{pot:potCount(h),picks:S.picks||0,arrows:S.arrows||0},dun:S.vale?'':S.dun||'',hold:bdOf(S.dun),rec:Math.max(o.best||0,dfl||0,S.maxF||0),tip:deathTip(F.m,potCount(h),bg.gold+bg.items.length)};
  entry(Lx('Поражение'),Lt`<span class="end">Ты пал в бою с врагом «${F.m.name}».</span>`);
  F.over=true;F.done=()=>{closeFight();crk.forEach(it=>it.crk=1);fnd.forEach(([k])=>h[k]=null);home.forEach(it=>o.stash.push(it));
    o.potions+=h.potions;o.ps=(o.ps||0)+(h.ps||0);o.pm=(o.pm||0)+(h.pm||0);h.potions=h.ps=h.pm=0;o.picks=(o.picks||0)+(S.picks||0);o.arrows=(o.arrows||0)+(S.arrows||0);
    o.gold+=insRefund(); // залог отменён: уплаченный в старом сохранении — назад
    if(S.rsc)sd.rsc=rscEnd(false);
    o.defeats=(o.defeats||0)+1;if(!S.rsc)o.best=Math.max(o.best,S.floor||0,S.maxF||0);rstEnd('def',fm); /* закреплённый рубеж (bd) — только по возвращении (шаг 3) */MAPK.forEach(k=>delete S[k]);S.mode='home';h.hp=maxHp();save();showHome();raidSum(false,sd)};
  fui();hud()}
/* Гибель — вариант В (шаг 3, владелец 2026-12-21, docs/design/step3-death.md). Гибель = поражение, и ещё:
   одна случайная СВОЯ надетая вещь остаётся на рубеже (её можно вернуть одной спасательной вылазкой), зелья, отмычки и стрелы пропадают.
   Закреплённый рубеж (Пелена, старт, цены, товары, заказы) не двигается — только рекорд глубины, он для славы.
   Какая вещь останется и подберёт ли её Мародёр — решено до сохранения: перезагрузка не перебросит. Медаль больше не спасает оружие (оплатит охрану — 3г). */
const MAR_P=.4; // доля «вещь подобрал Мародёр» (замер ботом 60/40)
function die(){const fm=F&&F.m,h0=H_(),dfl0=S.surf?0:(S.floor||0),deathP=!S.rsc&&dfl0>pelenaReach(); /* в спасательной вылазке пал — это поражение (вещь потеряна навсегда, 3в) */
  if(deathP&&!S.dlr){const own0=S.rs&&S.rs.own?new Set(S.rs.own):null,c=SLOTS.map(([k])=>h0[k]).filter(it=>it&&!it.oW&&(!own0||own0.has(it.id))),it=c.length?pick(c):null;S.dlr={id:it?it.id:null,mar:Math.random()<MAR_P?1:0}}
  S.dead=F.m;save(); /* гибель записана до анимации и итогов (поиск лазеек, 2026-12-20): перезагрузка её не отменит — при загрузке итог наступит сам */
  if(!deathP)return defeat(dfl0);
  dLog('death',{N:dfl0||undefined,K:S.lastBy||undefined});
  const h=H_(),o=S.home,dfl=dfl0,rs=S.rs||{k:0,xp:0,lv:h.lvl},bg=S.bag||{gold:0,food:0,items:[]},own=rs.own?new Set(rs.own):null,isOwn=it=>!own||own.has(it.id);
  const lk=SLOTS.find(([k])=>h[k]&&S.dlr.id&&h[k].id===S.dlr.id),left=lk?h[lk[0]]:null;
  const fnd=SLOTS.filter(([k])=>h[k]&&!isOwn(h[k])).map(([k])=>[k,h[k]]),bgIt=(bg.items||[]).filter(it=>!(own&&own.has(it.id))),home=own?(bg.items||[]).filter(it=>own.has(it.id)):[];
  const crk=SLOTS.map(([k])=>h[k]).filter(it=>it&&isOwn(it)&&it!==left).concat(home),gone=[];
  if(potCount(h))gone.push(Lx('зелья: ')+potCount(h));if(S.picks)gone.push(Lx('отмычки: ')+S.picks);if(S.arrows)gone.push(Lx('стрелы: ')+S.arrows);
  const sd={dead:1,fl:dfl,k:rs.k,xp:rs.xp,lv:h.lvl-rs.lv,lvl:h.lvl,gold:bg.gold,food:bg.food,mat:bg.mat,heads:(bg.heads||[]).length,items:bgIt.concat(fnd.map(x=>x[1])),fnd:fnd.length,crk:crk.slice(),gone,gc:{pot:potCount(h),picks:S.picks||0,arrows:S.arrows||0},left,dun:S.dun||'',
    hold:bdOf(S.dun),rec:Math.max(o.best||0,dfl,S.maxF||0),ordLost:ordLost(),tip:deathTip(F.m,potCount(h),bg.gold+bg.items.length)};
  entry(Lx('Гибель'),Lt`<span class="end">Ты пал в бою с врагом «${F.m.name}».</span>`);
  F.over=true;F.done=()=>{closeFight();crk.forEach(it=>it.crk=1);fnd.forEach(([k])=>h[k]=null);home.forEach(it=>o.stash.push(it));
    if(left){h[lk[0]]=null;const r={id:newId(),it:left,dun:S.dun||'',fl:dfl,t:Date.now(),mar:S.dlr.mar,g:0};
      if(lk[0]==='weapon'){const w=ordWeapon(left);h.weapon=w;r.ow=w.id;sd.ordW=w}
      {const pv=(o.res=o.res||[]).splice(0).map(rscLose);if(pv.length)sd.prev=pv[pv.length-1]} /* ждёт одна вещь: прежняя потеряна навсегда */o.res.push(r);sd.res=r;dLog('left',{N:dfl,I:left.name})}
    h.potions=h.ps=h.pm=0;o.gold+=insRefund();o.lost++;o.best=Math.max(o.best||0,dfl,S.maxF||0); /* рекорд — да; закреплённый (bd) — нет: он двигается только по возвращении */
    rstEnd('dead',fm);MAPK.forEach(k=>delete S[k]);S.mode='home';h.hp=maxHp();save();showHome();raidSum(false,sd)};
  fui();hud();
}
/* Оружие Ордена — взамен потерянного: того же вида, обычное, по закреплённому рубежу. Не продаётся, не разбирается, не точится (держится под замком).
   Вернул своё — Орден забирает (спасательная вылазка, 3в). Владение привязано к виду оружия, не к вещи, — не теряется */
function ordWeapon(lost){const p=itemPow(holdF()),t=Math.min(6,p),v=lost.v||0;
  const it=srcDo('order',()=>v===3?makeBow(t,0,p):v===4?makeStaff(t,0,p):v===5?makeDagger(t,0,p):makeItem('w',t,0,v,p));
  if(lost.th&&v<3)twoHand(it);it.oW=1;it.lk=1;delete it.nw;if(it.org)it.org.f=holdF(); /* подпись «N-й рубеж» = сила вещи (закреплённый), а не рубеж гибели */return it}
