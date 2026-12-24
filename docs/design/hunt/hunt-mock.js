// Макет «Охота»: строка разведки на карточке фронта. Игру не меняет: строка вставляется в страницу только для снимка.
const {chromium}=require('playwright');(async()=>{const out=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:402,height:860},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
await p.evaluate(async()=>{const A=__ash,zz=t=>new Promise(f=>setTimeout(f,t));newRun();const S=A.S(),o=S.home;['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);
 o.bd={crypt:6,cave:2};o.best=6;o.food=5;o.gates={crypt:[6]};warMenu();await zz(200);
 const it=A.makeItem('s',3,2,0,3);it.name='Щит мёртвой стражи';
 const c=document.querySelector('#dB .wfc'),r=document.createElement('div');
 r.style.cssText='display:flex;gap:8px;align-items:center;margin:7px 0 2px;padding:6px;border:1px solid #8a6a3a;background:#1c1512';
 r.innerHTML=`<canvas width="96" height="96" style="width:48px;height:48px;flex:none"></canvas><div style="flex:1;min-width:0;font:500 13px/1.3 var(--fb);color:#d8ccb4"><div style="color:#e3b14c;font-weight:700">Разведка: 6-й рубеж</div><b style="color:#f3e6c8">Костяной воевода</b><div>Носит: <span style="color:#c58bff;font-weight:600">Щит мёртвой стражи</span></div></div><canvas width="96" height="96" style="width:46px;height:46px;flex:none;border:2px solid #a060e0;background:#17101c"></canvas>`;
 c.querySelector('.wft').after(r);const[m,i]=r.querySelectorAll('canvas'),g=m.getContext('2d');g.scale(.96,.96);pxMon(g,'dknight','1.0.-1.1.0');itemIcon(i,it);await zz(150)});
await p.screenshot({path:out});await b.close()})()
