// Сводка В4 (полная игра): node tools/probes/v4sum.js <папка с результатами>
// a.<оружие>.<стиль>.<push|caut> — 40 игр × 10 вылазок (старт новичка); b.<оружие>.<стиль> — 16 игр × 30; c.<оружие>.<билд> — умелый, 16 × 30
const fs=require('fs'),D=process.argv[2]+'/',sm=a=>a.reduce((x,y)=>x+y,0),av=a=>a.length?sm(a)/a.length:0,P=x=>Math.round(x*100)+'%',f0=x=>Math.round(x),f1=x=>x.toFixed(1);
const W=['sword','axe','mace','bow','staff','dagger'],WN={sword:'меч',axe:'топор',mace:'булава',bow:'лук',staff:'посох',dagger:'кинжал'};
const ld=n=>fs.existsSync(D+n+'.json')?JSON.parse(fs.readFileSync(D+n+'.json')):null; // массив игр: {raids:[…]}
const out=[];const say=s=>{out.push(s);console.log(s)};
const row=R=>({n:R.length,dead:av(R.map(r=>r.dead?1:0)),f:av(R.map(r=>r.f||0)),lvl:av(R.map(r=>r.lvl||0)),gold:av(R.map(r=>r.gold||0)),inc:av(R.map(r=>(r.bagG||0)+(r.sold||0)+(r.ordG||0))),buy:av(R.map(r=>r.buy||0)),fix:av(R.map(r=>r.fix||0)),
  unfix:av(R.map(r=>r.unfix||0)),loan:av(R.map(r=>r.loan?1:0)),potIn:av(R.map(r=>r.potIn||0)),potU:av(R.map(r=>r.pot||0)),dark:av(R.map(r=>r.dark>0?1:0)),darkS:av(R.map(r=>r.dark||0)),torch:av(R.map(r=>r.torchU||0)),food0:av(R.map(r=>r.food0||0))});
// ---------- 1. первые 10 вылазок
say('# В4 — итоговый прогон на полной игре\n\n## 1. Первые 10 вылазок новичка («простой» бот, 6 оружий × 40 игр)\n');
for(const pol of ['push','caut']){say(`**${pol==='push'?'Смелый (идёт вглубь, пока есть силы)':'Осторожный (не глубже рекорда +1)'}**\n`);
  say('| вылазка | поражение | рубеж | уровень | золото после | доход | куплено | починка | не починено вещей | паёк в долг | зелий с собой | выпито | вылазок с погасшим факелом |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|');
  for(let i=0;i<10;i++){const R=[];for(const w of W){const a=ld(`a.${w}.s.${pol}`);if(a)for(const g of a)if(g.raids[i])R.push(g.raids[i])}if(!R.length)continue;const r=row(R);
    say(`| ${i+1} | ${P(r.dead)} | ${f1(r.f)} | ${f1(r.lvl)} | ${f0(r.gold)} | ${f0(r.inc)} | ${f0(r.buy)} | ${f0(r.fix)} | ${f1(r.unfix)} | ${P(r.loan)} | ${f1(r.potIn)} | ${f1(r.potU)} | ${P(r.dark)} |`)}say('')}
say('По оружиям, вылазки 1–10 («простой» смелый / осторожный · «умелый» смелый): поражений из 10 · рекорд к 10-й · золото после 10-й · серии из 3+ поражений подряд (доля игр)\n');
const ser=g=>{let c=0,m=0;for(const r of g.raids.slice(0,10)){c=r.dead?c+1:0;m=Math.max(m,c)}return m};
say('| оружие | простой смелый | простой осторожный | умелый смелый |\n|---|---|---|---|');
for(const w of W){const c=n=>{const a=ld(n);if(!a)return'-';return `${f1(av(a.map(g=>sm(g.raids.slice(0,10).map(r=>r.dead?1:0)))))} · ${f1(av(a.map(g=>Math.max(...g.raids.slice(0,10).map(r=>r.f||0)))))} · ${f0(av(a.map(g=>g.raids[9]?g.raids[9].gold:0)))} · ${P(av(a.map(g=>ser(g)>=3?1:0)))}`};
  say(`| ${WN[w]} | ${c(`a.${w}.s.push`)} | ${c(`a.${w}.s.caut`)} | ${c(`a.${w}.skill.push`)} |`)}
