// Макет экрана гибели v3 (владелец 2026-12-21, окончательный): два экрана.
// Экран 1 «Ты погиб на N-м рубеже» — итог: можно вернуть / потеряно безвозвратно / надломлено / сохранилось; кнопки «Выбрать способ возврата», «В лагерь».
// Экран 2 «Возврат вещи» — три способа с картинками; цена с валютой; риск провала — только у «Самостоятельно» и «Охраны». Место — «фронт».
// Запуск: node tools/mock/step3-death-v3.js → docs/design/mock/step3/m7_*.png. Игру не меняет.
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'../../index.html')+'#test';const OUT=path.resolve(__dirname,'../../docs/design/mock/step3');
const CSS=`
.dhd{margin:2px 0 10px;font:700 15px var(--fb);color:#f3e6c8;line-height:1.35}.dhd small{display:block;font:500 13px var(--fb);color:var(--dim);margin-top:2px}
.blk{margin:0 0 12px;padding:10px;border:1.5px solid #3a2f36;background:#141116}
.blk>h5{margin:0 0 8px;font:800 13px var(--fb);letter-spacing:.05em;text-transform:uppercase;display:flex;align-items:center;gap:6px}
.blk.ret{border-color:#c9a25a;background:#1c160f}.blk.ret>h5{color:#f3d27a}.blk.lost>h5{color:#ff7a70}.blk.crk>h5{color:#e39a4c}.blk.keep>h5{color:#9fe0a0}
.ritem{display:flex;gap:10px;align-items:center;margin:0 0 10px}.ritem canvas{width:48px;height:48px;border:1.5px solid;image-rendering:pixelated;background:#0b0a0c;flex:none}
.ritem b{display:block;font:800 15px var(--fb)}.ritem small{display:block;font:600 12.5px var(--fb);color:var(--dim);line-height:1.3}
.opt{display:flex;gap:10px;align-items:stretch;width:100%;text-align:left;padding:8px;margin:0 0 6px;background:#17121a;border:1.5px solid #3a2f36;border-radius:0;color:var(--ink);min-height:0;font:inherit}
.opt.on{border-color:#e3b14c;background:#2a1f10;box-shadow:0 0 0 1px #e3b14c66 inset}
.opt canvas.pic{width:64px;height:64px;flex:none;image-rendering:pixelated;background:#0d0b10;border:1px solid #2c2430}
.opt .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.opt b{font:800 15px var(--fb);color:#f3e6c8}.opt .pr{font:800 13.5px var(--fb);color:#f3d27a}.opt .pr.free{color:#9fe0a0}
.opt small{font:500 12.5px var(--fb);color:var(--dim);line-height:1.3}.opt .rk{color:#ff9a80}
.opt.off{opacity:.45}.opt .need{font:700 12px var(--fb);color:#ff9a80}
.chipl{display:flex;flex-wrap:wrap;gap:6px}.chipl span{display:inline-flex;align-items:center;gap:5px;background:#100e12;border:1px solid #2e2730;padding:3px 8px 3px 4px;font:600 13px var(--fb)}
.chipl canvas{width:24px;height:24px;image-rendering:pixelated}.chipl .i{width:16px;height:16px;color:var(--gold)}
.blk.lost .chipl span{opacity:.8}.blk p{margin:8px 0 0;font:500 12.5px var(--fb);color:var(--dim);line-height:1.35}.blk p b{color:#f3e6c8}
.keepl{margin:0;padding:0;list-style:none;font:600 13px var(--fb);line-height:1.5;color:#e8dcc4}.keepl li::before{content:'✓ ';color:#9fe0a0}
#dB canvas.retcv{height:104px!important;object-fit:cover}
.after{margin:4px 0 0;font:600 12.5px var(--fb);color:var(--dim);text-align:center}.later{display:block;margin:6px auto 0;background:none;border:0;color:#b9a98c;text-decoration:underline;font:600 13px var(--fb);min-height:0;padding:4px}`;
const PIX={
 hero:['................','..........f.....','.........fF.....','..........w.....','.....hh...w.....','....hssh..w.....','....hssh..w.....','.....cc..aw.....','....cccc.a......','...ccaacca......','...c.aa.c.......','.....aa.........','.....ll.........','....l..l........','....l..l........','...bb..bb.......'],
 guard:['................','.p..........p...','.p..hh..hh..p...','.p.hssh.hssh.p..','.p.hssh.hssh.p..','.paoooa.aoooap..','..aoooa.aoooa...','..aoooa.aoooa...','...aaa...aaa....','...l.l.g.l.l....','...l.l.gGl.l....','..bb.bbgGbb.bb..','.......gg.......','..dddddddddddd..','................','................'],
 squad:['..G.............','..GGG...........','..GG....p...p...','..p.hh..p.hh.p..','..phssh.phssh.p.','..phssh.phssh.p.','.paoooappaoooap.','.paoooa.paoooa..','..aoooa..aoooa..','...aaa....aaa...','...l.l.hh.l.l...','...l.lhssh..l...','..bb.bhsshbb.bb.','.....aoooa......','.....aoooa......','.....bb.bb......']};
