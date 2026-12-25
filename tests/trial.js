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
   ok(u.hits>=1&&u.st.every(x=>!x)&&u.arc===u.hits&&u.fpc===0&&u.lag.every(x=>x===0)&&u.fr.every(x=>x===-1)&&u.dmg===u.hits,mode+': удар в другие стороны — прежний, без изменений',u)}
  // опыт «урон в миг контакта» (переключатель пробы, включён по умолчанию): попадание вблизи и на пределе, промах при отходе героя в замахе и при отъезде манекена
  {const q=await p.evaluate(async()=>{const S=__ash.S(),FXs=__ash.FX,n=S.obj.findIndex(o=>o&&o.k==='mon'),o=S.obj[n],z=t=>new Promise(r=>setTimeout(r,t)),B=(k,v)=>document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click();
     const def=fpDbg().set.ct==='0'?(B('ct','1'),fpDbg().set.ct):'нет';
     const run=async(x,y,ms,back)=>{S.px=x|0;S.py=y|0;S.hx=x;S.hy=y;await z(1100);const seen=new Set(FXs()),R={hits:0,dmg:0,at:[],mhit:0,fpc:0,arc:0,miss:fpDbg().miss};let hp=o.m.hp,T=0;const t0=performance.now();
       await new Promise(res=>{const f=()=>{const t=performance.now();for(const q of FXs()){if(seen.has(q))continue;seen.add(q);if(q.k==='hsw'){R.hits++;T=q.t0;if(back){S.hx-=back;S.px=S.hx|0}}if(q.k==='mhit')R.mhit++;if(q.k==='fpc')R.fpc++;if(q.k==='arc')R.arc++}
         if(o.m.hp<hp){R.dmg++;R.at.push(Math.round(t-T))}hp=o.m.hp;if(t-t0<ms)requestAnimationFrame(f);else res()};f()});await z(600);R.miss=fpDbg().miss-R.miss;R.end=fpDbg().atk;return R};
     const near=await run(9.45,10.5,2300),far=await run(9.07,10.5,1300),back=await run(9.07,10.5,1300,.7);B('r','1');const rail=await run(9.3,10.5,4400);B('r','1');return{def,near,far,back,rail,r:fpDbg().set.r}});
   const hit=r=>r.hits>=1&&r.dmg===r.hits&&r.mhit===r.hits&&r.fpc===r.hits&&r.miss===0&&r.arc===0&&r.at.every(t=>t>=140&&t<330);
   ok(q.def==='1'&&hit(q.near),mode+': урон в миг контакта — вблизи каждый удар попадает, урон и отклик приходят вместе, не раньше 150 мс',q.near);
   ok(hit(q.far),mode+': урон в миг контакта — на пределе досягаемости стоящая цель не промахивается',q.far);
   ok(q.back.hits===1&&q.back.dmg===0&&q.back.mhit===0&&q.back.fpc===0&&q.back.miss===1,mode+': герой отошёл во время замаха — промах: ни урона, ни отклика, ни паузы',q.back);
   ok(q.rail.hits>=4&&q.rail.miss>=2&&q.rail.dmg>=2&&Math.abs(q.rail.dmg+q.rail.miss-q.rail.hits)<=1&&q.rail.mhit===q.rail.dmg /* удар, начатый у самого конца замера, решается уже после него */&&q.r==='0',mode+': манекен на салазках — каждый второй удар мимо, остальные попадают',q.rail)}
  await p.evaluate(()=>{save();const S=__ash.S();S.hero.lvl=99;save();admOpen();tutMark('zzz')});const B=await snap();
  ok(JSON.stringify(A)===JSON.stringify(B),mode+': во время пробы в памяти телефона ничего не изменилось',Object.keys(B).filter(k=>A[k]!==B[k]));
  if(mode==='лагерь'){ /* живой герой: восемь сторон, шаг на малой скорости и бег на полной, покой после остановки */
   const go=async(vx,vy,k,ms)=>{await p.evaluate(()=>{const S=__ash.S();S.px=10;S.py=14;S.hx=10.5;S.hy=14.5});await p.waitForTimeout(200);const a=await p.evaluate(()=>fpDbg().ph);await p.evaluate(([x,y])=>{const m=__ash.mv();m.x=x;m.y=y},[vx*k,vy*k]);await p.waitForTimeout(ms);
     const d=await p.evaluate(()=>fpDbg());await p.evaluate(()=>{const m=__ash.mv();m.x=m.y=0});return Object.assign(d,{ph0:a})};
   const D=[];for(const[x,y]of[[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7],[0,-1],[.7,-.7]])D.push((await go(x,y,1,330)).d);
   ok(D.join()==='0,1,2,3,4,5,6,7',mode+': герой смотрит в восемь сторон по ходу',D);
   // кнопки: скорость, движение, камера. Скорость меняется только у героя и только здесь
   const pick=(k,v)=>p.click(`#fpB [data-k=${k}][data-v="${v}"]`),R=[];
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
  // манекен не держит героя, а такой же настоящий враг держит
  {const g=await p.evaluate(()=>{const S=__ash.S(),W=__ash.WH()[0],m=S.obj[10*W+10].m,a=m.agg;S.px=10;S.py=11;S.hx=10.5;S.hy=11.5;m.agg=1;const d=grabK(false);m.dummy=0;const r=grabK(false);m.dummy=1;m.agg=a;return[d,r]});
   ok(g[0]===1&&g[1]<1,mode+': манекен не держит, настоящий враг держит',g)}
  await p.click('#fpB [data-l=x]');await p.waitForTimeout(900);
  const e=await p.evaluate(()=>{const S=__ash.S();return{gold:S.home.gold,lvl:S.hero.lvl,mode:S.mode,fl:S.floor,bar:!!document.getElementById('fpB')}});
  ok(e.gold===777&&e.lvl===1&&!e.bar&&(mode==='лагерь'?e.mode==='home':e.mode==='raid'&&e.fl===2),mode+': после «Выйти» — своя игра на том же месте',e);
  ok(!errs.length,mode+': без ошибок',errs);await p.close()}
 await b.close();console.log(bad?'ПРОВАЛЕНО: '+bad:'ВСЁ ХОРОШО');process.exit(bad?1:0)})();
