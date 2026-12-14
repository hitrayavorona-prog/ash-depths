// Бот-симуляция экономики на настоящем коде игры (index.html, режим #test).
// Темп боя: PACE=calm (now/calm/calmer). Запуск: NODE_PATH=$(npm root -g) node tools/sim.js [прогонов] [вылазок] [тип игрока]
// Типы игрока: base — зачищает этаж целиком, вглубь не дальше рекорда+1;
//   mid — берёт всё в 11 шагах; dive — в 7 шагах; push — как dive, но не боится «Опасных» и идёт вглубь, пока есть силы.
//   Добавка nog (например dive-nog) — не пользоваться Вратами. Бот всегда зажигает жаровни и подбирает масло.
// Упрощения: бот бьёт без промахов по ритму (серия ×1), враги не сбегаются толпой, ловушки — случайно, замки — 80% отмычкой.
const {chromium}=require('playwright');const SIMG=require('path').join(require('os').tmpdir(),'ash_simg.html');const fs0=require('fs');{let h=fs0.readFileSync(require('path').join(__dirname,'..','index.html'),'utf8');const k='if(location.hash==="#test")window.__ash=';if(!h.includes(k))throw 'no hook';h=h.replace(k,'window.__ev=s=>eval(s);'+k);fs0.writeFileSync(SIMG,h)}
const RUNS=+process.argv[2]||6,RAIDS=+process.argv[3]||40,POL=process.argv[4]||'base';
(async()=>{const b=await chromium.launch();const all=[];
for(let run=0;run<RUNS;run++){
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+SIMG+'#test');await p.evaluate(PC=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1}');localStorage.setItem('ashdepths_pace',PC)},process.env.PACE||'now');await p.reload();await p.waitForTimeout(300);
await p.evaluate(()=>{newRun();__ash.S().home.mf=1;document.getElementById('title').hidden=true});
const BOT=([RAIDS,POL])=>{const GATES=!/nog/.test(POL);const TL=22,RAD=/dive|push/.test(POL)?7:POL==='mid'?11:999,TD=POL==='base'?40:28;
 const A=__ash,HR=()=>S.hero,O=()=>S.home;
 const PREF=['tough','looter','alch','brute','night','scout','berserk','burglar','runner'];
 const spend=()=>{const h=HR();while(h.pts>0){const k=['vit','str','agi'][h.pts%3];h[k]++;h.pts--}
   while((h.perkPts||0)>0){const k=PREF.find(x=>!h.perks.includes(x));if(!k)break;h.perks.push(k);h.perkPts--}};
 let T=0,lastPot=-99,st;                 // время в секундах симуляции
 const regen=sec=>{const h=HR(),mh=A.maxHp();h.hp=Math.min(mh,h.hp+mh*.005*sec*(1+.4*bl('hearth')))};
 const torch=n=>{for(let i=0;i<n;i++){const s=S;if(!(has('night')&&Math.random()<.2))s.torch=Math.max(0,s.torch-1);
   if(s.torch<=0)st.dark++;const ch=s.torch<=0?.18:s.torch<15?.06:0;if(ch&&Math.random()<ch)st.hz++}};
 const walk=to=>{const s=S,d=bfs(s.t,s.py*W+s.px)[to];const n=d>0?d:3;st.steps+=n;torch(n);regen(n*.6);T+=n*.6;s.px=to%W;s.py=(to/W)|0;return d>=0};
 // бой на карте: удары по времени, враг с замахом. true — победа
 const fightAt=n=>{const s=S,h=HR(),o=s.obj[n],m=o.m,mh=()=>A.maxHp();let th=heroCd(),tm=monCd(m)+.42,hits=0;st.fights++;
   for(let g=0;g<2000;g++){
     if(h.hp<mh()*.35&&h.potions>0&&(T-lastPot>=20||hits>=3)){s.pcdT=0;drink(true);lastPot=T;hits=0;st.pot++}
     if(th<=tm){T+=th;tm-=th;th=heroCd();hits++;strike(1.08,'',m);
       if(m.hp<=0){mfWin(n);spend();return true}}
     else{T+=tm;th-=tm;tm=monCd(m);const z=dmgHero(m,false);if(!z.dodge)h.hp-=z.d;
       if(h.hp<=0){A.fight(n);h.hp=0;die();A.F().done();return false}}}
   return true};
 const horror=()=>{const s=S,d=bfs(s.t,s.py*W+s.px);let c=-1;for(let i=0;i<W*H;i++)if(d[i]>=1&&!s.obj[i]){c=i;break}if(c<0)return true;
   const m=mkMon(A.MON().find(x=>x.id==='horror'),s.floor);s.obj[c]={k:'mon',m};st.hr++;return fightAt(c)};
 const takeGear=it=>{const bg=S.bag;if(bg.items.length<bagCap()){bg.items.push(it);return}
   let lo=0;bg.items.forEach((x,i)=>{if(itemVal(x)<itemVal(bg.items[lo]))lo=i});if(itemVal(it)>itemVal(bg.items[lo])){bg.items[lo]=it;st.bagDrop++}else st.bagDrop++};
 // зачистка этажа: ближайший объект за объектом. 'dead' | 'ok'
 const clear=()=>{const s=S,h=HR();
   for(let guard=0;guard<200;guard++){
     while(st.hz>0){st.hz--;if(!horror())return'dead'}
     const d=bfs(s.t,s.py*W+s.px);let best=-1,bd=1e9;
     for(let i=0;i<W*H;i++){const o=s.obj[i];if(!o||d[i]<0||d[i]>=bd)continue;const lite=o.k==='oil'&&s.torch<=75||o.k==='brazier'&&!o.used&&s.torch<=65;if(d[i]>RAD&&!lite)continue;if(o.k==='brazier'&&!lite)continue;
       if(o.k==='mon'){if(o.m.boss&&POL!=='boss')continue;const q=danger(o.m,true).q;if(q<(/push/.test(POL)?.75:1.1))continue}
       else if(o.k!=='brazier'&&!['gold','food','potion','oil','chest','lchest','loot','trap'].includes(o.k))continue;
       if(o.k==='trap'&&(o.found||Math.random()>.012))continue; // на ловушку бот наступает случайно (~40% ловушек за этаж)
       best=i;bd=d[i]}
     if(best<0)return'ok';
     if(s.torch<(TL||22)&&!(s.obj[best].k==='loot'&&bd<=2)&&!['oil','brazier'].includes(s.obj[best].k))return'ok';
     const o=s.obj[best];walk(best);
     if(o.k==='mon'){if(!fightAt(best))return'dead';continue}
     if(o.k==='trap'){o.found=1;if(Math.random()<trapNotice()){st.trapAv++;continue}if(Math.random()<.5){st.trapDodge++;s.obj[best]=null;continue}
       const T0=TRAPS[o.kind];const dd=Math.max(1,Math.round(A.maxHp()*T0.dmg*(1-red(A.armorPts())*.5)));h.hp=Math.max(1,h.hp-dd);st.trapHit++;s.obj[best]=null;continue}
     if(o.k==='lchest'){if(s.picks>0&&Math.random()<.8){if(Math.random()<.4){s.picks--;st.pickUsed++}lockLoot(best,o.tier,false)}
       else{const ok=Math.random()<forceChance(o.tier);if(ok)lockLoot(best,o.tier,Math.random()<(has('brute')?.2:.5));else s.obj[best]=null}continue}
     if(o.k==='loot'){s.obj[best]=null;if(o.L.t==='gear')takeGear(o.L.it);else grantLoot(o.L);continue}
     if(o.k==='brazier'){o.used=1;s.torch=Math.min(100,s.torch+35);continue}
     if(o.k==='food')st.foodF++;
     take(best,o)}
   return'ok'};
 const raids=[];
 for(let r=0;r<RAIDS;r++){
   const o=O(),h=HR();st={boss:0,start:1,xp0:HR().xp,steps:0,i:r+1,dark:0,hz:0,hr:0,pot:0,fights:0,foodF:0,eat:0,trapAv:0,trapDodge:0,trapHit:0,bagDrop:0,pickUsed:0,buy:0,sold:0,ordG:0,salv:0};
   // ---- дома: надеть лучшее, разобрать/продать, заказы, постройки, припасы
   for(let i=o.stash.length-1;i>=0;i--){const it=o.stash[i],k=slotOf(it.type);if(!(it.type==='w'&&it.v>=3)&&better(it,h[k])){o.stash.splice(i,1);wear(it,x=>o.stash.push(x))}}
   const nextB=()=>{let best=null;for(const[k]of BLD){const c=bldCost(k,bl(k));if(c&&(!best||c.g<best.c.g))best={k,c}}return best};
   for(let i=o.stash.length-1;i>=0;i--){const it=o.stash[i],nb=nextB(),m=mats();
     if(nb&&nb.c.m.scale&&(m.scale||0)<nb.c.m.scale&&(it.r||0)===0||nb&&nb.c.m.moon&&(m.moon||0)<nb.c.m.moon&&it.r===1){const g=salvage(it);MATK.forEach(k=>m[k]+=(g[k]||0));st.salv++}
     else{o.gold+=itemVal(it);st.sold+=itemVal(it);apprXp()}o.stash.splice(i,1)}
   (o.orders||[]).forEach((q,i)=>{});for(let i=(o.orders||[]).length-1;i>=0;i--)if(o.orders[i].done){const g0=o.gold;ordClaim(i);st.ordG+=o.gold-g0}
   const pr=k=>shopP(SHOP.find(x=>x[0]===k)[3]),buy=(k,n)=>{for(let j=0;j<n;j++){if(o.gold<pr(k))return;o.gold-=pr(k);st.buy+=pr(k);if(k==='potion')o.potions++;else o[k]=(o[k]||0)+1}};
   const RES=pr('food')+pr('potion')*potMax()+pr('oil')*2+pr('picks')*2;
   for(let g=0;g<4;g++){const nb=nextB();if(!nb||!canPay(nb.c)||o.gold-nb.c.g<RES)break;const m=mats();MATK.forEach(k=>m[k]-=(nb.c.m[k]||0));o.gold-=nb.c.g;(o.bld=o.bld||{})[nb.k]=bl(nb.k)+1;(o.blog=o.blog||[]).push([nb.k,bl(nb.k),r+1])}
   if(o.food<1)buy('food',1);buy('potion',Math.max(0,potMax()-o.potions));buy('oil',Math.max(0,2-(o.oil||0)));buy('picks',Math.max(0,2-(o.picks||0)));
   const g0=o.gold;
   // ---- вылазка
   const gl=((o.bg||{}).crypt||[]).filter(g=>GATES);const st0=gl.length?Math.max(...gl):1;if(st0>1&&o.food<gateCost(st0))buy('food',gateCost(st0)-o.food);const sf=st0>1&&o.food>=gateCost(st0)?st0:1;st.start=sf;
   startRaid(sf);const s=S;s.dun='crypt';T=0;lastPot=-99;let f=sf,dead=false;
   while(true){enterFloor(f);s.maxF=Math.max(s.maxF||0,f);st.f=f;if(clear()==='dead'){dead=true;break}
     const mh=A.maxHp();if(h.hp<mh*.6&&s.bag.food>0&&!CH().length){s.bag.food--;st.eat++;h.hp=Math.min(mh,h.hp+Math.round(mh*REST_HP))}
     const deep=/push/.test(POL)||f<(o.best||0)+2,fine=h.hp>=mh*.55&&h.potions>=1&&s.torch>=TD;
     if(s.sealed&&deep&&fine){const bi=s.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);if(bi>=0&&danger(s.obj[bi].m,true).q>=.9){walk(bi);st.boss++;if(!fightAt(bi)){dead=true;break}}}
     const sealed=s.sealed;
     if(!sealed&&deep&&fine){walk(s.ey*W+s.ex);f++;continue}
     if(s.ox>=0){walk(s.oy*W+s.ox);break}
     if(sealed){ // Страж запер лестницу, выхода нет — придётся драться
       const bi=s.obj.findIndex(x=>x&&x.k==='mon'&&x.m.boss);walk(bi);if(!fightAt(bi)){dead=true;break}}
     walk(s.ey*W+s.ex);f++}
   st.dead=dead;st.lvl=h.lvl;st.ml=wKind()?mLvl(wKind()):0;st.mlb=Math.max(...['sword','axe','mace'].map(k=>mLvl(k)));st.wk=wKind()||'-';
   if(!dead){st.bagG=s.bag.gold;st.items=s.bag.items.reduce((a,it)=>a+itemVal(it),0);st.potLeft=h.potions;extract()}
   else{st.bagG=0;st.items=0;st.potLeft=0}
   st.gold=O().gold;st.bld=Object.values(O().bld||{}).reduce((a,x)=>a+x,0);raids.push(st);A.FX().length=0}
 return {raids,blog:O().blog||[],perks:HR().perks,stats:['str','agi','vit'].map(k=>HR()[k]),gear:SLOTS.map(([k])=>HR()[k]?HR()[k].t+':'+(HR()[k].r||0):'-')}};
const res=await p.evaluate(([src,a])=>window.__ev('('+src+')')(a),[BOT.toString(),[RAIDS,POL]]);
if(errs.length)console.log('ERR',errs.slice(0,3));all.push(res);await p.close()}
require('fs').writeFileSync(require('path').join(require('os').tmpdir(),'ash_sim_'+POL+'_'+(process.env.PACE||'now')+'.json'),JSON.stringify(all));
// сводка по номеру вылазки (окна по 5)
const rows=[];for(let w=0;w<RAIDS;w+=5){const R=all.flatMap(a=>a.raids.slice(w,w+5)),n=R.length,av=k=>R.reduce((x,r)=>x+(+r[k]||0),0)/n;
  const inc=av('bagG')+av('items')+av('ordG');
  rows.push({raids:`${w+1}-${w+5}`,st:av('start').toFixed(1),f:av('f').toFixed(1),lvl:av('lvl').toFixed(1),death:Math.round(R.filter(r=>r.dead).length/n*100)+'%',bagG:Math.round(av('bagG')),items:Math.round(av('items')),ord:Math.round(av('ordG')),buy:Math.round(av('buy')),'buy%':Math.round(av('buy')/inc*100)+'%',pot:av('pot').toFixed(1),potLeft:av('potLeft').toFixed(1),eat:av('eat').toFixed(2),foodF:av('foodF').toFixed(1),dark:Math.round(av('dark')),steps:Math.round(av('steps')),fights:av('fights').toFixed(1),hr:av('hr').toFixed(1),trap:av('trapHit').toFixed(1),bld:av('bld').toFixed(1),gold:Math.round(av('gold'))})}
