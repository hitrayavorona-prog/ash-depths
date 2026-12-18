const {chromium}=require('playwright');const path=require('path'),fs=require('fs');
const URL='file://'+path.resolve('/home/user/ash-depths/index.html')+'#test';
const ICONS=fs.readFileSync(__dirname+'/icons.js','utf8');
const CSS=`
.luu.sm #lvSc{height:clamp(140px,40vw,165px)}@media (max-height:700px){.luu.sm #lvSc{height:118px}}
.lut1 small{display:block}
.lut1 span small{display:block;font:400 12px 'Alegreya Sans',sans-serif;color:#d8c8a8;text-shadow:none;text-align:center;margin-top:-2px}
.tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 -6px}
.tc{position:relative;padding:30px 5px 0;border:3px solid var(--c);background:linear-gradient(var(--bg),#120c08 72%);box-shadow:0 0 0 2px #0a0604,inset 0 0 16px rgba(0,0,0,.6);display:flex;flex-direction:column;align-items:center;text-align:center;margin-top:26px;transition:transform .12s}
.tc .md{position:absolute;top:-26px;left:50%;transform:translateX(-50%);width:50px;height:50px;border-radius:50%;background:radial-gradient(circle at 50% 40%,var(--bg2) 0,var(--bg2) 35%,#0e0906 100%);box-shadow:0 0 0 3px var(--c),0 0 0 5px #0a0604;display:flex;align-items:center;justify-content:center}
.tc .md canvas{width:39px;height:39px;image-rendering:pixelated}
.tc h4{margin:0;font:700 16px/1.1 Cinzel,'Noto Serif Thai',Georgia,serif;color:#fff0d8;min-height:36px;display:flex;align-items:center;text-shadow:0 2px 0 #000}
.tc h4.lng{font-size:13.5px;letter-spacing:-.02em}.tc p{margin:6px 0 0;font-size:15px;line-height:1.24;color:#efe4d2;flex:1}
.tc .ft{align-self:stretch;margin:8px -5px 0;padding:4px 2px 5px;border-top:2px solid var(--c);background:rgba(0,0,0,.4);font-size:13px;color:var(--c);font-weight:700;line-height:1.3}
.tc .ft span{display:block;font-weight:400;color:#d8c8a8}
.tc .ft span b{color:#ffd65a}
.tc.sel{transform:translateY(-5px);box-shadow:0 0 0 2px #0a0604,0 0 0 4px #fff4d8,0 0 22px var(--c),inset 0 0 16px rgba(0,0,0,.4)}
.tc.leg{--c:#ffd65a;--bg:#2e2008;--bg2:#5a4210;animation:legIn .7s steps(7) both}
.tc.leg{padding-top:40px}.tc.leg .tag{position:absolute;top:27px;left:50%;transform:translateX(-50%);background:#ffd65a;color:#2a1600;font-size:10px;font-weight:800;padding:0 5px;letter-spacing:.08em}
.tc.leg h4{color:#ffe9a0}
.tc .sp{position:absolute;width:3px;height:3px;background:#ffe9a0;box-shadow:0 0 4px #ffd65a;animation:spk 1.6s steps(8) infinite}
@keyframes spk{0%{opacity:0;transform:translateY(0)}30%{opacity:1}100%{opacity:0;transform:translateY(-26px)}}
@keyframes legIn{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
.tlg{text-align:center;color:#ffd65a;font-size:14px;margin:12px 0 0;font-weight:700}
.tact{display:grid;grid-template-columns:auto 1fr;gap:8px;margin-top:10px}
.tact .rr{min-height:48px;padding:4px 12px;background:#1c140d;border:2px solid #8a6a2a;color:#ffe29a;font-size:15px}
.tact .tk{min-height:48px;font-size:16px}
.tlater{display:block;margin:10px auto 0;background:none;border:0;color:#a8987e;font-size:15px;min-height:44px;padding:0 20px;text-decoration:underline;text-underline-offset:4px}
/* страница */
.tsum{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border:1px solid #6a5226;background:#18120d;font-size:14px;color:#e8dccb}.tsum b{color:#ffd65a}
.tseal{margin:8px 0 0;padding:8px;border:2px solid #8a6a2a;background:linear-gradient(#1c1510,#120d0a)}
.tseal h5{margin:0 0 6px;font:700 14px Cinzel,Georgia,serif;color:#ffd65a;text-align:center}
.tseal .sw{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.tseal .sw div{display:flex;align-items:center;gap:7px;padding:6px 7px;min-height:44px;border:2px solid #3a3024;background:#120d0a;font-size:14px;color:#bfae92}
.tseal .sw div.on{border-color:var(--c);color:#fff0d8;box-shadow:inset 0 0 12px var(--c)}
.tseal .sw canvas{width:26px;height:26px;image-rendering:pixelated;flex:none}
.tseal .sw b{display:block;font-size:12px;color:var(--c)}
.tsch{margin-top:8px;padding:6px 8px 8px;border:1px solid #3a3024;background:#16110d}
.tsch .hd{display:flex;align-items:center;gap:7px;font-weight:700;color:var(--c);font-size:15px;margin-bottom:6px}
.tsch .hd canvas{width:20px;height:20px;image-rendering:pixelated}
.tsch .hd em{margin-left:auto;font-style:normal;font-size:14px}
.tiles{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.tl{position:relative;aspect-ratio:1;max-width:58px;width:100%;justify-self:center;display:flex;align-items:center;justify-content:center;border:2px solid #3a3024;background:#0f0b08}
.tl canvas{width:65%;height:65%;image-rendering:pixelated;opacity:.52;filter:grayscale(.35)}.tl.seal canvas{border-radius:50%;box-shadow:0 0 0 2px var(--c);padding:2px;background:rgba(0,0,0,.35)}
.tl.on{border-color:var(--c);background:radial-gradient(circle at 50% 40%,var(--bg2),#0f0b08 75%)}
.tl.on canvas{opacity:1;filter:none}
.tl.on::after{content:'✓';position:absolute;right:1px;bottom:-2px;font-size:12px;font-weight:800;color:var(--c)}
.tl.lg{border-color:#7a6020;border-style:dashed}
.tl.lg::before{content:'★';position:absolute;right:2px;top:-1px;font-size:11px;color:#a08440}
.tl.lg.lk::after{content:'🔒';position:absolute;right:1px;bottom:0;font-size:10px;filter:grayscale(1) brightness(.8)}
.tl.lg.on{border:2px solid #ffd65a;background:radial-gradient(circle at 50% 40%,#5a4210,#0f0b08 75%)}
.tl.lg.on::before{color:#ffd65a}.tl.lg.on::after{color:#ffd65a}
.tl.sel{box-shadow:0 0 0 2px #fff4d8,0 0 12px var(--c);transform:translateY(-3px)}
.tdesc{position:sticky;bottom:-1px;margin-top:10px;padding:8px 10px;border:2px solid var(--c);background:#1a110b;box-shadow:0 -10px 14px #120d0a;display:grid;grid-template-columns:40px 1fr;gap:8px;align-items:center}
.tdesc canvas{width:40px;height:40px;image-rendering:pixelated}
.tdesc b{color:var(--c);font-size:15px}.tdesc small{color:#bfae92;font-size:12px;display:block}.tdesc p{margin:2px 0 0;font-size:14px;color:#efe4d2;line-height:1.25}
.trs{margin-top:10px;width:100%;min-height:44px;background:none;border:1px solid #4a3a26;color:#bfae92;font-size:14px}
`;
const SC={fire:['#ff8a3a','#3a1608','#5a240c','Огонь'],blood:['#ff5a4a','#3a0c0c','#5a1414','Кровь'],shadow:['#b08aff','#201238','#4a2a7a','Тень'],steel:['#c8d2dc','#1a1e24','#4a525c','Сталь'],veil:['#4fd8c8','#0a2624','#1e5650','Пелена'],order:['#6aa4ff','#0c1630','#22407a','Орден']};
const TAL={fire:[['f_seal','Печать Огня','печать','Все твои приёмы поджигают врага на 3 с.'],['f_fan','Раздуть пламя','отдача','По горящему врагу +25% урона, горит на 1 с дольше.'],['f_coal','Жар углей','боевой','Убил горящего врага — факел +3 огня.'],['f_torch','Живое пламя','вне боя','Факел горит на 25% дольше.'],['f_leg','Пепельный след','легендарный','За тобой 2 с тлеет пепел — враги на нём горят.']],
blood:[['b_seal','Печать Крови','печать','Все твои приёмы пускают кровь.'],['b_cup','Жажда','отдача','Кровотечение врага лечит тебя.'],['b_bers','Берсерк','боевой','Чем меньше здоровья, тем сильнее удар (до +50%).'],['b_slay','Резня','боевой','3 убийства за 6 с — удары на 30% быстрее.'],['b_leg','Неутолимый','легендарный','Жажда и Берсерк вдвое сильнее.']],
shadow:[['s_seal','Печать Тени','печать','Твои приёмы: враг растерян 2 с и промахивается через раз.'],['s_dag','Беспощадность','отдача','По беззащитному врагу +20% урона.'],['s_step','Шаг в сторону','боевой','Увернулся — следующий удар крит.'],['s_track','Следопыт','вне боя','Туман рассеивается на 2 клетки вокруг.'],['s_leg','Призрак','легендарный','Увернулся — на 1 с враги теряют тебя.']],
steel:[['t_seal','Печать Стали','печать','Твои приёмы ломают броню врага.'],['t_pierce','Пробой','отдача','По сломанной броне +20% урона.'],['t_stand','Стойка','боевой','Пока стоишь, урон по тебе −15%.'],['t_tough','Закалка','вне боя','Здоровье +15%.'],['t_leg','Бастион','легендарный','Стойка −25%, и 20% урона уходит обратно врагу.']],
veil:[['v_seal','Печать Пелены','печать','Приёмы ставят метку: следующий удар по врагу +25%.'],['v_reap','Жатва','отдача','Убил врага с меткой — приём снова готов.'],['v_alch','Алхимик','боевой','Зелья лечат 60% вместо 40%.'],['v_luck','Благосклонность','вне боя','+1 к броску кубика у сундука.'],['v_leg','Второе дыхание','легендарный','Раз за вылазку смертельный удар оставляет 1 здоровья.']],
order:[['o_seal','Печать Ордена','печать','Твои приёмы перезаряжаются на 25% быстрее.'],['o_link','Связка','отдача','После приёма следующий удар +30%.'],['o_book','Орденская выучка','боевой','Владение новым оружием растёт на 50% быстрее.'],['o_pack','Запасливый','вне боя','+1 место в рюкзаке.'],['o_leg','Мастер приёмов','легендарный','Два приёма подряд без паузы, раз в 10 с.']]};
(async()=>{const b=await chromium.launch();
for(const [nm,w,h] of [['i15',393,852],['se',375,667]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});await p.goto(URL);
 await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1}')});await p.reload();await p.waitForTimeout(400);
 await p.addStyleTag({content:CSS});await p.addScriptTag({content:ICONS});
 const pick=async(cards,sel,file,lg)=>{await p.evaluate(([SC,TAL,cards,sel,lg])=>{newRun();document.getElementById('title').hidden=true;document.getElementById('dlg').hidden=true;
  const card=([k,i,a,b2],j)=>{const t=TAL[k][i],s=SC[k],L=t[2]==='легендарный';const sp=L?[...Array(7)].map((_,q)=>`<i class="sp" style="left:${8+q*13}%;top:${30+(q*37)%60}%;animation-delay:${q*.23}s"></i>`).join(''):'';
   return `<div class="tc${j===sel?' sel':''}${L?' leg':''}" style="${L?'--c:#ffd65a;--bg:#2e2008;--bg2:#6a4c14':`--c:${s[0]};--bg:${s[1]};--bg2:${s[2]}`}"><div class="md"><canvas data-i="${t[0]}" data-p="${k}"></canvas></div>${L?'<i class="tag">ЛЕГЕНДА</i>':''}${sp}<h4${t[1].length>12?' class="lng"':''}>${t[1]}</h4><p>${t[3]}</p><div class="ft" style="color:${s[0]}">${s[3]}${L?'<span>легендарный</span>':`<span>${a}/3 → ${b2===3?'<b>3/3 ★</b>':b2+'/3'}</span>`}</div></div>`};
  const s=cards[sel],t=TAL[s[0]][s[1]];
  dialog('Новый талант!',`<div class="luu sm"><canvas id="lvSc"></canvas><div class="lut1"><canvas class="lul" width="16" height="28"></canvas><span>Новый талант!<small>выбор ${lg?6:5} из 9</small></span><canvas class="lul r" width="16" height="28"></canvas></div></div>
   <div class="tgrid">${cards.map(card).join('')}</div>${s[3]===3&&!lg?`<p class="tlg">★ Школа «${SC[s[0]][3]}» 3/3 — в следующей тройке будет её легендарный талант</p>`:'<p class="tlg" style="visibility:hidden">.</p>'}
   <div class="tact"><button class="rr">⟳ Перебросить (1)</button><button class="main tk">Взять «${t[1]}»</button></div><button class="tlater">Решить позже</button>`,[['x',()=>{}]]);
  document.getElementById('dT').hidden=true;document.querySelector('#dlg .card').classList.add('lvc');const k=document.getElementById('dK');if(k)k.hidden=true;
  document.querySelectorAll('#dB .lul').forEach(lvLaurel);lvScene(document.getElementById('lvSc'));document.querySelectorAll('canvas[data-i]').forEach(c=>ticoDraw(c,c.dataset.i,c.dataset.p))},[SC,TAL,cards,sel,lg]);
  await p.waitForTimeout(2400);await p.screenshot({path:file})};
 await pick([['fire',0,2,3],['steel',2,0,1],['veil',1,2,3]],0,`${process.argv[2]}_pick_${nm}.png`);
 await pick([['fire',4],['shadow',1,0,1],['steel',3,1,2]],0,`${process.argv[2]}_leg_${nm}.png`,1);
 // страница
 await p.evaluate(([SC,TAL])=>{const own={fire:[0,1,3,4],veil:[0,3],steel:[2]},sel=['fire',4];
  const sch=k=>{const s=SC[k],o=own[k]||[],n=o.filter(i=>i<4).length;return `<div class="tsch" style="--c:${s[0]};--bg2:${s[2]}"><div class="hd"><canvas data-i="${TAL[k][0][0]}" data-p="${k}"></canvas>${s[3]}<em>${n}/3${o.includes(4)?' ★':''}</em></div><div class="tiles">${TAL[k].map((t,i)=>`<div class="tl${i===0?' seal':''}${o.includes(i)?' on':''}${i===4?' lg'+(n<3?' lk':''):''}${sel[0]===k&&sel[1]===i?' sel':''}"><canvas data-i="${t[0]}" data-p="${k}"></canvas></div>`).join('')}</div></div>`};
  const t=TAL[sel[0]][sel[1]];
  dialog('Таланты',`<div class="tsum"><span>Взято <b>7 из 9</b></span><span>следующий — <b>33-й</b> уровень</span></div>
  <div class="tseal"><h5>Действует печать</h5><div class="sw"><div class="on" style="--c:${SC.fire[0]}"><canvas data-i="f_seal" data-p="fire"></canvas><span>Печать Огня<b>действует</b></span></div><div style="--c:${SC.veil[0]}"><canvas data-i="v_seal" data-p="veil"></canvas><span>Печать Пелены<b>нажми — сменить</b></span></div></div></div>
  ${['fire','blood','shadow','steel','veil','order'].map(sch).join('')}
  <div class="tdesc" style="--c:#ffd65a"><canvas data-i="${t[0]}" data-p="fire"></canvas><div><b>${t[1]}</b><small>Огонь · легендарный · изучен</small><p>${t[3]}</p></div></div>
  <button class="trs">Сбросить все таланты · 1 200 золота</button>`,[['Закрыть',()=>{}]]);document.querySelectorAll('canvas[data-i]').forEach(c=>ticoDraw(c,c.dataset.i,c.dataset.p))},[SC,TAL]);
 await p.waitForTimeout(300);await p.screenshot({path:`${process.argv[2]}_page_${nm}.png`});
 await p.evaluate(()=>{document.querySelector('#dB').scrollTop=9999;document.querySelector('#dlg .card').scrollTop=9999});await p.waitForTimeout(100);await p.screenshot({path:`${process.argv[2]}_page2_${nm}.png`});
 await p.close()}
// лист иконок крупно
const p=await b.newPage({viewport:{width:420,height:520},deviceScaleFactor:2});await p.goto('about:blank');await p.addScriptTag({content:ICONS});
await p.evaluate(([SC,TAL])=>{document.body.style.cssText='margin:0;background:#120d0a;font:12px sans-serif;color:#e8dccb;padding:8px';
 for(const k of Object.keys(TAL)){const r=document.createElement('div');r.style.cssText='display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:8px';
  TAL[k].forEach((t,i)=>{const d=document.createElement('div');d.style.cssText=`text-align:center;border:2px solid ${i===4?'#ffd65a':SC[k][0]};padding:4px 0;background:#0f0b08`;const c=document.createElement('canvas');c.style.cssText='width:52px;height:52px;image-rendering:pixelated';ticoDraw(c,t[0],k);d.appendChild(c);const s=document.createElement('div');s.textContent=t[1];s.style.cssText='font-size:10px;line-height:1.1;height:22px';d.appendChild(s);r.appendChild(d)});document.body.appendChild(r)}},[SC,TAL]);
await p.screenshot({path:`${process.argv[2]}_icons.png`,fullPage:true});
await b.close()})();
