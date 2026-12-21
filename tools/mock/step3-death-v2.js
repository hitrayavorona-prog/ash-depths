// Макет экрана гибели v2 (владелец 2026-12-21): три способа вернуть вещь с картинками и четыре блока последствий.
// Пять вопросов экрана: что произошло · что делать · сколько стоит · чем рискуешь · что будет после кнопки.
// Запуск: node tools/mock/step3-death-v2.js → docs/design/mock/step3/m6_*.png (ru и th, 320 и 390). Игру не меняет.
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
const T={
 ru:{title:'Гибель',head:'Ты пал на 9-м рубеже — за Пеленой.',sub:'Пелена не дотянулась: одна вещь осталась внизу, остальное надетое надломлено.',
  can:'Можно вернуть',left:'осталось на 9-м рубеже · вернуть можно один раз',
  o1:['Вернуться самому','Бесплатно','Спасательная вылазка: идёшь сам, 1 паёк.','Риск: пока тебя нет, вещь может подобрать Мародёр — придётся его победить.'],
  o2:['Охрана Ордена','1 медаль или 572 золота','Бойцы стерегут вещь — Мародёра не будет.','Идти за ней всё равно тебе: риск — только сам рубеж.'],
  o3:['Возврат силами Ордена','1 медаль и 1 716 золота','Отряд Ордена принесёт вещь в лагерь. Идти не нужно, риска нет.','нужна медаль'],
  lost:'Потеряно безвозвратно',lostL:['212 золота из рюкзака','3 вещи из рюкзака','зелья ×2','стрелы ×40','отмычки ×3'],lostP:'Добыча этой вылазки и расходники с собой не вернуть.',
  crk:'Надломлено',crkP:'Все свойства этих вещей слабее на 30%, пока кузнец не починит. Например, доспех: <b>броня {a} → {a2}</b>, <b>здоровье +{h} → +{h2}</b>.',
  keep:'Сохранилось',keepL:['уровень 11 и все навыки','склад и всё в лагере','закреплённый рубеж — 6-й: Пелена до 6-го, старт с 5-го','рекорд глубины — 9-й (Летопись)'],
  btn:['В лагерь','Оплатить охрану · 572','Оплатить возврат · 1 716'],after:['После: вещь ждёт; спасательная вылазка — у Распорядителя.','После: охрана на месте; спасательная вылазка — у Распорядителя.','После: Орден принесёт вещь к костру, она будет на складе.'],
  later:'Решить позже — у Распорядителя'},
 th:{title:'ความตาย',head:'เจ้าล้มลงที่แนว 9 — เลยม่านหมอกไปแล้ว',sub:'ม่านหมอกเอื้อมไม่ถึง: ของหนึ่งชิ้นตกอยู่ข้างล่าง ของที่สวมอยู่ชิ้นอื่นร้าว',
  can:'นำกลับได้',left:'ตกอยู่ที่แนว 9 · นำกลับได้ครั้งเดียว',
  o1:['กลับไปเอาเอง','ฟรี','ภารกิจกู้คืน: ไปเอง ใช้เสบียง 1','เสี่ยง: ระหว่างที่เจ้าไม่อยู่ โจรเก็บของอาจหยิบไป — ต้องเอาชนะมัน'],
  o2:['ทหารภาคีเฝ้า','1 เหรียญ หรือ 572 ทอง','ทหารเฝ้าของไว้ — โจรเก็บของจะไม่มา','เจ้าต้องไปเอาเอง: เสี่ยงแค่แนวนั้น'],
  o3:['ภาคีนำกลับให้','1 เหรียญ และ 1,716 ทอง','หน่วยภาคีจะนำของมาที่ค่าย ไม่ต้องไป ไม่มีความเสี่ยง','ต้องมีเหรียญ'],
  lost:'เสียไปถาวร',lostL:['ทอง 212 ในกระเป๋า','ของ 3 ชิ้นในกระเป๋า','ยา ×2','ลูกธนู ×40','ที่สะเดาะ ×3'],lostP:'ของที่ได้ในการบุกนี้และของใช้ที่พกไป เอาคืนไม่ได้',
  crk:'ร้าว',crkP:'คุณสมบัติทั้งหมดของของเหล่านี้อ่อนลง 30% จนกว่าช่างตีเหล็กจะซ่อม เช่น เกราะ: <b>เกราะ {a} → {a2}</b>, <b>พลังชีวิต +{h} → +{h2}</b>',
  keep:'ยังอยู่',keepL:['เลเวล 11 และทักษะทั้งหมด','คลังและทุกอย่างในค่าย','แนวที่ยึดไว้ — แนว 6: ม่านหมอกถึงแนว 6 เริ่มที่แนว 5','สถิติความลึก — แนว 9 (บันทึก)'],
  btn:['กลับค่าย','จ่ายค่าเฝ้า · 572','จ่ายค่านำกลับ · 1,716'],after:['ต่อไป: ของรออยู่ ภารกิจกู้คืน — ที่ผู้จัดการสงคราม','ต่อไป: ทหารเฝ้าอยู่ ภารกิจกู้คืน — ที่ผู้จัดการสงคราม','ต่อไป: ภาคีจะนำของมาที่กองไฟ ของจะอยู่ในคลัง'],
  later:'ตัดสินใจทีหลัง — ที่ผู้จัดการสงคราม'}};
