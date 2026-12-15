/* ---------- советы: короткие, ненавязчивые, каждый — один раз и только в нужный момент ---------- */
// не больше одного совета за раз, пауза между советами, никогда во время боя и окон; можно выключить в «Отдыхе»
const TIPS=[
 ['chase',()=>CH().length>0,Lx('Тебя заметили! Попробуй убежать: одни враги быстро выдыхаются, другие гонятся долго. Лестница и выход наверх обрывают любую погоню. Или прими бой — из боя тоже можно сбежать.')],
 ['bag',()=>S.bag&&(S.bag.gold>0||S.bag.items.length||S.bag.food>0),Lx('Добыча лежит в рюкзаке. Она станет твоей, только если вернёшься в убежище. Погибнешь — рюкзак пропадёт.')],
 ['stairs',()=>!S.surf&&S.ex>=0&&S.seen[S.ey*W+S.ex]===2,Lx('Это лестница вниз. Глубже — опаснее, но и добыча богаче.')],
 ['exitup',()=>!S.surf&&S.ox>=0&&S.seen[S.oy*W+S.ox]===2,Lx('Это выход наверх — путь обратно в долину. Оттуда добычу можно донести до путевого камня.')],
 ['torch',()=>!S.surf&&S.torch<=30,Lx('Факел гаснет с каждым шагом. Подбирай масло, а когда станет темно — из мрака полезут Твари. Не задерживайся.')],
 ['log',()=>LOG.length>=6,Lx('Пропустил сообщение? Нажми на строку внизу экрана — там журнал последних событий.')],
 ['relic',()=>(S.relics||[]).length>0,Lx('Реликвия действует до конца вылазки. Все действующие эффекты — в значке слева вверху: нажми на него.')]];
const TIPGAP=30000;let tipT=0,tipLast=-1e9;
function tipsOff(){return tutSeen('off')}
function tipHide(){const e=$('#tip');if(e.hidden)return;clearTimeout(tipT);e.classList.add('out');setTimeout(()=>{e.hidden=true;e.classList.remove('out')},300);tipLast=performance.now()}
function tipCheck(){if(!inRaid()||busy()||tipsOff()||!$('#tip').hidden||performance.now()-tipLast<TIPGAP)return;
  const t=TIPS.find(([k,c])=>!tutSeen('h:'+k)&&c());if(!t)return;tutMark('h:'+t[0]);
  const e=$('#tip');e.innerHTML=`<div><b>${Lx('Совет')}</b>${t[2]}</div><span class="x" aria-hidden="true">×</span>`;e.classList.toggle('fx',!$('#fxbar').hidden);e.classList.remove('out');e.hidden=false;
  clearTimeout(tipT);tipT=setTimeout(tipHide,Math.max(6500,t[2].length*65));tipLast=performance.now()}
