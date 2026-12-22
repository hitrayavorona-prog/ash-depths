// проверка части 4в: Книга кузнеца, перековка на освоенное свойство, «Как у надетой», подсказка в карточке + снимки
const {chromium}=require('playwright');const OUT=(process.env.OUT||require('os').tmpdir())+'/forge4c';require('fs').mkdirSync(OUT,{recursive:true});
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 for(const[W,lang]of[[402,'ru'],[402,'th'],[320,'ru'],[320,'th']]){
  const p=await(await b.newContext({viewport:{width:W,height:800},deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(l=>{try{localStorage.setItem('ashdepths_lang',l)}catch(e){}},lang);
  await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
  const setup=`const zz=ms=>new Promise(r=>setTimeout(r,ms));if(!__ash.S()||!__ash.S().hero)newRun();document.getElementById('title').hidden=true;const A=__ash,C=A.sm4c,S=A.S(),h=S.hero,o=S.home;let seed=11;const R0=Math.random,lcg=()=>{Math.random=()=>{seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296}},rnd=()=>{Math.random=R0};
   const mk=(ty,r,p,f,sf,u)=>{lcg();let it=A.makeItem(ty,Math.min(6,p),r,0,p);rnd();delete it.nw;it.org={s:'raid',f,d:'crypt',t:Date.now(),n:3};if(sf!=null&&it.sf!==sf){it=C.out(it,sf)}if(u){it.up=u;A.applyUp(it)}return it};
   const hide=()=>{document.getElementById('dlg').hidden=true;const f=document.getElementById('forge');if(f)f.hidden=true};`;
  if(lang==='ru'&&W===402){
   const r=await p.evaluate(new Function('return (async()=>{'+setup+`const out={};
    // 1. Книга пуста; вещи героя — «встречал»
    const worn=mk('w',2,4,9,2,4),same=mk('w',1,6,13,2),other=mk('w',1,6,13,5),arm=mk('a',1,5,11,3),grey=mk('w',0,6,13),setIt=mk('w',1,5,11);setIt.sf=12;
    h.weapon=worn;h.shield=null;o.stash=[same,other,arm,grey,setIt];o.gold=5000;o.mat={scale:60,moon:20,soul:6,heart:0,ore:0};o.bd={crypt:13};delete o.book;
    out.empty=JSON.stringify(C.book().sf);A.sm4a.enter();out.seen=[2,5,3].map(i=>C.st(i));out.unseen=C.st(7);out.props=[C.prop(grey),C.prop(setIt)];
    // 2. перековка без освоенного: нельзя
    A.sm4b.sel(other.id);out.noOpts=C.opts(other).length;document.querySelector('[data-facc="ref"]')&&!document.querySelector('.kacc.open [data-facc="ref"]')&&document.querySelector('[data-facc="ref"]').click();
    out.noOptTxt=(document.querySelector('.kacc.open .kb')||{}).textContent;out.noRefBtn=!document.querySelector('[data-fref]');C.ref('s:1',2);out.stillOld=other.sf;
    // 3. «Освоишь» в разборе; разбор учит (надломленная — тоже); повторный разбор не учит заново
    document.querySelector('[data-smt="s"]').click();document.querySelector('[data-salt="'+arm.id+'"]').click();out.learnBar=(document.querySelector('.flearn')||{}).textContent;
    arm.crk=1;C.sal(arm);out.afterCrk=C.st(3);out.again=C.book().sf[3];
    const sword2=mk('w',1,6,13,2);o.stash=[same,other,grey,setIt,sword2];C.sal(sword2);o.stash.pop();out.wolf=C.st(2);out.setNo=(C.sal(setIt),JSON.stringify(C.book().sf));o.stash=[same,other,grey];
    // 4. перековка на освоенное: выбор, показ = результат, цена, имя редкой вещи
    document.querySelector('[data-smt="u"]').click();A.sm4b.sel(other.id);if(!document.querySelector('.kacc.open [data-facc="ref"]'))document.querySelector('[data-facc="ref"]').click();
    out.opts=C.opts(other);out.chips=[...document.querySelectorAll('.kopt button')].map(e=>e.textContent);out.optSame=C.opts(same);
    const pre=C.out(other,2);out.rows=[...document.querySelectorAll('.kacc.open .kres p')].map(e=>e.textContent);out.preAtk=[other.atk,pre.atk,other.hp||0,pre.hp||0];
    const g0=o.gold,s0=o.mat.soul;document.querySelector('[data-fref]').click();await zz(80);hide();out.ref=[other.sf,other.atk,g0-o.gold,s0-o.mat.soul,other.name];out.refPreName=pre.name;
    // щит: «бастиона» (блок) — только на щит
    C.book().sf[8]=2;out.blkOnSword=C.opts(same).includes(8);const sh=mk('s',1,5,11,6);out.blkOnShield=C.opts(sh).includes(8);
    // 5. «Как у надетой»: свойство + заточка, показ = результат, одна кнопка, цена = сумма работ
    const fresh=mk('w',2,6,13,5);o.stash.push(fresh);const key='s:'+(o.stash.length-1);A.sm4b.sel(fresh.id);const P=C.plan(fresh);
    out.plan=[P.steps.sf,P.steps.up,P.cost.g,JSON.stringify(P.cost.m),P.after.atk,P.after.sf];
    let sum=0;const c2=JSON.parse(JSON.stringify(fresh));c2.sf=2;for(let u=0;u<4;u++){c2.up=u;sum+=A.upCost(c2).g}out.sum=sum+A.sm4a.refG();
    if(!document.querySelector('.kacc.open [data-facc="rep"]'))document.querySelector('[data-facc="rep"]').click();out.repBody=(document.querySelector('.kacc.open .kb')||{}).textContent;
    const g1=o.gold,id0=fresh.id;document.querySelector('[data-frep]').click();await zz(80);hide();out.rep=[fresh.sf,fresh.up,fresh.atk,g1-o.gold,fresh.id===id0,o.stash[o.stash.length-1]===fresh,C.plan(fresh)];
    {const bk=C.book().sf,keep=bk[2];bk[2]=1;bk[0]=2;const f3=mk('w',2,6,13,5);o.stash.push(f3);const P3=C.plan(f3);out.viaOther=P3&&P3.steps.sf;bk[2]=keep;delete bk[0];o.stash.pop()}
    // предел редкости: редкая вещь точится до +4, обычная — до +3; надетая +4
    out.capGrey=(C.plan(grey)||{steps:{}}).steps.up;
    // 6. подсказка: только заметный выигрыш, только своя вещь не на герое; чужой вид — нет; порог — тот же расчёт
    const deep=mk('w',2,7,15,2),weak=mk('w',0,2,5),bow=A.makeItem('w',6,1,3,6);o.stash=[deep,weak,bow];
    out.hintDeep=C.hint(deep,'s:0').replace(/<[^>]+>/g,'|');out.hintWeak=C.hint(weak,'s:1');out.hintBow=C.hint(bow,'s:2');out.hintWorn=C.hint(worn,'h:weapon');
    const Pd=C.plan(deep);out.thr=[C.score(Pd.after),C.score(worn)*C.K()];
    // карточка: заголовок таблицы, строка свойства, подсказка ведёт в кузницу на блок «Как у надетой»
    A.sm4a.leave();itemCard('s:0');const sh2=document.getElementById('isheet');out.hd=sh2.querySelector('tr.chd th').textContent;out.prop=(sh2.querySelector('.kprop')||{}).textContent;
    sh2.querySelector('[data-pot]').click();await zz(260);out.goes=!!document.querySelector('.kacc.open [data-facc="rep"]');
    // 7. Книга: страница, счёт, кнопка назад
    document.querySelector('[data-smt="b"]').click();out.bookTxt=document.getElementById('homeBody').textContent.slice(0,400);out.bookOk=document.querySelectorAll('.kchips .ok').length;out.bookQ=document.querySelectorAll('.kchips .no').length;
    document.querySelector('.back .bk').click();out.back=!!document.querySelector('.fstrip');
    // 9. лазейки: продажа не учит; уникальная вещь знания не даёт; знание переживает сохранение и гибель героя (оно в лагере, не на герое)
    {const bk=C.book().sf;delete bk[10];const fox=mk('b',1,5,11,10),un=A.makeItem('w',6,3,0,6);o.stash=[fox,un];renderHome();out.foxSeen=C.st(10);A.sm4a.leave();itemCard('s:0');
     const sb=[...document.querySelectorAll('#isheet button')].find(e=>/^Продать/.test(e.textContent));sb.click();await zz(60);hide();out.sold=[o.stash.includes(fox),C.st(10)];
     out.unq=[C.prop(un),JSON.stringify(Object.keys(C.book().sf).length)];C.sal(un);out.unq.push(JSON.stringify(Object.keys(C.book().sf).length));o.stash=[];
     save();const raw=JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>{try{return !!JSON.parse(localStorage.getItem(k)).home}catch(e){return false}})));out.saved=raw.home.book.sf[2];
     out.heroKey=!('book' in S.hero)}
    // 8. хитрый: перековка туда-обратно и «Как у надетой» не дают прибыли при продаже; характеристики не «накручиваются»
    const loop=mk('w',1,6,13,0),v0=A.itemVal(loop),a0=loop.atk,h0=loop.hp||0;o.stash=[loop];C.book().sf[0]=2;C.book().sf[3]=2;const gg=o.gold;o.mat.soul=10;
    for(let i=0;i<4;i++){C.ref('s:0',i%2?0:3);hide()}out.loop=[loop.sf,loop.atk===a0,(loop.hp||0)===h0,A.itemVal(loop)-v0,gg-o.gold];
    return out})()`));
   ok(r.empty==='{}'&&r.seen.join()==='1,1,1'&&r.unseen===0,'Книга: у нового героя пусто; свойства вещей героя — «встречал»',[r.empty,r.seen,r.unseen]);
   ok(r.props[0]===null&&r.props[1]===null,'обычная вещь и вещь комплекта свойства для Книги не несут',r.props);
   ok(r.noOpts===0&&r.noRefBtn&&r.stillOld===5&&/Чтобы освоить свойство, разбери вещь с ним/.test(r.noOptTxt),'перековка без освоенного свойства невозможна, блок говорит, что делать',[r.noOpts,r.noRefBtn,r.stillOld,r.noOptTxt]);
   ok(/Освоишь/.test(r.learnBar)&&/медведя/.test(r.learnBar),'разбор: строка «Освоишь — свойство …»',r.learnBar);
   ok(r.afterCrk===2&&r.wolf===2,'разбор учит свойство; надломленная вещь — тоже',[r.afterCrk,r.wolf]);
   ok(!/"12"/.test(r.setNo),'вещь комплекта в Книгу не попадает',r.setNo);
   ok(r.opts.join()==='2'&&r.chips.length===1&&/волка/.test(r.chips[0])&&r.optSame.join()==='3','перековка: на выбор — только освоенное, подходящее и дающее другое (здоровье на здоровье не меняем)',[r.opts,r.chips,r.optSame]);
   ok(r.ref[0]===2&&r.ref[1]===r.preAtk[1]&&r.ref[2]===50&&r.ref[3]===1&&r.ref[4]===r.refPreName&&/волка/.test(r.ref[4]),'перековка: вышло то, что показано; 50 золота и пепел душ; редкая вещь сменила имя',[r.ref,r.preAtk,r.refPreName]);
   ok(r.rows.length===2&&r.rows.every(x=>/\d+ → \d+$/.test(x)),'перековка: до нажатия видно, что вырастет и что упадёт',r.rows);
   ok(!r.blkOnSword&&r.blkOnShield,'свойство блока — только на щит');
   ok(r.plan[0]===2&&r.plan[1]===4&&r.plan[2]===r.sum&&r.plan[5]===2,'«Как у надетой»: свойство и заточка надетой вещи; цена — сумма работ',[r.plan,r.sum]);
   ok(r.rep[0]===2&&r.rep[1]===4&&r.rep[2]===r.plan[4]&&r.rep[3]===r.plan[2]&&r.rep[4]&&r.rep[5]&&r.rep[6]===null,'«Повторить»: одна кнопка, вышло показанное, вещь та же, повторять больше нечего',r.rep);
   ok(/Урон\d+–\d+ → \d+–\d+/.test(r.repBody),'«Как у надетой»: до нажатия виден урон героя до и после',r.repBody);
   ok(r.viaOther===0,'то же действие под другим именем: «волка» не освоен, освоен «мясника» — кузнец даёт урон через него',r.viaOther);
   ok(r.capGrey===3,'предел заточки по редкости соблюдён: обычная — до +3',r.capGrey);
   ok(/Можно улучшить в кузнице/.test(r.hintDeep)&&/При заточке до \+4: урон \d+–\d+/.test(r.hintDeep)&&/Стоимость: 290 золота/.test(r.hintDeep),'подсказка: три строки — что, чем и сколько стоит',r.hintDeep);
   ok(r.hintWeak===''&&r.hintBow===''&&r.hintWorn==='','подсказки нет: слабая вещь, другой вид оружия, надетая вещь',[r.hintWeak,r.hintBow,r.hintWorn]);
   ok(r.thr[0]>=r.thr[1],'подсказка появляется по тому же расчёту, что и работа кузнеца',r.thr);
   ok(r.hd==='Если надеть'&&/Свойство «волка»/.test(r.prop)&&/освоено/.test(r.prop),'карточка: заголовок «Если надеть», строка свойства с отметкой Книги',[r.hd,r.prop]);
   ok(r.goes,'нажатие на подсказку ведёт в кузницу, блок «Как у надетой» открыт');
   ok(/Освоено 3 из 12 свойств/.test(r.bookTxt)&&r.bookOk===3&&r.bookQ>=1&&r.back,'Книга: счёт, отметки, «?» для невстреченных, «←» возвращает в кузницу',[r.bookTxt,r.bookOk,r.bookQ,r.back]);
   ok(r.foxSeen===1&&r.sold[0]===false&&r.sold[1]===1,'продажа не учит: свойство остаётся «встречал»',[r.foxSeen,r.sold]);
   ok(r.unq[0]===null&&r.unq[1]===r.unq[2],'уникальная вещь: её механика в Книгу не попадает',r.unq);
   ok(r.saved===2&&r.heroKey,'знание хранится в лагере, а не на герое, и попадает в сохранение — гибель героя его не трогает',[r.saved,r.heroKey]);
   ok(r.loop[1]&&r.loop[2]&&r.loop[3]<=0&&r.loop[4]===200,'хитрый: перековка туда-обратно возвращает те же числа, цена вещи не растёт, золото уходит',r.loop)}
  ok(!errs.length,`${lang} ${W}: без ошибок страницы`,errs);
  await p.evaluate(()=>{const f=document.getElementById('forge');if(f)f.hidden=true;document.getElementById('dlg').hidden=true});
  const shot=async(n,f,full)=>{await p.evaluate(f);await p.waitForTimeout(250);const ov=await p.evaluate(()=>{const R=[document.getElementById('homeBody'),document.getElementById('isheet')].filter(Boolean);return R.flatMap(hb=>[...hb.querySelectorAll('*')]).filter(e=>e.offsetParent&&!e.closest('.fstrip')&&!e.closest('.fchips')&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className||e.tagName).slice(0,4)});
    ok(!ov.length&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${lang} ${W} ${n}: ничего не вылезает`,ov);await p.screenshot({path:`${OUT}/${lang}${W}-${n}.png`,fullPage:!!full})};
  const scene=new Function(setup+`const e=document.getElementById('isheet');if(e)e.remove();
    const worn=mk('w',2,4,9,2,4),f1=mk('w',2,6,13,4),f2=mk('w',1,6,13,4),a1=mk('a',1,5,11,3),g=mk('h',0,5,11);worn.hs={r:64,g:1};
    S.hero.weapon=worn;S.hero.shield=null;o.stash=[f1,f2,a1,g];o.gold=2460;o.mat={scale:64,moon:23,soul:7,heart:1,ore:0};o.bd={crypt:13};o.book={sf:{2:2,3:2,6:2,8:2,11:2,10:1,1:1,0:1,4:1}};o.smL=null;window.__f1=f1;window.__f2=f2;window.__a1=a1`);
  await shot('1-card',new Function(scene.toString().replace(/^[^{]*{/,'').replace(/}$/,'')+`;A.sm4a.leave();itemCard('s:0')`));
  await shot('2-rep',()=>{const e=document.getElementById('isheet');e.querySelector('[data-pot]').click()});
  await shot('3-ref',()=>{__ash.sm4b.sel(__f2.id);if(!document.querySelector('.kacc.open [data-facc="ref"]'))document.querySelector('[data-facc="ref"]').click()});
  await shot('4-sal',()=>{document.querySelector('[data-smt="s"]').click();document.querySelector('[data-salt="'+__a1.id+'"]').click();document.querySelector('[data-salt="'+__f2.id+'"]').click()});
  await shot('5-book',()=>{document.querySelector('[data-smt="b"]').click()});
  await shot('6-noref',new Function(`const o=__ash.S().home;o.book={sf:{}};document.querySelector('.back .bk').click();__ash.sm4b.sel(__f2.id);if(!document.querySelector('.kacc.open [data-facc="ref"]'))document.querySelector('[data-facc="ref"]').click()`));
  await p.close()}
 await b.close();console.log(bad?`ПРОВАЛОВ: ${bad}`:'часть 4в: всё ok');process.exit(bad?1:0)})();
