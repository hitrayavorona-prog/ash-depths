// «Проба боя» (6а): комната открывается из пульта, герой всегда один и тот же, настоящее сохранение не меняется ни на байт.
const {chromium}=require('playwright');const OUT=process.env.OUT||null;
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 for(const mode of['лагерь','вылазка']){
  const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:OUT?3:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const U='file://'+process.cwd()+'/index.html#test';await p.goto(U);await p.waitForTimeout(400);
  await p.evaluate(m=>{newRun();const S=__ash.S();S.home.gold=777;S.hero.weapon=S.home.stash.shift();if(m==='вылазка'){startRaid();S.dun='crypt';enterFloor(2)}document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);save()},mode);
  const snap=()=>p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);let v=localStorage.getItem(k);if(/^\{/.test(v)){const j=JSON.parse(v);delete j.ts;if(j.home)for(const q in j.home)if(/Tip/.test(q))delete j.home[q];v=JSON.stringify(j)}o[k]=v}return o});
  await p.evaluate(()=>admOpen());await p.waitForTimeout(1200);const A0=await snap();
  await p.click('#adm [data-a=trial]');const A=await snap(); /* вход в пробу сам записывает настоящую игру на эту секунду; дальше — ни байта */
  {const D=Object.keys(A).filter(k=>A0[k]!==A[k]&&k!=='ashdelve_tut'),j=k=>JSON.parse(k),x=D.length?[j(A0[D[0]]),j(A[D[0]])]:null,f=x?Object.keys(x[1]).filter(k=>JSON.stringify(x[0][k])!==JSON.stringify(x[1][k])):[];console.log('    вход записал:',D.join()||'без отличий',f.join());if(f.includes('home'))for(const k in x[1].home)if(JSON.stringify(x[0].home[k])!==JSON.stringify(x[1].home[k]))console.log('    home.'+k,String(JSON.stringify(x[0].home[k])).slice(0,150),'→',String(JSON.stringify(x[1].home[k])).slice(0,150));
   ok(D.every(k=>k==='ashdepths_v2')&&!f.some(k=>['hero','home','bag','floor','mode','t'].includes(k)),mode+': при входе герой, лагерь, рюкзак и карта записаны как были',f)}
  await p.waitForTimeout(900);
  { /* правая сторона открывается сразу новой: стойка New и щит Ордена. Дальше прежние проверки идут на прежней стороне (Stance: Old) — она осталась как была */
   const d=await p.evaluate(()=>{const s=fpDbg().set,r={ns:s.ns,sd:s.sd};document.querySelector('#fpB [data-k=ns][data-v="0"]').click();const t=fpDbg().set;r.off=t.ns==='0'&&t.sd==='0'&&t.hb==='d'&&t.ps==='3';return r});
   ok(d.ns==='1'&&d.sd==='o'&&d.off,mode+': проба открывается с новой правой стороной и щитом Ордена; «Old» возвращает прежнюю без других перемен',d)}
  const r=await p.evaluate(()=>{const A=__ash,S=A.S(),[W,H]=A.WH(),h=S.hero;return {raid:S.mode,w:h.weapon&&h.weapon.type+(h.weapon.v||0),sh:!!h.shield,lvl:h.lvl,gold:S.home.gold,mons:S.obj.filter(o=>o&&o.k==='mon').length,other:S.obj.filter(o=>o&&o.k!=='mon').length,free:S.t.filter(t=>!t).length,adm:document.getElementById('adm').hidden,btn:!!document.querySelector('#fpB button'),coach:!!document.getElementById('coach')}});
  ok(r.raid==='raid'&&r.w==='w0'&&!r.sh&&r.lvl===10&&r.gold!==777,mode+': герой пробы — свой, с мечом, без щита',r);
  ok(r.mons===1&&r.other===0&&r.free===9*11-2,mode+': в комнате один манекен и две колонны, больше ничего',r);
  ok(r.adm&&r.btn&&!r.coach,mode+': пульт закрыт, есть кнопка «Выйти», подсказок обучения нет',r);
  if(OUT&&mode==='лагерь')await p.screenshot({path:OUT+'/trial-room.png'});
  // комната нарисована своим листом; герой за колонной закрыт её верхом, перед колонной — нет
  {const q=await p.evaluate(async()=>{const S=__ash.S(),cv=document.querySelector('#view canvas'),c=cv.getContext('2d'),z=t=>new Promise(r=>setTimeout(r,t)),d=cv.width/cv.clientWidth;
     const look=async(x,y,X,Y)=>{S.hx=x;S.hy=y;S.px=x|0;S.py=y|0;await z(260);const m=__ash.cam(),g=()=>{const D=c.getImageData(Math.round((X*m.CS-m.camX)*d),Math.round((Y*m.CS-m.camY)*d),Math.round(m.CS*.4*d),Math.round(m.CS*.2*d)).data;let n=0,s=0;for(let i=0;i<D.length;i+=4){s+=D[i]+D[i+1]+D[i+2];if(D[i+2]>D[i]+6)n++}return[n/(D.length/4),s/(D.length/4)]};return g()};
     const o=[S.hx,S.hy],r={room:fpRoomDraw(1e4,1e4),back:await look(8.5,10.7,8.35,11.02),front:await look(8.5,12.1,8.35,11.75),floor:(await look(10.5,13.5,9.3,13.3))[1]};S.hx=o[0];S.hy=o[1];S.px=o[0]|0;S.py=o[1]|0;await z(200);return r});
   ok(q.room===true&&q.back[0]<.05&&q.front[0]>.15&&q.floor>60,mode+': пол и стены комнаты нарисованы, герой за колонной закрыт, перед колонной виден',q)}
  const hit=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH(),n=S.obj.findIndex(o=>o&&o.k==='mon'),o=S.obj[n],h0=o.m.hp,hp=S.hero.hp;S.px=10;S.py=11;S.hx=10.5;S.hy=11.5;mfAggro(n);await new Promise(r=>setTimeout(r,2600));return{d:h0-o.m.hp,same:S.obj[n]===o,hp:S.hero.hp===hp}});
  ok(hit.d>0&&hit.same&&hit.hp,mode+': герой рядом бьёт манекен сам, манекен стоит и не ранит',hit);
  if(OUT&&mode==='лагерь')await p.screenshot({path:OUT+'/trial-hit.png'});
  // рисованный удар вправо: кадры идут по порядку, урон один на удар и считается сразу, отклик — в кадр контакта, второго выпада и второй дуги нет; в других сторонах всё по-старому
  {const q=await p.evaluate(async()=>{const S=__ash.S(),FXs=__ash.FX,n=S.obj.findIndex(o=>o&&o.k==='mon'),o=S.obj[n],z=t=>new Promise(r=>setTimeout(r,t));document.querySelector('#fpB [data-k=ct][data-v="0"]').click(); /* прежний расчёт: урон сразу */
     const run=async(x,y,ms)=>{S.px=x|0;S.py=y|0;S.hx=x;S.hy=y;await z(1100);const seen=new Set(FXs()),R={hits:0,st:[],fr:[],off:0,arc:0,dmg:0,lag:[],calc:[],snd:fpDbg().snd,fpc:0};let hp=o.m.hp;const t0=performance.now(),T=[],C=[];
       await new Promise(res=>{const f=()=>{const t=performance.now(),d=fpDbg();for(const x of FXs()){if(seen.has(x))continue;if(x.k==='hsw'){seen.add(x);R.hits++;R.st.push(x.st);T.push(x.t0);R.calc.push(Math.round(t-x.t0))}if(x.k==='mhit'){seen.add(x);R.lag.push(Math.round(x.t0-T[T.length-1]))}if(x.k==='arc'){seen.add(x);R.arc++}if(x.k==='fpc'){seen.add(x);R.fpc++;C.push(x)}}
         if(o.m.hp<hp)R.dmg++;hp=o.m.hp;const m=mfHeroOff();R.off=Math.max(R.off,Math.abs(m[0])+Math.abs(m[1]));if(d.atk!==R.fr[R.fr.length-1])R.fr.push(d.atk);if(t-t0<ms)requestAnimationFrame(f);else res()};f()});
       await z(500);R.snd=C.filter(x=>x.on).length;R.end=fpDbg().atk;for(let i=0;i<14&&R.end!==-1;i++){await z(50);R.end=fpDbg().atk}return R}; /* удар идёт раз в секунду: ждём, пока рисунок вернётся в стойку (зависший не вернётся никогда) */
     return{r:await run(9.45,10.5,2300),u:await run(10.5,11.5,1300)}});
   const r=q.r,u=q.u,ord=r.fr.filter(x=>x>=0),up=ord.every((x,i)=>!i||x>ord[i-1]||x===0);
   ok(r.hits>=2&&r.st.every(x=>x===1)&&ord.includes(0)&&ord.includes(4)&&ord.includes(8)&&up&&r.end===-1,mode+': удар вправо — рисованные кадры идут по порядку и не зависают',r);
   ok(r.dmg===r.hits&&r.calc.every(x=>x<60)&&r.lag.length===r.hits&&r.lag.every(x=>x===150),mode+': урон один на удар и считается в начале, отклик манекена — через 150 мс, в кадр контакта',r);
   ok(r.arc===0&&r.off===0&&r.fpc===r.hits&&r.snd===r.hits,mode+': у нового удара нет второй дуги и второго выпада; стук и стоп-кадр — один раз на удар',r);
   ok(u.hits>=1&&u.st.every(x=>x===1||x===5)&&u.arc===0&&u.fpc===u.hits&&u.lag.every(x=>x===150)&&u.dmg===u.hits,mode+': удар в другие стороны — по тем же правилам: замах 0,15 сек., урон в миг контакта; рисунок пока ближайший готовый (вправо или влево)',u)} /* владелец 2026-12-26: правила удара одни во все восемь сторон */
  // опыт «урон в миг контакта» (переключатель пробы, включён по умолчанию): попадание вблизи и на пределе, промах при отходе героя в замахе и при отъезде манекена
  {const q=await p.evaluate(async()=>{const S=__ash.S(),FXs=__ash.FX,n=S.obj.findIndex(o=>o&&o.k==='mon'),o=S.obj[n],z=t=>new Promise(r=>setTimeout(r,t)),B=(k,v)=>document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click();
     const def=fpDbg().set.ct==='0'?(B('ct','1'),fpDbg().set.ct):'нет';
     const run=async(x,y,ms,back)=>{S.px=x|0;S.py=y|0;S.hx=x;S.hy=y;await z(1100);const seen=new Set(FXs()),R={hits:0,dmg:0,at:[],mhit:0,fpc:0,arc:0,miss:fpDbg().miss};let hp=o.m.hp,T=0;const t0=performance.now();
       await new Promise(res=>{const f=()=>{const t=performance.now();for(const q of FXs()){if(seen.has(q))continue;seen.add(q);if(q.k==='hsw'){R.hits++;T=q.t0;if(back){S.hx-=back;S.px=S.hx|0}}if(q.k==='mhit')R.mhit++;if(q.k==='fpc')R.fpc++;if(q.k==='arc')R.arc++}
         if(o.m.hp<hp){R.dmg++;R.at.push(Math.round(t-T))}hp=o.m.hp;if(t-t0<ms)requestAnimationFrame(f);else res()};f()});await z(600);R.miss=fpDbg().miss-R.miss;R.end=fpDbg().atk;return R};
     const near=await run(9.45,10.5,2300),far=await run(9.13,10.5,1300),back=await run(9.13,10.5,1300,.7);B('r','1');const rail=await run(9.3,10.5,4400);B('r','0');return{def,near,far,back,rail,r:fpDbg().set.r}});
   const hit=r=>r.hits>=1&&r.dmg===r.hits&&r.mhit===r.hits&&r.fpc===r.hits&&r.miss===0&&r.arc===0&&r.at.every(t=>t>=140&&t<330);
   ok(q.def==='1'&&hit(q.near),mode+': урон в миг контакта — вблизи каждый удар попадает, урон и отклик приходят вместе, не раньше 150 мс',q.near);
   ok(hit(q.far),mode+': урон в миг контакта — на пределе досягаемости стоящая цель не промахивается',q.far);
   ok(q.back.hits===1&&q.back.dmg===0&&q.back.mhit===0&&q.back.fpc===0&&q.back.miss===1,mode+': герой отошёл во время замаха — промах: ни урона, ни отклика, ни паузы',q.back);
   ok(q.rail.hits>=4&&q.rail.miss>=2&&q.rail.dmg>=2&&Math.abs(q.rail.dmg+q.rail.miss-q.rail.hits)<=1&&q.rail.mhit===q.rail.dmg /* удар, начатый у самого конца замера, решается уже после него */&&q.r==='0',mode+': манекен на салазках — каждый второй удар мимо, остальные попадают',q.rail)}
  // сравнительная проба управления: автоатака, кнопка, касание поля ходьбы; фиксация замаха, дальность, удар в пустоту, ходящий манекен
  {const q=await p.evaluate(async()=>{const S=__ash.S(),FXs=__ash.FX,mv=__ash.mv(),n=S.obj.findIndex(o=>o&&o.k==='mon'),o=S.obj[n],z=t=>new Promise(r=>setTimeout(r,t)),B=(k,v)=>document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click();
     const put=(x,y)=>{S.px=x|0;S.py=y|0;S.hx=x;S.hy=y};
     const watch=async(ms,act)=>{const seen=new Set(FXs()),R={sw:0,dmg:0,at:[],t:[],miss:fpDbg().miss,fr:[],f2:[]};let hp=o.m.hp;const t0=performance.now();
       await new Promise(res=>{const f=()=>{const t=performance.now();for(const q of FXs()){if(seen.has(q))continue;seen.add(q);if(q.k==='hsw'){R.sw++;R.T=q.t0;R.t.push(Math.round(q.t0-t0))}}
         if(o.m.hp<hp){R.dmg++;R.at.push(Math.round(t-R.T))}hp=o.m.hp;const d=fpDbg();if(d.atk===4&&!R.fr.includes(d.atkf))R.fr.push(d.atkf);if(d.atk>=5&&d.atk<=7&&!R.f2.includes(d.atkf))R.f2.push(d.atkf);if(act)act(t-t0,R);if(t-t0<ms)requestAnimationFrame(f);else res()};f()});R.miss=fpDbg().miss-R.miss;R.x=S.hx;delete R.T;return R};
     const R={},once=f=>{let k=0;return(t,r)=>{if(!k){k=1;f(r)}}};
     // кнопка: рядом с целью герой сам не бьёт — ни стоя, ни упёршись, ни по нажатию на манекен
     B('m','b');put(9.45,10.5);await z(1100);R.idle=await watch(1300);mv.x=1;R.bump=await watch(500);mv.x=0;put(9.45,10.5);mfTap(n);R.tap=await watch(600);R.tapX=Math.abs(S.hx-9.45);
     // одно нажатие — один удар; нажал сильно раньше — нажатие пропало; чуть раньше — удар выйдет сам, когда оружие готово
     {let k=0;const e0=fpDbg().cnt.early;R.one=await watch(1400,(t,r)=>{if(k===0){k=1;r.p1=fpPress()}else if(k===1&&t>300){k=2;r.p2=fpPress()}});R.one.early=fpDbg().cnt.early-e0}
     {let k=0;R.buf=await watch(2300,(t,r)=>{if(k===0){k=1;fpPress()}else if(k===1&&t>750){k=2;r.p2=fpPress()}})}
     await z(900);R.spam=await watch(3350,()=>fpPress()); // жмём каждый кадр: чаще, чем позволяет оружие, ударить нельзя
     // удар в пустоту: цель далеко — замах есть, урона нет, клинок прошёл свободно (кадр со следом)
     put(8,10.5);await z(2300);R.air=await watch(700,once(()=>fpPress())); /* ждём дольше: последнее частое нажатие могло встать в запас */
     // ходящий манекен: на опережение (в начале замаха цель ещё далеко, к контакту вошла) и вдогонку (была рядом, к контакту ушла)
     B('r','2');put(9.3,10.5);await z(1100);const off=t=>fpRailOff(o.m,t)[0],lim=1.39-1.2;
     {let k=0;R.ant=await watch(3200,(t,r)=>{const now=performance.now();if(!k&&off(now)>lim+.04&&off(now+150)<lim-.04){k=1;r.d0=+off(now).toFixed(2);fpPress()}})}
     {let k=0;R.esc=await watch(3200,(t,r)=>{const now=performance.now();if(!k&&off(now)<lim-.04&&off(now+150)>lim+.04){k=1;r.d0=+off(now).toFixed(2);fpPress()}})}
     B('r','0');
     // касание поля ходьбы: короткое — удар; повёл палец — ходьба без удара; держал долго — ничего; дрожание пальца в пределах мёртвой зоны — всё ещё удар
     B('m','c');put(9.45,10.5);await z(1100);const pad=document.getElementById('atkB'),ev=(t,x,y)=>pad.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true,cancelable:true})),c=()=>{const r=pad.getBoundingClientRect();return[r.left+46,r.top+46]};
     const ges=(L)=>{let k=0;const[x,y]=c();return(t)=>{while(k<L.length&&t>=L[k][0]){ev(L[k][1],x+(L[k][2]||0),y+(L[k][3]||0));k++}}};
     R.cidle=await watch(1300);R.ctap=await watch(700,ges([[0,'pointerdown'],[60,'pointerup']]));await z(500);
     R.cdrag=await watch(900,ges([[0,'pointerdown'],[40,'pointermove',-30],[300,'pointerup',-30]]));R.cdragX=9.45-S.hx;put(9.45,10.5);
     R.chold=await watch(900,ges([[0,'pointerdown'],[420,'pointerup']]));R.cjit=await watch(700,ges([[0,'pointerdown'],[30,'pointermove',4,3],[90,'pointerup',4,3]]));
     // фиксация замаха: 0,15 с герой стоит, потом идёт сам, если палец ведёт; отпустил — стоит. Пауза попадания прибавляется к этому времени
     const lock=async(x,up)=>{mv.x=0;put(x,10.5);await z(1100);let k=0;return watch(700,(t,r)=>{if(!k){k=1;fpPress();mv.x=-1;r.x0=S.hx}else if(up&&t>80)mv.x=0;if(k&&r.mt===undefined&&r.T&&Math.abs(S.hx-r.x0)>.004)r.mt=Math.round(performance.now()-r.T)})};
     B('m','b');B('lk','1');R.lkMiss=await lock(8);R.lkHit=await lock(9.45);R.lkUp=await lock(8,1);B('lk','0');R.free=await lock(8);mv.x=0;
     // автоатака: с паузой 0,2 с и без неё
     const auto=async()=>{window.__noAuto=true;put(9.45,10.5);await z(1100);mv.x=.05;window.__noAuto=false;await z(60);return watch(600,once(()=>{mv.x=0}))};
     B('m','a');R.a200=await auto();B('ad','0');R.a0=await auto();B('ad','200');
     // дальность 1,39: автоатака начинается там же, где удар достаёт — стоящий герой по стоящему манекену не промахивается; чуть дальше — не бьёт вовсе
     R.rg0=fpDbg().set.rg;put(10.5-1.42,10.5);await z(1100);R.r42=await watch(1200);put(10.5-1.37,10.5);await z(300);R.r37=await watch(2400);
     B('m','b');put(10.5-1.42,10.5);await z(1100);R.r42m=await watch(600,once(()=>fpPress()));B('rg','1.45');await z(600);R.r42b=await watch(600,once(()=>fpPress()));B('rg','1.39');
     // попадание: клинок упёрся (свои кадры после контакта) или прежний провод насквозь; контуры приёмов и зелья считают касания и ничего не делают
     put(9.45,10.5);await z(1100);R.hv1=await watch(700,once(()=>fpPress()));B('hv','0');await z(500);R.hv0=await watch(700,once(()=>fpPress()));B('hv','1');
     B('m','c');await z(1100);{const g=document.querySelectorAll('#fpGh i'),c0=fpDbg().cnt;R.ghN=g.length;R.gh=await watch(500,once(()=>{for(const e of g)e.dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,bubbles:true,cancelable:true}))}));R.ghC=fpDbg().cnt.gh-c0.gh}
     B('m','a');return R});
   const none=r=>r.sw===0&&r.dmg===0,one=r=>r.sw===1&&r.dmg===1&&r.miss===0&&r.at[0]>=140&&r.at[0]<330,air=r=>r.sw===1&&r.dmg===0&&r.miss===1;
   ok(none(q.idle)&&none(q.bump)&&none(q.tap)&&q.tapX<.01,mode+': кнопка — скрытых ударов нет: герой не бьёт сам ни стоя рядом, ни упёршись, ни по нажатию на манекен, и к нему не идёт',[q.idle,q.bump,q.tap,q.tapX]);
   ok(one(q.one)&&q.one.p1===true&&q.one.p2===false&&q.one.early===1&&q.one.fr.join()==='4',mode+': кнопка — одно нажатие даёт один удар; нажатие сильно раньше готовности пропадает',q.one);
   ok(q.buf.sw===2&&q.buf.dmg===2&&q.buf.p2===true&&q.buf.t[1]-q.buf.t[0]>=985,mode+': кнопка — нажатие чуть раньше готовности: удар выходит сам и не раньше срока',q.buf);
   ok(q.spam.sw>=3&&q.spam.sw<=4&&q.spam.dmg===q.spam.sw&&q.spam.t.every((t,i,a)=>!i||t-a[i-1]>=985),mode+': кнопка — частые нажатия не ускоряют оружие и не удваивают урон',q.spam);
   ok(air(q.air)&&q.air.fr.join()==='9',mode+': удар в пустоту — замах есть, урона и отклика нет, клинок прошёл свободно (кадр со следом)',q.air);
   ok(one(q.ant)&&q.ant.d0>.22,mode+': ходящий манекен — удар на опережение попадает: в начале замаха цель вне досягаемости, к контакту вошла',q.ant);
   ok(air(q.esc)&&q.esc.d0<.16,mode+': ходящий манекен — цель успела выйти из досягаемости за время замаха: промах',q.esc);
   ok(none(q.cidle)&&one(q.ctap)&&one(q.cjit),mode+': касание — герой сам не бьёт; короткое касание поля ходьбы даёт удар, дрожание пальца ему не мешает',[q.cidle,q.ctap,q.cjit]);
   ok(none(q.cdrag)&&q.cdragX>.25&&none(q.chold),mode+': касание — повёл палец: герой идёт, удара при отпускании нет; долгое касание — тоже не удар',[q.cdrag,q.cdragX,q.chold]);
   ok(air(q.lkMiss)&&q.lkMiss.mt>=140&&q.lkMiss.mt<215&&q.lkUp.mt===undefined&&q.free.mt<70,mode+': фиксация — 0,15 с замаха герой стоит и идёт сам, если палец ведёт; отпустил — стоит; без фиксации идёт сразу',[q.lkMiss.mt,q.lkUp.mt,q.free.mt]);
   ok(one(q.lkHit)&&q.lkHit.mt>=195&&q.lkHit.mt<290,mode+': фиксация при попадании — к 0,15 с прибавляется пауза попадания (0,055 с)',q.lkHit);
   ok(q.a200.sw===1&&q.a200.t[0]>=180&&q.a200.t[0]<330&&q.a0.sw===1&&q.a0.t[0]<70,mode+': автоатака — с паузой бьёт через 0,2 с после остановки, без паузы сразу',[q.a200.t,q.a0.t]);
   ok(none(q.r42)&&q.r37.sw>=2&&q.r37.dmg===q.r37.sw&&q.r37.miss===0,mode+': дальность 1,39 — автоатака начинается там же, где удар достаёт: стоящий герой не промахивается, а с 1,42 не бьёт',[q.r42,q.r37]);
   ok(q.rg0==='1.39'&&air(q.r42m)&&one(q.r42b),mode+': дальность — по умолчанию 1,39; ручной удар с 1,42 клетки: при 1,39 мимо, при 1,45 попал',[q.rg0,q.r42m,q.r42b]);
   ok(one(q.hv1)&&q.hv1.f2.join()==='12,13,14'&&one(q.hv0)&&q.hv0.f2.join()==='5,6,7'&&q.air.f2.join()==='10,11,7',mode+': попадание — клинок упёрся (свои кадры), «насквозь» — прежние; промах — провод со следом',[q.hv1.f2,q.hv0.f2,q.air.f2]);
   ok(q.ghN===5&&q.ghC===5&&none(q.gh),mode+': контуры зелья и четырёх приёмов считают касания и ничего не делают',[q.ghN,q.ghC,q.gh]);
   // касание рядом с полем ходьбы (по самой карте): тоже удар, а не путь к этой клетке
   const pr=await p.evaluate(()=>{document.querySelector('#fpB [data-k=m][data-v=c]').click();const S=__ash.S();S.px=9;S.py=10;S.hx=9.45;S.hy=10.5;const r=document.getElementById('atkB').getBoundingClientRect();return[r.left+46,r.top+46]});
   await p.waitForTimeout(1150);const c0=await p.evaluate(()=>fpDbg().cnt.sw);await p.mouse.click(pr[0]-68,pr[1]-10,{delay:50});await p.waitForTimeout(500);
   const c1=await p.evaluate(()=>{const S=__ash.S(),r=[fpDbg().cnt.sw,S.hx,S.hy];document.querySelector('#fpB [data-k=m][data-v=a]').click();return r});
   ok(c1[0]-c0===1&&Math.abs(c1[1]-9.45)<.01&&Math.abs(c1[2]-10.5)<.01,mode+': касание — нажатие рядом с полем ходьбы тоже удар, герой никуда не идёт',[c0,c1])}
  await p.evaluate(()=>{save();const S=__ash.S();S.hero.lvl=99;save();admOpen();tutMark('zzz')});const B=await snap();
  ok(JSON.stringify(A)===JSON.stringify(B),mode+': во время пробы в памяти телефона ничего не изменилось',Object.keys(B).filter(k=>A[k]!==B[k]));
  if(mode==='лагерь'){ /* живой герой: восемь сторон, шаг на малой скорости и бег на полной, покой после остановки */
   const go=async(vx,vy,k,ms)=>{await p.evaluate(()=>{const S=__ash.S();S.px=10;S.py=14;S.hx=10.5;S.hy=14.5});await p.waitForTimeout(200);const a=await p.evaluate(()=>fpDbg().ph);await p.evaluate(([x,y])=>{const m=__ash.mv();m.x=x;m.y=y},[vx*k,vy*k]);await p.waitForTimeout(ms);
     const d=await p.evaluate(()=>fpDbg());await p.evaluate(()=>{const m=__ash.mv();m.x=m.y=0});return Object.assign(d,{ph0:a})};
   const D=[];for(const[x,y]of[[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7],[0,-1],[.7,-.7]])D.push((await go(x,y,1,330)).d);
   ok(D.join()==='0,1,2,3,4,5,6,7',mode+': герой смотрит в восемь сторон по ходу',D);
   // кнопки: скорость, движение, камера. Скорость меняется только у героя и только здесь
   const pick=(k,v)=>p.evaluate(([k,v])=>document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click(),[k,v]),R=[];
   // скорость — путь за время между двумя кадрами игры; берём середину из многих, чтобы занятая машина не мешала
   const sp=()=>p.evaluate(()=>new Promise(r=>{const S=__ash.S(),L=[];let x=S.hx,t=performance.now(),n=0;const f=()=>{const q=performance.now(),d=(q-t)/1000;if(d>.004&&d<.045)L.push((S.hx-x)/d);x=S.hx;t=q;++n<40&&S.hx<13.5?requestAnimationFrame(f):r(L.sort((a,b)=>a-b)[L.length>>1])};requestAnimationFrame(f)}));
   for(const[v,g]of[['1.6','walk'],['2','wide'],['2.4','run']]){await pick('v',v);await pick('g',g);const f=await go(1,0,1,500);if(OUT)await p.screenshot({path:OUT+'/hero-'+g+'.png'});
    await p.evaluate(()=>{const S=__ash.S(),m=__ash.mv();S.px=7;S.py=14;S.hx=7.5;S.hy=14.5;m.x=1;m.y=0});await p.waitForTimeout(60);const q=await sp();await p.evaluate(()=>{const m=__ash.mv();m.x=m.y=0});
    R.push(f.g==='E'+g&&f.go===1&&f.ph!==f.ph0&&Math.abs(q/v-1)<.1?1:[q,f])}
   ok(R.join()==='1,1,1',mode+': три скорости и три движения включаются кнопками, скорость точная',R);
   // герой виден в каждой стороне и в каждом движении: рисуем его на пустом месте и считаем закрашенные точки
   {const V=[];for(const g of['walk','wide','run']){await pick('g',g);V.push(...await p.evaluate(async g=>{const S=__ash.S(),cv=document.querySelector('#view canvas'),c=cv.getContext('2d'),raf=window.requestAnimationFrame,now=performance.now,q=[];let T=now.call(performance),Q=[];
      window.requestAnimationFrame=f=>(Q.push(f),0);await new Promise(r=>setTimeout(r,60));performance.now=()=>T;const x0=S.hx,y0=S.hy;
      for(let d=0;d<8;d++){let lo=1e9;for(let i=0;i<40;i++){T+=1000/60;S.hx+=Math.cos(d*Math.PI/4)*2/60;S.hy+=Math.sin(d*Math.PI/4)*2/60;c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,300,300);fpHeroDraw(100,150);c.restore();
         const D=c.getImageData(60,80,140,90).data;let n=0;for(let k=3;k<D.length;k+=4)if(D[k]>200)n++;lo=Math.min(lo,n)}q.push([g,d,fpDbg().d,lo])}
      S.hx=x0;S.hy=y0;performance.now=now;window.requestAnimationFrame=raf;Q.forEach(f=>raf(f));return q},g))}
    ok(V.length===24&&V.every(v=>v[1]===v[2]&&v[3]>400),mode+': герой виден во всех восьми сторонах и в каждом кадре трёх движений',V)}
   {const Z=[];for(const g of['walk','wide','run']){await pick('g',g);for(const[x,y,d,k]of[[-1,0,4,'W'],[0,1,2,'S'],[0,-1,6,'N'],[.7,.7,1,'A'],[-.7,.7,3,'B'],[-.7,-.7,5,'C'],[.7,-.7,7,'D']]){const f=await go(x,y,.6,500),e=(k==='D'||k==='N')&&g==='walk'?k+'wide':(g==='run'&&k!=='W'?'':k)+g;await p.waitForTimeout(450);const z=await p.evaluate(()=>fpDbg());
     if(f.g!==e||f.d!==d||f.go!==1||(f.sh!==0&&(d===2||d===6))||z.go!==0||z.d!==d||(z.ph!==.25&&z.ph!==.75))Z.push([e,f,z])}}
    ok(!Z.length,mode+': у каждой из восьми сторон свой широкий шаг; свой бег — вправо и влево; остановка доведена',Z)}
   const w=await go(1,0,.4,500);ok(w.g==='Erun'&&w.go===1&&w.vx>.6&&w.vx<1.4,mode+': движение выбирается рукой и само не переключается',w);
   await p.waitForTimeout(500);const st=await p.evaluate(()=>fpDbg());ok(st.go===0&&st.d===0&&(st.ph===.25||st.ph===.75),mode+': после остановки шаг доведён, стоит и смотрит туда же',st);
   const cam=async()=>p.evaluate(()=>{const c=__ash.cam();return[Math.round(c.camX),Math.round(c.camY)]}),mvx=async x=>{await p.evaluate(x=>{const S=__ash.S();S.px=x;S.py=14;S.hx=x+.5;S.hy=14.5},x);await p.waitForTimeout(900);return cam()};
   await pick('c','fix');const a1=await mvx(7),a2=await mvx(13);await pick('c','hero');const b1=await mvx(7),b2=await mvx(13);
   ok(a1.join()===a2.join()&&b2[0]-b1[0]>150,mode+': камера стоит или идёт за героем',[a1,a2,b1,b2])}
  // клавиатура: по диагонали не быстрее, чем прямо; при ходьбе герой поворачивается влево и вправо. Ошибка жила с 2026-12-16: конец строки попал в комментарий
  {const kv=async keys=>{await p.evaluate(()=>{const S=__ash.S();S.px=10;S.py=14;S.hx=10.5;S.hy=14.5});for(const k of keys)await p.keyboard.down(k);await p.waitForTimeout(80);
     const v=await p.evaluate(()=>new Promise(r=>{const S=__ash.S(),L=[];let x=S.hx,y=S.hy,t=performance.now(),n=0;const f=()=>{const q=performance.now(),d=(q-t)/1000;if(d>.004&&d<.045)L.push(Math.hypot(S.hx-x,S.hy-y)/d);x=S.hx;y=S.hy;t=q;++n<18?requestAnimationFrame(f):r([L.sort((a,b)=>a-b)[L.length>>1],S.face])};requestAnimationFrame(f)}));
     for(const k of keys)await p.keyboard.up(k);await p.waitForTimeout(120);return v};
   const set=await p.evaluate(()=>fpDbg().set.v),a=await kv(['ArrowLeft']),b=await kv(['ArrowRight']),c=await kv(['ArrowLeft','ArrowDown']);
   ok([a,b,c].every(q=>Math.abs(q[0]/set-1)<.12)&&a[1]===-1&&b[1]===1&&c[1]===-1,mode+': с клавиатуры диагональ не быстрее прямой, герой поворачивается по ходу',[set,a,b,c])}
  { /* опыт «сменяемое оружие» (вправо): переключатель грузит лист тел без оружия и слой предмета; «Sword» — прежние листы, как было */
   const q=await p.evaluate(async()=>{const z=t=>new Promise(r=>setTimeout(r,t)),B=(k,v)=>document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click(),R={a0:fpWpn('hy')===null&&fpWpn('atk')===null&&fpWpn('sw')===null};
     for(const w of['b','c']){B('wp',w);fpWpn('hy');fpWpn('atk');fpWpn('sw');await z(350);const h=fpWpn('hy'),a=fpWpn('atk'),s=fpWpn('sw');R[w]=!!(h&&a&&s)&&fpDbg().set.wp===w&&h[0].naturalWidth===88*8&&a[0].naturalWidth===95*15&&h[2].length===4&&h[2][0]>=88&&s[1].naturalWidth===77}
     B('wp','a');await z(60);R.a1=fpWpn('hy')===null&&fpDbg().set.wp==='a';return R});
   ok(q.a0&&q.b&&q.c&&q.a1,mode+': сменяемое оружие — листы топора и второго меча грузятся, «Sword» возвращает прежний рисунок',q)}
  { /* настройки длиннее экрана телефона: окно не вылезает за экран и прокручивается, до «Exit» можно долистать (владелец 2026-12-26: «не могу прокрутить вниз настройки, окно статично») */
   await p.setViewportSize({width:375,height:620});await p.waitForTimeout(150);
   const q=await p.evaluate(()=>{const e=document.querySelector('#fpB');if(!e.classList.contains('op'))e.querySelector('[data-l=o]').click();const v=document.querySelector('#view').getBoundingClientRect(),r=e.getBoundingClientRect(),x=e.querySelector('[data-l=x]');
     const R={fit:r.bottom<=v.bottom+1&&r.top>=v.top-1,long:e.scrollHeight>e.clientHeight+20,oy:getComputedStyle(e).overflowY,ta:getComputedStyle(e).touchAction};e.scrollTop=e.scrollHeight;const xr=x.getBoundingClientRect();R.exit=e.scrollTop>20&&xr.bottom<=r.bottom+1&&xr.top>=r.top;e.scrollTop=0;e.querySelector('[data-l=o]').click();R.closed=!e.classList.contains('op');return R});
   ok(q.fit&&q.long&&q.oy==='auto'&&q.ta==='pan-y'&&q.exit&&q.closed,mode+': настройки на маленьком экране не вылезают за край и прокручиваются до «Exit»',q);
   await p.setViewportSize({width:430,height:860});await p.waitForTimeout(150)}
  { /* боевая стойка (вид): включается не сразу, а через 0,25 с стояния у врага; короткая остановка её не вызывает */
   const q=await p.evaluate(async()=>{const S=__ash.S(),mv=__ash.mv(),z=t=>new Promise(r=>setTimeout(r,t)),B=(k,v)=>document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click(),h0=fpDbg().set.hb,na=window.__noAuto;window.__noAuto=1;B('hb','d');
     S.hx=8.3;S.hy=10.5;S.px=8;S.py=10;await z(300);mv.x=1;mv.y=0;await z(160);mv.x=0;let t0=0,ts=0,early=0;const T=performance.now();
     while(performance.now()-T<1500){await z(12);const d=fpDbg(),n=performance.now();if(!t0&&!d.go)t0=n;if(t0&&/^st:/.test(d.hb||'')){ts=n-t0;break}}
     mv.x=1;await z(120);mv.x=0;const T2=performance.now();while(performance.now()-T2<150){await z(12);if(/^st:/.test(fpDbg().hb||''))early++} /* шагнул и встал на 0,15 с — стойки быть не должно */
     const r={d:fpDbg().d,ts:Math.round(ts),early,x:S.hx};B('hb',h0);window.__noAuto=na;S.hx=10.5;S.hy=11.5;S.px=10;S.py=11;await z(200);return r});
   ok(q.d===0&&q.ts>=200&&q.ts<=600&&q.early===0,mode+': боевая стойка — через 0,25 с стояния у врага, на короткой остановке не мелькает',q)}
  // манекен не держит героя, а такой же настоящий враг держит
  {const g=await p.evaluate(()=>{const S=__ash.S(),W=__ash.WH()[0],m=S.obj[10*W+10].m,a=m.agg;S.px=10;S.py=11;S.hx=10.5;S.hy=11.5;m.agg=1;const d=grabK(false);m.dummy=0;const r=grabK(false);m.dummy=1;m.agg=a;return[d,r]});
   ok(g[0]===1&&g[1]<1,mode+': манекен не держит, настоящий враг держит',g)}
  { /* «Герой Б» (опыт): переключатель рисует кадры PixelLab только вправо, наш герой цел; показ движения сам включает Б и сам кончается */
   const C=(k,v)=>p.evaluate(([k,v])=>document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click(),[k,v]);
   await p.evaluate(()=>{window.__noAuto=1;const S=__ash.S();S.hx=6.5;S.hy=12.5;S.px=6;S.py=12});await p.waitForTimeout(1300); /* прочь от врага из прошлой проверки: удар поворачивает героя к цели */
   await C('hb','b');await p.waitForTimeout(400);const b1=await p.evaluate(()=>{const d=fpDbg();return{d:d.d,hb:d.hb,set:d.set.hb}});
   await C('hb','a');await p.waitForTimeout(300);const b2=await p.evaluate(()=>fpDbg().hb);
   await C('dm','hurt');await p.waitForTimeout(500);const b3=await p.evaluate(()=>{const d=fpDbg();return{d:d.d,hb:d.hb,set:d.set.hb}});await p.waitForTimeout(1300);const b4=await p.evaluate(()=>fpDbg().set.dm);await C('hb','a');
   ok(b1.set==='b'&&b1.d===0&&/^idle:\d$/.test(b1.hb)&&b2===''&&b3.set==='h'&&b3.d===0&&/^hurt:\d$/.test(b3.hb)&&b4==='',mode+': «Герой Б» включается и выключается, показ движения кончается сам',[b1,b2,b3,b4])}
  { /* правая сторона (владелец 2026-12-25: «Правую сторону принимаю за визуальную основу»; 2026-12-26: «А защитная стойка, щиты и так далее»): новая стойка, удар из неё, щит и оружие слоями */
   const q=await p.evaluate(async()=>{const S=__ash.S(),mv=__ash.mv(),z=t=>new Promise(r=>setTimeout(r,t)),B=(k,v)=>document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click(),{N,HY:FP_HY}=fpNsDbg(),R={},na=window.__noAuto,D=()=>fpDbg();
     const watch=async ms=>{const T=performance.now(),L=[];while(performance.now()-T<ms){await z(8);const d=D(),h=(d.hb||'A:'+d.g)+(d.nsh?'+sh':'');if(L[L.length-1]!==h)L.push(h)}return L},fr=L=>L.map(x=>+x.split(':')[2]),at=(x,y)=>{S.hx=x+.5;S.hy=y+.5;S.px=x;S.py=y};
     const m0=D().set.m,g0=D().set.g;B('m','a');B('g','walk');B('sd','o');R.on=D().set.ns==='1'&&D().set.sd==='o';window.__noAuto=1;fpNsImg('bs');fpNsImg('so');fpNsImg('was');await z(400);
     // слои те же, что принятые кадры: без щита с нашим мечом покой, шаг и бег — точка в точку прежний гибрид
     {const im=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s}),[hy,bn,wn]=await Promise.all([im(FP_HY.src),im(N.src.bn),im(N.src.wan)]),cv=()=>{const c=document.createElement('canvas');c.width=150;c.height=130;return c.getContext('2d')};let df=0,px=0;
      for(let i=0;i<6;i++){const a=cv(),b=cv(),row=FP_HY.rows.run[0],f=N.rows.run[0]+i;a.drawImage(hy,i*FP_HY.cw,row*FP_HY.ch,FP_HY.cw,FP_HY.ch,70-FP_HY.px,110-FP_HY.py,FP_HY.cw,FP_HY.ch);
        for(const l of[bn,wn])b.drawImage(l,f%N.cols*N.cw,(f/N.cols|0)*N.ch,N.cw,N.ch,70-N.px,110-N.py,N.cw,N.ch);const A=a.getImageData(0,0,150,130).data,C=b.getImageData(0,0,150,130).data;for(let k=0;k<A.length;k+=4){if(A[k+3])px++;if(A[k]!==C[k]||A[k+1]!==C[k+1]||A[k+2]!==C[k+2]||A[k+3]!==C[k+3])df++}}R.same=[df,px]}
     at(7,13);await z(120);mv.x=1;mv.y=0;const w=await watch(500);mv.x=0;await z(350);const id=await watch(700);R.walkx=w.join(' ');R.walk=w.length>=1&&w.every(x=>x==='A:Ewalk+sh')&&S.hx>7.9;R.idle=id.every(x=>x==='A:Ewalk+sh')&&D().go===0; /* шаг и покой — прежний герой 1.2, щит отдельным спрайтом под телом */
     B('g','run');at(7,13);await z(120);mv.x=1;const rn=await watch(450);mv.x=0;B('g','walk');await z(300);R.runx=rn.join(' ');R.run=rn.slice(2).every(x=>/^ns:run:/.test(x))&&fr(rn.slice(2)).every(f=>f>=N.rows.run[0]&&f<N.rows.run[0]+6)&&rn.length>=4;
     // у манекена: вход (два кадра) → стойка; удар из стойки — все девять кадров по порядку, попадание засчитано как раньше; после удара — снова стойка без повторного входа
     at(8,10);S.hx=8.3;await z(300);mv.x=1;await z(160);mv.x=0;const st=await watch(900);R.stx=st.join(' ');R.st=st.includes('ns:in:'+N.in[0])&&st.includes('ns:in:'+N.in[1])&&st[st.length-1]==='ns:st:'+N.st[0][0]&&st.indexOf('ns:in:'+N.in[1])>st.indexOf('ns:in:'+N.in[0]);
     const n0=D().snd;S.hx=9.2;S.px=9;window.__noAuto=0;const ak=await watch(2200),af=ak.filter(x=>/^ns:atk:/.test(x)),H=N.atk.h.flat(),M=N.atk.m.flat();R.hits=D().snd-n0;R.atkx=ak.slice(0,30).join(' ');
     R.atk=af.length>=9&&fr(af).every(f=>H.includes(f)||M.includes(f))&&af.includes('ns:atk:'+N.atk.h[4][0])&&N.atk.h.every(T=>T.some(f=>af.includes('ns:atk:'+f)))&&!ak.slice(ak.findIndex(x=>/^ns:atk:/.test(x))).some(x=>/^ns:in:/.test(x));
     window.__noAuto=1;await z(700);B('sd','r');await z(400);const r1=D().hb;R.round=/^ns:/.test(r1)&&!!fpNsImg('sr')&&fpNsImg('sr').naturalWidth===N.cw*N.cols;B('sd','0');await z(300);R.none=/^ns:/.test(D().hb)&&D().set.ns==='1';at(7,13);await z(100);mv.x=1;await z(300);R.none=R.none&&D().hb===''&&!D().nsh;mv.x=0;await z(300);B('sd','r');
     B('wp','b');fpNsImg('wbs');await z(400);R.axe=!!fpNsImg('wbs');B('wp','a');
     // сторона ВЛЕВО (владелец 2026-12-25: «Переходим к реализации левой стороны…»; 2026-12-26: «левую сторону доделать и уже к врагу»): оружие в правой руке — слой ЗА телом, щит в левой — слой ПОВЕРХ тела
     {const L=N.L,HW=fpNsDbg().HYW;['Lbn','Lbs','Lso','Lsr','Lwan','Lwas','Lao','Lar'].forEach(fpNsImg);await z(400);
      {const im=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s}),[hy,bn,wn]=await Promise.all([im(HW.src),im(N.srcL.bn),im(N.srcL.wan)]),cv=()=>{const c=document.createElement('canvas');c.width=150;c.height=130;return c.getContext('2d')};let df=0,px=0;
       for(let i=0;i<6;i++){const a=cv(),b=cv(),row=HW.rows.run[0],f=L.rows.run[0]+i;a.drawImage(hy,i*HW.cw,row*HW.ch,HW.cw,HW.ch,70-HW.px,110-HW.py,HW.cw,HW.ch);
         for(const l of[wn,bn])b.drawImage(l,f%L.cols*L.cw,(f/L.cols|0)*L.ch,L.cw,L.ch,70-L.px,110-L.py,L.cw,L.ch);const A=a.getImageData(0,0,150,130).data,C=b.getImageData(0,0,150,130).data;for(let k=0;k<A.length;k+=4){if(A[k+3])px++;if(A[k]!==C[k]||A[k+1]!==C[k+1]||A[k+2]!==C[k+2]||A[k+3]!==C[k+3])df++}}R.lsame=[df,px]}
      B('sd','o');at(9,13);await z(120);mv.x=-1;const w=await watch(500);const wd=D().d;mv.x=0;await z(350);const id=await watch(600);R.lwalkx=w.join(' ');R.lwalk=wd===4&&w.includes('A:Wwalk+sh')&&w.slice(w.indexOf('A:Wwalk+sh')).every(x=>x==='A:Wwalk+sh')&&id.every(x=>x==='A:Wwalk+sh')&&D().go===0; /* первые кадры — поворот через соседние стороны */ /* шаг и покой влево — прежний герой 1.2, щит спрайтом поверх тела */
      B('g','run');at(9,13);await z(120);mv.x=-1;const rn=await watch(450);const rd=D().d;mv.x=0;B('g','walk');await z(300);R.lrunx=rn.join(' ');R.lrun=rd===4&&rn.slice(2).every(x=>/^ns:run:/.test(x))&&fr(rn.slice(2)).every(f=>f>=L.rows.run[0]&&f<L.rows.run[0]+6)&&rn.length>=4;
      at(12,10);S.hx=12.7;await z(300);mv.x=-1;await z(160);mv.x=0;const st=await watch(900);R.lstx=st.join(' ');R.lst=D().d===4&&st.includes('ns:in:'+L.in[0])&&st.includes('ns:in:'+L.in[1])&&st[st.length-1]==='ns:st:'+L.st[0][0]&&st.indexOf('ns:in:'+L.in[1])>st.indexOf('ns:in:'+L.in[0]);
      const n0=D().snd;S.hx=11.8;S.px=11;window.__noAuto=0;const ak=await watch(2200),af=ak.filter(x=>/^ns:atk:/.test(x)),H=L.atk.h.flat(),M=L.atk.m.flat();R.lhits=D().snd-n0;R.latkx=ak.slice(0,30).join(' ');const ad=D().d;window.__noAuto=1;await z(700);
      R.latk=ad===4&&af.length>=9&&fr(af).every(f=>H.includes(f)||M.includes(f))&&af.includes('ns:atk:'+L.atk.h[4][0])&&L.atk.h.every(T=>T.some(f=>af.includes('ns:atk:'+f)))&&!ak.slice(ak.findIndex(x=>/^ns:atk:/.test(x))).some(x=>/^ns:in:/.test(x));
      B('sd','r');await z(300);R.lround=/^ns:/.test(D().hb)&&D().d===4&&fpNsImg('Lsr').naturalWidth===L.cw*L.cols;B('sd','0');await z(300);R.lnone=/^ns:/.test(D().hb)&&D().d===4;B('wp','b');fpNsImg('Lwbn');fpNsImg('Lkb');await z(400);R.laxe=!!fpNsImg('Lwbn')&&!!fpNsImg('Lkb')&&/^ns:/.test(D().hb);B('wp','a');
      at(9,13);await z(100);mv.x=-1;await z(300);R.lnone=R.lnone&&D().d===4&&D().hb===''&&!D().nsh;mv.x=0;await z(300);B('sd','r');
      B('ns','0');at(12,10);S.hx=12.7;await z(200);mv.x=-1;await z(160);mv.x=0;await z(700);R.lold=D().d===4&&!/^ns:/.test(D().hb)&&D().set.sd==='0';B('sd','r')} /* «Old» возвращает прежнюю левую сторону */
     at(7,13);await z(100);mv.x=-1;await z(350);const lf=D();mv.x=0;await z(300);R.left=lf.d===4&&lf.hb===''&&lf.nsh===1; /* влево шаг — прежний герой 1.2, щит поверх тела */
     B('sd','r');B('hb','a');const o=D().set;R.off=o.ns==='0'&&o.sd==='0';B('sd','r');R.sdOn=D().set.ns==='1'&&D().set.hb==='d';B('hb','a');B('m',m0);B('g',g0);window.__noAuto=na;at(10,11);await z(200);return R});
   ok(q.on&&q.same[0]===0&&q.same[1]>5000,mode+': новая правая сторона — слои «тело + меч» без щита совпадают с принятыми кадрами бега точка в точку',q.same);
   ok(q.walk&&q.idle&&q.run,mode+': новая правая сторона — шаг и покой прежние (герой 1.2) со щитом-слоем, бег — новые кадры',q);
   ok(q.st,mode+': новая стойка — два кадра входа, потом стойка',q.stx);
   ok(q.atk&&q.hits>=1,mode+': удар из новой стойки — девять кадров по порядку, попадание засчитано, после удара стойка без повторного входа',[q.hits,q.atkx]);
   ok(q.round&&q.none&&q.axe&&q.left&&q.off&&q.sdOn,mode+': щит (нет / Ордена / круглый) и оружие меняются слоями, без щита слой не рисуется; «Hero» возвращает прежнюю сторону, щит включает новую на герое 1.2',q);
   ok(q.lsame[0]===0&&q.lsame[1]>5000,mode+': сторона влево — слои «меч + тело» без щита совпадают с принятыми кадрами бега влево точка в точку',q.lsame);
   ok(q.lwalk&&q.lrun,mode+': сторона влево — шаг и покой прежние (герой 1.2) со щитом поверх тела, бег — новые кадры',[q.lwalkx,q.lrunx]);
   ok(q.lst,mode+': стойка влево — два кадра входа, потом стойка',q.lstx);
   ok(q.latk&&q.lhits>=1,mode+': удар влево из стойки — девять кадров по порядку, попадание засчитано, после удара стойка без повторного входа',[q.lhits,q.latkx]);
   ok(q.lround&&q.lnone&&q.laxe&&q.lold,mode+': влево щит (нет / Ордена / круглый) и оружие меняются слоями; «Old» возвращает прежнюю левую сторону',q)}
  await p.click('#fpB [data-l=o]');await p.click('#fpB [data-l=x]');await p.waitForTimeout(900);
  const e=await p.evaluate(()=>{const S=__ash.S();return{gold:S.home.gold,lvl:S.hero.lvl,mode:S.mode,fl:S.floor,bar:!!document.getElementById('fpB')}});
  ok(e.gold===777&&e.lvl===1&&!e.bar&&(mode==='лагерь'?e.mode==='home':e.mode==='raid'&&e.fl===2),mode+': после «Выйти» — своя игра на том же месте',e);
  if(mode==='лагерь'){ /* кнопка «Проба боя» в лагере; выход возвращает в лагерь мимо заставки */
   const h=await p.evaluate(()=>({ttl:document.getElementById('title').hidden,home:!document.getElementById('home').hidden,btn:!!document.getElementById('fptry')}));
   await p.click('#fptry');await p.waitForTimeout(900);const t=await p.evaluate(()=>({bar:!!document.getElementById('fpB'),dum:__ash.S().obj.filter(o=>o&&o.k==='mon'&&o.m.dummy).length,toast:!document.getElementById('rmsg').hidden}));
   await p.click('#fpB [data-l=o]');await p.click('#fpB [data-l=x]');await p.waitForTimeout(900);const b=await p.evaluate(()=>{const S=__ash.S();return{ttl:document.getElementById('title').hidden,home:!document.getElementById('home').hidden,mode:S.mode,gold:S.home.gold,lvl:S.hero.lvl}});
   ok(h.ttl&&h.home&&h.btn&&t.bar&&t.dum===1&&!t.toast&&b.ttl&&b.home&&b.mode==='home'&&b.gold===777&&b.lvl===1,mode+': «Проба боя» открывается кнопкой в лагере, «Выйти» возвращает в лагерь мимо заставки, игра цела',[h,t,b])}
  ok(!errs.length,mode+': без ошибок',errs);await p.close()}
 await b.close();console.log(bad?'ПРОВАЛЕНО: '+bad:'ВСЁ ХОРОШО');process.exit(bad?1:0)})();
