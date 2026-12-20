const fs=require('fs');let s=fs.readFileSync('/home/user/ash-depths/index.html','utf8');
const rep=(a,b)=>{if(s.split(a).length!==2)throw new Error('нет: '+a.slice(0,60));s=s.replace(a,b)};
// 1) стрелка к выходу наверх — и пока он не найден
rep("if(S.ox>=0&&S.seen[S.oy*W+S.ox])tg.push","if(S.ox>=0)tg.push");
// 2) окно лестницы: прогноз
rep("${S.floor+1>3?Lx(' Глубже 3-го рубежа выход на поверхность есть не на каждом рубеже.'):''}","${S.floor+1>3&&!window.__noOut?'':''}");
rep("<p>Масла в факеле: ${S.torch}.</p>`","<p>Масла в факеле: ${S.torch}.</p>`+(window.__noOut?`<p style=\"color:#ff8a6a;font-weight:700;display:flex;gap:8px;align-items:center;margin-top:6px\"><img src=\"${window.__noOutIco}\" style=\"width:28px;height:28px;image-rendering:pixelated;flex:none\">Ниже выхода наверх нет. Подниматься придётся с рубежа глубже.</p>`:'')");
fs.writeFileSync(__dirname+'/index.html',s);
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+__dirname+'/index.html#test');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1}')});await p.reload();await p.waitForTimeout(400);
// значок: пиксельный луч, перечёркнутый
const ico=await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=14;const g=c.getContext('2d');
 g.fillStyle='#5a4a2a';g.fillRect(4,12,6,2);g.fillStyle='#ffe29a';for(let y=0;y<12;y++){const w=2+Math.floor(y/4);g.globalAlpha=.35+y*.05;g.fillRect(7-w/2|0,y,w,1)}g.globalAlpha=1;
 g.fillStyle='#e2483f';for(let i=0;i<14;i++){g.fillRect(i,13-i,2,1)}return c.toDataURL()});
const setup=async(seed)=>p.evaluate(([ico])=>{window.__noOutIco=ico;newRun();const A=__ash,S=A.S(),[W,H]=A.WH();document.getElementById('title').hidden=true;
 startRaid();S.dun='crypt';let tries=0;
 for(;;){A.enterFloor(6,true);if(S.ox<0){continue}
  const d=bfs(S.t,S.oy*W+S.ox);let best=-1,bn=-1;for(let i=0;i<W*H;i++)if(!S.t[i]&&!S.obj[i]&&d[i]>best&&d[i]<40){best=d[i];bn=i}
  if(best>=22||++tries>30){S.px=bn%W;S.py=(bn/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;break}}
 S.seen.fill(0);S.obj.forEach((q,i)=>{if(q&&q.k==='mon')S.obj[i]=null});
 // «знакомая дорога»: открыть путь на 12 клеток в сторону от выхода
 const d0=bfs(S.t,S.py*W+S.px);for(let i=0;i<W*H;i++)if(d0[i]>=0&&d0[i]<=14&&(i%5===0))reveal(i%W,(i/W)|0);reveal(S.px,S.py);
 S.torch=41;['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);hud();const m=document.querySelector('#rmsg');if(m)m.textContent='';return 1},[ico]);
await setup();await p.waitForTimeout(1200);await p.evaluate(()=>{const m=document.querySelector('#rmsg');if(m)m.style.visibility='hidden'});await p.screenshot({path:'a_arrow.png'});
await p.waitForTimeout(2500);await p.evaluate(()=>{document.querySelector('#rmsg').style.visibility='';hint('По знакомой дороге факел расходуется в четыре раза медленнее.','знакомая дорога бережёт факел')});await p.waitForTimeout(900);await p.screenshot({path:'b_hint.png'});
await p.evaluate(()=>{window.__noOut=1;const S=__ash.S();S.torch=41;askExit()});await p.waitForTimeout(700);await p.screenshot({path:'c_stairs.png'});
await p.evaluate(()=>{document.querySelector('#dlg').hidden=true;dialog('Факел','<p>Каждый шаг по новой клетке — 1 масла. По знакомой дороге факел расходуется в четыре раза медленнее.</p><p>Меньше 30 — свет тускнеет. 0 — тьма, из неё лезут Твари.</p><p class="hint">Масло: в лавке перед вылазкой (+20, до 2) и на рубежах. Жаровня — +35.</p>',[['Понятно']])});await p.waitForTimeout(700);await p.screenshot({path:'d_torch.png'});
const pg=await b.newPage({viewport:{width:1640,height:900}});const im=f=>'data:image/png;base64,'+fs.readFileSync(__dirname+'/'+f).toString('base64');
await pg.setContent(`<body style="margin:0;background:#141014;display:flex;gap:16px;padding:16px;font:600 17px sans-serif;color:#e9dcc0">${[['a_arrow.png','1. Выход наверх далеко — золотая стрелка у края'],['b_hint.png','2. Подсказка один раз'],['c_stairs.png','3. Лестница: «ниже выхода нет»'],['d_torch.png','4. Тап по факелу — правило']].map(([f,t])=>`<div style="width:390px"><div style="height:44px">${t}</div><img src="${im(f)}" style="width:390px;border-radius:14px"></div>`).join('')}</body>`);
await pg.screenshot({path:'/home/user/ash-depths/docs/design/light-exit-mock.png',fullPage:true});await b.close()})();
