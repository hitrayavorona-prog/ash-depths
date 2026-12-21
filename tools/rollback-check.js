// Проверка перед обновлением у тестеров: (А) копия сохранения создаётся и восстанавливается из панели; (Б) безопасный откат сохраняет экипировку, прогресс, рюкзак и материалы.
// Запуск: положить сборки в <папка>/old, /new, /safe (git show origin/main:index.html, текущий index.html, git show origin/rollback-safe:index.html),
// поднять в <папка> «python3 -m http.server 8765» и запустить node tools/rollback-check.js
const {chromium}=require('playwright');const B='http://localhost:8765/';
const FP=()=>{const S=__ash.S(),h=S.hero,o=S.home,nm=x=>x?x.name+'|+'+(x.up||0)+'|'+(x.atk||0)+'|'+(x.arm||0)+'|'+(x.hp||0):'-';
 return{mode:S.mode,lvl:h.lvl,xp:h.xp,gold:o.gold,raids:o.raids,slots:['weapon','shield','helmet','armor','boots'].map(k=>nm(h[k])),stash:o.stash.map(nm).sort(),mat:JSON.stringify(o.mat),
  bag:S.bag?S.bag.items.map(nm).sort():null,bagGold:S.bag?S.bag.gold:null,floor:S.floor,perks:JSON.stringify(h.perks||[]),mx:JSON.stringify(h.mx||{})}};
const diff=(a,b,skip=[])=>Object.keys(a).filter(k=>!skip.includes(k)&&JSON.stringify(a[k])!==JSON.stringify(b[k])).map(k=>k+': '+JSON.stringify(a[k])+' → '+JSON.stringify(b[k]));
(async()=>{const br=await chromium.launch();const ctx=await br.newContext({viewport:{width:390,height:780}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 const go=async(v)=>{await p.goto(B+v+'/index.html#test');await p.waitForTimeout(900)};
 const fp=()=>p.evaluate('('+FP.toString()+')()');
 // ===== А. Резервная копия: прежняя версия → новая → изменения → восстановление
 await go('old');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await go('old');
 await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;const S=__ash.S(),o=S.home,h=S.hero;o.gold=1234;h.lvl=7;h.xp=55;o.raids=12;h.weapon=makeItem('w',4,2);h.armor=makeItem('a',3,1);o.stash.push(makeItem('w',2,1),makeItem('h',3,0),makeItem('s',1,0));o.stash[0].up=2;o.mat=Object.assign({},o.mat,{scale:3,moon:1});save()});
 const rawOld=await p.evaluate(()=>localStorage.getItem('ashdepths_v2'));
 await go('new');const A0=await fp();const bk=await p.evaluate(()=>({bak:localStorage.getItem('ashdepths_v2_bak'),v:localStorage.getItem('ashdepths_v2_bakv')}));
 console.log('A1 копия создана и равна прежнему сохранению:',bk.bak===rawOld,'метка версии:',bk.v);
 await p.evaluate(()=>{const S=__ash.S(),o=S.home,h=S.hero;o.gold=9999;h.lvl=20;o.stash=[];h.weapon=null;save()});
 await p.reload();await p.waitForTimeout(700);const A1=await fp();console.log('A2 игра изменилась после обновления:',diff(A0,A1).length>0);
 await p.evaluate(()=>{admOpen()});const has=await p.evaluate(()=>!!document.querySelector('[data-a="bak"]'));const lbl=await p.evaluate(()=>(document.querySelector('[data-a="bak"]')||{}).textContent);
 await Promise.all([p.waitForNavigation().catch(()=>{}),p.evaluate(()=>document.querySelector('[data-a="bak"]').click())]);await p.waitForTimeout(900);
 const A2=await fp();const dA=diff(A0,A2);console.log('A3 кнопка в панели:',has,lbl,'| после восстановления отличий от момента обновления:',dA.length?dA:'нет');
 const bak2=await p.evaluate(()=>localStorage.getItem('ashdepths_v2_bak'));console.log('A4 копия не перезаписана после восстановления:',bak2===rawOld);
 // ===== Б. Безопасный откат: новая версия посреди вылазки → rollback-safe
 await go('new');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await go('new');
 const exp=await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;const S=__ash.S(),o=S.home,h=S.hero;o.gold=4321;h.lvl=9;h.xp=77;o.raids=30;
   h.weapon=makeItem('w',4,2);h.weapon.up=3;h.armor=makeItem('a',3,1);h.helmet=makeItem('h',2,1);o.stash.push(makeItem('w',3,2),makeItem('b',2,1),makeItem('s',1,0));o.stash[0].lk=1;o.mat=Object.assign({},o.mat,{scale:4,moon:2,soul:1});
   startRaid();S.dun='crypt';enterFloor(5);const [W]=__ash.WH();let k=0;for(let n=0;n<S.t.length&&k<1;n++){if(!S.t[n]&&!S.obj[n]&&Math.abs(n%W-S.px)+Math.abs(((n/W)|0)-S.py)===3){S.obj[n]={k:'loot',L:{t:'mat',k:'moon',c:2}};k++}}
   S.bag.items.push(makeItem('w',2,1),makeItem('a',1,0));S.bag.gold=77;S.bag.mat={scale:3};save();const m=Object.assign({},o.mat);m.scale=(m.scale||0)+3;m.moon=(m.moon||0)+2;return JSON.stringify(m)});
 const N=await fp();errs.length=0;await go('safe');const SF=await fp();
 console.log('Б1 после отката отличия (кроме материалов):',diff(N,SF,['mat']).length?diff(N,SF,['mat']):'нет');
 console.log('Б2 материалы: ожидали',exp,'стало',SF.mat,'→',JSON.stringify(JSON.parse(SF.mat))===JSON.stringify(JSON.parse(exp))?'совпадает':'НЕ совпадает');
 const fl=await p.evaluate(()=>(__ash.S().obj||[]).filter(o=>o&&o.k==='loot'&&o.L&&o.L.t==='mat').length);console.log('Б3 материалов на полу осталось:',fl,'| ошибки JS:',errs.length?errs:'нет');
 const gold0=SF.gold;await p.evaluate(()=>{try{extract()}catch(e){window.__ex=e.message}});await p.waitForTimeout(2500);
 const E=await p.evaluate(()=>{const S=__ash.S();return{mode:S.mode,gold:S.home.gold,stash:S.home.stash.map(x=>x.name).sort(),ex:window.__ex||''}});
 console.log('Б4 вернулся в лагерь в старой версии:',E.mode,'| золото',gold0,'→',E.gold,'| вещи рюкзака на складе:',SF.bag.every(b=>E.stash.includes(b.split('|')[0])),'| ошибка:',E.ex||'нет','| ошибки JS:',errs.length?errs:'нет');
 await br.close()})();
