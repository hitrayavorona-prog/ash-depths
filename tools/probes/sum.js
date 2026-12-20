const fs=require('fs'),D=(process.env.XOUT||__dirname)+'/res/',sm=a=>a.reduce((x,y)=>x+y,0),P=x=>isNaN(x)?'-':Math.round(x*100)+'%';
const ld=n=>{const f=D+n+'.json';if(!fs.existsSync(f))return null;const a=JSON.parse(fs.readFileSync(f))[0];const R=a.raids,t=k=>sm(R.map(r=>+r[k]||0)),n0=R.length;
  const dmg=t('dA')+t('dT')+t('dS')+t('dSide')+t('dDot');
  return{n:n0,dead:t('dead')/n0,T:t('fT')/n0,pot:t('potU')/n0,inc:t('dIn')/n0,dps:dmg/Math.max(1,t('fT')),bdps:t('bDmg')/Math.max(1,t('bT')),bin:t('bIn')/Math.max(1,t('bT')),
    axT:t('axT')/Math.max(1,t('fT')),cup:((a.tc||{}).b_cup||0)/n0,bWu:60*t('bWu')/Math.max(1,t('bT')),seal:t('dgSeal')/n0,step:t('stepN')/n0,
    s1:t('slay1')/Math.max(1,t('fT')),s2:t('slay2')/Math.max(1,t('fT')),s3:t('slay3')/Math.max(1,t('fT')),s0:t('slay0')/Math.max(1,t('fT')),slay:t('slayT')/Math.max(1,t('fT')),
    side:t('dSide')/Math.max(1,dmg),fb:t('fbS')/Math.max(1,t('fbN')),hpEnd:sm(R.map(r=>r.dead?0:(r.hpEnd||0)))/n0,dmg:dmg/n0}};
const SN={s:'простой',skill:'умелый'},STN={e:'ранний',m:'средний',l:'поздний'},f0=x=>Math.round(x),f1=x=>x.toFixed(1);
const m=process.argv[2];const T=(title,rows)=>{console.log('\n== '+title);console.table(rows)};
if(m==='ax'){for(const sc of ['clear','boss']){const rows=[];for(const b of ['nov','blood'])for(const st of ['e','l'])for(const s of ['s','skill']){const r={сборка:b==='nov'?'новичок':'Кровопийца',этап:STN[st],стиль:SN[s]};
  for(const v of ['0','A','B','C']){const a=ld(`ax.${v}.${b}.${st}.${sc}.${s}`);if(!a)continue;r[{0:'было',A:'А +20%',B:'Б кровь',C:'В +10%+Б'}[v]]=P(a.dead)+(sc==='boss'?' · '+f0(a.bdps)+'/'+f0(a.bin):' · '+f0(a.T)+'с');if(v==='B')r['Б: под слабостью']=P(a.axT);if(b==='blood'){r['лечение Жаждой '+v]=f0(a.cup)}}rows.push(r)}
  T('Топор, '+(sc==='clear'?'зачистка «тяжело»: гибель · время боя за рубеж':'Страж: гибель · урон в с / урон по герою в с'),rows)}}
