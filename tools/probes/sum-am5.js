// сводка ткани/баклера: гибель · время боя среди выживших · зелья · урон получено · внезапные · ответных ударов на бой
const fs=require('fs'),D=__dirname+'/res/',G=process.argv[2]||'am5';
const ld=n=>{const f=D+n+'.json';if(!fs.existsSync(f))return null;const R=JSON.parse(fs.readFileSync(f))[0].raids,t=k=>R.reduce((s,r)=>s+(+r[k]||0),0),N=R.length,L=R.filter(r=>!r.dead);
 const tu=R.reduce((s,r)=>s+Object.values(r.tu||{}).reduce((a,b)=>a+b,0),0),dm=t('dA')+t('dT')+t('dS')+t('dSide')+t('dDot');
 return `${Math.round(t('dead')/N*100)}% · выж ${L.length?Math.round(L.reduce((s,r)=>s+r.fT,0)/L.length):'-'}с · ${(t('potU')/N).toFixed(1)}з · ${Math.round(t('dIn')/N)}у · вн${Math.round(t('sud')/N*100)} · приём/мин ${(tu/Math.max(1,t('fT'))*60).toFixed(1)} · доля приёмов ${Math.round(t('dT')/Math.max(1,dm)*100)}% · огл ${Math.round(t('stunS')/Math.max(1,t('fT'))*100)}% · ответ ${t('ctr')}/${t('ctrOn')}`};
for(const f of fs.readdirSync(D).filter(x=>x.startsWith(G+'.')).sort())console.log(f.replace('.json','').padEnd(28),ld(f.replace('.json','')));
