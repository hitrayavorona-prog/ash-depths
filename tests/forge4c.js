// проверка части 4в: Книга кузнеца, перековка на освоенное свойство, «Как у надетой», подсказка в карточке + снимки
const {chromium}=require('playwright');const OUT=(process.env.OUT||require('os').tmpdir())+'/forge4c';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 for(const[W,lang]of[[402,'ru'],[402,'th'],[320,'ru'],[320,'th']]){
  const p=await(await b.newContext({viewport:{width:W,height:800},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(l=>{try{localStorage.setItem('ashdepths_lang',l)}catch(e){}},lang);
  await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
  const setup=`const zz=ms=>new Promise(r=>setTimeout(r,ms));if(!__ash.S()||!__ash.S().hero)newRun();document.getElementById('title').hidden=true;const A=__ash,C=A.sm4c,S=A.S(),h=S.hero,o=S.home;let seed=11;const R0=Math.random,lcg=()=>{Math.random=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}},rnd=()=>{Math.random=R0};
   const mk=(ty,r,p,f,k,u)=>{lcg();let it=A.makeItem(ty,Math.min(6,p),r,0,p);rnd();delete it.nw;it.org={s:'raid',f,d:'crypt',t:Date.now(),n:3};if(k&&C.prop(it)!==k){it=C.out(it,k)}if(u){it.up=u;A.applyUp(it)}return it};
   const hide=()=>{document.getElementById('dlg').hidden=true;const f=document.getElementById('forge');if(f)f.hidden=true};`;
  if(lang==='ru'&&W===402){
   const r=await p.evaluate(new Function('return (async()=>{'+setup+`const out={};
    // 1. Книга пуста; свойств пять — по действию
    const worn=mk('w',2,4,9,'atk',4),same=mk('w',1,6,13,'atk'),other=mk('w',1,6,13,'hp'),arm=mk('a',1,5,11,'hp'),grey=mk('w',0,6,13),setIt=mk('w',1,5,11);setIt.sf=12;
    h.weapon=worn;h.shield=null;o.stash=[same,other,arm,grey,setIt];o.gold=5000;o.mat={scale:60,moon:20,soul:6,heart:0,ore:0};o.bd={crypt:13};delete o.book;
    out.empty=JSON.stringify(C.book().sf);A.sm4a.enter();out.st0=['atk','hp','arm','blk','flee'].map(k=>C.st(k));out.props=[C.prop(grey),C.prop(setIt),C.prop(worn),C.prop(arm)];
    // 2. перековка без освоенного: нельзя
    A.sm4b.sel(other.id);out.noOpts=C.opts(other).length;document.querySelector('[data-facc="ref"]')&&!document.querySelector('.kacc.open [data-facc="ref"]')&&document.querySelector('[data-facc="ref"]').click();
    out.noOptTxt=(document.querySelector('.kacc.open .kb')||{}).textContent;out.noRefBtn=!document.querySelector('[data-fref]');C.ref('s:1','atk');out.stillOld=C.prop(other);
    // 3. «Освоишь» в разборе; разбор учит (надломленная — тоже); другое имя того же действия заново не учится
    document.querySelector('[data-smt="s"]').click();document.querySelector('[data-salt="'+arm.id+'"]').click();document.querySelector('[data-salt="'+other.id+'"]').click();out.learnBar=(document.querySelector('.flearn')||{}).textContent;
    document.querySelector('[data-salt="'+other.id+'"]').click();arm.crk=1;C.sal(arm);out.afterCrk=C.st('hp');document.querySelector('[data-salt="'+other.id+'"]').click();out.againNew=!!document.querySelector('.flearn');document.querySelector('[data-salt="'+other.id+'"]').click();
    const sword2=mk('w',1,6,13,'atk');C.sal(sword2);out.atk=C.st('atk');out.setNo=(C.sal(setIt),JSON.stringify(C.book().sf));o.stash=[same,other,grey];
    // 4. перековка на освоенное: выбор, показ = результат, цена, имя редкой вещи; имя эпической не меняется
    document.querySelector('[data-smt="u"]').click();A.sm4b.sel(other.id);if(!document.querySelector('.kacc.open [data-facc="ref"]'))document.querySelector('[data-facc="ref"]').click();
    out.opts=C.opts(other);out.chips=[...document.querySelectorAll('.kopt button')].map(e=>e.textContent);out.optSame=C.opts(same);
    const pre=C.out(other,'atk');out.rows=[...document.querySelectorAll('.kacc.open .kres p')].map(e=>e.textContent);out.preAtk=[other.atk,pre.atk,other.hp||0,pre.hp||0];const nm0=other.name;
    const g0=o.gold,s0=o.mat.soul;document.querySelector('[data-fref]').click();await zz(80);hide();out.ref=[C.prop(other),other.atk,g0-o.gold,s0-o.mat.soul,other.name,nm0];out.refPreName=pre.name;
    const ep=mk('w',2,6,13,'atk'),epN=ep.name,ep2=C.out(ep,'hp');out.epic=[epN,ep2.name,C.prop(ep2)];
    // щит: блок — только на щит
    C.book().sf.blk=2;out.blkOnSword=C.opts(same).includes('blk');const sh=mk('s',1,5,11,'arm');out.blkOnShield=C.opts(sh).includes('blk');
    // 5. «Как у надетой»: свойство + заточка, показ = результат, одна кнопка, цена = сумма работ
    const fresh=mk('w',2,6,13,'hp');o.stash.push(fresh);A.sm4b.sel(fresh.id);const P=C.plan(fresh);
    out.plan=[P.steps.sf,P.steps.up,P.cost.g,JSON.stringify(P.cost.m),P.after.atk,C.prop(P.after)];
    let sum=0;const c2=JSON.parse(JSON.stringify(fresh));for(let u=0;u<4;u++){c2.up=u;sum+=A.upCost(c2).g}out.sum=sum+A.sm4a.refG();
    if(!document.querySelector('.kacc.open [data-facc="rep"]'))document.querySelector('[data-facc="rep"]').click();out.repBody=(document.querySelector('.kacc.open .kb')||{}).textContent;
    const g1=o.gold,id0=fresh.id;document.querySelector('[data-frep]').click();await zz(80);hide();out.rep=[C.prop(fresh),fresh.up,fresh.atk,g1-o.gold,fresh.id===id0,o.stash[o.stash.length-1]===fresh,C.plan(fresh)];
    // надетое свойство не освоено — кузнец его не повторит, только заточку
    {const bk=C.book().sf;delete bk.atk;const f3=mk('w',2,6,13,'hp');const P3=C.plan(f3);out.notKnown=[P3.steps.sf,P3.steps.up];bk.atk=2}
    out.capGrey=(C.plan(grey)||{steps:{}}).steps.up;
    // 6. подсказка: только заметный выигрыш, только своя вещь не на герое; чужой вид — нет; порог — тот же расчёт
    const deep=mk('w',2,7,15,'atk'),weak=mk('w',0,2,5),bow=A.makeItem('w',6,1,3,6);o.stash=[deep,weak,bow];
    out.hintDeep=C.hint(deep,'s:0').replace(/<[^>]+>/g,'|');out.hintWeak=C.hint(weak,'s:1');out.hintBow=C.hint(bow,'s:2');out.hintWorn=C.hint(worn,'h:weapon');
    const Pd=C.plan(deep);out.thr=[C.score(Pd.after),C.score(worn)*C.K()];
    A.sm4a.leave();itemCard('s:0');const sh2=document.getElementById('isheet');out.hd=sh2.querySelector('tr.chd th').textContent;out.propTxt=(sh2.querySelector('.kprop')||{}).textContent;
    sh2.querySelector('[data-pot]').click();await zz(260);out.goes=!!document.querySelector('.kacc.open [data-facc="rep"]');
    // 7. Книга: страница, счёт, два состояния, кнопка назад
    document.querySelector('[data-smt="b"]').click();out.bookTxt=document.getElementById('homeBody').textContent.slice(0,400);out.bookOk=document.querySelectorAll('.kbl .ok').length;out.bookAll=document.querySelectorAll('.kbl p').length;
    document.querySelector('.back .bk').click();out.back=!!document.querySelector('.fstrip');
    // 9. лазейки: продажа не учит; уникальная вещь знания не даёт; знание в лагере и в сохранении; прежняя запись по именам переносится
    {const bk=C.book().sf;delete bk.flee;const fox=mk('b',1,5,11,'flee'),un=A.makeItem('w',6,3,0,6);o.stash=[fox,un];A.sm4a.leave();itemCard('s:0');
     const sb=[...document.querySelectorAll('#isheet button')].find(e=>/^Продать/.test(e.textContent));sb.click();await zz(60);hide();out.sold=[o.stash.includes(fox),C.st('flee')];
     out.unq=[C.prop(un),JSON.stringify(Object.keys(C.book().sf).length)];C.sal(un);out.unq.push(JSON.stringify(Object.keys(C.book().sf).length));o.stash=[];
     save();const raw=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>{try{return !!JSON.parse(localStorage.getItem(k)).home}catch(e){return false}})));out.saved=raw.home.book.sf.atk;
     out.heroKey=!('book' in S.hero);const keep=JSON.stringify(o.book);o.book={sf:{2:2,10:1,6:2}};out.mig=JSON.stringify(C.book().sf);o.book=JSON.parse(keep)}
    // 8. хитрый: перековка туда-обратно не даёт прибыли при продаже; характеристики не «накручиваются»
    const loop=mk('w',1,6,13,'atk'),v0=A.itemVal(loop),a0=loop.atk,h0=loop.hp||0;o.stash=[loop];C.book().sf.atk=2;C.book().sf.hp=2;const gg=o.gold;o.mat.soul=10;
    for(let i=0;i<4;i++){C.ref('s:0',i%2?'atk':'hp');hide()}out.loop=[C.prop(loop),loop.atk===a0,(loop.hp||0)===h0,A.itemVal(loop)-v0,gg-o.gold];
    return out})()`));
   ok(r.empty==='{}'&&r.st0.join()==='0,0,0,0,0','Книга: у нового героя пусто, свойств пять',[r.empty,r.st0]);
   ok(r.props[0]===null&&r.props[1]===null&&r.props[2]==='atk'&&r.props[3]==='hp','обычная вещь и вещь комплекта свойства не несут; у редкой и эпической — действие',r.props);
   ok(r.noOpts===0&&r.noRefBtn&&r.stillOld==='hp'&&/Чтобы освоить свойство, разбери вещь с ним/.test(r.noOptTxt),'перековка без освоенного свойства невозможна, блок говорит, что делать',[r.noOpts,r.noRefBtn,r.stillOld,r.noOptTxt]);
   ok(/Освоишь/.test(r.learnBar)&&(r.learnBar.match(/Здоровье/g)||[]).length===1,'разбор: «Освоишь — свойство «Здоровье»», две вещи с одним действием — одна строка',r.learnBar);
   ok(r.afterCrk===2&&r.atk===2&&!r.againNew,'разбор учит свойство; надломленная вещь — тоже; освоенное заново не обещаем',[r.afterCrk,r.atk,r.againNew]);
   ok(!/"12"/.test(r.setNo)&&r.setNo==='{"hp":2,"atk":2}','вещь комплекта в Книгу не попадает',r.setNo);
   ok(r.opts.join()==='atk'&&r.chips.length===1&&/Урон/.test(r.chips[0])&&r.optSame.join()==='hp','перековка: на выбор — только освоенное, подходящее и не то, что уже есть',[r.opts,r.chips,r.optSame]);
   ok(r.ref[0]==='atk'&&r.ref[1]===r.preAtk[1]&&r.ref[2]===50&&r.ref[3]===1&&r.ref[4]===r.refPreName&&r.ref[4]!==r.ref[5]&&/(мясника|палача|волка)$/.test(r.ref[4]),'перековка: вышло то, что показано; 50 золота и пепел душ; редкая вещь сменила хвост названия',[r.ref,r.preAtk,r.refPreName]);
   ok(r.epic[0]===r.epic[1]&&r.epic[2]==='hp','перековка эпической вещи: собственное имя остаётся',r.epic);
   ok(r.rows.length===2&&r.rows.every(x=>/\d+ → \d+$/.test(x)),'перековка: до нажатия видно, что вырастет и что упадёт',r.rows);
   ok(!r.blkOnSword&&r.blkOnShield,'свойство блока — только на щит');
   ok(r.plan[0]==='atk'&&r.plan[1]===4&&r.plan[2]===r.sum&&r.plan[5]==='atk','«Как у надетой»: свойство и заточка надетой вещи; цена — сумма работ',[r.plan,r.sum]);
   ok(r.rep[0]==='atk'&&r.rep[1]===4&&r.rep[2]===r.plan[4]&&r.rep[3]===r.plan[2]&&r.rep[4]&&r.rep[5]&&r.rep[6]===null,'«Повторить»: одна кнопка, вышло показанное, вещь та же, повторять больше нечего',r.rep);
   ok(/Урон\d+–\d+ → \d+–\d+/.test(r.repBody),'«Как у надетой»: до нажатия виден урон героя до и после',r.repBody);
   ok(r.notKnown[0]===undefined&&r.notKnown[1]===4,'свойство надетой вещи не освоено — повторяется только заточка',r.notKnown);
   ok(r.capGrey===3,'предел заточки по редкости соблюдён: обычная — до +3',r.capGrey);
   ok(/Можно улучшить в кузнице/.test(r.hintDeep)&&/При заточке до \+4: урон \d+–\d+/.test(r.hintDeep)&&/Стоимость: 290 золота/.test(r.hintDeep),'подсказка: три строки — что, чем и сколько стоит',r.hintDeep);
   ok(r.hintWeak===''&&r.hintBow===''&&r.hintWorn==='','подсказки нет: слабая вещь, другой вид оружия, надетая вещь',[r.hintWeak,r.hintBow,r.hintWorn]);
   ok(r.thr[0]>=r.thr[1],'подсказка появляется по тому же расчёту, что и работа кузнеца',r.thr);
   ok(r.hd==='Если надеть'&&/Свойство «Урон»/.test(r.propTxt)&&/освоено/.test(r.propTxt),'карточка: заголовок «Если надеть», строка свойства с отметкой Книги',[r.hd,r.propTxt]);
   ok(r.goes,'нажатие на подсказку ведёт в кузницу, блок «Как у надетой» открыт');
   ok(/Освоено 3 из 5/.test(r.bookTxt)&&r.bookOk===3&&r.bookAll===5&&/Не освоено/.test(r.bookTxt)&&/Разбери вещь с этим свойством/.test(r.bookTxt)&&r.back,'Книга: пять свойств, два состояния, у неосвоенного — как освоить; «←» возвращает в кузницу',[r.bookTxt,r.bookOk,r.bookAll,r.back]);
   ok(r.sold[0]===false&&r.sold[1]===0,'продажа не учит',r.sold);
   ok(r.unq[0]===null&&r.unq[1]===r.unq[2],'уникальная вещь: её механика в Книгу не попадает',r.unq);
   ok(r.saved===2&&r.heroKey,'знание хранится в лагере, а не на герое, и попадает в сохранение — гибель героя его не трогает',[r.saved,r.heroKey]);
   ok(r.mig==='{"atk":2,"arm":2}','прежняя запись по именам переносится: освоенное имя — освоенное действие, «встречал» отбрасывается',r.mig);
   ok(r.loop[1]&&r.loop[2]&&r.loop[3]<=0&&r.loop[4]===200,'хитрый: перековка туда-обратно возвращает те же числа, цена вещи не растёт, золото уходит',r.loop)}
  ok(!errs.length,`${lang} ${W}: без ошибок страницы`,errs);
  await p.evaluate(()=>{const f=document.getElementById('forge');if(f)f.hidden=true;document.getElementById('dlg').hidden=true});
  const shot=async(n,f,full)=>{await p.evaluate(f);await p.waitForTimeout(250);const ov=await p.evaluate(()=>{const R=[document.getElementById('homeBody'),document.getElementById('isheet')].filter(Boolean);return R.flatMap(hb=>[...hb.querySelectorAll('*')]).filter(e=>e.offsetParent&&!e.closest('.fstrip')&&!e.closest('.fchips')&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className||e.tagName).slice(0,4)});
    ok(!ov.length&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${lang} ${W} ${n}: ничего не вылезает`,ov);await p.screenshot({path:`${OUT}/${lang}${W}-${n}.png`,fullPage:!!full})};
  const scene=new Function(setup+`const e=document.getElementById('isheet');if(e)e.remove();
    const worn=mk('w',2,4,9,'atk',4),f1=mk('w',2,6,13,'hp'),f2=mk('w',1,6,13,'hp'),a1=mk('a',1,5,11,'arm'),g=mk('h',0,5,11);worn.hs={r:64,g:1};
    S.hero.weapon=worn;S.hero.shield=null;o.stash=[f1,f2,a1,g];o.gold=2460;o.mat={scale:64,moon:23,soul:7,heart:1,ore:0};o.bd={crypt:13};o.book={sf:{atk:2,blk:2,flee:2}};o.smL=null;window.__f1=f1;window.__f2=f2;window.__a1=a1`);
  await shot('1-card',new Function(scene.toString().replace(/^[^{]*{/,'').replace(/}$/,'')+`;A.sm4a.leave();itemCard('s:0')`));
  await shot('2-rep',()=>{const e=document.getElementById('isheet');e.querySelector('[data-pot]').click()});
  await shot('3-ref',()=>{__ash.sm4b.sel(__f2.id);if(!document.querySelector('.kacc.open [data-facc="ref"]'))document.querySelector('[data-facc="ref"]').click()});
  await shot('4-sal',()=>{document.querySelector('[data-smt="s"]').click();document.querySelector('[data-salt="'+__a1.id+'"]').click();document.querySelector('[data-salt="'+__f2.id+'"]').click()});
  await shot('5-book',()=>{document.querySelector('[data-smt="b"]').click()});
  await shot('6-noref',new Function(`const o=__ash.S().home;o.book={sf:{}};document.querySelector('.back .bk').click();__ash.sm4b.sel(__f2.id);if(!document.querySelector('.kacc.open [data-facc="ref"]'))document.querySelector('[data-facc="ref"]').click()`));
  await p.close()}
 await b.close();console.log(bad?`ПРОВАЛОВ: ${bad}`:'часть 4в: всё ok');process.exit(bad?1:0)})();
