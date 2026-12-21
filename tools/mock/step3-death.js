// Макеты шага 3 (гибель, спасательная вылазка): настоящие экраны игры + новые блоки поверх. Игру не меняет.
// Запуск: node tools/mock/step3-death.js → docs/design/mock/step3/*.png
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'../../index.html')+'#test';const OUT=path.resolve(__dirname,'../../docs/design/mock/step3');
const CSS=`
.chs{display:flex;flex-direction:column;gap:8px;margin:6px 0 12px}
.chc{display:flex;gap:12px;align-items:flex-start;text-align:left;width:100%;padding:12px;background:#1a1519;border:1.5px solid #3a2f36;border-radius:0;color:var(--ink);min-height:0}
.chc.on{border-color:#e3b14c;background:#241c12;box-shadow:0 0 0 1px #e3b14c55 inset}
.chc .rd{flex:none;width:20px;height:20px;border-radius:50%;border:2px solid #7a6a58;margin-top:2px}
.chc.on .rd{border-color:#e3b14c;background:radial-gradient(#e3b14c 45%,transparent 50%)}
.chc b{display:block;font:800 17px var(--fh);margin-bottom:3px}.chc small{display:block;font:500 13.5px var(--fb);color:var(--dim);line-height:1.35}
.chc .pay{display:flex;gap:6px;margin-top:8px}.chc .pay span{border:1.5px solid #8a6a2a;padding:5px 10px;font:800 14px var(--fb);color:#f3d27a;display:flex;align-items:center;gap:5px}
.chc .pay span.off{opacity:.4}.chc .pay svg{width:16px;height:16px}
.pinl{margin:8px 0 4px;padding:8px 10px;background:#15121a;border-left:3px solid #8a7aa8;font:600 13.5px var(--fb);color:#cfc4e0;line-height:1.4}
.pinl b{color:#f3e6c8}
.rsc{display:flex;gap:12px;align-items:center;margin:0 0 12px;padding:12px;background:linear-gradient(90deg,#2a1d10,#1a1519);border:2px solid #c9a25a;box-shadow:0 0 18px #e3b14c33}
.rsc canvas{width:64px;height:64px;flex:none;border:2px solid}
.rsc .t{flex:1;min-width:0}.rsc h4{margin:0 0 2px;font:800 17px var(--fh);color:#f3d27a}
.rsc p{margin:0;font:600 13px var(--fb);color:var(--dim);line-height:1.35}.rsc p b{color:#f3e6c8}
.rsc .gd{display:inline-block;margin-top:4px;font:700 12px var(--fb);color:#9fd49a;border:1px solid #4a7a46;padding:1px 6px}
.rsc button{flex:none;min-height:0;padding:10px 12px;font:800 15px var(--fb)}
.rban{position:fixed;left:10px;right:10px;top:118px;z-index:50;display:flex;align-items:center;gap:10px;padding:8px 10px;background:#1d160ee6;border:1.5px solid #c9a25a;color:#f3e6c8;font:700 14px var(--fb)}
.rban canvas{width:36px;height:36px;border:1.5px solid}.rban small{display:block;color:var(--dim);font:600 12px var(--fb)}
.rban.mar{border-color:#e2483f;background:#2a1010e6}
.mk4tag{position:fixed;right:10px;top:8px;z-index:60;background:#000a;color:#9fc4ff;font:700 11px var(--fb);padding:2px 6px;border:1px dashed #5a7ab0}`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(300);
 await p.addStyleTag({content:CSS});
 { // const из игры недоступны из evaluate — даём копии для макета (иконки, цвета редкостей)
   const src=require('fs').readFileSync(path.resolve(__dirname,'../../src/js/09-home.js'),'utf8'),i0=src.indexOf('const IC=')+9,i1=src.indexOf('};',i0)+1;
   const IC=eval('('+src.slice(i0,i1)+')');
   await p.evaluate(IC=>{window.IC=IC;window.I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]||IC.dot}</svg>`;
     window.RAR=[{c:'#d8d0c4'},{c:'#6aa8ff'},{c:'#c77dff'},{c:'#ffb347'}];window.rq=it=>' rq'+Math.min(3,(it&&it.r)||0)},IC)}
 const sh=async(n,w=500)=>{await p.waitForTimeout(w);await p.screenshot({path:`${OUT}/${n}.png`})};
 await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;const S=__ash.S(),o=S.home,h=S.hero;S.mode='raid';S.floor=9;S.dun='forge';
   window.LW=srcDo('elite',()=>makeItem('w',4,2,0,9));LW.hs={r:23,g:1,l:0};S.mode='home';h.weapon=LW;h.armor=makeItem('a',3,1);h.helmet=makeItem('h',2,0);h.boots=makeItem('b',2,1);h.shield=makeItem('s',2,0);
   o.bd=Object.assign(o.bd||{},{forge:6});o.gold=2400;o.med=1;o.food=4;renderHome()});
 // 1. Гибель
 await p.evaluate(()=>{const h=__ash.S().hero;h.weapon=null;}); // вещь уже снята — на сцене её нет
 await p.evaluate(()=>{const h=__ash.S().hero,it=LW,c=RAR[it.r].c,chip=(x,i,k)=>`<span style="color:${RAR[x.r||0].c}"><canvas width="48" height="48" data-${k}="${i}"></canvas>${esc(x.name)}</span>`,crk=[h.armor,h.helmet,h.boots,h.shield];
   const html=`<canvas class="retcv" data-ok="0"></canvas><div class="sumt"><div><b>9-й</b><small>глубина</small></div><div><b>14</b><small>врагов повержено</small></div><div><b>+310</b><small>опыта</small></div></div>`
   +`<p class="sumh bad">Потеряно на 9-м рубеже</p><div class="lootL"><button class="lootR big" style="--c:${c}"><canvas class="ic${rq(it)}" width="104" height="104" data-x="1" style="border-color:${c}"></canvas><span><b style="color:${c}">${esc(it.name)}</b><small>осталось на рубеже · вернуть можно одной спасательной вылазкой</small></span></button></div>`
   +`<div class="chs"><button class="chc on"><i class="rd"></i><span><b>Вернусь сам</b><small>Бесплатно. Пока тебя нет, вещь может подобрать Мародёр.</small></span></button>`
   +`<button class="chc"><i class="rd"></i><span><b>Охрана Ордена</b><small>Двое бойцов Ордена постерегут вещь — Мародёра не будет. Принести её не могут: идти всё равно тебе.</small><span class="pay"><span>${I('crown')}Медаль ×1</span><span>${I('coin')}572</span></span></span></button></div>`
   +`<p class="sumh bad">Надломлено</p><div class="suml">${crk.map((x,i)=>chip(x,i,'ci')).join('')}</div><p class="hint">Надломленные вещи слабее на 30%, пока кузнец не починит.</p>`
   +`<p class="sumh bad">Пропало</p><div class="suml bad"><span>${I('coin')}212</span><span>зелья: 2</span><span>стрелы: 40</span><span>отмычки: 3</span></div>`
   +`<p class="pinl">Пелена не сдвинулась: закреплён <b>6-й рубеж</b> — глубже ты пока не возвращался живым. Рекорд глубины — <b>9-й</b>.</p>`
   +`<p class="hint" style="margin:4px 0 6px">Уровень и навыки остались с тобой.</p>`;
   dialog('Гибель',html,[['К костру']]);const B=document.getElementById('dB');itemIcon(B.querySelector('canvas[data-x]'),it);B.querySelectorAll('canvas[data-ci]').forEach(cv=>itemIcon(cv,crk[+cv.dataset.ci]))});
 await sh('m1_death');
 await p.evaluate(()=>{let e=document.querySelector('#dB .pinl');while(e){if(e.scrollHeight>e.clientHeight+4){e.scrollTop=e.scrollHeight}e=e.parentElement}});await sh('m1b_death_bottom');
 // 2. Распорядитель: карточка спасательной вылазки
 await p.evaluate(()=>{document.getElementById('dlg').hidden=true;warMenu('f');const L=document.querySelector('#dB .wrl'),it=LW,c=RAR[it.r].c;
   L.insertAdjacentHTML('afterbegin',`<div class="rsc"><canvas class="ic${rq(it)}" width="128" height="128" data-x="1" style="border-color:${c}"></canvas><div class="t"><h4>Спасательная вылазка</h4><p><b style="color:${c}">${esc(it.name)}</b> · Огненные недра · 9-й рубеж</p><p>Одна попытка. Добычи нет — только твоя вещь.</p><span class="gd">без охраны</span></div><button class="main">Идти<br><small>${I('food')}1</small></button></div>`);
   itemIcon(L.querySelector('canvas[data-x]'),it);const f=[...L.querySelectorAll('.wfc')].find(x=>/Огненные/.test(x.textContent));if(f){const q=f.querySelector('.wfm p');if(q)q.innerHTML=`${I('crown')}Закреплён: 6-й · рекорд 9-й<span class="wpe">Пелена до 6-го</span>`}});
 await sh('m2_front_rescue',700);
 // 3. Спасательная вылазка на карте
 await p.evaluate(()=>{document.getElementById('dlg').hidden=true;const S=__ash.S();S.hero.weapon=makeItem('w',3,0);S.hero.weapon.name='Орденский меч';startRaid();S.dun='forge';try{setBiome('forge')}catch(e){}enterFloor(9);S.obj.forEach((o,i)=>{if(o&&/chest/.test(o.k))S.obj[i]=null}); /* в спасательной сундуков нет */const [W]=__ash.WH();let k=0;for(let n=0;n<S.t.length&&!k;n++){if(!S.t[n]&&!S.obj[n]&&Math.abs(n%W-S.px)+Math.abs(((n/W)|0)-S.py)===3){S.obj[n]={k:'loot',L:{t:'gear',it:LW}};S.seen[n]=2;k=1}}
   const it=LW,c=RAR[it.r].c;document.body.insertAdjacentHTML('beforeend',`<div class="rban"><canvas width="72" height="72" data-x="1" style="border-color:${c}"></canvas><span>Спасение: <b style="color:${c}">${esc(it.name)}</b><small>Одна попытка · вниз нельзя · взял — Орден выведет к костру</small></span></div>`);
   itemIcon(document.querySelector('.rban canvas'),it)});
 await sh('m3_rescue_map',900);
 await p.evaluate(()=>{const S=__ash.S();S.obj.forEach((o,i)=>{if(o&&o.k==='loot')S.obj[i]=null});const r=document.querySelector('.rban');r.classList.add('mar');r.querySelector('span').innerHTML='Пусто — вещь подобрал <b style="color:#ff8a70">Мародёр</b><small>Он рядом: стрелка ведёт к нему. Победи — вещь упадёт.</small>'});
 await sh('m3b_rescue_marauder',300);
 // 4. Итог спасения
 await p.evaluate(()=>{document.querySelector('.rban').remove();const it=LW,c=RAR[it.r].c;
   const html=`<canvas class="retcv" data-ok="1"></canvas><p class="sumh ok">Вещь возвращена</p><div class="lootL"><button class="lootR big" style="--c:${c}"><canvas class="ic${rq(it)}" width="104" height="104" data-x="1" style="border-color:${c}"></canvas><span><b style="color:${c}">${esc(it.name)}</b><small>снова на тебе · Орденский меч сдан</small></span></button></div><p class="hint">Летопись вещи: «потеряна на 9-м рубеже, возвращена из рук Мародёра».</p><p class="hint">Опыт за спасение: +120. Добычи в спасательной нет.</p>`;
   dialog('Ты вернулся',html,[['В лагерь']]);itemIcon(document.querySelector('#dB canvas[data-x]'),it);__ash.S().hero.weapon=LW;drawRet(document.querySelector('#dB canvas.retcv'),performance.now())});
 await sh('m4_rescued',700);
 await p.evaluate(()=>{const it=LW,c=RAR[it.r].c;document.getElementById('dT').textContent='Поражение';const B=document.getElementById('dB');B.innerHTML=`<canvas class="retcv" data-ok="0"></canvas><p class="sumh bad">Потеряно навсегда</p><div class="suml bad"><span style="color:${c}"><canvas width="48" height="48" data-x="1"></canvas>${esc(it.name)}</span></div><p class="hint">Попытка была одна. Надетое — надлом, как при поражении; зелья и стрелы остались.</p>`;itemIcon(B.querySelector('canvas[data-x]'),it);__ash.S().hero.weapon=null;drawRet(B.querySelector('canvas.retcv'),performance.now())});
 await sh('m5_lost_forever',700);
 console.log('errs',errs);await b.close()})();
