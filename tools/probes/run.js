// Пробы 5 проблем (шаг 7): только бот, игра не меняется. node run.js [фильтр]
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const O=process.env.XOUT||__dirname,ROOT='/home/user/ash-depths',NP=require('child_process').execSync('npm root -g').toString().trim();
const ST={e:['10,10,4,0,0',{clear:'11',boss:'10,15'}],m:['28,18,13,1,3',{clear:'46',boss:'40,50'}],l:['36,23,24,2,5',{clear:'66',boss:'60,70'}]};
const AX_A=["if(wk)mult*=1+.01*mLvl(wk)}","if(wk)mult*=(1+.01*mLvl(wk))*(wk==='axe'?1.2:1)}"],AX_C=["if(wk)mult*=1+.01*mLvl(wk)}","if(wk)mult*=(1+.01*mLvl(wk))*(wk==='axe'?1.1:1)}"];
const AX_B=[["Math.random()<mRank('axe')*.08){o.m.bl={left:3,","Math.random()<Math.max(1,mRank('axe'))*.08){o.m.bl={ax:1,left:3,"],["if(m._k)d*=m._k;","if(m._k)d*=m._k;if(m.bl&&m.bl.ax)d*=.85;"]];
const SLAY=[["var tgSlayK=[],","var tgSlayN=0,tgSlayK=[],"],["if(has('b_slay')){tgSlayK=tgSlayK.filter(t=>now-t<6000);tgSlayK.push(now);if(tgSlayK.length>=3){tgSlayK=[];if(!(now<tgSlayT))tgRdyT.slay=now;tgSlayT=now+5000}}","if(has('b_slay')&&notGrey(m)&&!m.byBl&&!m.byBurn){if(!(now<tgSlayT)){tgSlayN=0;tgRdyT.slay=now}tgSlayN=Math.min(3,tgSlayN+1);tgSlayT=now+6000}"],["performance.now()<tgSlayT?1.3:1)","performance.now()<tgSlayT?1+.1*tgSlayN:1)"]];
const TH=k=>[["const TH_K=1.5;","const TH_K="+k+";"]]; // в игре с шага 7 — ×1,5
const J=[];const add=(nm,w,env)=>J.push({nm,w,env});
const STY=['s','skill'];
const BLD={nov:'',blood:'b_seal,b_cup,b_bers,b_leg',kill:'s_seal,s_leg,s_dag,s_step',terz:'b_seal,b_cup,b_bers,b_slay',pyro:'f_seal,f_fan,f_coal,f_leg',bers:'b_bers'};
for(const sty of STY){
  // 1. Топор: было / А +20% / Б кровь со слабостью / В +10% и Б
  for(const v of ['0','A','B','C'])for(const b of ['nov','blood'])for(const st of ['e','l'])for(const sc of ['clear','boss']){
    const P=v==='A'?[AX_A]:v==='B'?AX_B:v==='C'?[AX_C,...AX_B]:[];add(`ax.${v}.${b}.${st}.${sc}.${sty}`,'axe',{STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:BLD[b],XP:/[BC]/.test(v)?'axb':'',PATCH:P.length?JSON.stringify(P):'',N:sc==='boss'?20:40})}
  // 2. Кинжал: было / срыв замаха / печать / оба; + «Двойной шаг» (обход ограничения)
  for(const v of ['0','W','S','WS'])for(const b of ['nov','kill','terz'])for(const st of ['e','l'])for(const sc of ['clear','boss'])
    add(`dg.${v}.${b}.${st}.${sc}.${sty}`,'dagger',{STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:BLD[b],XP:{0:'',W:'dgw',S:'dgs',WS:'dgw,dgs'}[v],N:sc==='boss'?20:40});
  for(const v of ['0','W','WS'])for(const tv of ['0','1','2'])for(const st of ['e','l'])
    add(`dgtv.${v}.${tv}.${st}.${sty}`,'dagger',{STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1].boss,BBOSS:'1',BUILD:BLD.kill,XP:{0:'',W:'dgw',WS:'dgw,dgs'}[v],TVS:'shstep:'+tv,N:20});
  // 3. Двуручное: щит / ×1,35 / ×1,5 / ×1,65 / ×1,8
  for(const w of ['sword','axe','mace'])for(const g of ['sh','1.35','1.5','1.65','1.8'])for(const b of ['nov','bers'])for(const st of ['e','l'])for(const sc of ['clear','boss'])
    add(`th.${w}.${g}.${b}.${st}.${sc}.${sty}`,w,{STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:BLD[b],BTH:g==='sh'?'':'1',PATCH:g==='sh'||g==='1.35'?'':JSON.stringify(TH(g)),N:sc==='boss'?20:40});
  // 4. Посох: было / радиус +1; «Сила» (Большой шар): было / соседи в полную силу / оба. Толпа 3 и 5, Страж. Средний и поздний (шар с 15-го владения)
  for(const v of ['0','R','v1','v1F','v1RF'])for(const b of ['nov','pyro'])for(const st of ['m','l'])for(const sc of ['k3','k5','boss']){
    if(v.startsWith('v1')&&st!=='l')continue;
    add(`st.${v}.${b}.${st}.${sc}.${sty}`,'staff',{STYLE:sty,BENCH:ST[st][0],BFL:sc==='boss'?ST[st][1].boss:(st==='m'?'35,46':'52,66'),BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k3'?'3':sc==='k5'?'5':'',BUILD:BLD[b],XP:{0:'',R:'str',v1:'',v1F:'stf',v1RF:'str,stf'}[v],TVS:v.startsWith('v1')?'fireball:1':'',N:20})}
  // 5. Резня: было / новое правило; кинжал и топор, Терзатель; зачистка и толпа 5
  for(const v of ['0','N'])for(const w of ['dagger','axe'])for(const st of ['e','l'])for(const sc of ['clear','k5'])
    add(`sl.${v}.${w}.${st}.${sc}.${sty}`,w,{STYLE:sty,BENCH:ST[st][0],BFL:sc==='clear'?ST[st][1].clear:(st==='e'?'7,11':'52,66'),BCROWD:sc==='k5'?'5':'',BUILD:BLD.terz,PATCH:v==='N'?JSON.stringify(SLAY):'',N:sc==='clear'?40:20});
}
// 6. Перепроверка после починки толчка щитом: щит / без щита / двуручное ×1,35 / ×1,5 / ×1,65 × новичок / Сталь / Берсерк; и топор А/Б/В со щитом
if(process.env.GROUP==='re'){J.length=0;const STL='t_seal,t_anvil,t_stand,t_leg';
 for(const sty of STY)for(const w of ['sword','axe','mace'])for(const g of ['sh','nosh','1.35','1.5','1.65'])for(const b of ['nov','steel','bers'])for(const st of ['e','l'])for(const sc of ['clear','boss'])
  add(`re.${w}.${g}.${b}.${st}.${sc}.${sty}`,w,{STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:b==='steel'?STL:BLD[b],BTH:['sh','nosh'].includes(g)?'':'1',BNOSH:g==='nosh'?'1':'',PATCH:['sh','nosh','1.5'].includes(g)?'':JSON.stringify(TH(g)),N:sc==='boss'?20:40});
 for(const sty of STY)for(const v of ['A','B','C'])for(const st of ['e','l'])for(const sc of ['clear','boss']){const P=v==='A'?[AX_A]:v==='B'?AX_B:[AX_C,...AX_B];
  add(`re.axe.${v}.nov.${st}.${sc}.${sty}`,'axe',{STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:'',XP:/[BC]/.test(v)?'axb':'',PATCH:JSON.stringify(P),N:sc==='boss'?20:40})}}
// 7. Проба Раскола брони у топора: А сбивает замах; Б + отброс на 1; В отброс 1, двуручным 2. Средний и поздний этап (Раскол с 15-го владения)
if(process.env.GROUP==='sk'){J.length=0;const STL='t_seal,t_anvil,t_stand,t_leg';
 for(const sty of STY)for(const g of ['sh','nosh','th'])for(const b of ['nov','steel'])for(const v of ['0','A','B','C'])for(const st of ['m','l'])for(const sc of ['clear','boss'])
  add(`sk.${g}.${b}.${v}.${st}.${sc}.${sty}`,'axe',{STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:b==='steel'?STL:'',BTH:g==='th'?'1':'',BNOSH:g==='nosh'?'1':'',XP:{0:'',A:'sk1',B:'sk2',C:'sk3'}[v],N:sc==='boss'?20:40})}
// 8. Топор: Б1 = Раскол с отбросом на 1 + 10% урона; Б2 = Б1 + кровь с 1-го владения и слабость врага −15%. Рядом меч и булава
if(process.env.GROUP==='b'){J.length=0;const STL='t_seal,t_anvil,t_stand,t_leg';
 for(const sty of STY)for(const g of ['sh','th'])for(const b of ['nov','steel'])for(const st of ['e','l'])for(const sc of ['clear','boss']){const base={STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:b==='steel'?STL:'',BTH:g==='th'?'1':'',N:sc==='boss'?20:40};
  for(const v of ['0','B1','B2'])add(`b.axe.${v}.${g}.${b}.${st}.${sc}.${sty}`,'axe',Object.assign({},base,{XP:v==='0'?'':v==='B1'?'sk2':'sk2,axb',PATCH:v==='0'?'':JSON.stringify(v==='B1'?[AX_C]:[AX_C,...AX_B])}));
  for(const w of ['sword','mace'])add(`b.${w}.0.${g}.${b}.${st}.${sc}.${sty}`,w,base)}}
// 9. Шаг 7: топор +20%, булава +25% за удар (равный базовый урон с мечом); топор ещё и с Расколом с отбросом на 1. Рядом меч
if(process.env.GROUP==='am'){J.length=0;const STL='t_seal,t_anvil,t_stand,t_leg',MW=[["if(wk)mult*=1+.01*mLvl(wk)}","if(wk)mult*=(1+.01*mLvl(wk))*(wk==='axe'?1.2:wk==='mace'?1.25:1)}"]];
 for(const sty of STY)for(const g of ['sh','th'])for(const b of ['nov','steel'])for(const st of ['e','l'])for(const sc of ['clear','boss']){const base={STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:b==='steel'?STL:'',BTH:g==='th'?'1':'',N:sc==='boss'?20:40};
  for(const [w,v] of [['sword','0'],['mace','0'],['mace','P'],['axe','0'],['axe','P'],['axe','PK']])add(`am.${w}.${v}.${g}.${b}.${st}.${sc}.${sty}`,w,Object.assign({},base,{XP:v==='PK'?'sk2':'',PATCH:v==='0'?'':JSON.stringify(MW)}))}}
// 10. Шаг 7: Рваная рана ослабляет врага −20/−25/−30% на 3 или 6 с (только от Раны, не складывается); Изнуряющая (tv rend:2) — слабость вдвое дольше
if(process.env.GROUP==='rw'){J.length=0;const STL='t_seal,t_anvil,t_stand,t_leg',WK=k=>[["if(m&&m.bl&&tv('rend')===2)k*=.8;","if(m&&m.wkT&&now<m.wkT)k*="+k+";"]];
 for(const sty of STY)for(const g of ['sh','th'])for(const b of ['nov','steel'])for(const st of ['e','l'])for(const sc of ['clear','boss']){const base={STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1][sc],BBOSS:sc==='boss'?'1':'',BUILD:b==='steel'?STL:'',BTH:g==='th'?'1':'',N:sc==='boss'?20:40};
  add(`rw.0.${g}.${b}.${st}.${sc}.${sty}`,'axe',base);
  for(const k of ['.8','.75','.7'])for(const d of ['3','6'])add(`rw.${k}_${d}.${g}.${b}.${st}.${sc}.${sty}`,'axe',Object.assign({},base,{XP:'rw'+d,PATCH:JSON.stringify(WK(k))}));
  add(`rw.iz.${g}.${b}.${st}.${sc}.${sty}`,'axe',Object.assign({},base,{XP:'rw3',TVS:'rend:2',PATCH:JSON.stringify(WK('.75'))}))}}
// 11. Шаг 7: Рана в игре (−25% на 6 с). Превращения: нет / Двойная / Глубокая / Изнуряющая −35% (игра) / −40%; новичок, Сталь (Стойка), Кровопийца (Жажда); зачистка, толпа 5, Страж
if(process.env.GROUP==='rv'){J.length=0;const STL='t_seal,t_anvil,t_stand,t_leg',I40=[["k*=tv('rend')===2?.65:.75;","k*=tv('rend')===2?.6:.75;"]];
 for(const sty of STY)for(const g of ['sh','th'])for(const b of ['nov','steel','blood'])for(const st of ['e','l'])for(const sc of ['clear','k5','boss']){const base={STYLE:sty,BENCH:ST[st][0],BFL:sc==='boss'?ST[st][1].boss:sc==='k5'?(st==='e'?'7,11':'52,66'):ST[st][1].clear,BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:b==='steel'?STL:BLD[b],BTH:g==='th'?'1':'',N:sc==='clear'?40:20};
  for(const v of ['n','0','1','2','40'])add(`rv.${v}.${g}.${b}.${st}.${sc}.${sty}`,'axe',Object.assign({},base,{TVS:v==='n'?'':'rend:'+(v==='40'?2:v),PATCH:v==='40'?JSON.stringify(I40):''}))}}
// 12. Шаг 7: «Вспышка» против толпы, все 6 оружий. 0 — как сейчас (20 огня, стоит); A — 20 огня, уходит; B — без огня, перезарядка 15 с, уходит; C — B и ослепление 2,5 с. Толпа 3 и 5, Страж; меч ещё со Сталью
if(process.env.GROUP==='fl'){J.length=0;const STL='t_seal,t_anvil,t_stand,t_leg';
 for(const sty of STY)for(const w of ['sword','axe','mace','dagger','bow','staff'])for(const b of (w==='sword'?['nov','steel']:['nov']))for(const st of ['e','l'])for(const sc of ['k3','k5','boss'])for(const v of ['0','A','B','C'])
  add(`fl.${v}.${w}.${b}.${st}.${sc}.${sty}`,w,{STYLE:sty,BENCH:ST[st][0],BFL:sc==='boss'?ST[st][1].boss:(st==='e'?'7,11':'52,66'),BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k3'?'3':sc==='k5'?'5':'',BUILD:b==='steel'?STL:'',BRKV:v==='0'?'':v,N:20})}
// 13. Шаг 7: кинжал и посох против трёх ролей Стражей (рядом все 6 оружий): Склеп — настоящий Страж; Пещера — Страж + 4 врага подходят по ходу боя; Кузня — Страж с бронёй +3 (как элита «броня»). Разбор причин гибели
// Кинжал, проба Б: Теневой шаг во время замаха — начатый удар мимо. n — как в игре; B — Б; BG — Б и спасение считается уворотом для Призрака
if(process.env.GROUP==='sb'){J.length=0;
 for(const sty of STY)for(const v of ['n','B','BG'])for(const tv of ['n','2'])for(const st of ['e','m','l'])for(const sc of ['boss','clear','k5'])
  add(`sb.${v}.${tv}.${st}.${sc}.${sty}`,'dagger',{STYLE:sty,BENCH:ST[st][0],BFL:sc==='boss'?ST[st][1].boss:sc==='k5'?(st==='e'?'7,11':st==='m'?'35,46':'52,66'):ST[st][1].clear,BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:BLD.kill,TVS:tv==='n'?'':'shstep:2',SHB:v==='n'?'':'1',SHG:v==='BG'?'1':'',N:sc==='clear'?40:30})}
// Кинжал, проба Б2: B — Б; C — Б и рывок; C6 — Б, рывок и перезарядка шага 6 с вместо 8
if(process.env.GROUP==='sc'){J.length=0;const CD6=[["{id:'shstep',w:'dagger',lv:5,cd:8,","{id:'shstep',w:'dagger',lv:5,cd:6,"]];
 for(const sty of STY)for(const v of ['B','C','C6'])for(const tv of ['n','2'])for(const st of ['e','m','l'])for(const sc of ['boss','clear','k5'])
  add(`sc.${v}.${tv}.${st}.${sc}.${sty}`,'dagger',{STYLE:sty,BENCH:ST[st][0],BFL:sc==='boss'?ST[st][1].boss:sc==='k5'?(st==='e'?'7,11':st==='m'?'35,46':'52,66'):ST[st][1].clear,BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:BLD.kill,TVS:tv==='n'?'':'shstep:2',SHB:'1',SHC:v==='B'?'':'1',PATCH:v==='C6'?JSON.stringify(CD6):'',N:sc==='clear'?40:30})}
// Танец «подошёл — отошёл»: st — стоит (не уходит из-под замаха), sk — умелый как обычно, dn — танцор (уходит всегда, реакция 0,15–0,25 с)
if(process.env.GROUP==='dn'){J.length=0;const M={st:{SKM:'1'},sk:{},dn:{SKM:'0',SRD:'.15,.25'},skR:{RHY:'1'},dnR:{SKM:'0',SRD:'.15,.25',RHY:'1'}};
 for(const w of ['sword','axe','mace','dagger','bow','staff'])for(const v of Object.keys(M))for(const st of ['e','m','l'])for(const sc of ['clear','boss','k5'])
  add(`dn.${w}.${v}.${st}.${sc}`,w,Object.assign({STYLE:'skill',BENCH:ST[st][0],BFL:sc==='boss'?ST[st][1].boss:sc==='k5'?(st==='e'?'7,11':st==='m'?'35,46':'52,66'):ST[st][1].clear,BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',N:sc==='clear'?40:30},M[v]))}
// Мимик: выпад (перезарядка 3 / 4 / 6 с) против «стоит / умелый / танцор»; old — без выпада (как было)
if(process.env.GROUP==='mm'){J.length=0;const M={st:{SKM:'1'},sk:{},dn:{SKM:'0',SRD:'.15,.25'}},CD=k=>[["MM_CD=4000","MM_CD="+k]];
 for(const w of ['sword','axe','mace','dagger'])for(const v of Object.keys(M))for(const cd of ['old','3000','4000','6000'])for(const st of ['e','m','l'])
  add(`mm.${w}.${v}.${cd}.${st}`,w,Object.assign({STYLE:'skill',BENCH:ST[st][0],BFL:st==='e'?'3,4':st==='m'?'30,40':'60,70',BMIM:'1',N:40,PATCH:cd==='old'||cd==='4000'?'':JSON.stringify(CD(cd))},cd==='old'?{MMOFF:'1'}:{},M[v]))}
// Двуручное сейчас: меч / топор / булава, щит и двуручное; зачистка, толпа 5, Страж
if(process.env.GROUP==='th'){J.length=0;
 for(const sty of STY)for(const w of ['sword','axe','mace'])for(const g of ['sh','th'])for(const st of ['e','m','l'])for(const sc of ['clear','k5','boss'])
  add(`th.${w}.${g}.${st}.${sc}.${sty}`,w,{STYLE:sty,BENCH:ST[st][0],BFL:sc==='boss'?ST[st][1].boss:sc==='k5'?(st==='e'?'7,11':st==='m'?'35,46':'52,66'):ST[st][1].clear,BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BTH:g==='th'?'1':'',N:sc==='clear'?40:30})}
// Двуручное: 6 проб. base — бот сам; 0 — без талантов; A — Сталь (Стойка, Закалка); B — Рана ослабляет всех вплотную; V — кровь ×1,5 (Кровопийца с Жаждой); Vn — то же без Жажды; G1 — Мощный удар; G2 — Размах
if(process.env.GROUP==='tg'){J.length=0;const SC=st=>({clear:ST[st][1].clear,k5:st==='e'?'7,11':st==='m'?'35,46':'52,66',boss:ST[st][1].boss});
 const V={base:{},'0':{BUILD:'none'},A:{BUILD:'t_stand,t_tough,t_anvil,t_seal'},B:{TH_B:'1'},V:{TH_V:'1',BUILD:'b_seal,b_cup,b_bers,b_leg'},Vn:{TH_V:'1',BUILD:'b_seal,b_bers,b_slay,t_tough'},G1:{G4:'1'},G2:{G4:'2'}};
 const BL={steel:'t_anvil,t_leg,t_stand,t_seal',order:'o_seal,o_leg,o_link,o_first',bers:'b_bers,b_cup,b_seal,b_slay'};
 const sc3=(nm,w,st,e)=>{for(const sc of ['clear','k5','boss'])add(`${nm}.${st}.${sc}`,w,Object.assign({STYLE:'skill',BENCH:ST[st][0],BFL:SC(st)[sc],BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',N:sc==='clear'?40:30},e))};
 for(const w of ['sword','axe','mace'])for(const v of Object.keys(V)){if(w!=='axe'&&/^(B|V|Vn)$/.test(v))continue;for(const st of ['e','m','l'])sc3(`tg.${w}.${v}`,w,st,Object.assign({BTH:'1'},V[v]))}
 for(const w of ['sword','axe','mace'])for(const b of Object.keys(BL))for(const h of ['sh','th','G1','G2'])for(const st of ['e','l'])sc3(`tc.${w}.${b}.${h}`,w,st,Object.assign({BUILD:BL[b]},h==='sh'?{}:{BTH:'1'},h==='G1'?{G4:'1'}:h==='G2'?{G4:'2'}:{}))}
if(process.env.GROUP==='gt'){J.length=0;const V=[['dagger','shstep'],['dagger','hide'],['dagger','gut'],['staff','frost']];
 for(const[w,t]of V)for(const v of ['n','0','1','2'])for(const st of ['m','l'])add(`gt.${w}.${t}.${v}.${st}.skill`,w,{STYLE:'skill',BENCH:ST[st][0],BFL:ST[st][1].boss,BBOSS:'1',TVS:v==='n'?'':t+':'+v,N:30})}
if(process.env.GROUP==='gd'){J.length=0;const ARM=[["{id:'boss',name:Lx('Страж глубин'),hp:150,min:11,max:17,def:4,","{id:'boss',name:Lx('Страж глубин'),hp:150,min:11,max:17,def:7,"]];
 for(const sty of STY)for(const w of ['sword','axe','mace','dagger','bow','staff'])for(const st of ['e','m','l'])for(const r of ['crypt','cave','forge'])
  add(`gd.${w}.${r}.${st}.${sty}`,w,{STYLE:sty,BENCH:ST[st][0],BFL:ST[st][1].boss,BBOSS:'1',BADD:r==='cave'?(process.env.BADDN||'2'):'',BADDK:r==='cave'?'.4':'',PATCH:r==='forge'?JSON.stringify(ARM):'',N:30})}
// В3: поиск связок. 12 билдов документа (8 талантов, поздний этап) и замены по одному таланту; таланты вне боя (Следопыт, Благосклонность, Запасливый) — одна «пустая» замена (o_pack)
const V3B={duel:['sword','s_seal,s_step,s_dag,s_leg,o_link,o_first,t_tough,s_track'],knight:['sword','t_seal,t_anvil,t_stand,t_leg,t_tough,o_link,o_first,s_track'],
 blood:['axe','b_seal,b_cup,b_bers,b_leg,b_slay,t_stand,t_tough,s_track'],exec:['axe','v_seal,v_reap,v_alch,v_leg,o_link,o_first,t_tough,v_luck'],
 crush:['mace','s_seal,s_dag,s_step,s_leg,t_anvil,t_tough,o_link,s_track'],fort:['mace','t_seal,t_stand,t_anvil,t_leg,t_tough,o_link,o_first,s_track'],
 ign:['bow','f_seal,f_fan,f_coal,f_leg,f_torch,o_link,o_first,s_track'],hunt:['bow','s_seal,s_dag,s_step,s_leg,o_link,v_alch,t_tough,s_track'],
 pyro:['staff','f_seal,f_fan,f_coal,f_leg,f_torch,o_link,o_first,t_tough'],keep:['staff','o_seal,o_link,o_first,o_leg,f_coal,t_tough,v_alch,o_pack'],
 assn:['dagger','s_seal,s_dag,s_step,s_leg,o_link,o_first,t_tough,s_track'],terz:['dagger','b_seal,b_cup,b_bers,b_slay,b_leg,t_stand,t_tough,s_track']};
const V3T='f_seal,f_fan,f_coal,f_torch,f_leg,b_seal,b_cup,b_bers,b_slay,b_leg,s_seal,s_dag,s_step,s_leg,t_seal,t_anvil,t_stand,t_tough,t_leg,v_seal,v_reap,v_alch,v_leg,o_seal,o_link,o_first,o_leg,o_pack'.split(',');
const V3OUT=['s_track','v_luck','o_pack'];
if(process.env.GROUP==='v3'){J.length=0;const st=process.env.V3ST||'l',N=+(process.env.V3N||20),SC={clear:ST[st][1].clear,k5:st==='e'?'7,11':st==='m'?'35,46':'52,66',boss:ST[st][1].boss};
 const sc3=(nm,w,b)=>{for(const sc of ['clear','k5','boss'])add(`${nm}.${sc}`,w,{STYLE:process.env.V3S||'skill',BENCH:ST[st][0],BFL:SC[sc],BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:b,N})};
 const only=process.env.V3ONLY?process.env.V3ONLY.split(','):null;
 for(const[k,[w,b]]of Object.entries(V3B)){if(only&&!only.includes(k))continue;const L=b.split(',');sc3(`v3.${st}.${k}.base.x`,w,b);if(process.env.V3BASE)continue;
  for(let i=0;i<L.length;i++){if(V3OUT.includes(L[i]))continue;for(const t of V3T){if(L.includes(t))continue;const M=[...L];M[i]=t;sc3(`v3.${st}.${k}.${i}.${t}`,w,M.join(','))}}}}
// В3 перепроверка: билд как есть, с лучшей заменой на Берсерк и на Алхимик (V3PICK — файл с позициями), N=100
if(process.env.GROUP==='v3c'){J.length=0;const PK=JSON.parse(fs.readFileSync(process.env.V3PICK));const st='l',SC={clear:ST[st][1].clear,k5:'52,66',boss:ST[st][1].boss};
 for(const[k,[w,b]]of Object.entries(V3B)){const L=b.split(','),vs={base:b};for(const t of ['b_bers','v_alch']){const p=PK[k+':'+t];if(!p)continue;const M=[...L];M[p.i]=t;vs[t]=M.join(',')}
  for(const[v,bb]of Object.entries(vs))for(const sc of ['clear','k5','boss'])add(`v3c.${k}.${v}.${sc}`,w,{STYLE:'skill',BENCH:ST[st][0],BFL:SC[sc],BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:bb,N:100})}}
// В3: «общий» билд без связки с оружием против билдов документа (N=100)
if(process.env.GROUP==='v3g'){J.length=0;const st='l',SC={clear:ST[st][1].clear,k5:'52,66',boss:ST[st][1].boss},G=process.env.V3G||'t_seal,t_stand,t_tough,b_bers,v_alch,s_dag,o_link,t_leg';
 for(const w of ['sword','axe','mace','bow','staff','dagger'])for(const sc of ['clear','k5','boss'])add(`v3g.${process.env.V3GN||'g'}.${w}.${sc}`,w,{STYLE:'skill',BENCH:ST[st][0],BFL:SC[sc],BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:G,N:100})}
// В3 диагностика (N=100, поздний): 1) общий билд без Берсерка / Алхимика / Стойки+Бастиона / Закалки и «стеклянный» билд с Берсерком и без;
// 2) слабые таланты в своих билдах: билд без таланта (замена на Запасливый)
if(process.env.GROUP==='v3d'){J.length=0;const st='l',SC={clear:ST[st][1].clear,k5:'52,66',boss:ST[st][1].boss};
 const sc3=(nm,w,b)=>{for(const sc of ['clear','k5','boss'])add(`${nm}.${sc}`,w,{STYLE:'skill',BENCH:ST[st][0],BFL:SC[sc],BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:b,N:100})};
 const G='t_seal,t_stand,t_tough,b_bers,v_alch,s_dag,o_link,t_leg',GL='t_seal,s_track,v_luck,b_bers,o_pack,s_dag,o_link,f_torch';
 const GV={g:G,gNB:G.replace('b_bers','o_pack'),gNA:G.replace('v_alch','o_pack'),gNS:G.replace('t_stand','s_track').replace('t_leg','v_luck'),gNT:G.replace('t_tough','t_anvil'),gl:GL,glNB:GL.replace('b_bers','o_seal')};
 for(const w of ['sword','axe','mace','bow','staff','dagger'])for(const[k,b]of Object.entries(GV))sc3(`v3d.${k}.${w}`,w,b);
 const WK={t_anvil:['fort','knight','crush'],v_reap:['exec','hunt'],v_seal:['exec'],b_leg:['blood','terz'],b_slay:['blood','terz'],s_step:['duel','assn','crush'],o_first:['knight','fort','exec','assn']};
 for(const[t,bs]of Object.entries(WK))for(const b of bs){const[w,bb]=V3B[b];sc3(`v3d.no.${t}.${b}`,w,bb.split(',').map(x=>x===t?'o_pack':x).join(','));sc3(`v3d.base.${b}`,w,bb)}}
// В3: Берсерк с 75% здоровья (запасной вариант) вместе с правками S и V
if(process.env.GROUP==='v3b'){J.length=0;const PP=JSON.parse(fs.readFileSync(path.join(__dirname,'v3p.json'))),st='l',SC={clear:ST[st][1].clear,k5:'52,66',boss:ST[st][1].boss};
 const G='t_seal,t_stand,t_tough,b_bers,v_alch,s_dag,o_link,t_leg',pp=JSON.stringify([...PP.B75,...PP.S,...PP.V]);
 const sc3=(nm,w,b)=>{for(const sc of ['clear','k5','boss'])add(`${nm}.${sc}`,w,{STYLE:'skill',BENCH:ST[st][0],BFL:SC[sc],BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:b,N:100,PATCH:pp})};
 for(const w of ['sword','axe','mace','bow','staff','dagger']){sc3(`v3b.g.${w}`,w,G);sc3(`v3b.gNB.${w}`,w,G.replace('b_bers','o_pack'))}
 for(const b of ['blood','terz']){const[w,bb]=V3B[b];sc3(`v3b.${b}`,w,bb);sc3(`v3b.${b}NB`,w,bb.replace('b_bers','o_pack'))}}
// В3 пробы правок (N=100, поздний): B — Берсерк с половины здоровья; S — Шаг в сторону: 2 крита, без накопления; V — Печать Пелены +40/50/60%
if(process.env.GROUP==='v3p'){J.length=0;const PP=JSON.parse(fs.readFileSync(path.join(__dirname,'v3p.json'))),st='l',SC={clear:ST[st][1].clear,k5:'52,66',boss:ST[st][1].boss};
 const sc3=(nm,w,b,e)=>{for(const sc of ['clear','k5','boss'])add(`${nm}.${sc}`,w,Object.assign({STYLE:'skill',BENCH:ST[st][0],BFL:SC[sc],BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:b,N:100},e||{}))};
 const G='t_seal,t_stand,t_tough,b_bers,v_alch,s_dag,o_link,t_leg',GL='t_seal,s_track,v_luck,b_bers,o_pack,s_dag,o_link,f_torch',no=(b,t,r)=>b.split(',').map(x=>x===t?(r||'o_pack'):x).join(',');
 const pB={PATCH:JSON.stringify(PP.B),BBV:'1'},pS={PATCH:JSON.stringify(PP.S)},pV={PATCH:JSON.stringify(PP.V)};
 for(const w of ['sword','axe','mace','bow','staff','dagger']){sc3(`v3p.B.g.${w}`,w,G,pB);sc3(`v3p.B.gNB.${w}`,w,no(G,'b_bers'),pB);sc3(`v3p.B.gl.${w}`,w,GL,pB);sc3(`v3p.B.glNB.${w}`,w,no(GL,'b_bers','o_seal'),pB)}
 for(const b of ['blood','terz']){const[w,bb]=V3B[b];sc3(`v3p.B.${b}`,w,bb,pB);sc3(`v3p.B.${b}NB`,w,no(bb,'b_bers'),pB)}
 for(const b of ['duel','assn','crush']){const[w,bb]=V3B[b];sc3(`v3p.S.${b}`,w,bb,pS);sc3(`v3p.S.${b}NS`,w,no(bb,'s_step'),pS)}
 {const[w,bb]=V3B.assn;sc3('v3p.S.assnDS',w,bb,Object.assign({TVS:'shstep:2'},pS));sc3('v3p.0.assnDS',w,bb,{TVS:'shstep:2'});sc3('v3p.S.assnDSNS',w,no(bb,'s_step'),Object.assign({TVS:'shstep:2'},pS))}
 {const[w,bb]=V3B.exec;sc3('v3p.V.exec',w,bb,pV);sc3('v3p.V.execNV',w,no(bb,'v_seal','o_seal'),pV);sc3('v3p.V.exec2h',w,bb,Object.assign({BTH:'1'},pV));sc3('v3p.0.exec2h',w,bb,{BTH:'1'})}}
// 12. Два кинжала против кинжала со щитом (вопрос владельца 2026-12-20: щит с кинжалом надеть можно — это сборка, а её не мерили).
//   Ранний и поздний этап; простой и умелый игрок; зачистка, толпа 5, Страж; новичок, Убийца (Тень), Сталь. Запуск: GROUP=ds node tools/probes/run.js; сводка: node tools/probes/sum.js ds
if(process.env.GROUP==='ds'){J.length=0;const STL='t_seal,t_anvil,t_stand,t_leg';
 for(const sty of STY)for(const g of ['2d','sh'])for(const b of ['nov','kill','steel'])for(const st of ['e','l'])for(const sc of ['clear','k5','boss'])
  add(`ds.${g}.${b}.${st}.${sc}.${sty}`,'dagger',{STYLE:sty,BENCH:ST[st][0],BFL:sc==='boss'?ST[st][1].boss:sc==='k5'?(st==='e'?'7,11':'52,66'):ST[st][1].clear,BBOSS:sc==='boss'?'1':'',BCROWD:sc==='k5'?'5':'',BUILD:b==='steel'?STL:BLD[b],BDSH:g==='sh'?'1':'',N:sc==='clear'?40:20})}
// 13. Броня и щиты, шаг 1 — аудит (2026-12-20, игра не меняется). Один и тот же герой на рубеж; меняется только количество брони: ×0,5 / ×1 / ×2.
//   Рубежи 5/15/30/50/100 (герой — оценка по В2, продлена до 100). Зачистка (меч со щитом, лук), Страж (30/50/100), толпа 5 (лук, посох), меч: щит / без щита / двуручное.
//   Запуск: GROUP=ar node tools/probes/run.js; сводка: node tools/probes/sum.js ar
const AR_ST={5:'5,4,2,0,0',15:'12,11,5,0,1',30:'20,15,9,1,2',50:'30,20,16,1,4',100:'42,27,32,2,6'};
const ARK=k=>JSON.stringify([["const armorPts=()=>Math.round(gsum('arm')*(1+SP('arm')));","const armorPts=()=>Math.round(gsum('arm')*(1+SP('arm'))*"+k+");"]]);
if(process.env.GROUP==='ar'){J.length=0;
 for(const sty of STY)for(const f of [5,15,30,50,100])for(const k of ['0','.25','.5','1']){
  for(const w of ['sword','bow'])add(`ar.c.${w}.${k}.${f}.${sty}`,w,{STYLE:sty,BENCH:AR_ST[f],BFL:String(f),BUILD:'',PATCH:k==='1'?'':ARK(k),N:30});
  if(f>=30)for(const w of ['sword','bow'])add(`ar.b.${w}.${k}.${f}.${sty}`,w,{STYLE:sty,BENCH:AR_ST[f],BFL:String(f),BBOSS:'1',BUILD:'',PATCH:k==='1'?'':ARK(k),N:20});
  if((f===15||f===50)&&(k==='1'||k==='.25'))for(const w of ['bow','staff'])add(`ar.k.${w}.${k}.${f}.${sty}`,w,{STYLE:sty,BENCH:AR_ST[f],BFL:String(f),BCROWD:'5',BUILD:'',PATCH:k==='1'?'':ARK(k),N:20})}
 for(const sty of STY)for(const f of [15,50,100])for(const g of ['sh','nosh','th'])add(`ar.h.${g}.${f}.${sty}`,'sword',{STYLE:sty,BENCH:AR_ST[f],BFL:String(f),BUILD:'',BTH:g==='th'?'1':'',BNOSH:g==='nosh'?'1':'',N:30})}
// 14. Броня и щиты, шаг 3 — пробные материалы (2026-12-20; игра не меняется, правки только в копии у бота).
//   AMAT — материалы шлема, доспеха, сапог (c ткань / l кожа / p латы), SHT — щит (b баклер / r круглый / t башенный), AV — вариант (1 доли / 2 только доспех / 13 доли + свой потолок), AK=1 — броня от силы врага.
//   Пробные числа: ткань броня ×0,6, приёмы −20% ожидания; кожа ×0,8, уворот +12 п.; латы ×1,2, здоровье +10%; баклер блок/броня ×0,7, щитовые приёмы −30%; башенный ×1,3, +30%.
//   Запуск: GROUP=am node tools/probes/run.js; сводка: node tools/probes/sum.js am
const AM_P=JSON.stringify([
 ["const armorPts=()=>Math.round(gsum('arm')*(1+SP('arm')));","const __AMx=()=>{const s=String(window.process_env_AMAT||''),sh=String(window.process_env_SHT||'r'),av=String(window.process_env_AV||'1'),v2=av==='2',W={helmet:v2?0:.25,armor:v2?1:.5,boots:v2?0:.25},o={c:0,l:0,p:0,m:{},v3:av==='13'};['helmet','armor','boots'].forEach((k,i)=>{const t=s[i];if(t&&o[t]!==undefined){o[t]+=W[k];if(W[k])o.m[k]={c:.6,l:.8,p:1.2}[t]}});o.m.shield=hasShield()?({b:.7,r:1,t:1.3}[sh]||1):1;o.sk={b:.7,r:1,t:1.3}[sh]||1;return o};const armorPts=()=>{const h=H_(),X=__AMx();return Math.round(SLOTS.reduce((a,[sl])=>a+(h[sl]&&h[sl].arm||0)*crkK(h[sl])*(X.m[sl]||1),0)*(1+SP('arm')))};"],
 ["*(1+SP('hp'))*(1-(inRaid()","*(1+SP('hp'))*(1+.1*__AMx().p)*(1-(inRaid()"],
 ["const dodge=()=>Math.min(.3,.03+stA('agi')*.008);","const dodge=()=>{const X=__AMx(),b=.03+stA('agi')*.008;return X.v3?Math.min(.3,b)+.12*X.l:Math.min(.3,b+.12*X.l)};"],
 ["const blk=()=>gsum('blk')+","const blk=()=>gsum('blk')*(hasShield()?__AMx().sk:1)+"],
 ["const tkCdMs=t=>t.cd*1000*(1-SP('cd'))*sealCdK(t.id);","const tkCdMs=t=>{const X=__AMx();return t.cd*1000*(1-SP('cd'))*sealCdK(t.id)*(1-({A:0,B:.15,V:.35}[String(window.process_env_CL||'')]??.2)*X.c)*(t.w==='shield'?({b:.7,r:1,t:1.3}[String(window.process_env_SHT||'r')]||1):1)};"],
 ["const red=a=>Math.min(.75,a/(a+25))","let __AM=null;const red=a=>{const X=window.process_env_AMAT||window.process_env_SHT||window.process_env_AK?__AMx():null,__f=(__AM&&__AM.f)||S.floor||1,K=window.process_env_AK==='2'?25*Math.max(1,Math.pow(__f/24,+(window.process_env_AKP||1.4))):window.process_env_AK?25*Math.max(1,__f/15):25;return Math.min((window.process_env_AK==='2'?.85:.75)+(X&&X.v3?.1*X.p:0),a/(a+K))}"],
 ["const cr=Math.random()<.06;let d=R(m.min,m.mx)","__AM=m;const cr=Math.random()<.06;let d=R(m.min,m.mx)"],
 ["const d=Math.max(1,Math.round(R(m.min,m.mx)*(1-red(armorPts()))","__AM=m;const d=Math.max(1,Math.round(R(m.min,m.mx)*(1-red(armorPts()))"]]);
const AM_ST={5:'5,4,2,0,0',15:'14,13,6,1,1',30:'20,15,9,1,2',50:'30,20,16,1,4'};
//   наборы: имя → [AMAT, SHT, AV, AK]
const AM_C={ctlA:['','','',''],ctlB:['','','','1'],ccc:['ccc','','1','1'],lll:['lll','','1','1'],ppp:['ppp','','1','1'],cpl:['cpl','','1','1'],pcp:['pcp','','1','1'],clc:['clc','','1','1'],
 v2c:['ccc','','2','1'],v2l:['lll','','2','1'],v2p:['ppp','','2','1'],v3l:['lll','','13','1'],v3p:['ppp','','13','1'],shb:['','b','1','1'],sht:['','t','1','1']};
const amE=(c,o)=>{const[x,y,v,k]=AM_C[c];const e=Object.assign({AMAT:x,SHT:y,AV:v,AK:k,PATCH:c==='ctlA'?'':AM_P,BUILD:''},o);return e};
if(process.env.GROUP==='am'){J.length=0;
 for(const sty of STY)for(const c of Object.keys(AM_C)){
  for(const f of [5,15,30,50])add(`am.c.${c}.${f}.${sty}`,'sword',amE(c,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),N:30}));
  for(const f of [30,50])add(`am.b.${c}.${f}.${sty}`,'sword',amE(c,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BBOSS:'1',N:20}))}
 for(const sty of STY)for(const c of ['ctlB','lll','ppp','v3l'])for(const f of [15,50])add(`am.k.${c}.${f}.${sty}`,'bow',amE(c,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BCROWD:'5',N:20}));
 // крайние сборки — против своей контрольной (ctlB с тем же оружием)
 const X=[['mace_cb','mace',['ccc','b'],{}],['dag2_l','dagger',['lll',''],{BUILD:BLD.kill}],['dagt_l','dagger',['lll','t'],{BUILD:BLD.kill,BDSH:'1'}],['axe2_p','axe',['ppp',''],{BTH:'1'}],['staff_c','staff',['ccc',''],{}],['sw_pt','sword',['ppp','t'],{}]];
 for(const sty of STY)for(const[n,w,[m,sh],o]of X)for(const f of [30,50])for(const sc of ['c','b'])for(const g of ['x','0']){
  const e=Object.assign({STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BBOSS:sc==='b'?'1':'',N:sc==='b'?20:30,AMAT:g==='x'?m:'',SHT:g==='x'?sh:'',AV:'1',AK:'1',PATCH:AM_P,BUILD:''},o);
  add(`am.x.${n}.${g}.${sc}.${f}.${sty}`,w,e);if(g==='x'&&m==='lll')add(`am.x.${n}.v3.${sc}.${f}.${sty}`,w,Object.assign({},e,{AV:'13'}))}}
// 15. Броня, второй замер (2026-12-20): формула 2 — K = 25·max(1,(рубеж врага/24)^1,4), потолок 85%: обычный доспех рубежа режет примерно как сейчас, у лат запас сверху. Числа материалов и щитов прежние.
//   GROUP=am2; сводка: node tools/probes/sum-am.js 2
const AM2_C={ctlA:['','','',''],ctlB:['','','','2'],ccc:['ccc','','1','2'],lll:['lll','','1','2'],ppp:['ppp','','1','2'],cpl:['cpl','','1','2'],pcp:['pcp','','1','2'],clc:['clc','','1','2'],v3l:['lll','','13','2'],shb:['','b','1','2'],sht:['','t','1','2']};
if(process.env.GROUP==='am2'){J.length=0;
 const E=(c,o)=>{const[x,y,v,k]=AM2_C[c];return Object.assign({AMAT:x,SHT:y,AV:v,AK:k,PATCH:c==='ctlA'?'':AM_P,BUILD:''},o)};
 for(const sty of STY)for(const c of Object.keys(AM2_C)){
  for(const f of [5,15,30,50])add(`am2.c.${c}.${f}.${sty}`,'sword',E(c,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),N:30}));
  for(const f of [30,50])add(`am2.b.${c}.${f}.${sty}`,'sword',E(c,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BBOSS:'1',N:20}))}
 for(const sty of STY)for(const c of ['ctlB','lll','ppp','v3l'])for(const f of [15,50])add(`am2.k.${c}.${f}.${sty}`,'bow',E(c,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BCROWD:'5',N:20}));
 const X=[['mace_cb','mace',['ccc','b'],{}],['dag2_l','dagger',['lll',''],{BUILD:BLD.kill}],['dagt_l','dagger',['lll','t'],{BUILD:BLD.kill,BDSH:'1'}],['axe2_p','axe',['ppp',''],{BTH:'1'}],['staff_c','staff',['ccc',''],{}],['sw_pt','sword',['ppp','t'],{}]];
 for(const sty of STY)for(const[n,w,[m,sh],o]of X)for(const f of [30,50])for(const sc of ['c','b'])for(const g of ['x','0']){
  const e=Object.assign({STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BBOSS:sc==='b'?'1':'',N:sc==='b'?20:30,AMAT:g==='x'?m:'',SHT:g==='x'?sh:'',AV:'1',AK:'2',PATCH:AM_P,BUILD:''},o);
  add(`am2.x.${n}.${g}.${sc}.${f}.${sty}`,w,e);if(g==='x'&&m==='lll')add(`am2.x.${n}.v3.${sc}.${f}.${sty}`,w,Object.assign({},e,{AV:'13'}))}}
// 16. Перепроверка лучших и худших на 100 попытках (одинаковые карты и случайности по номеру попытки). GROUP=am3
if(process.env.GROUP==='am3'){J.length=0;const E=(c,o)=>{const[x,y,v,k]=AM2_C[c];return Object.assign({AMAT:x,SHT:y,AV:v,AK:k,PATCH:c==='ctlA'?'':AM_P,BUILD:''},o)};
 for(const sty of STY){for(const c of ['ctlA','ctlB','ccc','lll','v3l','ppp','cpl','pcp','clc','shb','sht'])add(`am3.c.${c}.50.${sty}`,'sword',E(c,{STYLE:sty,BENCH:AM_ST[50],BFL:'50',N:100}));
  for(const g of ['x','0'])add(`am3.st.${g}.30.${sty}`,'staff',{STYLE:sty,BENCH:AM_ST[30],BFL:'30',N:100,AMAT:g==='x'?'ccc':'',AV:'1',AK:'2',PATCH:AM_P,BUILD:''});
  for(const g of ['x','0'])add(`am3.ax.${g}.30.${sty}`,'axe',{STYLE:sty,BENCH:AM_ST[30],BFL:'30',N:100,AMAT:g==='x'?'ppp':'',AV:'1',AK:'2',PATCH:AM_P,BUILD:'',BTH:'1'});
  for(const g of ['v3','0'])add(`am3.dt.${g}.50.${sty}`,'dagger',{STYLE:sty,BENCH:AM_ST[50],BFL:'50',N:100,AMAT:g==='v3'?'lll':'',SHT:g==='v3'?'t':'',AV:'13',AK:'2',PATCH:AM_P,BUILD:BLD.kill,BDSH:'1'})}}
// 17. Ткань и баклер (2026-12-20). GROUP=am4: калибровка формулы (AKP — степень), затем GROUP=am5: ткань А/Б/В (CL), баклер с ответным ударом (BCT=1).
AM_ST[40]='25,18,13,1,3';
if(process.env.GROUP==='am4'){J.length=0;
 for(const sty of STY)for(const f of [30,40,50]){add(`am4.ctlA.${f}.${sty}`,'sword',{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),N:100,BUILD:''});
  for(const p of ['1.4','1.3','1.2'])add(`am4.p${p}.${f}.${sty}`,'sword',{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),N:100,BUILD:'',AK:'2',AKP:p,AV:'1',PATCH:AM_P})}}
const AKP5=process.env.AKP5||'1.3';
if(process.env.GROUP==='am5'){J.length=0;const B={AK:'2',AKP:AKP5,AV:'1',PATCH:AM_P,BUILD:''};
 const cfg={ctl:{},cA:{AMAT:'ccc',CL:'A'},cB:{AMAT:'ccc',CL:'B'},cV:{AMAT:'ccc',CL:'V'},c0:{AMAT:'ccc'},shr:{SHT:'r'},shb:{SHT:'b'},shbC:{SHT:'b',BCT:'1'}};
 for(const sty of STY){
  for(const c of ['ctl','cA','cB','cV','c0','shb','shbC'])add(`am5.sw.${c}.50.${sty}`,'sword',Object.assign({STYLE:sty,BENCH:AM_ST[50],BFL:'50',N:100},B,cfg[c]));
  for(const c of ['ctl','cA','cB','cV'])add(`am5.st.${c}.30.${sty}`,'staff',Object.assign({STYLE:sty,BENCH:AM_ST[30],BFL:'30',N:100},B,cfg[c]));
  for(const c of ['ctl','cA','cB','cV','shb','shbC'])add(`am5.mc.${c}.50.${sty}`,'mace',Object.assign({STYLE:sty,BENCH:AM_ST[50],BFL:'50',N:100},B,cfg[c]));
  for(const c of ['ctl','shb','shbC'])add(`am5.swb.${c}.50.${sty}`,'sword',Object.assign({STYLE:sty,BENCH:AM_ST[50],BFL:'50',BBOSS:'1',N:60},B,cfg[c]));
  add(`am5.swb.cBshbC.50.${sty}`,'sword',Object.assign({STYLE:sty,BENCH:AM_ST[50],BFL:'50',BBOSS:'1',N:60},B,{AMAT:'ccc',CL:'B',SHT:'b',BCT:'1'}));
  add(`am5.sw.cBshbC.50.${sty}`,'sword',Object.assign({STYLE:sty,BENCH:AM_ST[50],BFL:'50',N:100},B,{AMAT:'ccc',CL:'B',SHT:'b',BCT:'1'}))}}
// 18. Баклер: отражённый удар перезаряжает «Толчок» (BCT=2). GROUP=am6
if(process.env.GROUP==='am6'){J.length=0;const B={AK:'2',AKP:'1.3',AV:'1',PATCH:AM_P,BUILD:''};
 for(const sty of STY)for(const w of ['sword','mace','axe'])for(const[c,o]of [['shr',{SHT:'r'}],['shb',{SHT:'b'}],['shb2',{SHT:'b',BCT:'2'}],['sht',{SHT:'t'}]]){
  add(`am6.${w}.${c}.c.${sty}`,w,Object.assign({STYLE:sty,BENCH:AM_ST[50],BFL:'50',N:100},B,o));
  add(`am6.${w}.${c}.b.${sty}`,w,Object.assign({STYLE:sty,BENCH:AM_ST[50],BFL:'50',BBOSS:'1',N:60},B,o))}}
// 19. Лук и посох против толпы врагов с бронёй (2026-12-20, после выкладки «Брони и щитов»; игра настоящая, без заплаток).
//   BMAT — материал шлема/доспеха/обуви, BCROWD=5 — толпа из 5. Сюда же — обязательная перепроверка посоха в ткани (без толпы). GROUP=cr
if(process.env.GROUP==='cr'){J.length=0;
 for(const sty of STY)for(const f of [15,30,50]){
  for(const w of ['bow','staff'])for(const m of ['ccc','lll','ppp']){
   add(`cr.${w}.${m}.k5.${f}.${sty}`,w,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BCROWD:'5',BMAT:m,N:40,BUILD:''});
   if(f!==15)add(`cr.${w}.${m}.k0.${f}.${sty}`,w,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BMAT:m,N:40,BUILD:''})}
  add(`cr.sword.ppp.k5.${f}.${sty}`,'sword',{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BCROWD:'5',BMAT:'ppp',BSK:'r',N:40,BUILD:''});
  if(f===30)for(const k of ['k5','k0'])add(`cr.swth.ppp.${k}.${f}.${sty}`,'sword',Object.assign({STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BMAT:'ppp',BTH:'1',N:40,BUILD:''},k==='k5'?{BCROWD:'5'}:{})); // двуручный меч: та же беда без щита?
  if(f!==15)add(`cr.sword.ppp.k0.${f}.${sty}`,'sword',{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BMAT:'ppp',BSK:'r',N:40,BUILD:''})}}
