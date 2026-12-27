// п21 в браузере: сценарий → лента событий
const {chromium}=require('playwright'),fs=require('fs');(async()=>{const [,,NAME,SECS]=process.argv;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);await p.addScriptTag({content:fs.readFileSync(__dirname+'/pol.js','utf8').replace('const P=','window.POL=')});
 const r=await p.evaluate(([NAME,SECS])=>{const e=document.querySelector('#fpB [data-k=mr][data-v="0"]');if(e)e.click();const g=__ash.g3,S=__ash.S();g.step(16);fpDuStart();if(NAME==='walls'){const e=document.querySelector('#fpB [data-k=ih][data-v="1"]');if(e)e.click()}const pol=POL[NAME],m={},ev=[],tr=[];let t=0,hpH=220,hpE=100,st='';const hp=()=>+(/hero HP (\d+)/.exec(fpDuStat())||[0,0])[1];
   for(let i=0;i<SECS*60;i++){const D=fpDuDbg();const a=pol({hx:S.hx,hy:S.hy,ex:D.x,ey:D.y,t},i,m);g.mv.x=a.mx;g.mv.y=a.my;if(a.press)fpPress();g.step(1000/60);t+=1000/60;if(i%30===29)tr.push([+S.hx.toFixed(2),+S.hy.toFixed(2),+fpDuDbg().x.toFixed(2),+fpDuDbg().y.toFixed(2)]);const d=fpDuDbg(),h=hp();
     if(d.st!==st){if(d.st==='wind'||d.st==='otv'&&st!=='ent')ev.push([Math.round(t),'E:'+d.st]);st=d.st}
     if(h<hpH){ev.push([Math.round(t),'E>H',hpH-h]);hpH=h}if(d.hp<hpE){ev.push([Math.round(t),'H>E',hpE-d.hp]);hpE=d.hp}if(d.over){ev.push([Math.round(t),'over:'+d.over]);break}}
   const c=fpDuDbg().c;return{tr,ev,hpH,hpE,c:{eh:c.eh,em:c.em,hh:c.hh},pos:[+S.hx.toFixed(2),+S.hy.toFixed(2)]}},[NAME,+SECS]);
 console.log(JSON.stringify(r));if(errs.length)console.error(errs.join('|'));await b.close()})();
