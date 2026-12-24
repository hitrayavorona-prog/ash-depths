// «Проба боя» (6а): комната открывается из пульта, герой всегда один и тот же, настоящее сохранение не меняется ни на байт.
const {chromium}=require('playwright');const OUT=process.env.OUT||null;
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 for(const mode of['лагерь','вылазка']){
  const p=await(await b.newContext({viewport:{width:430,height:860},deviceScaleFactor:OUT?3:1})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const U='file://'+process.cwd()+'/index.html#test';await p.goto(U);await p.waitForTimeout(400);
  await p.evaluate(m=>{newRun();const S=__ash.S();S.home.gold=777;S.hero.weapon=S.home.stash.shift();if(m==='вылазка'){startRaid();S.dun='crypt';enterFloor(2)}document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);save()},mode);
  const snap=()=>p.evaluate(()=>{const o={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);let v=localStorage.getItem(k);if(/^\{/.test(v)){const j=JSON.parse(v);delete j.ts;v=JSON.stringify(j)}o[k]=v}return o});
  await p.evaluate(()=>admOpen());const A0=await snap();
  await p.click('#adm [data-a=trial]');const A=await snap(); /* вход в пробу сам записывает настоящую игру на эту секунду; дальше — ни байта */
  {const D=Object.keys(A).filter(k=>A0[k]!==A[k]),j=k=>JSON.parse(k),x=D.length?[j(A0[D[0]]),j(A[D[0]])]:null,f=x?Object.keys(x[1]).filter(k=>JSON.stringify(x[0][k])!==JSON.stringify(x[1][k])):[];console.log('    вход записал:',D.join()||'без отличий',f.join());
   ok(D.every(k=>k==='ashdepths_v2')&&!f.some(k=>['hero','home','bag','floor','mode','t'].includes(k)),mode+': при входе герой, лагерь, рюкзак и карта записаны как были',f)}
  await p.waitForTimeout(900);
  const r=await p.evaluate(()=>{const A=__ash,S=A.S(),[W,H]=A.WH(),h=S.hero;return {raid:S.mode,w:h.weapon&&h.weapon.type+(h.weapon.v||0),sh:!!h.shield,lvl:h.lvl,gold:S.home.gold,mons:S.obj.filter(o=>o&&o.k==='mon').length,other:S.obj.filter(o=>o&&o.k!=='mon').length,free:S.t.filter(t=>!t).length,adm:document.getElementById('adm').hidden,btn:!!document.querySelector('#fpB button'),coach:!!document.getElementById('coach')}});
  ok(r.raid==='raid'&&r.w==='w0'&&!r.sh&&r.lvl===10&&r.gold!==777,mode+': герой пробы — свой, с мечом, без щита',r);
  ok(r.mons===1&&r.other===0&&r.free===9*11-2,mode+': в комнате один манекен и две колонны, больше ничего',r);
  ok(r.adm&&r.btn&&!r.coach,mode+': пульт закрыт, есть кнопка «Выйти», подсказок обучения нет',r);
  if(OUT&&mode==='лагерь')await p.screenshot({path:OUT+'/trial-room.png'});
  const hit=await p.evaluate(async()=>{const A=__ash,S=A.S(),[W]=A.WH(),n=S.obj.findIndex(o=>o&&o.k==='mon'),o=S.obj[n],h0=o.m.hp,hp=S.hero.hp;S.px=10;S.py=11;S.hx=10.5;S.hy=11.5;mfAggro(n);await new Promise(r=>setTimeout(r,2600));return{d:h0-o.m.hp,same:S.obj[n]===o,hp:S.hero.hp===hp}});
  ok(hit.d>0&&hit.same&&hit.hp,mode+': герой рядом бьёт манекен сам, манекен стоит и не ранит',hit);
  if(OUT&&mode==='лагерь')await p.screenshot({path:OUT+'/trial-hit.png'});
  await p.evaluate(()=>{save();const S=__ash.S();S.hero.lvl=99;save();admOpen();tutMark('zzz')});const B=await snap();
  ok(JSON.stringify(A)===JSON.stringify(B),mode+': во время пробы в памяти телефона ничего не изменилось',Object.keys(B).filter(k=>A[k]!==B[k]));
  if(mode==='лагерь'){ /* живой герой: восемь сторон, шаг на малой скорости и бег на полной, покой после остановки */
   const go=async(vx,vy,k,ms)=>{await p.evaluate(()=>{const S=__ash.S();S.px=10;S.py=14;S.hx=10.5;S.hy=14.5});await p.waitForTimeout(200);const a=await p.evaluate(()=>fpDbg().ph);await p.evaluate(([x,y])=>{const m=__ash.mv();m.x=x;m.y=y},[vx*k,vy*k]);await p.waitForTimeout(ms);
     const d=await p.evaluate(()=>fpDbg());await p.evaluate(()=>{const m=__ash.mv();m.x=m.y=0});return Object.assign(d,{ph0:a})};
   const D=[];for(const[x,y]of[[1,0],[.7,.7],[0,1],[-.7,.7],[-1,0],[-.7,-.7],[0,-1],[.7,-.7]])D.push((await go(x,y,1,330)).d);
   ok(D.join()==='0,1,2,3,4,5,6,7',mode+': герой смотрит в восемь сторон по ходу',D);
   const f=await go(1,0,1,500),w=await go(1,0,.4,500);if(OUT)await p.screenshot({path:OUT+'/hero.png'});
   ok(f.ok&&f.amt===1&&f.run===1&&f.ph!==f.ph0,mode+': на полной скорости герой бежит, шаги идут',f);ok(w.amt===1&&w.run===0&&w.ph!==w.ph0,mode+': на малой скорости герой идёт шагом',w);
   await p.waitForTimeout(500);const st=await p.evaluate(()=>fpDbg());ok(st.amt===0&&st.d===0,mode+': после остановки стоит, смотрит туда же',st)}
  await p.click('#fpB [data-l=x]');await p.waitForTimeout(900);
  const e=await p.evaluate(()=>{const S=__ash.S();return{gold:S.home.gold,lvl:S.hero.lvl,mode:S.mode,fl:S.floor,bar:!!document.getElementById('fpB')}});
  ok(e.gold===777&&e.lvl===1&&!e.bar&&(mode==='лагерь'?e.mode==='home':e.mode==='raid'&&e.fl===2),mode+': после «Выйти» — своя игра на том же месте',e);
  ok(!errs.length,mode+': без ошибок',errs);await p.close()}
 await b.close();console.log(bad?'ПРОВАЛЕНО: '+bad:'ВСЁ ХОРОШО');process.exit(bad?1:0)})();