if(m==='dg'){for(const sc of ['clear','boss']){const rows=[];for(const b of ['nov','kill','terz'])for(const st of ['e','l'])for(const s of ['s','skill']){const r={сборка:{nov:'новичок',kill:'Убийца',terz:'Терзатель'}[b],этап:STN[st],стиль:SN[s]};
  for(const v of ['0','W','S','WS']){const a=ld(`dg.${v}.${b}.${st}.${sc}.${s}`);if(!a)continue;r[{0:'было',W:'срыв',S:'печать',WS:'оба'}[v]]=P(a.dead)+(sc==='boss'?' · '+f0(a.bdps)+'/'+f0(a.bin):'');if(sc==='boss'&&v==='WS')r['срывов в мин']=f1(a.bWu)}rows.push(r)}
  T('Кинжал, '+(sc==='clear'?'зачистка: гибель':'Страж: гибель · урон в с / по герою в с'),rows)}
  const rows=[];for(const st of ['e','l'])for(const s of ['s','skill'])for(const tv of ['0','1','2']){const r={этап:STN[st],стиль:SN[s],'превращение шага':['Сквозь строй','2-е','Двойной шаг'][tv]};
    for(const v of ['0','W','WS']){const a=ld(`dgtv.${v}.${tv}.${st}.${s}`);if(!a)continue;r[{0:'было',W:'срыв',WS:'оба'}[v]]=P(a.dead);if(v!=='0')r['срывов в мин '+v]=f1(a.bWu)}rows.push(r)}
  T('Кинжал (Убийца) против Стража по превращениям шага: обходят ли ограничение',rows)}
if(m==='th'){for(const w of ['sword','axe','mace']){const rows=[];for(const b of ['nov','bers'])for(const st of ['e','l'])for(const s of ['s','skill'])for(const g of ['sh','1.35','1.5','1.65','1.8']){
  const c=ld(`th.${w}.${g}.${b}.${st}.clear.${s}`),bb=ld(`th.${w}.${g}.${b}.${st}.boss.${s}`);if(!c)continue;
  rows.push({сборка:b==='nov'?'новичок':'Берсерк',этап:STN[st],стиль:SN[s],рука:g==='sh'?'щит':'двуруч ×'+g,'гибель зачистка':P(c.dead),'время боя, с':f0(c.T),'зелий':f1(c.pot),'урон по герою':f0(c.inc),'урон в с':f0(c.dps),'Страж гибель':bb?P(bb.dead):'-','Страж урон в с':bb?f0(bb.bdps):'-'})}
  T(({sword:'Меч',axe:'Топор',mace:'Булава'})[w]+': щит против двуручного',rows)}}
if(m==='st'){const rows=[];for(const b of ['nov','pyro'])for(const st of ['m','l'])for(const s of ['s','skill'])for(const v of ['0','R','v1','v1F','v1RF']){
  const k3=ld(`st.${v}.${b}.${st}.k3.${s}`),k5=ld(`st.${v}.${b}.${st}.k5.${s}`),bo=ld(`st.${v}.${b}.${st}.boss.${s}`);if(!k5)continue;
  rows.push({сборка:b==='nov'?'новичок':'Пиромант',этап:STN[st],стиль:SN[s],вариант:{0:'было',R:'радиус +1',v1:'«Большой шар» было',v1F:'«Б.шар» соседи полностью',v1RF:'«Б.шар» оба'}[v],'толпа 3 гибель':P(k3.dead),'толпа 5 гибель':P(k5.dead),'урон по соседям (5)':P(k5.side),'задето шаром':f1(k5.fb),'Страж гибель':bo?P(bo.dead):'-'})}
  T('Посох: толпа 3 и 5, Страж',rows)}
if(m==='sl'){const rows=[];for(const w of ['dagger','axe'])for(const st of ['e','l'])for(const sc of ['clear','k5'])for(const s of ['s','skill']){const a=ld(`sl.0.${w}.${st}.${sc}.${s}`),b=ld(`sl.N.${w}.${st}.${sc}.${s}`);if(!a||!b)continue;
  rows.push({оружие:w==='dagger'?'кинжал':'топор',этап:STN[st],бой:sc==='clear'?'зачистка':'толпа 5',стиль:SN[s],'было: время в Резне':P(a.slay),'стало: 1 / 2 / 3 накопл.':P(b.s1)+' / '+P(b.s2)+' / '+P(b.s3),'урон в с было→стало':f0(a.dps)+' → '+f0(b.dps)+' ('+(b.dps/a.dps>=1?'+':'')+Math.round((b.dps/a.dps-1)*100)+'%)','время боя было→стало':f0(a.T)+' → '+f0(b.T)+'с','гибель было→стало':P(a.dead)+' → '+P(b.dead)})}
  T('Резня: старое правило и новое (Терзатель)',rows)}
