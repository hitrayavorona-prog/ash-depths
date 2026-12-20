// Сводка проб света: node tools/bot/light-sum.js папка — по варианту и профилю главные числа блока «Выход наверх и свет».
const fs=require('fs'),path=require('path'),D=process.argv[2];
const pc=(a,f)=>a.length?Math.round(a.filter(f).length/a.length*100):'—',avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0,med=a=>{const b=a.filter(x=>x!=null).sort((x,y)=>x-y);return b.length?b[b.length>>1]:'—'};
const rows=[];for(const f of fs.readdirSync(D).filter(x=>/^lp_.*\.json$/.test(x)).sort()){const all=JSON.parse(fs.readFileSync(path.join(D,f),'utf8')),R=all.flatMap(g=>g.raids),E=all.flatMap(g=>g.raids.slice(0,5)),L=all.flatMap(g=>g.raids.slice(20));
  const fi=g=>{const i=g.raids.findIndex(r=>r.gates>0);return i<0?null:i+1},fail=R.filter(r=>r.dead);
  const [,v,p]=/^lp_(\d+)_(\w+)\.json$/.exec(f);
  rows.push({вариант:v,профиль:{careful:'осторожн.',normal:'обычный',curious:'любопытн.'}[p],'пораж. 1–5':pc(E,r=>r.dead&&r.soft)+'%','гибель (все)':pc(R,r=>r.dead&&!r.soft)+'%','факел погас':pc(R,r=>r.dark>0)+'%',
    'свет домой':Math.round(avg(R.filter(r=>!r.dead).map(r=>r.torchEnd||0))),'провал по пути наверх':pc(fail,r=>r.upDead)+'%','провал во тьме':pc(fail,r=>r.darkDead)+'%',
    '1-й аванпост':med(all.map(fi)),'без аванп. к 30':pc(all,g=>!g.raids.some(r=>r.gates>0))+'%','глубина 21–30':avg(L.map(r=>r.f)).toFixed(1),'рекорд к 30':avg(all.map(g=>g.raids[g.raids.length-1].best0)).toFixed(1),'золото 21–30':med(L.map(r=>r.g0))})}
console.table(rows);