// пиксельные картинки 16×16: герой с факелом, двое стражей у вещи, отряд со знаменем
const PIX={
 hero:['................','..........f.....','.........fF.....','..........w.....','.....hh...w.....','....hssh..w.....','....hssh..w.....','.....cc..aw.....','....cccc.a......','...ccaacca......','...c.aa.c.......','.....aa.........','.....ll.........','....l..l........','....l..l........','...bb..bb.......'],
 guard:['................','.p..........p...','.p..hh..hh..p...','.p.hssh.hssh.p..','.p.hssh.hssh.p..','.paoooa.aoooap..','..aoooa.aoooa...','..aoooa.aoooa...','...aaa...aaa....','...l.l.g.l.l....','...l.l.gGl.l....','..bb.bbgGbb.bb..','.......gg.......','..dddddddddddd..','................','................'],
 squad:['..G.............','..GGG...........','..GG....p...p...','..p.hh..p.hh.p..','..phssh.phssh.p.','..phssh.phssh.p.','.paoooappaoooap.','.paoooa.paoooa..','..aoooa..aoooa..','...aaa....aaa...','...l.l.hh.l.l...','...l.lhssh..l...','..bb.bhsshbb.bb.','.....aoooa......','.....aoooa......','.....bb.bb......']};
const PC={'.':null,f:'#ffcf5a',F:'#ff8a2a',w:'#8a5a2a',h:'#3a2a20',s:'#e0b080',c:'#6a2a2a',a:'#8a8f9a',l:'#4a4040',b:'#2a2020',p:'#c8c0b0',o:'#e3b14c',g:'#9a7a3a',G:'#f3d27a',d:'#3a3036'};
(async()=>{const b=await chromium.launch();
 for(const[lang,w,sel]of[['ru',320,0],['th',320,0],['ru',390,0],['ru',320,1],['th',320,1],['ru',320,2]]){const L=T[lang];
  const p=await b.newPage({viewport:{width:w,height:w===320?640:844},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto(URL);await p.evaluate(l=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}');localStorage.setItem('ashdepths_lang',l)},lang);await p.reload();await p.waitForTimeout(300);
  await p.addStyleTag({content:CSS});
  {const src=require('fs').readFileSync(path.resolve(__dirname,'../../src/js/09-home.js'),'utf8'),i0=src.indexOf('const IC=')+9,i1=src.indexOf('};',i0)+1;const IC=eval('('+src.slice(i0,i1)+')');
   await p.evaluate(IC=>{window.I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]||IC.dot}</svg>`;window.RARc=['#d8d0c4','#6aa8ff','#c77dff','#ffb347'];window.rq=it=>' rq'+Math.min(3,(it&&it.r)||0)},IC)}
  await p.evaluate(([L,PIX,PC,sel])=>{newRun();document.getElementById('title').hidden=true;const S=__ash.S(),h=S.hero;
   const LW=srcDo('elite',()=>makeItem('w',4,2,0,9));h.armor=makeItem('a',3,1);h.helmet=makeItem('h',2,0);h.boots=makeItem('b',2,1);h.shield=makeItem('s',2,0);
   const c=RARc[LW.r],crk=[h.armor,h.helmet,h.boots,h.shield],A=h.armor,f=x=>Math.round(x*.7);
   const opt=(i,o,pic,off)=>`<button class="opt${i===sel?' on':''}${off?' off':''}"><canvas class="pic" width="16" height="16" data-pic="${pic}"></canvas><span class="tx"><b>${o[0]}</b><span class="pr${i===0?' free':''}">${o[1]}</span><small>${o[2]}</small>${i<2?`<small class="rk">${o[3]}</small>`:''}${off?`<span class="need">${o[3]}</span>`:''}</span></button>`;
   const html=`<canvas class="retcv" data-ok="0"></canvas><p class="dhd">${L.head}<small>${L.sub}</small></p>`
    +`<div class="blk ret"><h5>${I('chest')}${L.can}</h5><div class="ritem"><canvas width="96" height="96" data-x="1" style="border-color:${c}"></canvas><span><b style="color:${c}">${esc(LW.name)}</b><small>${L.left}</small></span></div>`
    +opt(0,L.o1,'hero')+opt(1,L.o2,'guard')+opt(2,L.o3,'squad',sel===9)+`</div>`
    +`<div class="blk lost"><h5>${I('x')}${L.lost}</h5><div class="chipl">${L.lostL.map(t=>`<span>${t}</span>`).join('')}</div><p>${L.lostP}</p></div>`
    +`<div class="blk crk"><h5>${I('bolt')}${L.crk} · −30%</h5><div class="chipl">${crk.map((x,i)=>`<span style="color:${RARc[x.r||0]}"><canvas width="48" height="48" data-ci="${i}"></canvas>${esc(x.name)}</span>`).join('')}</div><p>${L.crkP.replace(/\{a\}/,A.arm).replace(/\{a2\}/,f(A.arm)).replace(/\{h\}/,A.hp).replace(/\{h2\}/,f(A.hp))}</p></div>`
    +`<div class="blk keep"><h5>${I('shield')}${L.keep}</h5><ul class="keepl">${L.keepL.map(t=>`<li>${t}</li>`).join('')}</ul></div>`
    +`<p class="after">${L.after[sel]}</p><button class="later">${L.later}</button>`;
   dialog(L.title,html,[[L.btn[sel]]]);const B=document.getElementById('dB');itemIcon(B.querySelector('canvas[data-x]'),LW);B.querySelectorAll('canvas[data-ci]').forEach(cv=>itemIcon(cv,crk[+cv.dataset.ci]));
   B.querySelectorAll('canvas[data-pic]').forEach(cv=>{const g=cv.getContext('2d'),m=PIX[cv.dataset.pic];m.forEach((r,y)=>[...r].forEach((ch,x)=>{const col=PC[ch];if(col){g.fillStyle=col;g.fillRect(x,y,1,1)}}))});
   try{drawRet(B.querySelector('canvas.retcv'),performance.now())}catch(e){}},[L,PIX,PC,sel]);
  await p.waitForTimeout(500);const nm=`m6_death_${lang}_${w}${['','_guard','_order'][sel]}`;await p.screenshot({path:`${OUT}/${nm}.png`});
  if(sel>0){await p.evaluate(()=>{const o=document.querySelector('#dB .ritem');let e=o;while(e){if(e.scrollHeight>e.clientHeight+4){e.scrollTop=o.getBoundingClientRect().top-e.getBoundingClientRect().top+e.scrollTop-8}e=e.parentElement}});await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/${nm}.png`})}
  if(w===320&&sel===0){await p.evaluate(()=>{let e=document.querySelector('#dB .later');while(e){if(e.scrollHeight>e.clientHeight+4)e.scrollTop=e.scrollHeight;e=e.parentElement}});await p.waitForTimeout(200);await p.screenshot({path:`${OUT}/${nm}_b.png`})}
  console.log(nm,errs.join('|'));await p.close()}
 await b.close()})();