if(m==='re'){for(const w of ['sword','axe','mace']){const rows=[];for(const b of ['nov','steel','bers'])for(const st of ['e','l'])for(const s of ['s','skill'])for(const g of ['sh','nosh','1.35','1.5','1.65']){
  const c=ld(`re.${w}.${g}.${b}.${st}.clear.${s}`),bb=ld(`re.${w}.${g}.${b}.${st}.boss.${s}`);if(!c)continue;const raw=JSON.parse(fs.readFileSync(D+`re.${w}.${g}.${b}.${st}.clear.${s}.json`))[0],n=raw.raids.length,tc=raw.tc||{},ct=sm(raw.raids.map(r=>r.ctlT||0))/Math.max(1,sm(raw.raids.map(r=>r.fT||0)));
  rows.push({сборка:{nov:'новичок',steel:'Сталь',bers:'Берсерк'}[b],этап:STN[st],стиль:SN[s],рука:{sh:'щит',nosh:'без щита'}[g]||'двуруч ×'+g,'гибель':P(c.dead),'бой, с':f0(c.T),'зелий':f1(c.pot),'урон по герою':f0(c.inc),'урон в с':f0(c.dps),'толчков':f0((tc['tk:bash']||0)/n),'контроль':P(ct),'Страж гибель':bb?P(bb.dead):'-'})}
  T(({sword:'Меч',axe:'Топор',mace:'Булава'})[w]+' — перепроверка (толчок щитом у всех)',rows)}
  const rows=[];for(const st of ['e','l'])for(const s of ['s','skill']){const r={этап:STN[st],стиль:SN[s]};for(const v of ['0','A','B','C']){const nm=v==='0'?`re.axe.sh.nov.${st}`:`re.axe.${v}.nov.${st}`;const c=ld(nm+'.clear.'+s),b=ld(nm+'.boss.'+s);r[{0:'было',A:'А +20%',B:'Б кровь',C:'В +10%+Б'}[v]]=(c?P(c.dead):'-')+' / '+(b?P(b.dead):'-')}rows.push(r)}
  T('Топор со щитом: зачистка / Страж',rows)}
if(m==='sk'){const rows=[];for(const g of ['sh','nosh','th'])for(const b of ['nov','steel'])for(const st of ['m','l'])for(const s of ['s','skill'])for(const v of ['0','A','B','C']){
  const nm=`sk.${g}.${b}.${v}.${st}`,c=ld(nm+'.clear.'+s),bb=ld(nm+'.boss.'+s);if(!c)continue;const raw=JSON.parse(fs.readFileSync(D+nm+'.clear.'+s+'.json'))[0],R=raw.raids,t=k=>sm(R.map(r=>+r[k]||0)),n=R.length;
  const rb=bb?JSON.parse(fs.readFileSync(D+nm+'.boss.'+s+'.json'))[0].raids:[],tb=k=>sm(rb.map(r=>+r[k]||0));
  rows.push({рука:{sh:'щит',nosh:'без щита',th:'двуруч'}[g],сборка:b==='nov'?'новичок':'Сталь',этап:STN[st],стиль:SN[s],Раскол:{0:'было',A:'А сбив',B:'Б +отброс 1',C:'В 1/2'}[v],
   'гибель':P(c.dead),'бой, с':f0(c.T),'зелий':f1(c.pot),'урон по герою':f0(c.inc),'Расколов':f1(t('skN')/n),'отбросов':f1(t('skKn')/n),'ударов врага в мин':f0(60*(t('nIn')+t('nDodge'))/Math.max(1,t('fT'))),
   'Страж':bb?P(bb.dead):'-','сбив Стража в мин':bb?f1(60*tb('skWu')/Math.max(1,tb('bT'))):'-'})}
  T('Топор: проба Раскола',rows)}
