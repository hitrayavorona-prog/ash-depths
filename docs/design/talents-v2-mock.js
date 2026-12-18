const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve('/home/user/ash-depths/index.html')+'#test';
const CSS=`
.tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin:2px -6px 0}
.tc{position:relative;padding:24px 5px 0;border:3px solid var(--c);outline:2px solid #0a0604;background:linear-gradient(var(--bg),#120c08 70%);box-shadow:inset 0 0 0 1px rgba(0,0,0,.6),inset 0 0 18px rgba(0,0,0,.6);display:flex;flex-direction:column;align-items:center;text-align:center;margin-top:22px;min-height:186px}
.tc::before,.tc::after{content:'';position:absolute;width:7px;height:7px;background:var(--c);top:-6px;left:-6px;outline:2px solid #0a0604}.tc::after{left:auto;right:-6px}
.tc .md{position:absolute;top:-24px;left:50%;transform:translateX(-50%);width:44px;height:44px;border-radius:50%;background:radial-gradient(circle at 50% 38%,var(--bg2),#120c08);box-shadow:0 0 0 3px var(--c),0 0 0 5px #0a0604,0 3px 6px rgba(0,0,0,.7);display:flex;align-items:center;justify-content:center}
.tc .md canvas{width:30px;height:30px;image-rendering:pixelated}
.tc h4{margin:0;font:700 15px/1.12 Cinzel,'Noto Serif Thai',Georgia,serif;color:#fff0d8;min-height:34px;display:flex;align-items:center;text-shadow:0 2px 0 #000}
.tc hr{width:80%;border:0;height:2px;background:linear-gradient(90deg,transparent,var(--c),transparent);margin:5px 0 6px}
.tc p{margin:0;font-size:13px;line-height:1.25;color:#e8dccb;flex:1}
.tc .ft{align-self:stretch;margin:8px -6px 0;padding:4px 2px 5px;border-top:2px solid var(--c);background:rgba(0,0,0,.35);font-size:12px;color:var(--c);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 4px;font-weight:700;line-height:1.25}
.tc .ft canvas{width:13px;height:13px;image-rendering:pixelated}
.tc .rl{flex-basis:100%;font-weight:400;color:#bfae92;font-size:11px}
.tc.sel{box-shadow:inset 0 0 0 1px rgba(0,0,0,.6),inset 0 0 18px rgba(0,0,0,.4),0 0 0 2px #fff0c0,0 0 18px var(--c);transform:translateY(-3px)}
.tc.leg{--c:#ffd65a}
.tc .new{position:absolute;top:22px;right:-3px;background:#ffd65a;color:#2a1600;font-size:10px;font-weight:800;padding:1px 4px}
.tact{display:grid;grid-template-columns:auto 1fr;gap:8px;margin-top:12px}
.tact .rr{min-height:46px;padding:4px 10px;background:#1c140d;border:2px solid #8a6a2a;color:#ffe29a;font-size:15px;display:flex;align-items:center;gap:6px}
.tact .tk{min-height:46px;font-size:16px}
.sch{display:grid;grid-template-columns:repeat(6,1fr);gap:3px;margin-top:4px}
.sch div{display:flex;flex-direction:column;align-items:center;gap:3px;padding:5px 0 4px;border:1px solid #3a3024;background:#16110d}
.sch canvas{width:22px;height:22px;image-rendering:pixelated}
.sch .pp{display:flex;gap:2px}.sch .pp i{width:8px;height:5px;background:#2a2219;border:1px solid #000}.sch .pp i.on{background:var(--c)}
.sch div.lg{border-color:#ffd65a;background:linear-gradient(#2a2010,#16110d)}
.sch small{font-size:10px;color:#bfae92;line-height:1}
.tnote{font-size:12px;color:#bfae92;text-align:center;margin:6px 0 0}
/* страница талантов */
.tsum{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid #6a5226;background:#18120d;font-size:14px;color:#e8dccb}
.tsum b{color:#ffd65a}
.tseal{margin:8px 0 2px;padding:8px;border:2px solid #8a6a2a;background:linear-gradient(#1c1510,#120d0a)}
.tseal h5{margin:0 0 6px;font:700 14px Cinzel,Georgia,serif;color:#ffd65a;text-align:center}
.tseal .sw{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.tseal .sw div{display:flex;align-items:center;gap:6px;padding:6px;border:2px solid #3a3024;background:#120d0a;font-size:13px;color:#bfae92}
.tseal .sw div.on{border-color:var(--c);color:#fff0d8;box-shadow:0 0 10px var(--c) inset}
.tseal .sw canvas{width:20px;height:20px;image-rendering:pixelated}
.tseal .sw b{display:block;font-size:11px;color:var(--c)}
.trow{display:grid;grid-template-columns:30px 1fr;gap:7px;align-items:start;padding:5px 7px;border:1px solid #3a3024;background:#16110d;margin-top:5px}
.trow>canvas{width:30px;height:30px;image-rendering:pixelated;background:#0d0906;border:2px solid var(--c);border-radius:50%;padding:4px;box-sizing:border-box}
.trow .hd{display:flex;align-items:center;gap:6px;font-weight:700;color:var(--c);font-size:14px}
.trow .hd .pp{display:flex;gap:2px;margin-left:auto}.trow .hd .pp i{width:10px;height:6px;background:#2a2219;border:1px solid #000}.trow .hd .pp i.on{background:var(--c)}
.trow .ch{display:flex;flex-wrap:wrap;gap:3px;margin-top:3px}
.trow .ch span{font-size:12px;padding:2px 5px;border:1px solid var(--c);color:#fff0d8;background:rgba(0,0,0,.35)}
.trow .ch span.off{border:1px dashed #4a3e30;color:#6e6150}
.trow .ch span.lg{border-color:#ffd65a;color:#8a7a50;border-style:dashed}
.trow .ch span.sel{box-shadow:0 0 0 1px #fff0c0}
.tdesc{margin-top:8px;padding:8px 10px;border:2px solid #e3884a;background:#1a110b;font-size:13px;color:#e8dccb}
.tdesc b{color:#ffb070}
.trs{margin-top:10px;width:100%;min-height:42px;background:#1c140d;border:2px solid #6a5226;color:#d8c8a8;font-size:14px}
`;
const ICONS=`
window.TIC={
fire:{c:{o:'#7a1e08',r:'#e0461a',y:'#ff9a2a',w:'#ffe8a0'},m:['......o......','.....oo......','.....oro.....','....orro..o..','...orryro.o..','...oryyrroo..','..orryyyrroo.','..oryywyyro..','..oryywwyro..','..orywwwyro..','...orywwro...','....ooooo....']},
blood:{c:{o:'#3a0606',r:'#c8202a',l:'#ff6a5a',w:'#ffd0c0'},m:['......o......','.....oro.....','.....oro.....','....orrro....','...orrrrro...','...olrrrrro..','..orlrrrrro..','..orwrrrrro..','..orrrrrrro..','...orrrrro...','....ooooo....']},
shadow:{c:{o:'#160a28',p:'#7a4ac8',l:'#c8a0ff',d:'#3a2068'},m:['....oooo.....','...oppppoo...','..oplloooo...','..opldo......','.oplpo.......','.oplpo.......','.opppo.......','.opppdo......','..opppdooo...','..oppppppoo..','...oppppoo...','....oooo.....']},
steel:{c:{o:'#141c26',s:'#9ab4d0',l:'#e0ecf8',d:'#4a6080',b:'#3a8ad0'},m:['.ooooooooooo.','.osslsssssdo.','.osllssbsddo.','.oslssbbbsdo.','.osssbbbbbdo.','.osssssbsddo.','.osssssssddo.','..ossssssdo..','..osssssddo..','...ossssdo...','....osddo....','.....ooo.....']},
veil:{c:{o:'#06201e',t:'#2ab8a8',l:'#a8fff0',k:'#041010',w:'#ffffff'},m:['.............','....ooooo....','..oottttto...','.ottlllltto..','ottlokkkolto.','otlokkwkkolto','otlokkkkkolto','.ottlokkoltto','..ottllllto..','...ooottoo...','.....ooo.....','.............']},
order:{c:{o:'#2a1800',g:'#e8b84a',l:'#fff0b0',r:'#a0281e',d:'#701810'},m:['oooooooooooo.','oglggggggglo.','.orrrrrrrro..','.orrrlrrrdo..','.orrlllrrdo..','.orrrlrrrdo..','.orrrlrrrdo..','.orrrrrrrdo..','.orrrrrrrdo..','.orrdorrrdo..','.ordo.ordo...','.oo....oo....']}};
window.ticDraw=(cv,k)=>{const I=TIC[k],g=cv.getContext('2d');cv.width=13;cv.height=13;I.m.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=='.'){g.fillStyle=I.c[ch];g.fillRect(x,y,1,1)}}))};`;
const SC={fire:['#ff8a3a','#3a1608','#5a240c','Огонь'],blood:['#ff5a4a','#3a0c0c','#5a1414','Кровь'],shadow:['#b08aff','#201238','#341c58','Тень'],steel:['#9ec4ec','#121c2a','#1e2e44','Сталь'],veil:['#4fd8c8','#0a2624','#123a36','Пелена'],order:['#f0c050','#2a1c08','#40300c','Орден']};
(async()=>{const b=await chromium.launch();
for(const [nm,w,h] of [['i15',393,852],['se',375,667]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});await p.goto(URL);
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1}')});await p.reload();await p.waitForTimeout(400);
 await p.addStyleTag({content:CSS});await p.addScriptTag({content:ICONS});
 // экран 1: выбор
 await p.evaluate(SC=>{newRun();document.getElementById('title').hidden=true;
  const card=(k,name,txt,role,sel,leg)=>{const s=SC[k];return `<div class="tc${sel?' sel':''}${leg?' leg':''}" style="--c:${s[0]};--bg:${s[1]};--bg2:${s[2]}"><div class="md"><canvas data-ic="${k}"></canvas></div>${leg?'<i class="new">ЛЕГЕНДА</i>':''}<h4>${name}</h4><hr><p>${txt}</p><div class="ft"><canvas data-ic="${k}"></canvas>${s[3]}<span class="rl">${role}</span></div></div>`};
  const pr=(k,n,lg)=>`<div class="${lg?'lg':''}" style="--c:${SC[k][0]}"><canvas data-ic="${k}"></canvas><span class="pp">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span><small>${SC[k][3]}</small></div>`;
  dialog('Новый талант!',`<div class="luu"><canvas id="lvSc"></canvas><div class="lut1"><canvas class="lul" width="16" height="28"></canvas><span>Новый талант!</span><canvas class="lul r" width="16" height="28"></canvas></div></div>
   <div class="tgrid">${card('fire','Печать Огня','Все твои приёмы поджигают врага на 3 с.','печать',1)}${card('steel','Стойка','Пока стоишь, урон по тебе −15%.','боевой')}${card('veil','Жатва','Убил врага с меткой — приём снова готов.','отдача')}</div>
   <div class="tact"><button class="rr">⟳ Перебросить (1)</button><button class="main tk">Взять «Печать Огня»</button></div>
   <div class="lub" style="margin-top:12px"><h3 class="luh" style="margin:0 0 4px;font-size:15px"><i></i>Школы · 3 таланта — легендарный<i></i></h3><div class="sch">${pr('fire',2)}${pr('blood',1)}${pr('shadow',0)}${pr('steel',1)}${pr('veil',0)}${pr('order',0)}</div></div>
   <p class="tnote">Выбор 5 из 9 · следующий — на 20-м уровне</p>`,[['Позже',()=>{}]]);
  document.getElementById('dT').hidden=true;document.querySelector('#dlg .card').classList.add('lvc');document.querySelector('#dK button').classList.remove('main');
  document.querySelectorAll('#dB .lul').forEach(lvLaurel);lvScene(document.getElementById('lvSc'));document.querySelectorAll('canvas[data-ic]').forEach(c=>ticDraw(c,c.dataset.ic))},SC);
 await p.waitForTimeout(2600);await p.screenshot({path:`${process.argv[2]}_pick_${nm}.png`});
 // экран 1б: легендарный в тройке
 await p.evaluate(SC=>{const g=document.querySelector('.tgrid');const s=SC.fire;g.children[1].outerHTML=`<div class="tc leg" style="--c:#ffd65a;--bg:#2a1e08;--bg2:#4a3410"><div class="md"><canvas data-ic="fire"></canvas></div><i class="new">ЛЕГЕНДА</i><h4>Пепельный след</h4><hr><p>За тобой 2 с тлеет пепел — враги на нём горят.</p><div class="ft" style="color:#ffd65a"><canvas data-ic="fire"></canvas>Огонь<span class="rl">легендарный</span></div></div>`;document.querySelectorAll('canvas[data-ic]').forEach(c=>ticDraw(c,c.dataset.ic));document.querySelectorAll('.sch div')[0].classList.add('lg');document.querySelectorAll('.sch div')[0].querySelectorAll('i').forEach(i=>i.classList.add('on'))},SC);
 await p.waitForTimeout(200);await p.screenshot({path:`${process.argv[2]}_leg_${nm}.png`});
 // экран 2: страница талантов (Герой → Таланты)
 await p.evaluate(SC=>{const row=(k,n,tk,off,lg,sel)=>`<div class="trow" style="--c:${SC[k][0]}"><canvas data-ic="${k}"></canvas><div><div class="hd">${SC[k][3]}<span class="pp">${[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</span></div><div class="ch">${tk.map(t=>`<span class="${t===sel?'sel':''}">${t}</span>`).join('')}${off.map(t=>`<span class="off">${t}</span>`).join('')}<span class="lg">★ ${lg}</span></div></div></div>`;
  dialog('Таланты',`<div class="tsum"><span>Взято <b>5 из 9</b></span><span>следующий — <b>20-й</b> уровень</span></div>
  <div class="tseal"><h5>Действует печать</h5><div class="sw"><div class="on" style="--c:${SC.fire[0]}"><canvas data-ic="fire"></canvas><span>Печать Огня<b>действует</b></span></div><div style="--c:${SC.veil[0]}"><canvas data-ic="veil"></canvas><span>Печать Пелены<b>нажми — сменить</b></span></div></div></div>
  ${row('fire',2,['Печать Огня','Раздуть пламя'],['Жар углей','Живое пламя'],'Пепельный след','Раздуть пламя')}
  ${row('veil',2,['Печать Пелены','Благосклонность'],['Жатва','Алхимик'],'Второе дыхание')}
  ${row('steel',1,['Стойка'],['Печать Стали','Пробой','Закалка'],'Бастион')}
  ${row('blood',0,[],['Печать Крови','Жажда','Берсерк','Резня'],'Неутолимый')}
  ${row('shadow',0,[],['Печать Тени','Беспощадность','Шаг в сторону','Следопыт'],'Призрак')}
  ${row('order',0,[],['Печать Ордена','Связка','Орденская выучка','Запасливый'],'Мастер приёмов')}
  <div class="tdesc"><b>Раздуть пламя</b> · Огонь · отдача<br>По горящему врагу +25% урона, горит на 1 с дольше.</div>
  <button class="trs">Сбросить все таланты · 1 200 золота</button>`,[['Закрыть',()=>{}]]);document.querySelectorAll('canvas[data-ic]').forEach(c=>ticDraw(c,c.dataset.ic))},SC);
 await p.waitForTimeout(300);await p.screenshot({path:`${process.argv[2]}_page_${nm}.png`});await p.evaluate(()=>{const d=document.querySelector('#dB');d.scrollTop=9999;const c=document.querySelector('#dlg .card');c.scrollTop=9999});await p.waitForTimeout(100);await p.screenshot({path:`${process.argv[2]}_page2_${nm}.png`});
 const full=await p.evaluate(()=>{const d=document.querySelector('#dlg .card');return [d.scrollHeight,d.clientHeight]});console.log(nm,'page scroll',full);
 await p.close()}
await b.close()})();
