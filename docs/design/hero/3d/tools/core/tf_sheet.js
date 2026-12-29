// Знаки особых ударов Двуручного с игровой камеры (с «я34»): лист «три силы × миги после закрепления направления».
//   node tf_sheet.js <файл.png> <t|v|s> [сторона 0…3=0] [миги, мс после закрепления=0,100,200,300,500,700,850,950] [добавка=v=2] [вырезка, точек экрана=230] [силы=1,2,3]
//   MISS=1 — перед самым ударом герой переставляется вбок (промах: видны следы клинка без вспышки попадания).
//   Строки — #tf=1 (сдержанные), 2 (выразительные), 3 (усиленные); столбцы — миги. Плотность точек 3, как на телефоне владельца.
//   Герой бессмертен, один раз ставится в 2,6 м сбоку от противника (сторона — как в th_sides.js) и стоит: удар сверху ядро делает только по стоящему. В выводе — состояние ядра в каждом кадре.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');(async()=>{const[O,k='t',dir='0',ts='0,100,200,300,500,700,850,950',hash='v=2',sz='230',lv='1,2,3']=process.argv.slice(2),T=ts.split(',').map(Number),LV=lv.split(',');
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}),errs=[],D=fs.mkdtempSync(path.join(os.tmpdir(),'tfsheet-')),rows=[],log=[];
 for(const n of LV){const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:3})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('CON '+m.text().slice(0,160))});
  await p.goto('http://localhost:8377/3d-core.html#test&long&'+hash+'&only='+k+'&tf='+n);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
  const ok=await p.evaluate(([d,k,ms])=>{window.__miss=ms;const c=__c3,g=c.g3,W=c.W,E=W.en[0],H=W.hero,R=g.R,a=d*Math.PI/2+.3;window.__rr=R.render;W.cfg.immortalHero=true;W.cfg.immortalEnemy=true;R.render=()=>{};
    H.x=E.x+Math.cos(a)*2.6;H.y=E.y+Math.sin(a)*2.6;for(let i=0;i<6000;i++){c.step(1000/60);if(E.st==='wind'&&E.lk&&(E.k||'s')===k)return 1}return 0},[+dir,k,process.env.MISS==='1']);
  if(!ok){log.push('сила '+n+': удар не начался');await p.close();continue}
  let t=0;const fs_=[];for(const tm of T){const r=await p.evaluate(([dt])=>{const c=__c3,g=c.g3,W=c.W,E=W.en[0],H=W.hero,R=g.R;R.render=()=>{};for(let x=0;x<dt-1e-6;x+=1000/60){if(window.__miss&&!window.__mv&&E.st==='wind'&&E.t>=c.C3.WIND-(E.k==='t'?E.cf.dashW+20:40)){window.__mv=1;H.x+=Math.cos(E.la+1.57)*2.2;H.y+=Math.sin(E.la+1.57)*2.2}c.step(1000/60)}R.render=__rr;c.step(0);
      const v=g.v.clone().set(E.x*.65+H.x*.35,1.25,E.y*.65+H.y*.35).project(g.cam),el=R.domElement.getBoundingClientRect();return{st:E.st+':'+Math.round(E.t)+(E.hold?'/'+Math.round(E.hold):''),x:el.left+(v.x+1)/2*el.width,y:el.top+(1-v.y)/2*el.height}},[tm-t]);t=tm;
    const S=+sz,fn=path.join(D,n+'_'+tm+'.png');await p.screenshot({path:fn,clip:{x:Math.max(0,Math.min(402-S,r.x-S/2)),y:Math.max(0,Math.min(654-S,r.y-S/2)),width:S,height:S}});fs_.push(fn);log.push(n+'@'+tm+' '+r.st)}
  rows.push(fs_);await p.close()}
 await b.close();if(!rows.length){console.log(log.join(' | '));return}
 const a=['-v','error','-y'];rows.flat().forEach(f=>a.push('-i',f));let i=0;const fl=rows.map((r,j)=>r.map(()=>'['+(i++)+':v]').join('')+'hstack=inputs='+r.length+'[r'+j+']').join(';')+';'+rows.map((r,j)=>'[r'+j+']').join('')+(rows.length>1?'vstack=inputs='+rows.length:'null');
 execFileSync('ffmpeg',[...a,'-filter_complex',fl,O]);console.log(log.join(' | '),'|',errs.join('|')||'без ошибок')})();