if(m==='b'){const rows=[];for(const g of ['sh','th'])for(const b of ['nov','steel'])for(const st of ['e','l'])for(const s of ['s','skill'])for(const [w,v] of [['sword','0'],['mace','0'],['axe','0'],['axe','B1'],['axe','B2']]){
  const nm=`b.${w}.${v}.${g}.${b}.${st}`;const c=ld(nm+'.clear.'+s),bb=ld(nm+'.boss.'+s);if(!c)continue;const raw=JSON.parse(fs.readFileSync(D+nm+'.clear.'+s+'.json'))[0],R=raw.raids,n=R.length,tc=raw.tc||{};
  const kl=R.flatMap(r=>r.kl||[]).filter(x=>!x[3]),mx=kl.map(x=>x[0]).sort((a,b)=>a-b),q=mx[Math.floor(mx.length*.67)]||0,sp=L=>L.length?f0(sm(L.map(x=>x[0]))/Math.max(.1,sm(L.map(x=>x[2])))):'-';
  rows.push({рука:g==='sh'?'щит':'двуруч',сборка:b==='nov'?'новичок':'Сталь',этап:STN[st],стиль:SN[s],оружие:{sword:'меч',mace:'булава',axe:'топор'}[w]+(v==='0'?'':' '+v),
   'гибель':P(c.dead),'бой, с':f0(c.T),'урон по герою':f0(c.inc),'крепкие: здоровья в с':sp(kl.filter(x=>x[0]>=q)),'в броне: здоровья в с':sp(kl.filter(x=>x[1]>0)),'Жажда':f0((tc.b_cup||0)/n),'Наковальня':f1((tc.t_anvil||0)/n),'Страж':bb?P(bb.dead):'-'})}
  T('Топор Б1/Б2 рядом с мечом и булавой',rows)}
if(m==='am'){const rows=[];for(const g of ['sh','th'])for(const b of ['nov','steel'])for(const st of ['e','l'])for(const s of ['s','skill'])for(const [w,v] of [['sword','0'],['mace','0'],['mace','P'],['axe','0'],['axe','P'],['axe','PK']]){
  const nm=`am.${w}.${v}.${g}.${b}.${st}`;const c=ld(nm+'.clear.'+s),bb=ld(nm+'.boss.'+s);if(!c)continue;const R=JSON.parse(fs.readFileSync(D+nm+'.clear.'+s+'.json'))[0].raids;
  const kl=R.flatMap(r=>r.kl||[]).filter(x=>!x[3]),mx=kl.map(x=>x[0]).sort((a,b)=>a-b),q=mx[Math.floor(mx.length*.67)]||0,sp=L=>L.length?f0(sm(L.map(x=>x[0]))/Math.max(.1,sm(L.map(x=>x[2])))):'-';
  rows.push({рука:g==='sh'?'щит':'двуруч',сборка:b==='nov'?'новичок':'Сталь',этап:STN[st],стиль:SN[s],оружие:{sword:'меч',mace:'булава',axe:'топор'}[w]+{0:'',P:' +%',PK:' +%+отброс'}[v],
   'гибель':P(c.dead),'бой, с':f0(c.T),'урон по герою':f0(c.inc),'урон в с':f0(c.dps),'крепкие: здоровья в с':sp(kl.filter(x=>x[0]>=q)),'в броне: здоровья в с':sp(kl.filter(x=>x[1]>0)),'Страж':bb?P(bb.dead):'-','Страж урон в с':bb?f0(bb.bdps):'-'})}
  T('Топор +20% / булава +25% рядом с мечом',rows)}