// 20. Разбор толпы (2026-12-20): бот по-честному (BPHYS=1 — толпа идёт по пути, бьют только соседи, «Отскок» по правилам игры), состав толпы и место боя. GROUP=cg
if(process.env.GROUP==='cg'){J.length=0;
 for(const w of ['bow','staff','dagger','sword','swth'])for(const g of ['slow','fast','even','mix'])for(const geo of ['room1','room4','corr','corner']){
  const W2=w==='swth'?'sword':w;add(`cg.${w}.${g}.${geo}`,W2,Object.assign({STYLE:'skill',BENCH:AM_ST[30],BFL:'30',BCROWD:'5',BMAT:'ppp',BPHYS:'1',BGRP:g,BGEO:geo,N:30,BUILD:''},w==='swth'?{BTH:'1'}:{}))}}
// 21. Три стиля стрелка (2026-12-21): s — новичок (отходит, когда враг уже рядом, не больше 3 раз, иногда некуда), mid — обычный (держит дистанцию по карте), skill — опытный (+ уход из-под замаха, от медленных отходит на дальность выстрела). GROUP=cs
if(process.env.GROUP==='cs'){J.length=0;
 for(const sty of ['s','mid','skill'])for(const w of ['bow','staff'])for(const g of ['slow','even','fast','mix'])for(const geo of ['room1','room4','corr','corner'])
  add(`cs.${w}.${sty}.${g}.${geo}`,w,{STYLE:sty,BENCH:AM_ST[30],BFL:'30',BCROWD:'5',BMAT:'ppp',BPHYS:'1',BGRP:g,BGEO:geo,N:30,BUILD:''});
 for(const w of ['sword','dagger'])for(const sty of ['s'])for(const g of ['slow','even','fast','mix'])for(const geo of ['room1','room4','corr','corner'])add(`cs.${w}.${sty}.${g}.${geo}`,w,{STYLE:sty,BENCH:AM_ST[30],BFL:'30',BCROWD:'5',BMAT:'ppp',BPHYS:'1',BGRP:g,BGEO:geo,N:30,BUILD:''})}
