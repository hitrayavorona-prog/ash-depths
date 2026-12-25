// Съёмка из настоящей игры («Проба боя»): время идёт шагами по 1/60 с, снимается каждый кадр. node cap.js ten|walk|move
const {chromium}=require('playwright'),fs=require('fs');const SC=process.argv[2];
(async()=>{const O=__dirname+'/c_'+SC;fs.rmSync(O,{recursive:true,force:true});fs.mkdirSync(O);const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:2})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
await p.goto('file://'+(process.env.IDX||'/home/user/ash-depths/index.html')+'#test');await p.waitForTimeout(300);
await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);admOpen()});await p.click('#adm [data-a=trial]');await p.waitForTimeout(900);
await p.evaluate(async SC=>{let q=null;window.requestAnimationFrame=f=>(q=f,0);await new Promise(r=>setTimeout(r,150));let T=performance.now();performance.now=()=>T;
 const S=__ash.S(),FXs=()=>__ash.FX(),m=__ash.mv(),n=S.obj.findIndex(o=>o&&o.k==='mon'),o=S.obj[n],cv=document.querySelector('#view canvas');
 const put=(x,y)=>{S.hx=x;S.hy=y;S.px=x|0;S.py=y|0};
 const c=document.createElement('canvas');c.width=860;c.height=760;const g=c.getContext('2d');
 let tick=0,nAtk=0,nDmg=0,seen=new Set(),hp=o.m.hp,cap='',sub='';const m0=fpDbg().miss;const LOG=[];window.__log=LOG;
 // сценарий — список шагов: каждый шаг возвращает true, когда выполнен
 const goto=(x,y)=>()=>{const dx=x-S.hx,dy=y-S.hy,d=Math.hypot(dx,dy);if(d<.06){m.x=m.y=0;return true}m.x=dx/d;m.y=dy/d;return false};
 const wait=k=>{let t=-1;return()=>{if(t<0)t=tick;return tick-t>=k}};
 const atks=k=>{let a=-1;return()=>{if(a<0)a=nAtk;return nAtk-a>=k}};
 const say=(a,b)=>()=>{cap=a;sub=b||'';return true};
 const push=(x,y,k)=>{let t=-1;return()=>{if(t<0)t=tick;m.x=x;m.y=y;if(tick-t>=k){m.x=m.y=0;return true}return false}};
 const afterAtk=k=>{let a=-1,t=-1;return()=>{if(a<0)a=nAtk;if(nAtk>a&&t<0)t=tick;return t>=0&&tick-t>=k}}; // k шестидесятых после начала следующего удара
 let P;
 const B=(k,v)=>()=>{document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click();return true};
 if(SC==='hit'){put(9.68,10.5);mfAggro(n);P=[say('Попадание вблизи','урон в миг контакта'),atks(3),wait(40),say('Попадание на пределе досягаемости','1,45 клетки до манекена'),goto(9.14,10.5),atks(3),wait(45)]}
 if(SC==='miss'){put(9.07,10.5);mfAggro(n);P=[say('Попадание — для сравнения'),atks(1),say('Промах: герой шагнул назад во время замаха','урона нет, манекен неподвижен'),afterAtk(2),push(-1,0,22),wait(30),say('Возврат к манекену'),goto(9.14,10.5),atks(1),wait(20),B('r','1'),say('Манекен на салазках: каждый второй удар — мимо','отъезжает на клетку во время замаха'),atks(5),wait(50)]}
 if(SC==='old'){put(9.07,10.5);mfAggro(n);P=[B('ct','0'),say('Для сравнения: прежний расчёт (урон сразу)','шаг назад в замахе — удар по воздуху, а урон прошёл'),atks(1),afterAtk(2),push(-1,0,22),wait(30),goto(9.14,10.5),atks(1),afterAtk(2),push(-1,0,22),wait(50)]}
 if(SC==='ten'){put(9.45,10.5);mfAggro(n);P=[say('Десять ударов подряд, без склеек'),atks(10),wait(45)]}
 if(SC==='walk'){put(7.2,12.7);mfAggro(n);P=[say('Подход к манекену'),wait(20),goto(7.2,10.5),goto(9.45,10.5),say('Остановка и атака'),atks(3),wait(30),say('Отход'),goto(7.4,10.5),wait(25),say('Возврат и повторная атака'),goto(9.45,10.5),atks(3),wait(40)]}
 if(SC==='move'){put(9.45,10.5);mfAggro(n);P=[say('Обычный удар'),atks(1),say('Шаг назад во время замаха','джойстик влево через 50 мс после начала удара'),afterAtk(3),push(-1,0,26),say('Возврат к манекену'),goto(9.45,10.5),atks(1),wait(20),say('Шаг назад во время возврата меча','джойстик влево через 270 мс после начала удара'),afterAtk(16),push(-1,0,26),say('Возврат к манекену'),goto(9.45,10.5),atks(2),wait(40)]}
 // проба управления: ручной удар (кнопка), удар в пустоту, ходящий манекен, фиксация замаха
 const press=()=>{fpPress();return true},off=t=>fpRailOff(o.m,t)[0],when=f=>()=>f(performance.now());
 if(SC==='air'){put(8.3,10.5);P=[B('m','b'),say('Ручной удар в пустоту','цель далеко: замах есть, урона нет, клинок прошёл свободно'),wait(30),press,wait(75),press,wait(75),say('Для сравнения: попадание','клинок упёрся в цель — пауза, искра, манекен качнулся'),goto(9.45,10.5),wait(10),press,wait(75),press,wait(60)]}
 if(SC==='walkdummy'){put(9.3,10.5);const lim=1.39-1.2;P=[B('m','b'),B('r','2'),say('Манекен ходит. Удар на опережение','в начале замаха цель ещё далеко — к контакту вошла'),wait(40),when(t=>off(t)>lim+.04&&off(t+150)<lim-.04),press,wait(70),when(t=>off(t)>lim+.04&&off(t+150)<lim-.04),press,wait(70),
   say('Манекен ходит. Цель успела уйти','в начале замаха была рядом — к контакту вышла из досягаемости'),when(t=>off(t)<lim-.04&&off(t+150)>lim+.04),press,wait(70),when(t=>off(t)<lim-.04&&off(t+150)>lim+.04),press,wait(70),
   say('Манекен ходит. Слишком рано','замах начат, когда цель ещё далеко и не успевает'),when(t=>off(t)>1.2&&off(t+150)<off(t)),press,wait(80)]}
 if(SC==='west'){put(8.6,12.5);P=[B('m','b'),B('hb','h'),say('Left sword: Right hand',''),wait(30),goto(6.3,12.5),wait(60),goto(8.6,12.5),wait(40),B('g','run'),goto(6.3,12.5),wait(40),goto(8.6,12.5),wait(30),B('g','wide'),B('ls','n'),say('Left sword: Near hand',''),goto(6.3,12.5),wait(60),goto(8.6,12.5),wait(40),B('g','run'),goto(6.3,12.5),wait(40),goto(8.6,12.5),wait(30),B('g','wide'),B('ls','r')]}
 if(SC==='v1'){put(9,12.5);P=[say('Standard 1.0 — герой А, Walk',''),wait(40),goto(11.5,12.5),wait(30),goto(9,12.5),wait(30),goto(7.2,14),wait(30),goto(7.2,11.5),wait(30),goto(9,13.2),wait(30),goto(11,11.5),wait(30),goto(9,12.5),wait(40)]}
 if(SC==='v11'){put(7.2,10.5);P=[B('hb','c'),B('c','fix'),B('m','b'),say('Standard 1.1','меч отдельным слоем, боевая стойка'),wait(40),goto(7.2,12.8),wait(25),goto(9,12.8),wait(25),goto(7.2,12.8),wait(25),goto(7.2,10.5),wait(25),goto(8.7,10.5),wait(80),press,wait(90),press,wait(90),goto(8.4,9.2),goto(11.9,9.2),goto(11.9,10.5),wait(10),goto(11.3,10.5),wait(80),press,wait(90),press,wait(90),goto(11.9,10.5),wait(20)]}
 if(SC==='v12'){put(9.2,14.2);P=[B('c','fix'),say('Standard 1.2','Walk: вверх-вправо и вниз-влево'),wait(20),goto(10.7,12.7),wait(20),goto(9.2,14.2),wait(20),goto(10.7,12.7),wait(20),goto(9.2,14.2),wait(10),goto(7,13),wait(5),B('g','run'),say('Standard 1.2','Run — как у гибрида'),goto(13,13),wait(15),goto(7,13),wait(20),goto(13,13),wait(20)]}
 if(SC==='swc'||SC==='swc0'){const T=push(-.707,.707,13);put(11.4,12.0);P=[B('c','fix'),say(SC==='swc'?'After':'Before','walk down-left: stand - walk - stop - short taps'),push(-.707,.707,3),wait(120),goto(9.1,14.3),wait(70),push(-.707,.707,13),wait(28),push(-.707,.707,13),wait(28),push(-.707,.707,13),wait(28),push(-.707,.707,13),wait(60)]}
 if(SC==='swc8'||SC==='swc8a'){const D=[[1,0],[-1,0],[.707,.707],[-.707,-.707],[0,1],[0,-1],[-.707,.707],[.707,-.707]];put(10,13.2);P=[B('c','fix'),say('Standard 1.2','walk, 8 directions')];if(SC==='swc8a')P.push(B('ps','1'),B('c','fix'));D.forEach(d=>P.push(push(d[0],d[1],46),wait(22)))}
 if(SC.startsWith('swcw')||SC.startsWith('swcd')){const lab=SC.endsWith('0')?'Before':'After',T=(x,y)=>[push(x,y,13),wait(28)],J=(x,y)=>()=>{put(x,y);return true},w=[-1,0],d=[-.707,.707];
  if(SC.startsWith('swcw')){put(12.6,13.2);P=[B('c','fix'),say(lab,'walk left: stand - walk - stop - short taps'),push(-1,0,3),wait(70),goto(7.9,13.2),wait(50),...T(1,0),...T(-1,0),...T(-1,0),...T(-1,0),wait(30)]}
  else{put(11.6,12.2);P=[B('c','fix'),say(lab,'down-left, then turns: left / down-left / down'),push(d[0],d[1],3),wait(70),goto(9.0,14.8),wait(50),J(11.8,12.6),push(-1,0,40),push(d[0],d[1],40),push(-1,0,40),push(d[0],d[1],40),push(0,1,30),push(d[0],d[1],30),wait(40)]}}
 if(SC.startsWith('std')){const lab=SC.endsWith('0')?'Before':'After';put(7.3,10.5);P=[B('c','fix'),B('m','b'),say(lab,'short stops near the dummy, then a long stop, then strikes'),push(1,0,3),wait(40),push(1,0,16),wait(9),push(1,0,6),wait(9),push(1,0,6),wait(9),push(-1,0,6),wait(9),push(1,0,6),wait(80),press,wait(90),push(-1,0,8),push(1,0,8),wait(5),press,wait(100)]}
 if(SC==='lr'){put(7.2,10.5);P=[B('c','fix'),B('m','b'),say('Standard 1.2 — удар вправо','из стойки'),goto(8.7,10.5),wait(70),press,wait(90),press,wait(90),goto(8.4,9.2),goto(11.9,9.2),goto(11.9,10.5),say('Standard 1.2 — удар влево','правой рукой, из стойки'),goto(11.3,10.5),wait(70),press,wait(90),press,wait(90),B('r','2'),wait(5),B('r','0'),goto(11.9,10.5),wait(20)]}
 if(SC==='herob'){put(7.2,10.5);P=[B('m','b'),B('hb','a'),say('Hero A — наш','широкий шаг и удар, как сейчас в игре'),wait(20),goto(9.45,10.5),wait(15),press,wait(75),press,wait(70),
   ()=>{put(7.2,10.5);return true},B('hb','h'),say('Hybrid — тело PixelLab, меч и удар наши','ходьба №10 (walking-7), дыхание PixelLab'),wait(60),goto(9.45,10.5),wait(15),press,wait(75),press,wait(75),press,wait(70),
   ()=>{put(6.6,10.5);return true},B('g','run'),say('Hybrid — бег PixelLab (6 кадров)',''),wait(20),goto(9.45,10.5),wait(30),B('g','wide'),
   say('Hybrid: боевая стойка',''),B('dm','st'),wait(190),say('Hybrid: получил удар',''),B('dm','hurt'),wait(110),say('Hybrid: смерть',''),B('dm','die'),wait(170),
   ()=>{put(7.2,10.5);return true},B('hb','b'),say('Hero B — PixelLab как есть, для сравнения','меч рисует сервис'),wait(40),goto(9.45,10.5),wait(15),press,wait(75),press,wait(70)]}
 if(SC==='hitcmp'){put(9.45,10.5);P=[B('m','b'),B('hv','0'),say('Попадание: было — «насквозь»','после контакта клинок идёт вниз сквозь манекен'),wait(30),press,wait(75),press,wait(75),press,wait(70),B('hv','1'),say('Попадание: стало — «клинок упёрся»','меч остаётся у линии контакта, чуть отдаёт и возвращается'),wait(20),press,wait(75),press,wait(75),press,wait(70),
   say('Промах — для сравнения','клинок свободно уходит вниз до пола, за ним след'),goto(8.3,10.5),wait(20),press,wait(75),press,wait(75)]}
 if(SC==='lock'){put(9.45,10.5);P=[B('m','b'),say('Замах: свободно','палец ведёт влево сразу после нажатия — герой уходит, удар доигрывается на ходу'),wait(30),press,push(-1,0,24),wait(20),goto(9.45,10.5),wait(50),B('lk','1'),say('Замах: держит 0,15 с','то же нажатие — герой стоит до контакта и уходит сам, палец не отпускали'),wait(20),press,push(-1,0,24),wait(20),goto(9.45,10.5),wait(60),press,push(-1,0,24),wait(40)]}
 let k=0;
 window.__next=()=>{T+=1000/60;tick++;while(k<P.length&&P[k]())k++;const f=q;f(T);
  for(const x of FXs())if(x.k==='hsw'&&!seen.has(x)){seen.add(x);nAtk++;LOG.push({n:nAtk,t:Math.round(x.t0),st:x.st,hx:+S.hx.toFixed(2),mv:!!(m.x||m.y)})}
  if(o.m.hp!==hp){if(o.m.hp<hp)nDmg++;LOG.push({dmg:hp-o.m.hp,t:Math.round(T)});hp=o.m.hp}
  for(const x of FXs())if(x.k==='mhit'&&!seen.has(x)){seen.add(x);LOG.push({mhit:Math.round(x.t0),at:Math.round(T)})}
  const cm=__ash.cam(),d=cv.width/cv.clientWidth,STD=SC.startsWith('std'),W0=SC.startsWith('swc')||STD,OX=STD?6.0:6.6,OY=STD?8.4:9.7,sx=((W0?OX:5.5)*cm.CS-cm.camX)*d,sy=((W0?OY:6.6)*cm.CS-cm.camY)*d;g.fillStyle='#0c0806';g.fillRect(0,0,860,760);g.drawImage(cv,sx,sy,860,680,0,80,860,680);
  g.fillStyle='#17120e';g.fillRect(0,0,860,80);g.font='bold 30px sans-serif';g.fillStyle='#f0c060';g.fillText(cap+(SC==='ten'&&nAtk?' · удар '+Math.min(nAtk,10):''),16,36);g.font='24px sans-serif';g.fillStyle='#d8ccb8';const a=fpDbg().atk;g.fillText(sub||(a>=0?'кадр удара '+(a+1)+(a===4?' · контакт':''):''),16,68);g.textAlign='right';g.fillStyle='#9fe08a';g.fillText('попаданий '+nDmg,844,36);g.fillStyle='#ff9a8a';g.fillText('промахов '+(fpDbg().miss-m0),844,68);g.textAlign='left';
  if(W0)LOG.push(['p',Math.round((S.hx-OX)*cm.CS*d),Math.round((S.hy-OY)*cm.CS*d+80)]);
  return[k>=P.length,c.toDataURL('image/jpeg',.92)]}},SC);
let i=0;for(;i<1500;i++){const[e,u]=await p.evaluate(()=>__next());fs.writeFileSync(`${O}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(u.split(',')[1],'base64'));if(e)break}
const L=await p.evaluate(()=>__log);fs.writeFileSync(O+'.json',JSON.stringify(L));console.log(SC,'кадров',i,E.join('|'));await b.close()})()