if(m==='rw'){const V=[['0','было'],['.8_3','−20% 3с'],['.8_6','−20% 6с'],['.75_3','−25% 3с'],['.75_6','−25% 6с'],['.7_3','−30% 3с'],['.7_6','−30% 6с'],['iz','−25% + Изнур.']];
 for(const sc of ['clear','boss']){const rows=[];for(const g of ['sh','th'])for(const b of ['nov','steel'])for(const st of ['e','l'])for(const s of ['s','skill']){const r={рука:g==='sh'?'щит':'двуруч',сборка:b==='nov'?'новичок':'Сталь',этап:STN[st],стиль:SN[s]};
  for(const [v,nm] of V){const f=D+`rw.${v}.${g}.${b}.${st}.${sc}.${s}.json`;if(!fs.existsSync(f))continue;const R=JSON.parse(fs.readFileSync(f))[0].raids,t=k=>sm(R.map(x=>+x[k]||0));r[nm]=P(t('dead')/R.length)+(v==='0'?'':' ('+P(t('wkT')/Math.max(1,t('fT')))+')')}rows.push(r)}
  T('Топор: Рана ослабляет — '+(sc==='clear'?'зачистка':'Страж')+': гибель (доля боя под слабостью)',rows)}}
if(m==='rv'){const V=[['n','без'],['0','Двойная'],['1','Глубокая'],['2','Изнур. −35%'],['40','Изнур. −40%']];
 for(const sc of ['clear','k5','boss']){const rows=[];for(const g of ['sh','th'])for(const b of ['nov','steel','blood'])for(const st of ['e','l'])for(const s of ['s','skill']){const r={рука:g==='sh'?'щит':'двуруч',сборка:{nov:'новичок',steel:'Сталь',blood:'Кровопийца'}[b],этап:STN[st],стиль:SN[s]};
  for(const [v,nm] of V){const a=ld(`rv.${v}.${g}.${b}.${st}.${sc}.${s}`);if(!a)continue;r[nm]=P(a.dead)+' · '+f0(a.T)+'с'}rows.push(r)}
  T('Рана в игре: превращения — '+{clear:'зачистка',k5:'толпа 5',boss:'Страж'}[sc]+': гибель · время боя',rows)}}
if(m==='fl'){const V=[['0','сейчас'],['A','А уходит'],['B','Б без огня'],['C','В +2,5с']],WN={sword:'меч',axe:'топор',mace:'булава',dagger:'кинжал',bow:'лук',staff:'посох'};
 for(const sc of ['k3','k5','boss']){const rows=[];for(const w of Object.keys(WN))for(const b of (w==='sword'?['nov','steel']:['nov']))for(const st of ['e','l'])for(const s of ['s','skill']){const r={оружие:WN[w]+(b==='steel'?' Сталь':''),этап:STN[st],стиль:SN[s]};
  for(const [v,nm] of V){const f=D+`fl.${v}.${w}.${b}.${st}.${sc}.${s}.json`;if(!fs.existsSync(f))continue;const R=JSON.parse(fs.readFileSync(f))[0].raids,t=k=>sm(R.map(x=>+x[k]||0));r[nm]=P(t('dead')/R.length)+' · '+f1(t('brk')/R.length)+' · '+f0(t('fT')/R.length)+'с'}rows.push(r)}
  T('Вспышка — '+{k3:'толпа 3',k5:'толпа 5',boss:'Страж'}[sc]+': гибель · вспышек за бой · время боя',rows)}}