$('#tip').onclick=tipHide;setInterval(tipCheck,1500);
let Q=null;
function springTrap(kind,ready){
  if(!tutSeen('qte'))return teach('qte',Lx('Сработала ловушка!'),Lx('<p>Ловушку можно избежать, если среагировать вовремя.</p><div class="tutq"><div class="qt"></div><div class="qr"></div></div><div class="tutl"><span><i style="border-color:#ff5a4f"></i>рано или поздно</span><span><i style="border-color:#9fe0a0"></i>жми!</span></div><p>Красное кольцо сжимается к белому кругу. Когда кольцо совпадёт с кругом, оно станет <b style="color:#9fe0a0">зелёным</b> — тапни в этот момент. Успел — ловушка не заденет. Не успел — получишь урон, но ловушка никогда не убивает.</p><p class="hint" style="margin:0">Чем выше ловкость, тем шире зелёное окно.</p>'),()=>springTrap(kind,600));
  const T=TRAPS[kind],wait=ready||900;Q={kind,T,t0:performance.now()+wait,win:Math.min(.5,.3+stA('agi')*.01),done:0};
  $('#qT').textContent=Lt`Ловушка! ${T.n}`;$('#qX').textContent=T.txt+Lx(' Приготовься…');$('#qR').style.transform='scale(2.6)';$('#qR').classList.remove('hot');$('#qte').hidden=false;$('#qte').classList.remove('ok','bad');setTimeout(()=>{if(Q&&!Q.done&&Q.T===T)$('#qX').textContent=Lx('Тапни, когда кольцо станет зелёным!')},wait);
  try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}
  const tick=ts=>{if(!Q||Q.done)return;const k=Math.max(0,(ts-Q.t0)/Q.T.t),sc=2.6-2.2*k;$('#qR').style.transform=`scale(${Math.max(.4,sc)})`;$('#qR').classList.toggle('hot',Math.abs(sc-1)<=Q.win/2);if(sc<=.4)return qteEnd(false);requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
}
function qteTry(){if(!Q||Q.done||performance.now()<Q.t0)return;const k=Math.max(0,(performance.now()-Q.t0)/Q.T.t),sc=2.6-2.2*k;qteEnd(Math.abs(sc-1)<=Q.win/2)}
function qteEnd(ok){
  const T=Q.T,h=H_();Q.done=1;$('#qte').classList.add(ok?'ok':'bad');let msg;
  if(ok){msg=Lt`Ты увернулся: ${T.n.toLowerCase()} не задели тебя.`;$('#qX').textContent=Lx('Увернулся!')}
  else{const d=Math.max(1,Math.round(maxHp()*T.dmg*(1-red(armorPts())*.5)));h.hp=Math.max(1,h.hp-d);msg=Lt`${T.n}: −${d} здоровья.${h.hp===1?Lx(' Ты едва жив!'):''}`;$('#qX').textContent=Lt`−${d} здоровья`;
    FX.push({k:'flash',t0:performance.now()});try{navigator.vibrate&&navigator.vibrate([80,40,80])}catch(e){}}
  if(T.noise){const c=noise(6);if(c)msg+=Lt` Грохот разбудил врагов поблизости: ${c}.`}
  setTimeout(()=>{$('#qte').hidden=true;Q=null;say(msg);hud();save()},ok?600:800);
}
const ALT_A={
  crypt:[Lx('Над грудой костей возвышается плита из чёрного камня.'),Lx('Между урнами стоит алтарь, залитый старым воском.'),Lx('В нише крипты прячется алтарь, обвитый ржавыми цепями.'),Lx('У стены стоит саркофаг, крышку которого превратили в алтарь.')],
  cave:[Lx('Из воды поднимается камень, обросший светящимися кристаллами.'),Lx('Сталагмиты срослись в подобие алтаря.'),Lx('На затопленном уступе стоит алтарь, покрытый солью.'),Lx('В гроте стоит каменная чаша, полная неподвижной воды.')],
  swamp:[Lx('Посреди трясины гниёт алтарь из сросшихся корней.'),Lx('Мох затянул каменную чашу с тёмной водой.'),Lx('Над топью стоит идол, обвешанный костяными амулетами.'),Lx('Из ила торчит алтарь, оплетённый бледными лозами.')],
  forge:[Lx('Алтарь выкован из цельной наковальни, и металл ещё тёплый.'),Lx('Над трещиной в полу, откуда бьёт жар, стоит каменная чаша.'),Lx('Пепел осел на алтаре слоем в палец.'),Lx('Алтарь сложен из шлака, и в его щелях тлеют угли.')]};
const ALT_G=[Lx('Безликую Мать'),Lx('Пепельного Короля'),Lx('Слепую Стражницу'),Lx('Первый Огонь'),Lx('Утонувшего Бога'),Lx('Того, кто ждёт внизу'),Lx('Хозяйку Тлеющих Свечей')];
const ALT_B=[Lx('Руны на камне восхваляют '),Lx('Резьба на камне изображает '),Lx('Полустёртая надпись велит не гневить '),Lx('Кто-то выцарапал молитву, обращённую к ')];
const ALT_C=[Lx('Камень тёплый, будто живой.'),Lx('Из щелей тянет могильным холодом.'),Lx('Ты слышишь шёпот, но не можешь разобрать слов.'),Lx('На камне засохли чужие следы крови.'),Lx('Руны вспыхивают в такт твоему сердцу.'),Lx('Рядом лежат истлевшие подношения.'),Lx('Пламя факела клонится к алтарю, будто его тянет.'),Lx('Тишина вокруг такая, что звенит в ушах.')];
const ALT_D=[Lx('Алтарь примет кровь — или молитву, но на молитву неизвестно, чем ответит.'),Lx('Кровь алтарь примет охотно. Ответ на молитву — как повезёт.'),Lx('За кровь алтарь дарует силу, а за молитву может и проклясть.')];
function altarText(){const a=ALT_A[S.biome]||ALT_A.crypt,b=pick(ALT_B);
  const g=b.endsWith(Lx(' к '))?pick([Lx('Безликой Матери'),Lx('Пепельному Королю'),Lx('Слепой Стражнице'),Lx('Первому Огню'),Lx('Утонувшему Богу'),Lx('Тому, кто ждёт внизу'),Lx('Хозяйке Тлеющих Свечей')]):pick(ALT_G);
  return `${pick(a)} ${b}${g}. ${pick(ALT_C)} ${pick(ALT_D)}`}