const PC={'.':null,f:'#ffcf5a',F:'#ff8a2a',w:'#8a5a2a',h:'#3a2a20',s:'#e0b080',c:'#6a2a2a',a:'#8a8f9a',l:'#4a4040',b:'#2a2020',p:'#c8c0b0',o:'#e3b14c',g:'#9a7a3a',G:'#f3d27a',d:'#3a3036'};
const CSS2=`#dB canvas.retcv{height:96px!important;object-fit:cover}
.dsub{margin:0 0 10px;font:500 13.5px var(--fb);color:#d8ccb4;line-height:1.4}
.ritem2{padding:8px 10px;border:1.5px solid;background:#1a1222}.ritem2 b{display:block;font:800 15px var(--fb)}.ritem2 small{display:block;font:600 12.5px var(--fb);color:var(--dim)}.ritem2 .row span{display:block;font:600 13px var(--fb);color:#e8dcc4;margin-top:2px}
.ritem2 .row{display:flex;gap:10px;align-items:center}.ritem2 canvas{width:40px;height:40px;border:1.5px solid;image-rendering:pixelated;background:#0b0a0c;flex:none}
.cmp{margin:8px 0 0;padding:6px 8px;background:#1d1720;font:600 13px var(--fb)}.cmp div{display:flex;justify-content:space-between;padding:2px 0}.cmp div:first-child{color:var(--dim);font-weight:500}.cmp i{font-style:normal;color:#ff9a80}
.note{margin:6px 0 0;font:500 12.5px var(--fb);color:var(--dim);line-height:1.35}.note b{color:#cfc4e0}
.btn2{display:block;width:100%;margin:8px 0 0;background:none;border:1.5px solid #6a5a3a;color:#f3e6c8;font:700 15px var(--fb);min-height:44px}
.pay2{display:flex;gap:6px;margin-top:4px}.pay2 span{white-space:nowrap;border:1.5px solid #5a4a2a;padding:4px 8px;font:800 13px var(--fb);color:#f3d27a;display:inline-flex;align-items:center;gap:4px}.pay2 span.on{border-color:#e3b14c;background:#3a2a10}.pay2 svg{width:15px;height:15px}
.opt .need{display:block}`;
const T={
 ru:{t1:'Ты погиб на 9-м рубеже',sub:'Ты зашёл дальше, чем защищает Пелена. Одна вещь осталась на рубеже, остальное надетое надломлено.',
  can:'Можно вернуть',front:'Пепельная крипта · 9-й рубеж',once:'Одна попытка вернуть меч.',
  lost:'Потеряно безвозвратно',lostL:['{c}212 золота','вещи из сумки ×3','зелья ×2','стрелы ×40','отмычки ×3'],
  crk:'Надломлено · 4 вещи',crkP:'Все свойства этих вещей слабее на 30%, пока кузнец не починит.',ex:'Например, твой доспех:',arm:'Броня',hp:'Здоровье',
  keep:'Сохранилось',keepL:['Уровень 11 и все навыки','Склад и всё в лагере','Закреплённый рубеж — 6-й','Рекорд глубины — 9-й'],
  k1:'Обычная вылазка — с 5-го рубежа.',k2:'<b>Пелена — до 6-го рубежа.</b> Там при поражении вещи не остаются внизу, но сумка пропадает, а надетое надламывается.',
  b1:'Выбрать способ возврата',b2:'В лагерь',later:'Вернуть меч можно позже — у Распорядителя.',
  t2:'Возврат вещи',
  o1:['Самостоятельно','1 паёк','Спасательная вылазка: идёшь за мечом сам.','Меч может забрать Мародёр — придётся его победить. Провалишь вылазку — меч потерян навсегда.'],
  o2:['Охрана Ордена','','Бойцы стерегут меч — Мародёра не будет. Забрать его — тебе, вылазка стоит 1 паёк.','Провалишь вылазку — меч потерян навсегда.'],
  o3:['Отряд Ордена','1 медаль и 1 716 золота','Бойцы доставят меч на склад. Выходить на фронт не нужно.','Нет медали — отряд не пойдёт.'],
  med:'1 медаль',gold:'572 золота',
  bt:['Вернусь сам · спасательная вылазка у Распорядителя','Оплатить охрану · 572 золота','Оплатить охрану · 1 медаль','Вызвать отряд · 1 медаль и 1 716 золота'],back:'Назад'},
 th:{t1:'เจ้าตายที่แนว 9',sub:'เจ้าไปไกลเกินกว่าที่ม่านหมอกคุ้มครอง ของหนึ่งชิ้นตกอยู่ที่แนวนั้น ของที่สวมอยู่ชิ้นอื่นร้าว',
  can:'นำกลับได้',front:'สุสานเถ้า · แนว 9',once:'มีโอกาสนำดาบกลับครั้งเดียว',
  lost:'เสียไปถาวร',lostL:['{c}ทอง 212','ของในกระเป๋า ×3','ยา ×2','ลูกธนู ×40','ที่สะเดาะ ×3'],
  crk:'ร้าว · 4 ชิ้น',crkP:'คุณสมบัติทั้งหมดของของเหล่านี้อ่อนลง 30% จนกว่าช่างตีเหล็กจะซ่อม',ex:'เช่น เกราะของเจ้า:',arm:'เกราะ',hp:'พลังชีวิต',
  keep:'ยังอยู่',keepL:['เลเวล 11 และทักษะทั้งหมด','คลังและทุกอย่างในค่าย','แนวที่ยึดไว้ — แนว 6','สถิติความลึก — แนว 9'],
  k1:'การบุกปกติ — เริ่มที่แนว 5',k2:'<b>ม่านหมอก — ถึงแนว 6</b> ถ้าพ่ายแพ้ในนั้น ของจะไม่ตกอยู่ข้างล่าง แต่กระเป๋าหาย และของที่สวมจะร้าว',
  b1:'เลือกวิธีนำกลับ',b2:'กลับค่าย',later:'นำดาบกลับทีหลังได้ — ที่ผู้จัดการสงคราม',
  t2:'นำของกลับ',
  o1:['ไปเอาเอง','เสบียง 1','ภารกิจกู้คืน: เจ้าไปเอาดาบเอง','โจรเก็บของอาจเอาดาบไป — ต้องเอาชนะมัน ถ้าภารกิจล้มเหลว ดาบจะหายถาวร'],
  o2:['ทหารภาคีเฝ้า','','ทหารเฝ้าดาบไว้ — โจรเก็บของจะไม่มา เจ้าต้องไปเอาเอง ใช้เสบียง 1','ถ้าภารกิจล้มเหลว ดาบจะหายถาวร'],
  o3:['หน่วยภาคี','1 เหรียญ และทอง 1,716','ทหารจะนำดาบมาเก็บในคลัง ไม่ต้องออกแนวหน้า','ไม่มีเหรียญ — หน่วยจะไม่ไป'],
  med:'1 เหรียญ',gold:'ทอง 572',
  bt:['ไปเอาเอง · ภารกิจกู้คืนที่ผู้จัดการสงคราม','จ่ายค่าเฝ้า · ทอง 572','จ่ายค่าเฝ้า · 1 เหรียญ','เรียกหน่วย · 1 เหรียญ และทอง 1,716'],back:'กลับ'}};