if(m==='gd'){const WN={sword:'меч',axe:'топор',mace:'булава',dagger:'кинжал',bow:'лук',staff:'посох'},RN={crypt:'Склеп',cave:'Пещера',forge:'Кузня'};const sty=process.argv[3]||'skill';
 for(const r of Object.keys(RN)){const rows=[];for(const st of ['e','m','l'])for(const w of Object.keys(WN)){const f=D+`gd.${w}.${r}.${st}.${sty}.json`;if(!fs.existsSync(f))continue;const A=JSON.parse(fs.readFileSync(f))[0],R=A.raids,t=k=>sm(R.map(x=>+x[k]||0)),n=R.length,bc=R.flatMap(x=>x.bossC||[]);
  rows.push({этап:STN[st],оружие:WN[w],'гибель':P(t('dead')/n),'бой, с':f0(t('bT')/n),'урон по Стражу в с':f0(t('bDmg')/Math.max(1,t('bT'))),'урон по герою в с':f0(t('bIn')/Math.max(1,t('bT'))),'потеря от рывка':P(sm(bc.map(x=>x[1]))/Math.max(1,bc.length)),'от обычных ударов':P(sm(bc.map(x=>x[2]))/Math.max(1,bc.length)),'зелий':f1(t('potU')/n),'врагов подошло':r==='cave'?f1(t('addN')/n):''})}
  T(RN[r]+' ('+SN[sty]+')',rows)}}
if(m==='gt'){const V=[['dagger','shstep','Теневой шаг',['Сквозь строй','Удар в спину','Двойной шаг']],['dagger','hide','Скрыться',['Ослепляющий дым','Удар из тени','Отдышаться']],['dagger','gut','Потрошение',['Веер ударов','Разделка','Пиявка']],['staff','frost','Стужа',['Ледяная волна','Ледяное копьё','Вечная стужа']]];
 for(const st of ['m','l']){const rows=[];for(const[w,t,tn,vn]of V)for(const v of ['n','0','1','2']){const f=D+`gt.${w}.${t}.${v}.${st}.skill.json`;if(!fs.existsSync(f))continue;const R=JSON.parse(fs.readFileSync(f))[0].raids,s=k=>sm(R.map(x=>+x[k]||0)),n=R.length,bc=R.flatMap(x=>x.bossC||[]);
  rows.push({приём:tn,вариант:v==='n'?'без превращения':vn[+v],гибель:P(s('dead')/n),'бой, с':f0(s('bT')/n),'урон по Стражу в с':f0(s('bDmg')/Math.max(1,s('bT'))),'урон по герою в с':f0(s('bIn')/Math.max(1,s('bT'))),'потеря от рывка':P(sm(bc.map(x=>x[1]))/Math.max(1,bc.length)),зелий:f1(s('potU')/n)})}
  T('Превращения против Стража — '+STN[st]+' (умелый)',rows)}}
if(m==='sb'){const VN={n:'как сейчас',B:'Б',BG:'Б + Призрак'};
 for(const sc of ['boss','clear','k5'])for(const sty of ['skill','s']){const rows=[];for(const st of ['e','m','l'])for(const tv of ['n','2'])for(const v of ['n','B','BG']){const f=D+`sb.${v}.${tv}.${st}.${sc}.${sty}.json`;if(!fs.existsSync(f))continue;const R=JSON.parse(fs.readFileSync(f))[0].raids,s=k=>sm(R.map(x=>+x[k]||0)),n=R.length,fT=Math.max(1,s('fT'));
  rows.push({этап:STN[st],шаг:tv==='2'?'Двойной':'обычный',вариант:VN[v],гибель:P(s('dead')/n),'бой, с':f0(s('fT')/n),'урон по герою в с':f0(s('dIn')/fT),'шагов в мин':f1(s('stepN')/fT*60),'спасено ударов в мин':f1(s('sbS')/fT*60),зелий:f1(s('potU')/n)})}
  T('Кинжал, Б — '+{boss:'Страж',clear:'зачистка',k5:'толпа 5'}[sc]+' ('+SN[sty]+')',rows)}}