function relicDraw(c,id){const r=RELICS[RID(id)]||RELICS[0],col=r[5];
  const gl=c.createRadialGradient(50,58,3,50,58,40);gl.addColorStop(0,col+'aa');gl.addColorStop(1,col+'00');c.fillStyle=gl;c.fillRect(0,0,100,100);
  c.save();c.lineJoin='round';c.lineCap='round';
  if(id==='shroom'){c.fillStyle='#e8dcc0';c.fillRect(45,52,10,24);c.beginPath();c.ellipse(50,52,22,13,0,Math.PI,0);c.fillStyle=grad(c,0,38,0,54,'#c9a46a','#6b4a2e');c.fill();c.fillStyle='#f4ead2';[[42,46],[54,43],[60,49]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,2.4,0,7);c.fill()})}
  else if(id==='feather'){c.translate(50,56);c.rotate(-.6);c.beginPath();c.moveTo(0,-30);c.quadraticCurveTo(14,-6,0,26);c.quadraticCurveTo(-14,-6,0,-30);c.fillStyle=grad(c,-14,0,14,0,'#2a3040','#8fa3c8');c.fill();c.strokeStyle='#cfd8ea';c.lineWidth=1.5;c.beginPath();c.moveTo(0,-26);c.lineTo(0,32);c.stroke()}
  else if(id==='bone'){c.translate(50,58);c.rotate(.6);c.fillStyle='#e8dcc0';c.fillRect(-4,-22,8,44);[[-22],[22]].forEach(([y])=>{c.beginPath();c.arc(-5,y,6,0,7);c.arc(5,y,6,0,7);c.fill()});c.strokeStyle='#8a7a5a';c.lineWidth=1.5;c.strokeRect(-4,-18,8,36)}
  else if(id==='fang'){c.beginPath();c.moveTo(38,34);c.quadraticCurveTo(50,30,62,34);c.quadraticCurveTo(58,62,50,80);c.quadraticCurveTo(42,62,38,34);c.fillStyle=grad(c,0,34,0,80,'#f4ead2','#b8a888');c.fill();c.strokeStyle='#5a3a2a';c.lineWidth=2;c.stroke();c.fillStyle='#a3262a';c.beginPath();c.arc(50,76,3,0,7);c.fill()}
  else if(id==='coin'){c.beginPath();c.ellipse(50,58,20,20,0,0,7);c.fillStyle=grad(c,30,38,70,78,'#ffe9a8','#9a7420');c.fill();c.strokeStyle='#5c4410';c.lineWidth=2.5;c.stroke();c.beginPath();c.ellipse(50,58,13,13,0,0,7);c.stroke();c.fillStyle='#5c4410';c.font='800 16px Cinzel,serif';c.textAlign='center';c.fillText('Ψ',50,64)}
  else if(id==='ember'){c.beginPath();c.moveTo(34,70);c.lineTo(40,48);c.lineTo(56,42);c.lineTo(68,56);c.lineTo(62,74);c.closePath();c.fillStyle='#2a1a14';c.fill();c.strokeStyle='#ff9a3d';c.lineWidth=2.5;c.beginPath();c.moveTo(42,62);c.lineTo(50,54);c.lineTo(58,62);c.stroke();c.fillStyle='#ffd36a';c.beginPath();c.arc(52,40,3,0,7);c.arc(46,32,2,0,7);c.fill()}
  else if(id==='idol'){c.fillStyle=grad(c,0,30,0,80,'#8a6aa8','#3a2850');c.beginPath();c.moveTo(40,80);c.lineTo(42,46);c.quadraticCurveTo(50,26,58,46);c.lineTo(60,80);c.closePath();c.fill();c.fillStyle='#ffd36a';c.beginPath();c.arc(46,48,2.5,0,7);c.arc(54,48,2.5,0,7);c.fill();c.strokeStyle='#120a18';c.lineWidth=2;c.beginPath();c.moveTo(52,34);c.lineTo(48,50);c.lineTo(53,62);c.stroke()}
  else if(id==='eye'){c.beginPath();c.arc(50,58,18,0,7);c.fillStyle=grad(c,32,40,68,76,'#f4f8ff','#9ab0c8');c.fill();c.beginPath();c.arc(54,56,8,0,7);c.fillStyle='#2a9a94';c.fill();c.beginPath();c.arc(55,55,3.5,0,7);c.fillStyle='#071214';c.fill();c.fillStyle='#fff';c.beginPath();c.arc(51,52,2,0,7);c.fill()}
  else{c.beginPath();c.moveTo(50,80);c.bezierCurveTo(22,62,26,36,42,38);c.quadraticCurveTo(50,40,50,46);c.quadraticCurveTo(50,40,58,38);c.bezierCurveTo(74,36,78,62,50,80);c.fillStyle=grad(c,30,38,70,80,'#b8c0ca','#4e545e');c.fill();c.strokeStyle='#22252b';c.lineWidth=2;c.stroke();c.strokeStyle='#6fe0d8';c.lineWidth=1.5;c.beginPath();c.moveTo(42,50);c.lineTo(50,60);c.lineTo(58,52);c.stroke()}
  c.restore()}
