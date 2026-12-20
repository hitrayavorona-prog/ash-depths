const fs=require('fs');const {chromium}=require('playwright');const O=__dirname;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+O+'/index.html#test');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1}')});await p.reload();await p.waitForTimeout(400);
const raid=(f,cb)=>p.evaluate(([f])=>{newRun();const A=__ash,S=A.S(),[W,H]=A.WH();S.home.mf=1;document.getElementById('title').hidden=true;startRaid();S.dun='crypt';A.enterFloor(f);S.obj.forEach((q,i)=>{if(q&&q.k==='mon')S.obj[i]=null});['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);hud()},[f]);
const clean=()=>p.evaluate(()=>{document.querySelector('#load').hidden=true;document.querySelector('#rmsg').style.visibility='hidden'});
/* окно лестницы: прогноз по существующей метке опасности (danger) самого сильного врага следующего рубежа */
const stairs=async(name,setup)=>{await raid(2);await p.waitForTimeout(2200);await clean();await p.evaluate(setup);
  await p.evaluate(()=>{const S=__ash.S(),f=S.floor+1;const L=__X.MON().filter(b=>b.from<=f&&(b.to==null||b.to>=f)&&b.from<999);let worst=null;
    for(const b of L){const m=mkMon(b,f),z=danger(m);if(!worst||z.q<worst.z.q)worst={m,z}}
    const q=worst.z.q,st=q>=__X.DQ[0]?['ok','Ты готов','Враги ниже тебе по силам.']:q>=__X.DQ[1]?['mid','Опасный рубеж','Враги здесь сильнее. Подготовься к тяжёлому бою.']:['bad','Крайне опасный рубеж','Орден советует вернуться в лагерь.'];
    window.__fc=`<div class="lrow fc ${st[0]}"><span><b>${st[1]}</b><br>${st[2]}<br><small>${worst.m.name} — ${worst.z.lv[0]}</small></span></div>`;
    askExit();const bx=document.querySelector('#dB .lbox');bx.insertAdjacentHTML('beforeend',window.__fc);
    const st2=document.createElement('style');st2.textContent='.lrow.fc{align-items:flex-start}.lrow.fc small{color:var(--dim);font-weight:400}.lrow.fc.ok b{color:#9fe0a0}.lrow.fc.mid b{color:#ff9a5a}.lrow.fc.bad b{color:#ff5a4f}';document.head.append(st2)});
  await p.waitForTimeout(600);await p.screenshot({path:O+'/'+name+'.png'})};
await stairs('s1',()=>{const S=__ash.S(),h=S.hero;h.lvl=4;h.hp=__ash.maxHp();h.potions=2;S.floor=1});
await stairs('s2',()=>{const S=__ash.S(),h=S.hero;h.potions=1;h.hp=Math.round(__ash.maxHp()*.7);S.floor=2});
await stairs('s3',()=>{const S=__ash.S(),h=S.hero;h.potions=0;h.hp=Math.round(__ash.maxHp()*.35);S.floor=3});
/* зелье: первый раз мало здоровья в бою */
await raid(2);await p.waitForTimeout(2200);await clean();
await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,[W,H]=A.WH();h.potions=2;h.hp=Math.round(__ash.maxHp()*.22);const n=S.py*W+S.px+1;if(!S.t[n]){S.obj[n]={k:'mon',m:mkMon(__X.MON()[2],2)};S.obj[n].m.spotted=1;S.seen[n]=2}hud();
  const q=document.querySelector('#qpot');q.hidden=false;const r=q.getBoundingClientRect();
  const ov=document.createElement('div');ov.id='coach';ov.style.cssText='position:fixed;inset:0;z-index:90;pointer-events:none';
  ov.innerHTML=`<div style="position:absolute;inset:0;background:radial-gradient(circle at ${r.left+r.width/2}px ${r.top+r.height/2}px,transparent 44px,rgba(0,0,0,.72) 50px)"></div>
  <div style="position:absolute;left:${r.left+r.width/2-44}px;top:${r.top+r.height/2-44}px;width:88px;height:88px;border-radius:50%;border:3px solid #ff5a4f;box-shadow:0 0 18px #ff5a4f"></div>
  <div style="position:absolute;left:24px;right:24px;top:${r.top-170}px;background:#1a120c;border:2px solid #c9a25a;padding:12px 14px;color:#f3e7cf;font:600 17px 'Alegreya Sans',sans-serif;text-align:center">Здоровье на исходе!<br><span style="color:#ffb0a8">Нажми на зелье — бой ждёт.</span></div>
  <div style="position:absolute;left:${r.left+r.width/2-10}px;top:${r.top-62}px;color:#ff5a4f;font-size:30px">▼</div>`;document.body.append(ov)});
await p.waitForTimeout(500);await p.screenshot({path:O+'/p.png'});await p.evaluate(()=>document.getElementById('coach').remove());
/* приём: совет в подходящий момент — приём готов, враг рядом */
await raid(2);await p.waitForTimeout(2200);await clean();
await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,[W,H]=A.WH();h.hp=__ash.maxHp();for(const d of[1,-1,W,-W]){const n=S.py*W+S.px+d;if(!S.t[n]&&!S.obj[n]){S.obj[n]={k:'mon',m:mkMon(__X.MON()[1],2)};S.obj[n].m.spotted=1;S.seen[n]=2;break}}hud();if(typeof techUi==='function')techUi();
  document.querySelector('#rmsg').style.visibility='';rToast('Совет: приём готов — кнопка светится. Нажми её в бою.','hint',9000)});