console.table(rows);
const bl={};all.forEach(a=>a.blog.forEach(([k,l,r])=>{const key=l;(bl[key]=bl[key]||[]).push(r)}));
for(const l in bl){const a=bl[l].filter((x,i,arr)=>true);console.log('постройка ур.'+l+': первая к вылазке',Math.min(...a),'медиана всех',a.sort((x,y)=>x-y)[a.length>>1],'шт',a.length)}
const first=lv=>all.map(a=>{const x=a.blog.find(z=>z[1]===lv);return x?x[2]:'—'});
{const fr=L=>all.map(a=>{const i=a.raids.findIndex(r=>r.ml>=L);return i<0?'-':i+1}).join(' ');console.log('владение оружием: ур.5 (1-й приём) к вылазке:',fr(5),'| ур.10:',fr(10),'| ур.15:',fr(15));const fb=L=>all.map(a=>{const i=a.raids.findIndex(r=>r.mlb>=L);return i<0?'-':i+1}).join(' ');console.log('  лучшее из оружий: ур.5 к вылазке:',fb(5),'| ур.10:',fb(10));console.log('  оружие по вылазкам:',all.map(a=>a.raids.map(r=>r.wk[0]).join('')).join(' '));}
console.log('первая постройка ур.1 по прогонам:',first(1).join(' '));console.log('первая ур.2:',first(2).join(' '));console.log('первая ур.3:',first(3).join(' '));
console.log('конец: ',all.map(a=>a.stats.join('/')+' '+a.perks.join(',')+' '+a.gear.join(' ')).join('\n       '));
await b.close()})();