function relicMenu(n){const o=S.obj[n];if(!o)return;const r=RELICS[RID(o.id)],had=(S.relics||[]).filter(x=>x===o.id).length;
  dialog(r[1],Lt`<canvas id="rlc" width="192" height="192" style="width:84px;height:84px;display:block;margin:0 auto 8px"></canvas><p class="lore" style="text-align:center">${r[2]}</p><dl class="sheet"><dt>Даёт</dt><dd style="color:${r[5]}">${r[4]}</dd><dt>Сколько</dt><dd>до конца вылазки</dd>${had?Lt`<dt>Уже есть</dt><dd>×${had} — эффекты складываются</dd>`:''}</dl><p class="hint" style="text-align:center">Находка исчезнет, когда ты вернёшься в убежище или погибнешь.</p>`,
    [[Lx('Взять'),()=>{if(S.obj[n]!==o)return;S.obj[n]=null;(S.relics||(S.relics=[])).push(o.id);floatTxt(`${r[1]}: ${r[4]}`,r[5]);say(Lt`Ты подобрал: ${r[1]}. ${r[4][0].toUpperCase()+r[4].slice(1)} до конца вылазки.`);const h=H_();h.hp=Math.min(h.hp,maxHp());hud();save()}],[Lx('Оставить'),()=>say(Lx('Ты оставил находку на месте.'))]]);
  const c=$('#rlc').getContext('2d');c.scale(1.92,1.92);relicDraw(c,o.id)}
function activeFx(){const h=H_(),rows=[];const row=(ic,col,n,d)=>rows.push(`<div class="fxr"><span style="color:${col}">${ic}</span><div><b style="color:${col}">${n}</b><small>${d}</small></div></div>`);
  if(inRaid()&&S.bl)row(I(S.bl==='weak'?'skull':'flame'),S.bl==='weak'?'#ff7a70':'#ffd36a',(S.bl==='weak'?Lx('Проклятие'):Lx('Благословение'))+' «'+BLESS[S.bl][0]+'»',BLESS[S.bl][1]);
  for(const k in BUFF)if(buff(k))row(I(BUFF[k][3]),k==='spd'?'#6fb4ff':'#ff9a5a',BUFF[k][1],Lt`${BUFF[k][2]} · ещё ${Math.ceil((S.bf[k]-Date.now())/1000)} с`);
  for(const[id,col,ms]of techFx()){const t=TECH.find(x=>x.id===id);row(I(t.ic),col,t.n,Lt`${t.d} · ещё ${Math.ceil(ms/1000)} с`)}
  if(inRaid()&&S.relics){const cnt={};S.relics.forEach(id=>cnt[id]=(cnt[id]||0)+1);for(const id in cnt){const r=RELICS[RID(id)];row(`<canvas class="rli" width="56" height="56" data-rl="${id}"></canvas>`,r[5],r[1]+(cnt[id]>1?' ×'+cnt[id]:''),r[4]+Lx(' · до конца вылазки'))}}
  Object.keys(SETS).forEach(sf=>{const c=setCnt(+sf);if(c>=2)row(I('armor'),'#5fd38a',Lt`Сет «${SETS[sf].n}» ${c}/5`,SETS[sf].b.filter(([n])=>c>=n).map(x=>x[2]).join('; '))});
  (h.perks||[]).forEach(id=>{const p=PERKS.find(x=>x[0]===id);if(p)row(I('star'),'#e8dccb',Lx('Талант «')+p[1]+'»',p[2])});
  return rows.length?Lt`<h2 style="margin-top:12px">Действует сейчас</h2>${rows.join('')}`:''}