if(m==='sc'){const VN={n0:'как сейчас',B:'Б',C:'Б + рывок',C6:'Б + рывок + 6 с'};
 for(const sc of ['boss','clear','k5'])for(const sty of ['skill','s']){const rows=[];for(const st of ['e','m','l'])for(const tv of ['n','2'])for(const v of ['n0','B','C','C6']){const f=v==='n0'?D.replace(/sc\/?(res\/)?$/,'sb/res/')+`sb.n.${tv}.${st}.${sc}.${sty}.json`:D+`sc.${v}.${tv}.${st}.${sc}.${sty}.json`;if(!fs.existsSync(f))continue;const R=JSON.parse(fs.readFileSync(f))[0].raids,s=k=>sm(R.map(x=>+x[k]||0)),n=R.length,fT=Math.max(1,s('fT'));
  rows.push({этап:STN[st],шаг:tv==='2'?'Двойной':'обычный',вариант:VN[v],гибель:P(s('dead')/n),'бой, с':f0(s('fT')/n),'урон/с':f0(s('dIn')/fT),'спасено/мин':f1(s('sbS')/fT*60),'рывков мимо':f1(s('sbC')/n),зелий:f1(s('potU')/n)})}
  T('Кинжал, Б2 — '+{boss:'Страж',clear:'зачистка',k5:'толпа 5'}[sc]+' ('+SN[sty]+')',rows)}}
if(m==='dn'){const WN={sword:'меч',axe:'топор',mace:'булава',dagger:'кинжал',bow:'лук',staff:'посох'},VN={st:'стоит',sk:'умелый',dn:'танцор',skR:'умелый+ритм',dnR:'танцор+ритм'};
 for(const sc of ['clear','boss','k5'])for(const st of ['e','m','l']){const rows=[];for(const w of Object.keys(WN)){const r={оружие:WN[w]};for(const v of ['st','sk','dn','skR','dnR']){const f=D+`dn.${w}.${v}.${st}.${sc}.json`;if(!fs.existsSync(f))continue;const R=JSON.parse(fs.readFileSync(f))[0].raids,s=k=>sm(R.map(x=>+x[k]||0)),n=R.length,fT=Math.max(1,s('fT'));
   r[VN[v]]=P(s('dead')/n)+' · '+f0(s('dIn')/fT)+'/с · '+f0(s('fT')/n)+'с · '+f1(s('dg')/fT*60)}rows.push(r)}
  T('Танец — '+{clear:'зачистка',boss:'Страж',k5:'толпа 5'}[sc]+', '+STN[st]+': гибель · урон по герою в с · время боя · уходов из-под удара в мин',rows)}}
if(m==='mm'){const WN={sword:'меч',axe:'топор',mace:'булава',dagger:'кинжал'},VN={st:'стоит',sk:'умелый',dn:'танцор'},CN={old:'без выпада','3000':'3 с','4000':'4 с','6000':'6 с'};
 for(const st of ['e','m','l']){const rows=[];for(const w of Object.keys(WN))for(const v of Object.keys(VN)){const r={оружие:WN[w],игрок:VN[v]};for(const cd of Object.keys(CN)){const f=D+`mm.${w}.${v}.${cd}.${st}.json`;if(!fs.existsSync(f))continue;const R=JSON.parse(fs.readFileSync(f))[0].raids,s=k=>sm(R.map(x=>+x[k]||0)),n=R.length,fT=Math.max(1,s('fT'));
   r[CN[cd]]=P(s('dead')/n)+' · '+f0(s('dIn')/n)+' · '+f0(s('fT')/n)+'с'}rows.push(r)}
  T('Мимик, '+STN[st]+': гибель · урон по герою за бой · время боя',rows)}}
if(m==='th'){const WN={sword:'меч',axe:'топор',mace:'булава'};
 for(const sty of ['skill','s']){const rows=[];for(const w of Object.keys(WN))for(const g of ['sh','th'])for(const st of ['e','m','l']){const r={оружие:WN[w],рука:g==='sh'?'щит':'двуруч',этап:STN[st]};
  for(const sc of ['clear','k5','boss']){const f=D+`th.${w}.${g}.${st}.${sc}.${sty}.json`;if(!fs.existsSync(f))continue;const R=JSON.parse(fs.readFileSync(f))[0].raids,s=k=>sm(R.map(x=>+x[k]||0)),n=R.length,fT=Math.max(1,s('fT'));
   r[{clear:'зачистка',k5:'толпа 5',boss:'Страж'}[sc]]=P(s('dead')/n)+' · '+f0(s('dA')/fT)+'↗ '+f0(s('dIn')/fT)+'↘'}rows.push(r)}
  T('Двуручное ('+SN[sty]+'): гибель · урон врагам в с ↗ · урон по герою в с ↘',rows)}}
