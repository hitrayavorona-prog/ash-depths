// Разбор В3 (поиск связок): node tools/probes/v3sum.js  (XOUT — папка прогона, V3ST — этап, по умолчанию l)
// Оценка билда в бою = гибель (%) в зачистке, толпе 5 и у Стража; «почти лучший» — не хуже лучшего на 5 пунктов.
const fs=require('fs'),D=(process.env.XOUT||__dirname)+'/res/',ST=process.env.V3ST||'l';
const NM={f_seal:'Печать Огня',f_fan:'Раздуть пламя',f_coal:'Жар углей',f_torch:'Живое пламя',f_leg:'Пепельный след',b_seal:'Печать Крови',b_cup:'Жажда',b_bers:'Берсерк',b_slay:'Резня',b_leg:'Неутолимый',
 s_seal:'Печать Тени',s_dag:'Беспощадность',s_step:'Шаг в сторону',s_track:'Следопыт',s_leg:'Призрак',t_seal:'Печать Стали',t_anvil:'Наковальня',t_stand:'Стойка',t_tough:'Закалка',t_leg:'Бастион',
 v_seal:'Печать Пелены',v_reap:'Жатва',v_alch:'Алхимик',v_luck:'Благосклонность',v_leg:'Второе дыхание',o_seal:'Печать Ордена',o_link:'Связка',o_first:'Первый в строю',o_pack:'Запасливый',o_leg:'Мастер приёмов'};
const BN={duel:'Дуэлянт (меч)',knight:'Рыцарь (меч)',blood:'Кровопийца (топор)',exec:'Палач (топор)',crush:'Крушитель (булава)',fort:'Крепость (булава)',ign:'Поджигатель (лук)',hunt:'Охотник (лук)',
 pyro:'Пиромант (посох)',keep:'Хранитель (посох)',assn:'Убийца (кинжал)',terz:'Терзатель (кинжал)'};
const SC=['clear','k5','boss'],SN={clear:'зачистка',k5:'толпа 5',boss:'Страж'},sm=a=>a.reduce((x,y)=>x+y,0),P=x=>Math.round(x*100);
const ld=f=>{if(!fs.existsSync(D+f))return null;const a=JSON.parse(fs.readFileSync(D+f))[0],R=a.raids,t=k=>sm(R.map(r=>+r[k]||0)),n=R.length;
  const dmg=t('dA')+t('dT')+t('dS')+t('dSide')+t('dDot');return{n,dead:t('dead')/n,dIn:t('dIn')/n,T:t('fT')/n,dps:dmg/Math.max(1,t('fT')),tc:a.tc||{},perks:(a.perks&&a.perks[0])||[],dmg}};
// все варианты: ключ = билд.позиция.талант
const V={};for(const f of fs.readdirSync(D)){const m=f.match(new RegExp(`^v3\\.${ST}\\.(\\w+)\\.(\\w+)\\.(\\w+)\\.(clear|k5|boss)\\.json$`));if(!m)continue;const k=m[1]+'.'+m[2]+'.'+m[3];(V[k]=V[k]||{b:m[1],i:m[2],t:m[3]})[m[4]]=ld(f)}
const full=v=>SC.every(s=>v[s]),avg=v=>sm(SC.map(s=>v[s].dead))/3;
const out=[];const say=s=>{out.push(s);console.log(s)};
say(`# В3: поиск связок (этап ${ST}, умелый бот)\n`);
// 1. Билды: база, лучшие и худшие замены
say('## 1. Билды документа и лучшие замены одного таланта (гибель %: зачистка / толпа 5 / Страж)\n');
const best={};
for(const b of Object.keys(BN)){const base=V[b+'.base.x'];if(!base||!full(base))continue;const L=base.clear.perks;
  const vs=Object.values(V).filter(v=>v.b===b&&v.i!=='base'&&full(v)).map(v=>({v,d:avg(v)-avg(base)})).sort((x,y)=>x.d-y.d);
  say(`**${BN[b]}**: ${L.map(x=>NM[x]).join(', ')} — ${SC.map(s=>P(base[s].dead)).join(' / ')}`);
  const top=vs.slice(0,3).filter(x=>x.d<-.05);for(const{v,d}of top)say(`- лучше: ${NM[L[+v.i]]} → ${NM[v.t]}: ${SC.map(s=>P(v[s].dead)).join(' / ')} (${Math.round(d*100)} п.)`);
  if(!top.length)say('- замен лучше чем на 5 п. нет');
  best[b]=vs.length?vs[0]:null}
