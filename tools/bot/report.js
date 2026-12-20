// «Живой новичок»: отчёт счётчика (часть 5 из 5). Запуск: node tools/bot/report.js файл.json [файл.json …] — по файлу на профиль (OUT у sim.js).
// Считает только из записей вылазок; решения бота эти числа не видят.
const fs=require('fs');
const med=a=>{const b=a.filter(x=>x!==null&&x!==undefined).sort((x,y)=>x-y);return b.length?b[b.length>>1]:'—'};
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,pc=(a,f)=>a.length?Math.round(a.filter(f).length/a.length*100)+'%':'—';
const rows=[],firsts=[];
for(const file of process.argv.slice(2)){const all=JSON.parse(fs.readFileSync(file,'utf8')),name=(all[0]&&all[0].nov)||file;
  const N=all[0].raids.length;
  for(const [a,b] of [[1,5],[6,10],[11,20],[21,30],[31,999]]){if(a>N)break;const R=all.flatMap(g=>g.raids.slice(a-1,b));if(!R.length)continue;const ok=R.filter(r=>!r.dead);
    rows.push({профиль:name,вылазки:`${a}–${Math.min(b,N)}`,'поражение':pc(R,r=>r.dead&&r.soft),'гибель':pc(R,r=>r.dead&&!r.soft),
      'глубина':avg(R.map(r=>r.f)).toFixed(1),'рекорд':avg(R.map(r=>r.best0)).toFixed(1),'старт':avg(R.map(r=>r.start)).toFixed(1),
      'золото до':med(R.map(r=>r.g0)),'хватает на набор':pc(R,r=>r.canFull),'зелий выпито':avg(R.map(r=>r.pot)).toFixed(1),
      'факел погас':pc(R,r=>r.dark>0),'свет при возврате':ok.length?Math.round(avg(ok.map(r=>r.torchEnd||0))):'—','засад':avg(R.map(r=>r.amb||0)).toFixed(1),'Тварей':avg(R.map(r=>r.hr||0)).toFixed(1)})}
  const fi=(g,f)=>{const i=g.raids.findIndex(f);return i<0?null:i+1};
  const les={};for(const g of all)for(const r of g.raids)for(const k of (r.lessons||'').split(',').filter(Boolean))les[k]=(les[k]||0)+1;
  firsts.push({профиль:name,игр:all.length,'1-я полезная вещь (вылазка)':med(all.map(g=>fi(g,r=>r.newGear>0))),
    '1-й аванпост (вылазка)':med(all.map(g=>fi(g,r=>r.gates>0))),'без аванпоста к концу':pc(all,g=>!g.raids.some(r=>r.gates>0)),
    'поражений подряд (сред. / макс.)':avg(all.map(g=>Math.max(0,...g.raids.map(r=>r.streak||0)))).toFixed(1)+' / '+Math.max(...all.map(g=>Math.max(0,...g.raids.map(r=>r.streak||0)))),
    'уроки (на игру)':Object.keys(les).map(k=>k+' '+(les[k]/all.length).toFixed(1)).join(', ')||'—'})}
console.table(rows);console.table(firsts);
