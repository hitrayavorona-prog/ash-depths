// проверка части 4а: кузница без бросков, блоки, кузнец, подсказка материала + снимки
const {chromium}=require('playwright');const OUT=(process.env.OUT||require('os').tmpdir())+'/forge4a';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 for(const[W,lang]of[[402,'ru'],[402,'th'],[320,'ru'],[320,'th']]){
  const p=await(await b.newContext({viewport:{width:W,height:800},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(l=>{try{localStorage.setItem('ashdepths_lang',l)}catch(e){}},lang);
  await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
  const r=await p.evaluate(async(lang)=>{const zz=ms=>new Promise(r=>setTimeout(r,ms));newRun();const A=__ash,S=A.S(),h=S.hero,o=S.home,out={lang:typeof LANG!=='undefined'?LANG:'?'};document.getElementById('title').hidden=true;o.mf=1;
   const mk=(ty,t,r,v,p)=>{const it=A.makeItem(ty,t,r,v,p);delete it.nw;return it};
   // 1. разбор без бросков
   const R0=Math.random;const seq=[0,.99,.5];out.sal=[0,1,2,3].map(r=>{const it=mk('w',3,r,0,3);const q=seq.map(x=>{Math.random=()=>x;const v=JSON.stringify(salvOut(it));Math.random=R0;return v});return q});
   const c1=mk('w',3,1,0,3);c1.crk=1;const c3=mk('w',6,3,0,14);c3.crk=1;c3.up=3;out.crk=[JSON.stringify(salvOut(c1)),JSON.stringify(salvOut(c3))];
   out.prevEq=JSON.stringify(A.sm4a.prev(c3))===JSON.stringify(salvage(c3));
   // 2. заточка без неудач + скидка Горна
   const w=mk('w',2,0,0,2);h.weapon=w;o.gold=5000;o.mat={scale:99,moon:99,soul:99,heart:9,ore:9};o.bld=o.bld||{};o.bld.forge=0;
   out.c0=A.upCost(w).g;o.bld.forge=2;out.c2=A.upCost(w).g;out.ref2=A.sm4a.refG();o.bld.forge=0;
   let nr=0;Math.random=()=>++nr<3?.999:R0();const g0=o.gold;doUp('h:weapon');Math.random=R0;await zz(50);out.up=[w.up,g0-o.gold];document.getElementById('dlg').hidden=true;
   // 3. блоки «Улучшить»
   w.crk=1;o.smL=null;A.sm4a.enter();await zz(30);
   const Q=s=>[...document.querySelectorAll(s)];out.acc=Q('.kacc').map(e=>[e.querySelector('[data-facc]').dataset.facc,e.classList.contains('open')]);
   out.scene=!!document.querySelector('.ksc .kscv')&&!!document.querySelector('.ksb');out.line=document.querySelector('.ksb').textContent;
   out.sub=[...document.querySelectorAll('.fsel small')].map(e=>e.textContent).join(' | ');
   document.querySelector('[data-facc="up"]').click();await zz(30);out.acc2=Q('.kacc').map(e=>[e.querySelector('[data-facc]').dataset.facc,e.classList.contains('open')]);
   out.line2=document.querySelector('.ksb').textContent===out.line; // реплика не меняется внутри кузницы
   document.querySelector('[data-smt="s"]').click();await zz(20);out.noSceneSal=!document.querySelector('.ksc');document.querySelector('[data-smt="u"]').click();await zz(20);out.line3=document.querySelector('.ksb').textContent===out.line;
   // нехватка
   o.mat.scale=0;o.gold=0;renderHome();await zz(20);out.lack=Q('.kacc small').map(e=>e.textContent);out.dis=Q('.kacc.open button[data-fup],.kacc.open button[data-fix]').map(e=>e.disabled);
   // 4. подсказка материала
   document.querySelector('.fmats [data-mt="moon"]').click();await zz(20);const tp=document.getElementById('matTip');out.tip=[!tp.hidden,tp.textContent];document.querySelector('.fsel').click();await zz(20);out.tipOff=tp.hidden;
   // 5. реплики: редкое — один раз на вещь; не повторяется два входа подряд
   delete w.crk;const u=mk('w',5,3,0,10);h.weapon=u;o.smS=[];o.smL=null;const SML=A.sm4a.SML();const a=smPick(),b2=smPick(),c2=smPick();out.uniq=[a===SML.r3[0],b2!==a,SML.gen.includes(b2),c2!==b2];
   h.weapon=mk('w',2,0,3,2);h.weapon.crk=1;const d1=smPick(),d2=smPick();out.bow=[d1===SML.bow[0],d2!==d1,d2!==SML.gen[1]];
   h.weapon=w;o.best=5;o.smR=3;o.smL=null;out.rec=smPick()===SML.rec[0]&&o.smR===5;
   return out},lang);
  if(lang==='ru'&&W===402){
   ok(r.sal.every(a=>a[0]===a[1]&&a[1]===a[2]),'разбор: итог не зависит от случая',r.sal);
   ok(r.sal.map(a=>a[0]).join('|')==='{"scale":2}|{"moon":2}|{"soul":2}|{"heart":1,"soul":2}','разбор: числа по редкости (сила 3)',r.sal);
   ok(r.crk[0]==='{"moon":1}'&&r.crk[1]==='{"soul":1,"scale":1}'&&r.prevEq,'разбор надломленной: половина, округление вниз; показ = итог',r.crk);
   ok(r.c0===20&&r.c2===18&&r.ref2===45,'Горн: скидка 5% за уровень на золото за работу',[r.c0,r.c2,r.ref2]);
   ok(r.up[0]===1&&r.up[1]===20,'заточка: без неудач даже при худшем броске',r.up);
   ok(JSON.stringify(r.acc)==='[["fix",true],["up",false]]','блоки: у надломленной открыта починка',r.acc);
   ok(JSON.stringify(r.acc2)==='[["fix",false],["up",true]]','блоки: нажатие раскрывает другой',r.acc2);
   ok(r.scene&&r.line2&&r.line3&&r.noSceneSal,'кузнец: сцена при входе, реплика не меняется, в «Разобрать» её нет',[r.scene,r.line2,r.line3,r.noSceneSal]);
   ok(/Ну и досталось|Зазубрин/.test(r.line),'кузнец: надломленный меч — своя реплика',r.line);
   ok(r.sub.includes('надломлено')&&r.sub.includes('заточка +1 · максимум +3')&&!r.sub.includes('надломлена'),'подпись вещи',r.sub);
   ok(r.lack.length>=1&&r.lack.every(x=>/Не хватает/.test(x))&&r.dis.every(Boolean),'нехватка: строка в свёрнутом блоке, кнопка выключена',[r.lack,r.dis]);
   ok(r.tip[0]&&/Лунная сталь/.test(r.tip[1])&&/Где взять/.test(r.tip[1])&&r.tipOff,'материал: нажатие — название и где взять; другое нажатие прячет',r.tip);
   ok(r.uniq.every(Boolean),'кузнец: про уникальное — один раз на вещь',r.uniq);ok(r.bow.every(Boolean),'кузнец: надломленный лук; повтор уходит в общие, без «Неплохо сохранилось»',r.bow);ok(r.rec,'кузнец: рекорд',r.rec)}
  ok(!errs.length,`${lang} ${W}: без ошибок страницы`,errs);
  await p.waitForTimeout(3500);await p.evaluate(()=>{const f=document.getElementById('forge');if(f)f.hidden=true;document.getElementById('dlg').hidden=true});
  // снимки
  const shot=async(n,f)=>{await p.evaluate(f);await p.waitForTimeout(120);const ov=await p.evaluate(()=>{const hb=document.getElementById('homeBody');return[...hb.querySelectorAll('*')].filter(e=>e.offsetParent&&!e.closest('.fstrip')&&!e.closest('.fchips')&&e.getBoundingClientRect().right>innerWidth+1).length});ok(ov===0,`${lang} ${W} ${n}: ничего не вылезает`,ov);await p.screenshot({path:`${OUT}/${n}_${lang}_${W}.png`})};
  await shot('1-nov',()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home;o.gold=85;o.mat={scale:4,moon:0,soul:0,heart:0,ore:0};h.weapon.crk=1;h.weapon.up=0;delete h.weapon.b0;o.smL=null;A.sm4a.enter();document.getElementById('home').scrollTop=0});
  await shot('2-exp',()=>{const A=__ash,S=A.S(),h=S.hero,o=S.home;const it=A.makeItem('w',6,2,0,9);delete it.nw;it.up=4;A.applyUp(it);it.org={s:'raid',f:9,d:'crypt',t:Date.now(),n:5};h.weapon=it;o.gold=2460;o.mat={scale:64,moon:23,soul:7,heart:1,ore:0};for(let i=0;i<8;i++){const x=A.makeItem(['w','a','h','b'][i%4],5,i%3,0,10+i%3);delete x.nw;if(i===2)x.crk=1;o.stash.push(x)}o.smS=[];o.smL=null;A.sm4a.enter();document.getElementById('home').scrollTop=0});
  await shot('3-tip',()=>{document.querySelector('.fcost [data-mt]').click()});
  await shot('4-sal',()=>{document.querySelector('.fsel').click();document.querySelector('[data-smt="s"]').click();[...document.querySelectorAll('.ftl')].slice(0,3).forEach(e=>e.click())});
  await p.close()}
 await b.close();console.log(bad?`ПРОВАЛОВ: ${bad}`:'часть 4а: всё ok');process.exit(bad?1:0)})();