// 22. Почему бронированные (2026-12-21): один и пятеро — големы, рыцари, упыри; все оружия; комната. GROUP=ca
if(process.env.GROUP==='ca'){J.length=0;
 for(const w of ['bow','staff','sword','mace','dagger','axe'])for(const sty of ['s','skill'])for(const g of ['golem','knight','ghoul'])for(const k of ['1','5'])
  add(`ca.${w}.${sty}.${g}.k${k}`,w,{STYLE:sty,BENCH:AM_ST[30],BFL:'30',BCROWD:k,BMAT:'ppp',BPHYS:'1',BGRP:g,BGEO:'room1',N:30,BUILD:''})}
// 23. Материалы со всеми оружиями (2026-12-21). Комплект: шлем-нагрудник-обувь; нагрудник 50%, шлем и обувь по 25%. GROUP=cm
if(process.env.GROUP==='cm'){J.length=0;
 for(const w of ['bow','staff','sword','swth','axe','mace','dagger'])for(const m of ['ccc','lll','ppp','pcp','cpc','plp','clp'])for(const sty of (w==='bow'||w==='staff'?['s','mid','skill']:['s','skill']))for(const sit of ['fl','cr']){
  const W2=w==='swth'?'sword':w;add(`cm.${w}.${m}.${sty}.${sit}`,W2,Object.assign({STYLE:sty,BENCH:AM_ST[30],BFL:'30',BMAT:m,BPHYS:'1',N:30,BUILD:''},sit==='cr'?{BCROWD:'5',BGRP:'mix',BGEO:'room1'}:{},w==='swth'?{BTH:'1'}:{}))}
 for(const w of ['sword','bow'])for(const sty of ['s','skill'])for(const f of [30,40,50])add(`cm.freq.${w}.${sty}.${f}`,w,{STYLE:sty,BENCH:AM_ST[f]||AM_ST[30],BFL:String(f),BMAT:'ppp',BPHYS:'1',N:30,BUILD:''})}