let fxSig='';
function fxBar(){const B=$('#fxbar');if(!B)return;const rd=inRaid();const cnt={};if(rd&&S.relics)S.relics.forEach(id=>cnt[id]=(cnt[id]||0)+1);
  const tf=techFx();for(const k in BUFF)if(rd&&buff(k))tf.push(['b:'+k,k==='spd'?'#6fb4ff':'#ff9a5a',S.bf[k]-Date.now()]);const sig=rd?JSON.stringify([cnt,S.bl||'',tf.map(x=>x[0]+(x[2]<800?'!':''))]):'';if(sig===fxSig)return;const old=fxSig;fxSig=sig;
  const ids=Object.keys(cnt);if(!rd||(!ids.length&&!S.bl&&!tf.length)){B.hidden=true;B.innerHTML='';return}
  let oc={};try{oc=old?JSON.parse(old)[0]:{}}catch(e){}
  B.innerHTML=(S.bl?`<span class="fi" style="color:${S.bl==='weak'?'#ff7a70':'#ffd36a'}">${I(S.bl==='weak'?'skull':'flame')}</span>`:'')+tf.map(([id,col,ms])=>`<span class="fi tk${ms<800?' end':''}" style="color:${col}">${I(id.startsWith('b:')?BUFF[id.slice(2)][3]:TECH.find(x=>x.id===id).ic)}</span>`).join('')+ids.map(id=>`<span class="fi${(oc[id]||0)<cnt[id]&&old?' new':''}"><canvas width="60" height="60" data-rl="${id}"></canvas>${cnt[id]>1?`<b>×${cnt[id]}</b>`:''}</span>`).join('');
  B.hidden=false;B.setAttribute('aria-label',Lx('Действует сейчас'));drawRelicIcons(B)}