(async()=>{const b=await chromium.launch();
 const shots=[['ru',320,1,0],['th',320,1,0],['ru',390,1,0],['ru',320,2,1],['th',320,2,1],['ru',320,2,3],['ru',320,2,0,'nomed']];
 for(const[lang,w,scr,sel,flag]of shots){const L=T[lang];
  const p=await b.newPage({viewport:{width:w,height:w===320?640:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.evaluate(l=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}');localStorage.setItem('ashdepths_lang',l)},lang);await p.reload();await p.waitForTimeout(300);
  await p.addStyleTag({content:CSS+CSS2});
  {const src=require('fs').readFileSync(path.resolve(__dirname,'../../src/js/09-home.js'),'utf8'),i0=src.indexOf('const IC=')+9,i1=src.indexOf('};',i0)+1;const IC=eval('('+src.slice(i0,i1)+')');
   await p.evaluate(IC=>{window.I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]||IC.dot}</svg>`;window.RARc=['#d8d0c4','#6aa8ff','#c77dff','#ffb347']},IC)}
  await p.evaluate(([L,PIX,PC,scr,sel,flag])=>{newRun();document.getElementById('title').hidden=true;const S=__ash.S(),h=S.hero;
   const LW=srcDo('elite',()=>makeItem('w',4,2,0,9));LW.name=LW.nr=(document.documentElement.lang==='th'||L.t1.startsWith('เ'))?'«โทษทัณฑ์แห่งราชา»':'«Кара королей»';h.armor=makeItem('a',3,1);h.armor.arm=10;h.armor.hp=31;h.helmet=makeItem('h',2,0);h.boots=makeItem('b',2,1);h.shield=makeItem('s',2,0);
   const c=RARc[LW.r],crk=[h.armor,h.helmet,h.boots,h.shield],f=x=>Math.round(x*.7),coin=I('coin');let html,btns;
   if(scr===1){
    html=`<canvas class="retcv" data-ok="0"></canvas><p class="dsub">${L.sub}</p>`
     +`<div class="blk ret"><h5>${I('chest')}${L.can}</h5><div class="ritem2" style="border-color:${c}"><div class="row"><canvas width="80" height="80" data-x="1" style="border-color:${c}"></canvas><div><b style="color:${c}">${LW.name}</b><small>${L.front}</small><span>${L.once}</span></div></div></div></div>`
     +`<div class="blk lost"><h5>${I('skull')}${L.lost}</h5><div class="chipl">${L.lostL.map(t=>`<span>${t.replace('{c}',coin)}</span>`).join('')}</div></div>`
     +`<div class="blk crk"><h5>${I('burst')}${L.crk}</h5><div class="chipl">${crk.map((x,i)=>`<span style="color:${RARc[x.r||0]}"><canvas width="48" height="48" data-ci="${i}"></canvas>${esc(x.name)}</span>`).join('')}</div><p>${L.crkP}</p>`
     +`<div class="cmp"><div>${L.ex}</div><div>${L.arm}<i>10 → ${f(10)}</i></div><div>${L.hp}<i>+31 → +${f(31)}</i></div></div></div>`
     +`<div class="blk keep"><h5>${I('shield')}${L.keep}</h5><ul class="keepl">${L.keepL.map(t=>`<li>${t}</li>`).join('')}</ul><p class="note">${L.k1}</p><p class="note">${L.k2}</p></div>`
     +`<button class="btn2">${L.b2}</button><p class="after">${L.later}</p>`;
    btns=[[L.b1]];dialog(L.t1,html,btns)}
   else{
    const nomed=flag==='nomed';
    const card=(i,o,pic,price,off)=>`<button class="opt${i===(sel>=2?sel-1:sel)?' on':''}${off?' off':''}"><canvas class="pic" width="16" height="16" data-pic="${pic}"></canvas><span class="tx"><b>${o[0]}</b>${price}<small>${o[2]}</small>${i<2?`<small class="rk">${o[3]}</small>`:off?`<span class="need">${o[3]}</span>`:''}</span></button>`;
    const p2=`<span class="pay2"><span class="${sel===2?'on':''}${nomed?' off':''}" style="${nomed?'opacity:.4':''}">${I('crown')}${L.med}</span><span class="${sel!==2?'on':''}">${coin}${L.gold}</span></span>`;
    html=`<div class="ritem2" style="border-color:${c};margin-bottom:10px"><div class="row"><canvas width="80" height="80" data-x="1" style="border-color:${c}"></canvas><div><b style="color:${c}">${LW.name}</b><small>${L.front}</small></div></div></div>`
     +card(0,L.o1,'hero',`<span class="pr">${I('food')} ${L.o1[1]}</span>`)+card(1,L.o2,'guard',p2)+card(2,L.o3,'squad',`<span class="pr">${I('crown')} ${L.o3[1]}</span>`,nomed)
     +`<button class="btn2">${L.back}</button>`;
    btns=[[L.bt[sel]]];dialog(L.t2,html,btns)}
   const B=document.getElementById('dB');const cx=B.querySelector('canvas[data-x]');if(cx)itemIcon(cx,LW);B.querySelectorAll('canvas[data-ci]').forEach(cv=>itemIcon(cv,crk[+cv.dataset.ci]));
   B.querySelectorAll('canvas[data-pic]').forEach(cv=>{const g=cv.getContext('2d'),m=PIX[cv.dataset.pic];m.forEach((r,y)=>[...r].forEach((ch,x)=>{const col=PC[ch];if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}}))});
   try{const r=B.querySelector('canvas.retcv');if(r)drawRet(r,performance.now())}catch(e){}},[L,PIX,PC,scr,sel,flag||'']);
  await p.waitForTimeout(500);const nm=`m7_${scr===1?'death':'return'}_${lang}_${w}${scr===2?['_self','_guard','_guardmed','_squad'][sel]:''}${flag?'_'+flag:''}`;await p.screenshot({path:`${OUT}/${nm}.png`});
  if(scr===1&&w===320){for(const[k,sfx]of[[.5,'_mid'],[1,'_b']]){await p.evaluate(k=>{let e=document.querySelector('#dB');while(e){if(e.scrollHeight>e.clientHeight+4)e.scrollTop=(e.scrollHeight-e.clientHeight)*k;e=e.parentElement}},k);await p.waitForTimeout(150);await p.screenshot({path:`${OUT}/${nm}${sfx}.png`})}}
  if(scr===2&&w===320&&!flag){await p.evaluate(()=>{let e=document.querySelector('#dB');while(e){if(e.scrollHeight>e.clientHeight+4)e.scrollTop=e.scrollHeight;e=e.parentElement}});await p.waitForTimeout(150);await p.screenshot({path:`${OUT}/${nm}_b.png`})}
  console.log(nm,errs.join('|'));await p.close()}
 await b.close()})();