// 24. Спасательная вылазка на стенде (разбор гибели, вариант В, 2026-12-21). GROUP=rs
if(process.env.GROUP==='rs'){J.length=0;
 for(const f of [30,50])for(const w of ['sword','staff','bow','dagger'])for(const sty of ['s','skill'])for(const sc of ['s','m','e'])
  add(`rs.${w}.${f}.${sty}.${sc}`,w,{STYLE:sty,BENCH:AM_ST[f],BFL:String(f),BMAT:'ppp',BPHYS:'1',BRES:sc,N:40,BUILD:''})}
const F=process.argv[2]?new RegExp(process.argv[2]):null,todo=J.filter(j=>(!F||F.test(j.nm))&&!fs.existsSync(path.join(O,'res',j.nm+'.json')));
fs.mkdirSync(path.join(O,'res'),{recursive:true});console.log('прогонов',todo.length,'из',J.length);
let i=0,run=0,done=0;const t0=Date.now();
const next=()=>{if(i>=todo.length){if(!run)console.log('готово',done,Math.round((Date.now()-t0)/1000)+'с');return}const j=todo[i++];run++;
  const env=Object.assign({},process.env,{NODE_PATH:NP,KITE:'1',PACE:'calm',CROWD:'1',SEED:'1',FAST:'1',WPN:j.w,OUT:path.join(O,'res',j.nm+'.json')},j.env);for(const k in env)if(env[k]==='')delete env[k];
  if(j.env.PATCH==='')delete env.PATCH;if(process.env.V3PATCH&&!j.env.PATCH)env.PATCH=process.env.V3PATCH;if(j.env.BUILD==='')env.BUILD='';
  const p=spawn('node',['tools/sim.js','1',String(process.env.NOVR||j.env.N),'bench'],{cwd:ROOT,env});let err='';p.stderr.on('data',d=>err+=d);p.stdout.on('data',()=>{});
  p.on('close',c=>{run--;done++;if(c)console.log('ОШИБКА',j.nm,c,err.slice(0,300));if(done%50===0)console.log(done,'/',todo.length);next()})};
for(let k=0;k<(+process.env.PAR||4);k++)next();