$('#fxbar').onclick=()=>{if(busy())return;const html=activeFx();dialog(Lx('Действует сейчас'),html.replace(/<h2[^>]*>.*?<\/h2>/,''),[[Lx('Понятно')]]);drawRelicIcons($('#dB'))};
function drawRelicIcons(root){root.querySelectorAll('canvas[data-rl]').forEach(cv=>{const c=cv.getContext('2d');c.setTransform(cv.width/100,0,0,cv.height/100,0,0);relicDraw(c,cv.dataset.rl)})}
function altarMenu(o){
  if(o.used)return say(Lx('Алтарь потух. Его сила иссякла.'));
  const h=H_(),cost=Math.round(maxHp()*.2);
  const bless=()=>{const r=pick(['might','ward','light','life']);o.used=1;
    if(r==='light'){S.torch=Math.min(100,S.torch+40);say(Lx('Алтарь вспыхивает: факел +40.'));floatTxt(Lx('Факел +40'),'#ffd36a')}
    else if(r==='life'){h.hp=maxHp();say(Lx('Тёплый свет исцеляет все раны.'));floatTxt(Lx('Раны исцелены'),'#9fe0a0')}
    else{S.bl=r;say(Lt`Благословение «${BLESS[r][0]}»: ${BLESS[r][1]}.`);floatTxt(Lt`Благословение: ${BLESS[r][0]}`,'#ffd36a');floatTxt(BLESS[r][1],'#ffe9a8')}hud();save()};
  const curse=()=>{const r=pick(['weak','dark','wake']);o.used=1;
    if(r==='dark'){S.torch=Math.max(0,S.torch-25);say(Lx('Алтарь гасит свет вокруг: факел −25.'));floatTxt(Lx('Проклятие: факел −25'),'#ff7a70')}
    else if(r==='wake'){const c=noise(8);say(Lt`Алтарь издаёт вой. ${c?Lt`Проснулись враги: ${c}.`:Lx('К счастью, рядом никого.')}`);floatTxt(c?Lx('Проклятие: враги проснулись!'):Lx('Алтарь воет… но рядом никого'),'#ff7a70')}
    else{S.bl='weak';say(Lt`Проклятие «${BLESS.weak[0]}»: ${BLESS.weak[1]}.`);floatTxt(Lt`Проклятие: ${BLESS.weak[0]}`,'#ff7a70');floatTxt(BLESS.weak[1],'#ffb0a8')}hud();save()};
  if(!o.tx)o.tx=altarText();
  dialog(Lx('Древний алтарь'),Lt`<p>${o.tx}</p><dl class="sheet"><dt>Кровь</dt><dd>−${cost} здоровья, точно благословение</dd><dt>Молитва</dt><dd>бесплатно: благословение или проклятие</dd></dl>${S.bl?Lt`<p>Сейчас на тебе: «${BLESS[S.bl][0]}». Новое благословение заменит его.</p>`:''}`,
    [...(h.hp>cost?[[Lt`Кровь · −${cost}`,()=>{h.hp-=cost;bless()}]]:[]),[Lx('Помолиться'),()=>Math.random()<.55?bless():curse()],[Lx('Уйти')]]);
}
// шансы редкости растут с каждым этажом плавно и без ступенек, медленно подходя к пределу
function rarP(f){const e=(d,s)=>d>0?1-Math.exp(-d/s):0;return[.02+.35*e(f-1,12),.13*e(f-3,18),.035*e(f-6,25)]}
// boost — множитель удачи (запертый сундук, элита); minB — нижняя граница шанса синей
function rollRar(f,boost=1,minB=0){const[b,p,o]=rarP(f),x=Math.random();
  if(x<o*boost)return 3;if(x<(o+p)*boost)return 2;if(x<(o+p)*boost+Math.min(.6,Math.max(minB,b*boost)))return 1;return 0}
// сила вещи растёт с глубиной без предела, а ступень материала (название, рисунок) — до 6
const itemPow=f=>Math.floor((f-1)/2)+R(0,1);
function rollItem(force,boost,minB){
  const f=S.floor,p=itemPow(f);
  const rar=force!==undefined?force:rollRar(f,boost,minB);
  const it=makeItem(pick(['w','w','a','a','h','s','b']),Math.min(6,p),rar,R(0,2),p);
  if(it.type==='w'){const q=Math.random();if(q<.18)return makeBow(Math.min(6,p),rar,p);if(q<.33)return makeStaff(Math.min(6,p),rar,p);if(q<.45)return makeDagger(Math.min(6,p),rar,p)} // лук — почти каждое пятое оружие, посох — примерно каждое седьмое, кинжал — каждое восьмое
  return it.type==='w'&&Math.random()<.3?twoHand(it):it; // треть оружия — двуручное
}
function gear(force){
  const h=H_(),it=rollItem(force),rar=it.r||0;
  const slot=slotOf(it.type),rn=rar?` [${RAR[rar].n}]`:'';
  if(better(it,h[slot])){wear(it,x=>S.bag.items.push(x));return Lt`Ты надел: ${it.name}${rn} (${itemTxt(it)}).`}
  S.bag.items.push(it);return Lt`${it.name}${rn} убрано в рюкзак (${itemTxt(it)}).`;
}
// привал у лестницы: паёк из рюкзака лечит половину здоровья. Нельзя во время погони. Паёк — выбор: съесть сейчас или донести домой (старт вылазки, врата)
const REST_HP=.5;
const canRest=()=>S.bag&&S.bag.food>0&&H_().hp<maxHp()&&!CH().length;
function restTxt(){const b=S.bag||{},h=H_();if(!b.food)return Lx('<p class="hint">Привал: нужен паёк в рюкзаке — он лечит половину здоровья.</p>');
  if(CH().length)return Lx('<p class="hint">Привал невозможен: за тобой погоня.</p>');if(h.hp>=maxHp())return '';
  return Lt`<p class="hint">Привал: съешь паёк — +${Math.round(maxHp()*REST_HP)} здоровья. Пайков в рюкзаке: ${b.food}.</p>`}