// 2. Цена таланта: что теряет билд, если таланта нет («пустая» замена — Запасливый, он вне боя)
say('\n## 2. Цена таланта: насколько растёт гибель, если его убрать (замена на талант вне боя), п.\n');
say('| талант | билд | зачистка | толпа 5 | Страж | урон в с |\n|---|---|---|---|---|---|');
const worth={};
for(const v of Object.values(V)){if(v.t!=='o_pack'||!full(v))continue;const base=V[v.b+'.base.x'];if(!base||!full(base))continue;const id=base.clear.perks[+v.i];if(!id)continue;
  const d=SC.map(s=>v[s].dead-base[s].dead),dp=(v.clear.dps/base.clear.dps-1);(worth[id]=worth[id]||[]).push({b:v.b,d,dp});
  say(`| ${NM[id]} | ${BN[v.b]} | ${d.map(x=>(x>0?'+':'')+P(x)).join(' | ')} | ${dp>0?'+':''}${Math.round(dp*100)}% |`)}
// 3. Правило: у каждого таланта есть ситуация, где он среди лучших (в слоте — не хуже лучшей замены на 5 п.)
say('\n## 3. У каждого таланта есть ситуация, где он среди лучших?\n');
const good={};
for(const b of Object.keys(BN)){const base=V[b+'.base.x'];if(!base||!full(base))continue;const L=base.clear.perks;
  for(let i=0;i<L.length;i++){const cand=[{t:L[i],v:base},...Object.values(V).filter(v=>v.b===b&&v.i===String(i)&&full(v)).map(v=>({t:v.t,v}))];
    for(const s of SC){const mn=Math.min(...cand.map(c=>c.v[s].dead));for(const c of cand)if(c.v[s].dead<=mn+.05&&c.t!=='o_pack')(good[c.t]=good[c.t]||new Set()).add(BN[b].split(' ')[1].replace(/[()]/g,'')+' · '+SN[s])}}}
for(const id of Object.keys(NM)){if(['s_track','v_luck','o_pack'].includes(id))continue;const g=good[id];say(`- ${NM[id]}: ${g?[...g].slice(0,6).join('; ')+(g.size>6?` (+${g.size-6})`:''):'**нигде**'}`)}
// 4. Есть ли билд, лучший везде: по каждому оружию лучший вариант в каждом бою и почти лучший во всех трёх
say('\n## 4. Нет ли билда, лучшего везде\n');
const W={sword:['duel','knight'],axe:['blood','exec'],mace:['crush','fort'],bow:['ign','hunt'],staff:['pyro','keep'],dagger:['assn','terz']},WN={sword:'меч',axe:'топор',mace:'булава',bow:'лук',staff:'посох',dagger:'кинжал'};
for(const[w,bs]of Object.entries(W)){const all=Object.values(V).filter(v=>bs.includes(v.b)&&full(v));if(!all.length)continue;
  const mn=Object.fromEntries(SC.map(s=>[s,Math.min(...all.map(v=>v[s].dead))]));const ev=all.filter(v=>SC.every(s=>v[s].dead<=mn[s]+.05));
  const lab=v=>{const L=V[v.b+'.base.x'].clear.perks;return v.i==='base'?BN[v.b]:BN[v.b].split(' ')[0]+': '+NM[L[+v.i]]+' → '+NM[v.t]};
  say(`- ${WN[w]}: лучшее ${SC.map(s=>SN[s]+' '+P(mn[s])).join(', ')}; почти лучших во всех трёх: ${ev.length} из ${all.length}${ev.length?' — '+ev.slice(0,3).map(lab).join('; '):''}`)}
// 5. Жажда: лечение за бой против урона по герою
say('\n## 5. Лечение Жаждой (доля от урона по герою)\n');
for(const b of ['blood','terz']){const base=V[b+'.base.x'];if(!base||!full(base))continue;say(`- ${BN[b]}: ${SC.map(s=>SN[s]+' '+P((base[s].tc.b_cup||0)/base[s].n/Math.max(1,base[s].dIn))+'%').join(', ')}`)}
fs.writeFileSync((process.env.XOUT||__dirname)+'/v3.md',out.join('\n')+'\n');
