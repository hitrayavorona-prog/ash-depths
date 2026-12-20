const {chromium}=require('playwright');const O=__dirname;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:393,height:852},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file:///home/user/ash-depths/index.html#test');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(400);
const raid=f=>p.evaluate(([f])=>{newRun();const A=__ash,S=A.S();S.home.mf=1;document.getElementById('title').hidden=true;startRaid();S.dun='crypt';A.enterFloor(f);S.obj.forEach((q,i)=>{if(q&&q.k==='mon')S.obj[i]=null});S.hero.weapon=A.makeItem('w',1,1,0);hud()},[f]);
const clean=()=>p.evaluate(()=>{['#load','#dlg'].forEach(s=>document.querySelector(s).hidden=true);document.querySelector('#rmsg').style.visibility='hidden'});
const shot=n=>p.screenshot({path:O+'/'+n+'.png'});
for(const [n,f,hp,pot,lv] of [['s1',1,1,2,4],['s2',2,.7,1,1],['s3',3,.3,0,1]]){await raid(Math.max(1,f));await p.waitForTimeout(2000);await clean();
  await p.evaluate(([f,hp,pot,lv])=>{const A=__ash,S=A.S(),h=S.hero;h.lvl=lv;h.potions=pot;h.hp=Math.round(A.maxHp()*hp);S.floor=f;S.nxF=f+1;S.nxOut=f===2?0:1;S.bag.food=f===2?1:0;askExit()},[f,hp,pot,lv]);await p.waitForTimeout(400);await shot(n)}
// зелье
await raid(2);await p.waitForTimeout(2000);await clean();
await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero,[W]=A.WH(),me=S.py*W+S.px;let nb=-1;for(const q of[me+1,me-1,me+W,me-W])if(S.t[q]===0&&!S.obj[q]){nb=q;break}
  S.obj[nb]={k:'mon',m:mkMon(A.MON().find(x=>x.id==='skel'),2)};S.chasers=[{n:nb,t:0}];h.potions=2;S.pcdT=0;h.hp=Math.round(A.maxHp()*.15);hud()});
await p.waitForTimeout(900);await shot('p');
await p.evaluate(()=>document.querySelector('#coach .cskip').click());
// приём
await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero;h.hp=A.maxHp();h.mx={sword:A.mxTot(10)};S.tcd={};hud();document.querySelector('#rmsg').style.visibility='';const t=JSON.parse(localStorage.getItem('ashdelve_tut'));delete t.tktip;localStorage.setItem('ashdelve_tut',JSON.stringify(t))});
await p.waitForTimeout(1200);await shot('t');
// дом: раскладка, Интендант, смена оружия
await p.evaluate(()=>{const A=__ash,S=A.S();S.chasers=[];newRun();document.getElementById('title').hidden=true;document.querySelector('#rmsg').style.visibility='hidden';localStorage.setItem('ashdelve_tut','{"qte":1}');ctlPick(()=>{})});await p.waitForTimeout(500);await shot('c');
await p.evaluate(()=>{const S=__ash.S();S.home.raids=1;S.home.potions=0;S.home.food=0;quartermaster()});await p.waitForTimeout(400);await shot('i');
await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero;document.getElementById('dlg').hidden=true;h.weapon=A.makeItem('w',1,1,0);h.mx={sword:A.mxTot(3)};wkAsk(A.makeItem('w',2,2,4),()=>{},null,'В рюкзак')});await p.waitForTimeout(400);await shot('w');
await p.evaluate(()=>{const A=__ash,S=A.S(),h=S.hero;document.getElementById('dlg').hidden=true;h.shield=A.makeItem('s',1,0);const x=A.makeItem('w',2,1,1);x.th=1;wkAsk(x,()=>{},null,'В рюкзак')});await p.waitForTimeout(400);await shot('w2');
await b.close()})();
