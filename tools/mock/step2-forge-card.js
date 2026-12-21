const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve('/home/user/ash-depths/index.html')+'#test';const OUT='/tmp/claude-0/s/447826742143/scratchpad/mk';
const CSS=`
#mk{position:fixed;inset:0;z-index:999;background:var(--bg);color:var(--ink);font-family:var(--fb);overflow:hidden}
#mk *{box-sizing:border-box}
.mkh{display:flex;align-items:center;gap:10px;padding:12px 14px 4px}
.mkh .bk{width:44px;height:44px;border:2px solid #4a3c2a;display:grid;place-items:center;font-size:22px;color:var(--ink);flex:none}
.mkh h1{font:800 26px var(--fh);margin:0;flex:1}
.gold{border:2px solid #8a6a2a;padding:5px 10px;font:800 16px var(--fb);color:#f3d27a;display:flex;align-items:center;gap:6px}
.rk{display:flex;align-items:center;justify-content:space-between;padding:2px 14px 8px;font:600 13.5px var(--fb);color:var(--dim)}
.rk b{color:#e8c46a}.bookb{display:flex;align-items:center;gap:6px;border:1.5px solid #8a6a2a;padding:6px 10px;color:#f3e6c8;font:700 14px var(--fb)}
.bookb svg{width:18px;height:18px}
.matl{display:flex;gap:5px;padding:0 14px 10px}
.matl span{flex:1;display:flex;align-items:center;justify-content:center;gap:2px;background:#1b171d;border:1px solid var(--line);border-radius:8px;padding:3px 2px;font:800 15px var(--fb)}
.matl span.lo{border-color:#7a2a22;background:#2a1414}
.matl canvas{width:24px;height:24px}
.tabs{position:absolute;bottom:0;left:0;right:0;display:flex;background:#0f0c0f;border-top:1px solid #3a2a1a;padding:6px 6px 22px}
.tabs div{flex:1;text-align:center;padding:6px 0 4px;font:700 14px var(--fb);color:var(--dim);display:flex;flex-direction:column;align-items:center;gap:3px}
.tabs svg{width:26px;height:26px}.tabs .on{color:#f3d27a;box-shadow:inset 0 3px #e3b14c;background:#1d1712}
.tag4{display:inline-block;font:700 11px var(--fb);color:#9fc4ff;border:1px dashed #5a7ab0;padding:1px 6px;border-radius:6px;margin-left:6px;vertical-align:middle}
.body{padding:0 14px;overflow:hidden}
.sel{display:flex;gap:12px;align-items:center;background:#1a1519;border:1px solid var(--line);padding:10px;margin-bottom:8px}
.sel canvas{width:64px;height:64px;border:2px solid;flex:none;background:#0c0b0e}
.sel b{font:800 18px var(--fh);display:block}.sel small{color:var(--dim);font-size:13.5px}
.pips{display:flex;gap:4px;margin-top:4px}.pips i{width:16px;height:8px;background:#2c2630;border:1px solid #4a4050}.pips i.f{background:#e3b14c;border-color:#e3b14c}
.strip{display:flex;gap:7px;margin:0 -14px 10px;padding:0 14px;overflow:hidden}
.strip div{position:relative;flex:none}.strip canvas{width:52px;height:52px;border:2px solid;background:#141116;display:block}
.strip .on canvas{outline:3px solid #e3b14c;outline-offset:2px}
.strip em{position:absolute;left:2px;top:2px;font:800 9px var(--fb);font-style:normal;background:#2f6a3a;color:#dfffe0;padding:0 3px}
.strip p{margin:2px 0 0;font:700 11px var(--fb);color:#e8c46a;text-align:center}
.act{background:#18141a;border:1px solid var(--line);padding:10px 12px;margin-bottom:8px}
.act h4{margin:0 0 3px;font:800 17px var(--fh);display:flex;align-items:center}
.act p{margin:0 0 6px;font-size:14px;color:var(--dim);line-height:1.3}.act p b{color:var(--ink)}
.act .row2{display:flex;align-items:center;gap:8px}
.cost{flex:1;display:flex;gap:6px;flex-wrap:wrap;align-items:center;font:800 14px var(--fb)}
.cost span{display:flex;align-items:center;gap:2px}.cost canvas{width:22px;height:22px}.cost .no{color:#ff7a68}
.bt{min-height:46px;padding:0 16px;border:2px solid #8a6a2a;background:#141012;color:#f3e6c8;font:800 16px var(--fh);display:grid;place-items:center}
.bt.main{background:#9a2218;border-color:#ff8a50;color:#fff3e0}.bt.dis{opacity:.45}
.pw{color:#f3d27a;font-weight:800}
.chips{display:flex;gap:6px;margin-bottom:8px;flex-wrap:nowrap}.chips span{border:1.5px solid var(--line);padding:6px 9px;font:700 13.5px var(--fb);color:var(--dim);white-space:nowrap}.chips span.on{border-color:#e3b14c;color:#f3d27a;background:#231b10}
.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.grid div{position:relative;text-align:center}.grid canvas{width:100%;aspect-ratio:1;border:2px solid;background:#141116;display:block}
.grid p{margin:2px 0 0;font:700 12px var(--fb);color:#e8c46a}
.grid .on canvas{opacity:.55}.grid .ck{position:absolute;right:-3px;top:-3px;width:24px;height:24px;border-radius:50%;background:#e3b14c;color:#1a1206;font:900 15px var(--fb);display:grid;place-items:center;border:2px solid #0c0b0e}
.grid .lr{position:absolute;left:3px;bottom:22px;background:#2a3f6a;color:#cfe0ff;font:800 10px var(--fb);padding:1px 4px}
.grid .ws{position:absolute;left:3px;top:3px;background:#6a2a22;color:#ffd8cc;font:800 10px var(--fb);padding:1px 4px}
.sbar{position:absolute;left:0;right:0;bottom:84px;background:#1d1613;border-top:2px solid #8a6a2a;padding:10px 14px}
.sbar .l1{display:flex;justify-content:space-between;font:700 14px var(--fb);color:var(--dim);margin-bottom:6px}
.sbar .l1 b{color:var(--ink)}
.steps{display:flex;gap:4px;margin-bottom:8px}.steps div{flex:1;text-align:center;font:700 12.5px var(--fb);color:var(--dim);border-bottom:3px solid #2c2630;padding-bottom:4px}
.steps .d{color:#9fe0a0;border-color:#4f8a52}.steps .on{color:#f3d27a;border-color:#e3b14c}
.live{background:linear-gradient(#211a24,#18141a);border:1.5px solid #c77dff88;padding:10px;margin-bottom:8px}
.live .t{display:flex;gap:10px;align-items:center;margin-bottom:6px}.live canvas{width:60px;height:60px;border:2px solid #c77dff;flex:none;background:#0c0b0e}
.live b.n{font:800 18px var(--fh);color:#d9a6ff;display:block}.live small{color:var(--dim);font-size:13px}
.fx{font-size:13.5px;line-height:1.35;margin:0 0 3px;display:flex;gap:6px}.fx i{font-style:normal;width:16px;flex:none;text-align:center}
.fx .p{color:#9fe0a0}.fx .m{color:#ff9a88}.fx.q{color:#f3d27a}
.load{display:flex;align-items:center;gap:8px;margin-top:6px;font:700 13px var(--fb);color:var(--dim)}
.load .mkbar{flex:1;display:flex;gap:3px}.load .mkbar i{flex:1;height:10px;background:#2c2630}.load .mkbar i.f{background:#c77dff}.load .mkbar i.n{background:#c77dff66;outline:1px dashed #e0b8ff}
.mko{background:#18141a;border:1.5px solid var(--line);padding:9px 10px;margin-bottom:7px}
.mko.on{border-color:#e3b14c;background:#221b12}.mko.off{opacity:.5}
.mko .h{display:flex;align-items:center;gap:8px}.mko .h canvas{width:34px;height:34px;flex:none}.mko .h b{font:800 15.5px var(--fh);flex:1;color:var(--ink)!important;opacity:1}.mko .h em{font-style:normal;font:700 12.5px var(--fb);color:#d9a6ff}
.mko p{margin:4px 0 0;font-size:13px;color:var(--dim)}
.when{display:flex;gap:5px;flex-wrap:wrap;margin-top:6px}.when span{border:1.5px solid var(--line);padding:4px 8px;font:700 12.5px var(--fb);color:var(--dim)}.when .on{border-color:#e3b14c;color:#f3d27a}.when .lk{border-style:dashed;opacity:.6}
.nav2{position:absolute;left:14px;right:14px;bottom:92px;display:flex;gap:8px}.nav2 .bt{flex:1}
/* карточка */
.lt{background:#18141a;border:1px solid #4a3c2a;padding:8px 12px 6px;margin:0 0 12px}
.lt h5{margin:0 0 6px;font:800 14px var(--fh);color:#e8c46a;display:flex;align-items:center;gap:6px;letter-spacing:.02em}
.lt h5 svg{width:16px;height:16px}
.lt .r{text-align:left;display:flex;gap:8px;font-size:14px;line-height:1.35;margin-bottom:5px}.lt .r span:first-child{color:var(--dim);width:78px;flex:none}
.trt{background:#1d1622;border-left:3px solid #c77dff;padding:8px 10px;margin:0 0 10px;font-size:14px;line-height:1.35}
.trt b{color:#d9a6ff}
.isb2 button canvas{width:20px;height:20px;vertical-align:-5px}
.wh{position:absolute;left:0;right:0;top:0;background:#111;color:#9fc4ff;font:700 12px var(--fb);padding:4px 10px;text-align:center;z-index:1000;opacity:.0}
`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(300);
const src=require('fs').readFileSync('/home/user/ash-depths/src/js/09-home.js','utf8').split('\n');const i0=src.findIndex(l=>l.startsWith('const IC={')),i1=src.findIndex(l=>l.startsWith('const I=('));const icl=src.slice(i0,i1).join('\n');
 await p.addScriptTag({content:icl.replace('const IC=','window.IC=')+"\nwindow.I=(n,c='')=>`<svg class=\"i ${c}\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\">${IC[n]||IC.dot}</svg>`;window.RAR=[{c:'#d8d0c4'},{c:'#6aa8ff'},{c:'#c77dff'},{c:'#ffb347'}];window.MATK=['scale','moon','soul','heart','ore'];window.MATC={scale:'#b8b2a8',moon:'#7fb4ff',soul:'#c77dff',heart:'#ffa23d',ore:'#5fd0b0'};"});
 await p.addStyleTag({content:CSS});
 await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;const S=__ash.S(),o=S.home,h=S.hero;S.mode='raid';S.floor=34;S.dun='forge';
   window.MK={};const w=srcDo('lock',()=>makeItem('w',15,2,0));w.hs={r:41,g:2,l:1};w.org.t=Date.now()-3*864e5;MK.w=w;S.mode='home';
   h.weapon=srcDo('boss',()=>makeItem('w',13,1,0));h.weapon.up=2;MK.h=h.weapon;h.armor=makeItem('a',12,1);h.helmet=makeItem('h',10,0);h.boots=makeItem('b',11,2);
   o.stash=[w,makeItem('a',12,1),makeItem('h',3,0),makeItem('b',3,0),makeItem('s',4,2),makeItem('w',6,0,2),makeItem('a',5,0),makeItem('w',8,1,3),makeItem('h',7,0),makeItem('b',9,1),makeItem('w',4,0,4),makeItem('s',8,0)];
   o.mat={scale:12,moon:5,soul:2,heart:0,ore:1};o.gold=2400;renderHome();
   // помощники
   window.score=it=>((it.atk||0)*3+(it.arm||0)*2+(it.hp||0)/2+(it.blk||0)/2+(it.flee||0)/3)*(it.crk?.7:1);window.pow=it=>it?Math.round(score(it)):0;window.powUp=it=>{const c=JSON.parse(JSON.stringify(it));c.up=(c.up||0)+1;applyUp(c);return pow(c)};window.MKic=(root)=>{root.querySelectorAll('canvas[data-it]').forEach(c=>itemIcon(c,MK.L[+c.dataset.it]));root.querySelectorAll('canvas[data-mat]').forEach(c=>matIcon(c,c.dataset.mat));
     root.querySelectorAll('canvas[data-gem]').forEach(c=>{const g=c.getContext('2d'),[c1,c2]=c.dataset.gem.split(',');g.scale(c.width/100,c.height/100);const gl=g.createRadialGradient(50,55,4,50,55,50);gl.addColorStop(0,c1+'55');gl.addColorStop(1,c1+'00');g.fillStyle=gl;g.fillRect(0,0,100,100);
       g.beginPath();g.moveTo(50,14);g.lineTo(78,40);g.lineTo(66,84);g.lineTo(34,84);g.lineTo(22,40);g.closePath();const gr=g.createLinearGradient(20,14,80,84);gr.addColorStop(0,c1);gr.addColorStop(1,c2);g.fillStyle=gr;g.fill();g.strokeStyle='#120c0a';g.lineWidth=3;g.stroke();g.fillStyle='rgba(255,255,255,.45)';g.beginPath();g.moveTo(50,14);g.lineTo(40,40);g.lineTo(22,40);g.closePath();g.fill()})};
   MK.L=[];window.ii=(it)=>{MK.L.push(it);return MK.L.length-1};
   window.mkMats=(lo)=>`<div class="matl">${MATK.map(k=>`<span class="${lo===k?'lo':''}"><canvas width="48" height="48" data-mat="${k}"></canvas><b style="color:${MATC[k]}">${S.home.mat[k]||0}</b></span>`).join('')}</div>`;
   window.mkHead=(t,book)=>`<div class="mkh"><div class="bk">←</div><h1>${t}</h1><div class="gold">${I('coin')}2400</div></div>`+(book?`<div class="rk"><span>Звание: <b>Подмастерье</b> · сочетаний 3 из 5</span><span class="bookb">${I('scroll')}Книга</span></div>`:'');
   window.mkTabs=(on)=>`<div class="tabs">${[['f','Ковать','flame'],['u','Улучшить','burst'],['s','Разобрать','gem']].map(([k,n,i])=>`<div class="${on===k?'on':''}">${I(i)}${n}</div>`).join('')}</div>`;
   window.mkShow=(html)=>{let m=document.getElementById('mk');if(m)m.remove();m=document.createElement('div');m.id='mk';m.innerHTML=html;document.body.appendChild(m);MKic(m)};
 });
 const shot=async n=>{await p.waitForTimeout(250);await p.screenshot({path:`${OUT}/${n}.png`})};

 // ===== M1: карточка в лагере =====
 await p.evaluate(()=>{document.querySelector('[data-tab=gear]').click();homeCard('s:0');const P=document.querySelector('#isheet .isp');
   // убрать старые строки летописи, вставить блок
   P.querySelectorAll('.orgl').forEach(e=>e.remove());const lore=P.querySelector('.lore');
   const LT=`<div class="lt"><h5>${I('scroll')}Летопись вещи</h5>
     <div class="r"><span>Найдена</span><span>в запертом сундуке · 34-й рубеж · Огненные недра · 3 дня назад</span></div>
     <div class="r"><span>С героем</span><span><b>41</b> вылазка · <b>2</b> Стража · <b>1</b> Легенда</span></div></div>`;
   if(lore){lore.style.cssText='text-align:center;font-style:italic;color:var(--dim);margin:0 0 10px';lore.insertAdjacentHTML('afterend',LT)}
   const b2=P.querySelector('.isb2');const bs=b2.querySelectorAll('button');bs[1].innerHTML='Разобрать: <canvas width="40" height="40" data-mat="soul"></canvas>2 <canvas width="40" height="40" data-mat="ore"></canvas>1';bs[2].textContent='В кузницу →';
   P.querySelectorAll('canvas[data-mat]').forEach(c=>matIcon(c,c.dataset.mat))});
 await shot('m1_card_camp');

 // ===== M3: авторская вещь (шаг 4) =====
 await p.evaluate(()=>{const P=document.querySelector('#isheet .isp');P.querySelector('h3').innerHTML='<span style="color:#c77dff">«Пепельная Клятва Изгнанника»</span> <span style="color:#ffd27a;font-size:18px">✦</span>';
   P.querySelector('.ist small').innerHTML='эпическое · меч · <span style="color:#ffd27a">шедевр</span>';
   const lore=P.querySelector('.lore');lore.outerHTML=`<div class="trt"><p class="fx"><i>🔥</i><span><b>Пепельная закалка</b>: <span style="color:#9fe0a0">огонь +25%</span> · <span style="color:#ff9a88">прямой урон −10%</span></span></p>
     <p class="fx"><i>◆</i><span><b>Сталь Короля Праха</b>: <u>после трёх ударов подряд</u> — поджог</span></p><p class="fx" style="margin:0"><i>✧</i><span><b>Черта основы</b>: тихо гудит, когда рядом тварь из тьмы — тьма не скрывает врагов в 2 клетках</span></p></div>`;
   P.querySelector('.lt').innerHTML=`<h5>${I('scroll')}Летопись вещи</h5>
     <div class="r"><span>Рецепт</span><span>Ворон, Великий мастер</span></div>
     <div class="r"><span>Выковал</span><span>Лис · 31-й рубеж · 12 декабря</span></div>
     <div class="r"><span>Основа</span><span>из запертого сундука · 34-й рубеж</span></div>
     <div class="r"><span>С героем</span><span><b>41</b> вылазка · <b>2</b> Стража · <b>1</b> Легенда</span></div>`});
 await p.evaluate(()=>{document.querySelector('#isheet .isp').insertAdjacentHTML('afterbegin','<p style="margin:2px 0 6px;text-align:center"><span class="tag4">пример: вещь из кузницы · шаг 4</span></p>')});
 await shot('m3_card_forged');

 // ===== M2: карточка в вылазке =====
 await p.evaluate(()=>{document.querySelector('#isheet').remove();const S=__ash.S();S.home.food=3;startRaid(3);enterFloor(3);['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);S.bag.items.push(MK.w);
   S.mode='home';homeCard('s:0');S.mode='raid'});
 await p.evaluate(()=>{const P=document.querySelector('#isheet .isp');P.querySelector('.ishint').textContent='свайп вниз — закрыть · бой на паузе, пока открыто';
   const lore=P.querySelector('.lore');P.querySelectorAll('.orgl').forEach(e=>e.remove());
   lore.style.cssText='text-align:center;font-style:italic;color:var(--dim);margin:0 0 10px';
   lore.insertAdjacentHTML('afterend',`<div class="lt"><h5>${I('scroll')}Летопись вещи</h5><div class="r"><span>Найдена</span><span>в запертом сундуке · 34-й рубеж · только что</span></div><div class="r"><span>В лагере</span><span>продашь за ${__ash.itemVal(MK.w)} · разберёшь на <canvas width="40" height="40" data-mat="soul" style="width:18px;height:18px;vertical-align:-4px"></canvas>2 <canvas width="40" height="40" data-mat="ore" style="width:18px;height:18px;vertical-align:-4px"></canvas>1</span></div></div>`);
   P.querySelectorAll('canvas[data-mat]').forEach(c=>matIcon(c,c.dataset.mat));
   P.querySelector('.isb2').innerHTML='<button>Выбросить</button><button>Закрыть</button>';P.querySelector('.isb1 button').textContent='Надеть'});
 await shot('m2_card_raid');

 // ===== M4: Кузница · Улучшить =====
 await p.evaluate(()=>{document.querySelector('#isheet').remove();const S=__ash.S();S.mode='home';const h=S.hero,o=S.home;
   const eq=[h.weapon,h.armor,h.helmet,h.boots],st=o.stash.slice(0,6);
   const strip=[...eq.map((it,q)=>`<div class="${q===0?'on':''}"><canvas width="104" height="104" data-it="${ii(it)}" style="border-color:${RAR[it.r].c}"></canvas><em>надето</em><p>${pow(it)}</p></div>`),...st.map(it=>`<div><canvas width="104" height="104" data-it="${ii(it)}" style="border-color:${RAR[it.r].c}"></canvas><p>${pow(it)}</p></div>`)].join('');
   const w=h.weapon;
   mkShow(mkHead('Кузница',1)+mkMats()+`<div class="body">
   <div class="strip">${strip}</div>
   <div class="sel"><canvas width="128" height="128" data-it="${ii(w)}" style="border-color:${RAR[w.r].c}"></canvas><div><b style="color:${RAR[w.r].c}">${w.name}</b><small>надето · мощь <span class="pw">${pow(w)}</span> · заточка +2 из 4</small><div class="pips"><i class="f"></i><i class="f"></i><i></i><i></i></div></div></div>
   <div class="act"><h4>Заточка +2 → +3</h4><p>Мощь <b class="pw">${pow(w)} → ${powUp(w)}</b>. Без провала: что видишь, то и получишь.</p>
     <div class="row2"><div class="cost"><span><canvas width="44" height="44" data-mat="moon"></canvas>3</span><span>${I('coin')}60</span></div><div class="bt main">Заточить</div></div></div>
   <div class="act"><h4>Поднять до глубины<span class="tag4">шаг 4</span></h4><p>Вещь с <b>13-го</b> → на <b>34-й</b> рубеж (твой закреплённый). Имя, заточка и летопись сохраняются. Нужна основа: найденный меч с 34-го и глубже — она уйдёт в переплавку.</p>
     <div class="row2"><div class="cost"><span><canvas width="44" height="44" data-mat="moon"></canvas>6</span><span><canvas width="44" height="44" data-mat="ore"></canvas>1</span><span>${I('coin')}340</span></div><div class="bt">Основа: 1 есть</div></div></div>
   <div class="act"><h4>Перековать свойство<span class="tag4">шаг 4</span></h4><p>Сейчас: <b>побег +16%</b>. Выбор из освоенных свойств — 3 в Книге.</p>
     <div class="row2"><div class="cost"><span>${I('coin')}50</span></div><div class="bt">Выбрать</div></div></div>
   </div>`+mkTabs('u'))});
 await shot('m4_forge_upgrade');

 // ===== M5: Кузница · Разобрать =====
 await p.evaluate(()=>{const S=__ash.S(),o=S.home,sel=new Set([2,3,6,8,10]),lr=new Set([1,7,9]);
   const tiles=o.stash.map((it,q)=>`<div class="${sel.has(q)?'on':''}"><canvas width="128" height="128" data-it="${ii(it)}" style="border-color:${RAR[it.r].c}"></canvas>${sel.has(q)?'<i class="ck">✓</i>':''}${lr.has(q)?'<i class="lr">учит</i>':''}${q===0?'<i class="ws">41 выл.</i>':''}<p>${pow(it)}</p></div>`).join('');
   mkShow(mkHead('Кузница',1)+mkMats()+`<div class="body">
   <div class="chips"><span class="on">Все 12</span><span>Обычные 6</span><span>Редкие 4</span><span>Эпич. 2</span></div>
   <div class="row2" style="display:flex;gap:8px;margin-bottom:10px"><div class="bt" style="flex:1;min-height:40px;font-size:14.5px">Все обычные</div><div class="bt dis" style="flex:1;min-height:40px;font-size:14.5px">Снять отметки</div></div>
   <div class="grid">${tiles}</div>
   <p style="font-size:12.5px;color:var(--dim);margin:8px 0 0;text-align:center">Нажми — отметить. Подержи — рассмотреть. «учит» — разбор запишет свойство в Книгу.</p>
   </div>
   <div class="sbar"><div class="l1"><span>Отмечено: <b>5</b> · или продать за <b>142</b></span></div><div class="row2" style="display:flex;gap:8px;align-items:center"><div class="cost" style="font-size:15px"><span><canvas width="44" height="44" data-mat="scale"></canvas>×8</span><span><canvas width="44" height="44" data-mat="moon"></canvas>×2</span></div><div class="bt main" style="flex:none">Разобрать 5</div></div></div>`+mkTabs('s'))});
 await shot('m5_forge_salvage');

 // ===== M6: Кузница · Ковать (шаг 4) =====
 await p.evaluate(()=>{const S=__ash.S(),w=S.home.stash[0];
   mkShow(mkHead('Кузница',1)+mkMats()+`<div class="body">
   <p style="margin:0 0 6px;text-align:center"><span class="tag4">макет · в игру на шаге 4</span></p>
   <div class="steps"><div class="d">✓ Основа</div><div class="d">✓ Закалка</div><div class="on">3 Вставка</div><div>4 Клеймо</div></div>
   <div class="live"><div class="t"><canvas width="120" height="120" data-it="${ii(w)}"></canvas><div><b class="n">Пепельный палаш</b><small>урон <b style="color:var(--ink)">64–86</b> · мощь <span class="pw">226</span></small></div></div>
     <p class="fx"><i>🔥</i><span>Пепельная закалка: <span class="p">огонь +25%</span> · <span class="m">прямой урон −10%</span></span></p>
     <p class="fx"><i>◆</i><span>Сталь Короля Праха: при Выпаде — поджог</span></p>
     <p class="fx q"><i>?</i><span>Пепел и сталь Короля… «Не знаю, как поведут себя вместе», — кузнец</span></p>
     <div class="load">Нагрузка<div class="mkbar"><i class="f"></i><i class="f"></i><i class="f"></i><i class="f"></i><i class="n"></i><i class="n"></i><i class="n"></i><i></i><i></i></div><b style="color:var(--ink)">7 / 9</b></div></div>
   <div class="mko on"><div class="h"><canvas width="68" height="68" data-gem="#ff8a50,#7a1a08"></canvas><b>Сталь Короля Праха ×1</b><em>+3 нагрузки</em></div><p>Огонь: поджог. Когда:</p>
     <div class="when"><span class="on">при Выпаде</span><span>при Отбиве</span><span class="lk">после серии · Вел. мастер</span></div></div>
   <div class="mko"><div class="h"><canvas width="68" height="68" data-gem="#e0c060,#6a4a10"></canvas><b>Гнилой янтарь ×2</b><em>+2</em></div><p>Кровь замедляет врага. Когда: при крите · по раненому</p></div>
   <div class="mko off"><div class="h"><canvas width="68" height="68" data-gem="#8fe0ff,#1a5a7a"></canvas><b>Слеза глубин ×0</b><em>+2</em></div><p>Нет. Пещеры, с 10-го рубежа: элита и запертые сундуки.</p></div>
   </div><div class="nav2"><div class="bt">← Закалка</div><div class="bt main">Клеймо →</div></div>`+mkTabs('f'))});
 await shot('m6_forge_craft');

 // ===== M7: Книга кузнеца =====
 await p.evaluate(()=>{
   const sec=(t,x)=>`<h4 style="font:800 17px var(--fh);margin:12px 0 6px;color:#e8c46a">${t}</h4>${x}`;
   const li=(a,b,c='')=>`<div class="mko" style="padding:7px 10px;margin-bottom:5px${c}"><div class="h"><b style="font-size:14.5px">${a}</b><em style="color:var(--dim)">${b}</em></div></div>`;
   mkShow(`<div class="mkh"><div class="bk">←</div><h1>Книга кузнеца</h1></div><div class="body">
   <p style="margin:0 0 6px;text-align:center"><span class="tag4">макет · в игру на шаге 4</span></p>
   <div class="act"><h4>Подмастерье → Кузнец</h4><p>Открыто разных сочетаний: <b>3 из 5</b>. Звание даёт возможности, а не силу.</p><div class="load" style="margin:0"><div class="mkbar"><i class="f"></i><i class="f"></i><i class="f"></i><i></i><i></i></div></div></div>
   <div class="chips" style="margin-top:4px"><span class="on">Свойства</span><span>Закалки</span><span>Сочетания</span><span>Рецепты</span></div>
   ${sec('Освоил · 3',li('Побег +%','разобрал синий колет')+li('Крит +%','разобрал синий меч')+li('Здоровье +%','разобрал синие сапоги'))}
   ${sec('Видел · 4',li('Вампиризм','разбери такую вещь, чтобы освоить',';opacity:.7')+li('Шипы','разбери такую вещь, чтобы освоить',';opacity:.7')+li('Свет факела','разбери такую вещь, чтобы освоить',';opacity:.7'))}
   ${sec('Рецепты других',li('«Пепельная Клятва» · Ворон','✦ Великий мастер'))}
   </div>`+mkTabs('x'))});
 await shot('m7_book');
 console.log('errs',errs);await b.close()})();