function restBtn(){return canRest()?[[Lx('Привал · 1 паёк'),()=>{if(!canRest())return;const h=H_(),v=Math.min(maxHp()-h.hp,Math.round(maxHp()*REST_HP));S.bag.food--;h.hp+=v;floatTxt(Lt`Привал: +${v} здоровья`,'#9fe0a0');say(Lt`Ты перевёл дух у лестницы и съел паёк: +${v} здоровья. Пайков осталось: ${S.bag.food}.`);hud();save();askExit()}]]:[]}
function askExit(){
  if(S.sealed){dialog(Lx('Лестница запечатана'),Lt`<p>Чёрная печать держит проход вниз, пока жив Страж глубин. Он где-то рядом с лестницей.</p>`,[[Lx('Понятно')]]);return}
  dialog(Lx('Лестница вниз'),Lt`<p>Спуститься на этаж ${S.floor+1}? Там опаснее, но и добыча богаче. Вернуться сюда не получится.${S.floor+1>3?Lx(' Глубже 3-го этажа выход на поверхность есть не на каждом этаже.'):''}${(S.floor+1)%5===0?Lx(' Внизу ждёт Страж глубин.'):''}</p><p>Масла в факеле: ${S.torch}.</p>`+restTxt()+(S.floor%5===0&&!S.surf?Lx('<p class="hint">Страж повержен — отсюда Пелена вернёт тебя в убежище вместе с добычей.</p>'):'')+(S.floor+1>pelenaReach()?Lt`<p style="color:#ff7a70">${S.floor+1}-й этаж глубже, чем ты заходил в этом подземелье, — за пределами Пелены. Погибнешь там — потеряешь всё надетое.</p>`:''),
    [[Lx('Спуститься'),()=>{enterFloor(S.floor+1);save();hud();loading(Lt`Спуск на этаж ${S.floor}`,{k:'down'},Lt`${B.name} · этаж ${S.floor}`);
      say(S.floor%5===0?Lx('Здесь обитает Страж глубин. Лестница вниз запечатана, пока он жив.'):Lt`Этаж ${S.floor}. Здесь холоднее.`)}],...restBtn(),...(S.floor%5===0&&!S.surf?[[Lx('В убежище'),extract]]:[]),[Lx('Остаться'),()=>say(Lx('Лестница никуда не денется.'))]]); /* на этаже Стража после победы — путь домой, даже если сперва выбрал «Идти дальше» */
}
/* перерыв между зельями — только по времени, одинаковый для всех оружий (было 20 с или 3 раунда; в бою на карте раунды не считались). Замер 2026-12-15: 8/10/12 с почти равны, 20 с — заметно тяжелее */
const PCD_S=10;
const potReady=()=>!S.pcdT||Date.now()>=S.pcdT;
const potWait=()=>Lt`${Math.max(1,Math.ceil((S.pcdT-Date.now())/1000))} с`;
/* кольцо отсчёта на кнопке зелья: видно, когда можно пить, без лишних нажатий */
function potRing(){const P=$('#pot');if(!P||!S)return;const w=inRaid()&&!potReady()&&(H_().potions||0)>0;P.classList.toggle('pcd',w);if(w)P.style.setProperty('--p',(100*(1-(S.pcdT-Date.now())/(PCD_S*1000))).toFixed(1)+'%')}
setInterval(potRing,100);
function drink(inFight){
  const h=H_();if(!h.potions)return false;
  if(!potReady()){say(Lt`Зелье ещё не улеглось. Следующее — через ${potWait()}.`);floatTxt(Lt`Зелье через ${potWait()}`,'#ffb0a8');return false}
  const mh=maxHp();if(h.hp>=mh&&!inFight){say(Lx('Ты и так полон сил.'));return false}
  const v=Math.round(mh*(has('alch')?.6:.4)*intK());h.potions--;if(S.rs)S.rs.pf=0;oqPot();S.pcdT=Date.now()+PCD_S*1000;S.pcdR=S.fr||0;h.hp=Math.min(mh,h.hp+v);
  if(!inFight)say(Lt`Ты выпил зелье: +${v} здоровья.`);hud();save();return v;
}

