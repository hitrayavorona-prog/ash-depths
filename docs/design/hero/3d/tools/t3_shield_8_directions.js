// пассивный щит: урон по восьми направлениям относительно взгляда героя, при двух разных разворотах героя в комнате (от камеры не зависит); плюс удар в спину бегущему
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520}})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 const set=L=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},L);
 await set(['ih=0','ie=1','mr=0',...process.argv.slice(2)]);
 for(const face of [0,90,215]){const r=await p.evaluate(face=>{fpDuStart();const S=__ash.S(),g=__ash.g3,out=[];for(let i=0;i<5;i++)g.step(33);const E=g.eRef;
   for(const rel of [0,45,79,81,90,135,180,-135,-90,-45]){S.hx=10.5;S.hy=11.2;S.px=10;S.py=11;S.hero.hp=220;const fa=face*Math.PI/180,a=fa+rel*Math.PI/180;E.x=10.5+Math.cos(a)*1.1;E.y=11.2+Math.sin(a)*1.1;E.st='wind';E.t=440;E.lk=1;E.la=Math.atan2(S.hy-E.y,S.hx-E.x);E.a=E.la;E.g3k='';E.g3hit=0;E.g3bm=9;E.sf=-1;E.g3le=null;
    for(let i=0;i<14&&S.hero.hp===220;i++){g.h.ang=fa;S.hx=10.5;S.hy=11.2;g.step(16)}out.push(rel+'°:'+(220-S.hero.hp));E.st='guard';E.t=0;E.pause=9e9}return out.join('  ')},face);console.log('hero faces '+String(face).padStart(3)+'° | '+r)}
 console.log(errs.join(' | ')||'no errors');await b.close()})();