if(m==='tg'){const WN={sword:'меч',axe:'топор',mace:'булава'},VN={base:'бот сам','0':'без талантов',A:'А Сталь',B:'Б слабость всем',V:'В кровь+Жажда',Vn:'В кровь без Жажды',G1:'Г1 Мощный удар',G2:'Г2 Размах'};
 const cell=f=>{if(!fs.existsSync(f))return null;const R=JSON.parse(fs.readFileSync(f))[0].raids,s=k=>sm(R.map(x=>+x[k]||0)),n=R.length,fT=Math.max(1,s('fT'));return{t:P(s('dead')/n)+' · '+f0(s('fT')/n)+'с · '+f1(s('potU')/n),g:s('g4')?f1(s('g4wu')/fT*60)+'/'+f1(s('g4kn')/fT*60):''}};
 for(const st of ['e','m','l']){const rows=[];for(const w of Object.keys(WN))for(const v of Object.keys(VN)){const r={оружие:WN[w]+' 2р',вариант:VN[v]};let any=0,g='';for(const sc of ['clear','k5','boss']){const c=cell(D+`tg.${w}.${v}.${st}.${sc}.json`);if(!c)continue;any=1;r[{clear:'зачистка',k5:'толпа 5',boss:'Страж'}[sc]]=c.t;if(c.g)g+=c.g+' '}if(g)r['сбив/отброс в мин']=g;if(any)rows.push(r)}
  T('Двуручное, '+STN[st]+' (умелый): гибель · время боя · зелий',rows)}
 const BN={steel:'Сталь (Наковальня, Бастион)',order:'Орден (Печать, Мастер приёмов)',bers:'Берсерк с Жаждой'},HN={sh:'щит',th:'двуруч',G1:'2р + Мощный удар',G2:'2р + Размах'};
 for(const st of ['e','l']){const rows=[];for(const w of Object.keys(WN))for(const b of Object.keys(BN))for(const h of Object.keys(HN)){const r={оружие:WN[w],сборка:BN[b],рука:HN[h]};for(const sc of ['clear','k5','boss']){const c=cell(D+`tc.${w}.${b}.${h}.${st}.${sc}.json`);if(c)r[{clear:'зачистка',k5:'толпа 5',boss:'Страж'}[sc]]=c.t}rows.push(r)}
  T('Связки со щитом и двуручным, '+STN[st]+': гибель · время боя · зелий',rows)}}

if(m==='ds'){const SC={clear:'зачистка рубежа',k5:'толпа из 5',boss:'Страж'},BN={nov:'новичок',kill:'Убийца',steel:'Сталь'};
  for(const sc of ['clear','k5','boss']){const rows=[];for(const st of ['e','l'])for(const s of ['s','skill'])for(const b of ['nov','kill','steel']){const r={этап:STN[st],игрок:SN[s],сборка:BN[b]};
    for(const g of ['2d','sh']){const a=ld(`ds.${g}.${b}.${st}.${sc}.${s}`);if(!a)continue;const G=g==='2d'?'2 кинжала':'кинжал+щит';r[G+': гибель']=P(a.dead);r[G+': бой, с']=f0(a.T);r[G+': зелий']=f1(a.pot);r[G+': урон/с']=f0(sc==='boss'?a.bdps:a.dps)}
    rows.push(r)}
    T('Два кинжала против кинжала со щитом — '+SC[sc]+' (гибель · время боя за попытку · выпито зелий · урон героя в секунду)',rows)}}
