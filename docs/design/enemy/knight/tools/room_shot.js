// Снимок настоящей комнаты пробы боя с героем (размер экрана большого телефона) — подложка для показа эскизов врага.
// node room_shot.js <каталог> : a.png (герой слева, смотрит вправо), b.png (герой перенесён на 4 клетки вправо — для замера масштаба)
const {chromium}=require('playwright');const O=process.argv[2];
(async()=>{const b=await chromium.launch();const p=await(await b.newContext({viewport:{width:430,height:932},deviceScaleFactor:3})).newPage();const E=[];p.on('pageerror',e=>E.push(e.message));
await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(300);
await p.evaluate(()=>{newRun();document.getElementById('title').hidden=true;['load','dlg'].forEach(i=>document.getElementById(i).hidden=true);admOpen()});await p.click('#adm [data-a=trial]');await p.waitForTimeout(900);
await p.evaluate(()=>document.querySelector('#fpB [data-k=c][data-v=fix]').click());await p.waitForTimeout(500);
const put=(x,y)=>p.evaluate(([x,y])=>{const S=__ash.S();S.hx=x;S.hy=y;S.px=x|0;S.py=y|0},[x,y]);
// герой смотрит вправо (R) или влево (L): короткий шаг, потом точная постановка
for(const [nm,x,y,dx] of [['r1',8.4,9.0,1],['r2',8.4,14.0,1],['l1',12.6,9.0,-1],['l2',12.6,14.0,-1],['r3',10.5,15.6,1]]){
 await put(x-dx*.5,y);await p.evaluate(d=>{__ash.mv().x=d},dx);await p.waitForTimeout(220);await p.evaluate(()=>{__ash.mv().x=0});await p.waitForTimeout(300);await put(x,y);await p.waitForTimeout(1400);
 await p.screenshot({path:O+'/'+nm+'.png'})}
console.log('ошибки',E.length,E.slice(0,2));await b.close()})();
