// кнопка щита и вкладки настроек: снимки и проверка, что тап по щиту не двигает героя
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/vibrate|Audio/.test(m.text()))errs.push(m.text().slice(0,200))});
 const D='SCRATCH/p16/sh/';
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(1200);
 const btn=await p.evaluate(()=>{const r=document.querySelector('#fpGh').children[1].getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2,document.querySelector('#fpGh').children[1].textContent]});
 const pos0=await p.evaluate(()=>{const S=__ash.S();return[S.hx,S.hy]});await p.touchscreen.tap(btn[0],btn[1]);await p.waitForTimeout(700);
 const st=await p.evaluate(()=>{const S=__ash.S(),e=document.querySelector('#fpGh').children[1];return{pos:[S.hx,S.hy],txt:e.textContent,sh:e.style.boxShadow.slice(0,40),bw:+__ash.g3.h.bw.toFixed(2)}});
 console.log('button',btn[2],'| hero before',pos0.map(v=>v.toFixed(2)),'after tap',st.pos.map(v=>v.toFixed(2)),'| shield weight',st.bw,'|',st.sh);
 await p.touchscreen.tap(btn[0],btn[1]);await p.waitForTimeout(250);await p.screenshot({path:D+'ui_a.png',timeout:20000}).catch(e=>console.log('shot fail'));
 await p.click('#fpB > button');for(const t of [2,3]){await p.click('#fpB nav a[data-t="'+t+'"]');await p.waitForTimeout(200);await p.screenshot({path:D+'ui_t'+t+'.png',timeout:20000}).catch(e=>console.log('shot fail'))}
 console.log(errs.join(' | ')||'no errors');await b.close()})();