// долговая яма: после 2+ поражений подряд — что с золотом и починкой
say('\nПосле двух поражений подряд (простой смелый, все оружия): следующая вылазка');
{const R=[],R0=[];for(const w of W){const a=ld(`a.${w}.s.push`);if(!a)continue;for(const g of a)for(let i=2;i<Math.min(10,g.raids.length);i++){(g.raids[i-1].dead&&g.raids[i-2].dead?R:R0).push(g.raids[i])}}
  const a=row(R),b=row(R0);say(`- случаев ${a.n}: поражение ${P(a.dead)} (в остальных ${P(b.dead)}), не починено вещей ${f1(a.unfix)} (${f1(b.unfix)}), зелий с собой ${f1(a.potIn)} (${f1(b.potIn)}), паёк в долг ${P(a.loan)} (${P(b.loan)}), золото после ${f0(a.gold)} (${f0(b.gold)})`)}
// ---------- 2. полный путь
say('\n## 2. Полный путь, 30 вылазок (16 игр на строку)\n');
say('| оружие | стиль | рекорд к 10 / 20 / 30 | поражений 1–10 / 11–20 / 21–30 | уровень к 30 | золото к 30 | куплено за вылазку 21–30 | починка 21–30 | доход 21–30 | зелий выпито 21–30 | погас факел 21–30 |\n|---|---|---|---|---|---|---|---|---|---|---|');
const best=(g,n)=>Math.max(...g.raids.slice(0,n).map(r=>r.f||0)),seg=(a,i,j)=>row(a.flatMap(g=>g.raids.slice(i,j)));
const line=(lab,sty,a)=>{const s1=seg(a,0,10),s2=seg(a,10,20),s3=seg(a,20,30);return `| ${lab} | ${sty} | ${[10,20,30].map(n=>f1(av(a.map(g=>best(g,n))))).join(' / ')} | ${[s1,s2,s3].map(s=>P(s.dead)).join(' / ')} | ${f1(av(a.map(g=>g.raids[g.raids.length-1].lvl)))} | ${f0(av(a.map(g=>g.raids[g.raids.length-1].gold)))} | ${f0(s3.buy)} | ${f0(s3.fix)} | ${f0(s3.inc)} | ${f1(s3.potU)} | ${P(s3.dark)} |`};
for(const w of W)for(const sty of ['s','skill']){const a=ld(`b.${w}.${sty}`);if(a)say(line(WN[w],sty==='s'?'простой':'умелый',a))}
// ---------- 3. сборки
say('\n## 3. Сборки на полной игре (умелый, 16 игр × 30 вылазок)\n');
const BN={adv:'советы игры',g:'общий (Сталь + Берсерк + Алхимик)',gNA:'общий без Алхимика',none:'без талантов',duel:'Дуэлянт',knight:'Рыцарь',blood:'Кровопийца',exec:'Палач',crush:'Крушитель',fort:'Крепость',ign:'Поджигатель',hunt:'Охотник',pyro:'Пиромант',keep:'Хранитель',assn:'Убийца',terz:'Терзатель'};
const WB={sword:['knight','duel'],axe:['blood','exec'],mace:['fort','crush'],bow:['hunt','ign'],staff:['keep','pyro'],dagger:['terz','assn']};
say('| оружие | сборка | рекорд к 10 / 20 / 30 | поражений 1–10 / 11–20 / 21–30 | золото к 30 | куплено 21–30 | зелий выпито 21–30 |\n|---|---|---|---|---|---|---|');
for(const w of W)for(const k of ['adv','g','gNA',...WB[w],'none']){const a=ld(k==='adv'?`b.${w}.skill`:`c.${w}.${k}`);if(!a)continue;const s1=seg(a,0,10),s2=seg(a,10,20),s3=seg(a,20,30);
  say(`| ${WN[w]} | ${BN[k]} | ${[10,20,30].map(n=>f1(av(a.map(g=>best(g,n))))).join(' / ')} | ${[s1,s2,s3].map(s=>P(s.dead)).join(' / ')} | ${f0(av(a.map(g=>g.raids[g.raids.length-1].gold)))} | ${f0(s3.buy)} | ${f1(s3.potU)} |`)}
fs.writeFileSync(D+'v4.md',out.join('\n')+'\n');