await p.waitForTimeout(700);await p.screenshot({path:O+'/t.png'});
/* интендант после поражения */
await p.evaluate(()=>{const S=__ash.S();__X.MAPK().forEach(k=>delete S[k]);S.mode='home';showHome();document.querySelector('#rmsg').style.visibility='hidden';
  dialog('Интендант Ордена',`<p class="lhd"><canvas id="npc" width="240" height="240" style="width:96px;height:96px;image-rendering:pixelated"></canvas></p><p style="text-align:center;font-style:italic">«Орден не ошибается в выборе. Твой путь только начался. Возьми припасы и попробуй снова.»</p><div class="lbox"><div class="lrow">${__X.I('potion')}<span>Зелье</span><b>+1</b></div><div class="lrow">${__X.I('food')}<span>Паёк</span><b>+1</b></div></div><p class="lnote">Только новобранцам, в первые 3 вылазки, и только если этого нет.</p>`,[['Спасибо']]);
  const c=document.getElementById('npc');if(c&&typeof portrait==='function')portrait(c,'hero')});
await p.waitForTimeout(600);await p.screenshot({path:O+'/i.png'});
/* смена вида оружия */
await p.evaluate(()=>{dialog('Сменить оружие?',`<p class="lsub">Меч → Посох</p><div class="lbox"><div class="lrow">${pxI('orb')}<span>Владение посохом</span><b>0</b></div><div class="lrow">${pxI('heart')}<span>Владение мечом остаётся</span><b>3</b></div><div class="lrow">${pxI('arrow')}<span>Приёмы сменятся на приёмы посоха</span></div></div><p class="lnote">Посох бьёт издали магией. Вплотную — слабо.</p>`,[['Надеть'],['В рюкзак']])});
await p.waitForTimeout(500);await p.screenshot({path:O+'/w.png'});
await b.close();
const pg=await (await chromium.launch()).newPage({viewport:{width:1640,height:900}});const im=f=>'data:image/png;base64,'+fs.readFileSync(O+'/'+f).toString('base64');
const sheet=async(items,file)=>{await pg.setContent(`<body style="margin:0;background:#141014;display:flex;gap:16px;padding:16px;font:600 17px sans-serif;color:#e9dcc0">${items.map(([f,t])=>`<div style="width:390px"><div style="height:30px">${t}</div><img src="${im(f)}" style="width:390px;border-radius:14px"></div>`).join('')}</body>`);await pg.screenshot({path:file,fullPage:true})};
await sheet([['s1.png','1. Лестница: «Ты готов»'],['s2.png','2. «Опасный рубеж»'],['s3.png','3. «Крайне опасный рубеж»'],['p.png','4. Зелье: один раз, в бою']],'/home/user/ash-depths/docs/design/first-raid-1.png');
await sheet([['t.png','5. Приём: совет, когда враг рядом'],['i.png','6. Интендант после поражения'],['w.png','7. Смена вида оружия']],'/home/user/ash-depths/docs/design/first-raid-2.png');
process.exit(0)})();
