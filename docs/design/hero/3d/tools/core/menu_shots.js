// снимки главного меню (play.html): меню, комната, «как играть» на русском и тайском; проверка перехода в бой. node menu_shots.js <папка>
const {chromium}=require('playwright');(async()=>{const O=process.argv[2];const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const ctx=await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:2}),p=await ctx.newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/play.html');await p.waitForTimeout(600);await p.screenshot({path:O+'/m_1.png'});
 await p.click('#bPlay');await p.screenshot({path:O+'/m_2.png'});await p.click('#opts .opt:nth-child(3)');await p.click('[data-l=th]');await p.screenshot({path:O+'/m_3.png'});
 await p.click('#room [data-back]');await p.screenshot({path:O+'/m_4.png'});await p.click('#bHow');await p.screenshot({path:O+'/m_5.png'});await p.click('[data-l=ru]');await p.screenshot({path:O+'/m_6.png'});
 await p.click('#how [data-back]');await p.click('[data-l=th]');await p.click('#bPlay');await p.click('#bGo');await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(()=>({url:location.pathname+location.hash,en:__c3.W.en.map(e=>e.kind||'обычный').join('+'),top:document.querySelector('#top a').textContent+'→'+document.querySelector('#top a').getAttribute('href'),btn:document.querySelector('#end button').textContent,note:document.getElementById('note').textContent}));
 console.log(JSON.stringify(r));await p.evaluate(()=>{const c=__c3,R=c.g3.R,rr=R.render;R.render=()=>{};for(let i=0;i<200;i++)c.step(1000/60);R.render=rr;c.step(0)});await p.screenshot({path:O+'/m_7.png',timeout:120000});
 console.log(errs.join('|')||'без ошибок');await b.close()})();
