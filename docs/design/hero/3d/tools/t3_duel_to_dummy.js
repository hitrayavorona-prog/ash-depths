// как на записи: дуэль в режиме «касание» → победа → переключили на манекен → удары по манекену с юго-запада
const {chromium}=require('playwright');const KV=process.argv.slice(2);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 const set=L=>p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},L);
 const mons=()=>p.evaluate(()=>{const S=__ash.S(),o=[];S.obj.forEach((q,i)=>{if(q&&q.k==='mon')o.push([i,q.m.name||q.m.id,q.m.hp,q.m.duel?'duel':q.m.dummy?'dummy':''])});return JSON.stringify(o)+' fpDu:'+JSON.stringify((d=>d&&{st:d.st,over:d.over,x:d.x,y:d.y})(fpDuDbg()))+' dummy visible:'+__ash.g3.d.root.visible});
 const swings=async(x,y,n)=>{const out=[];for(let k=0;k<n;k++){out.push(await p.evaluate(([x,y])=>{const g=__ash.g3,S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);for(let i=0;i<70;i++)g.step(16);const d0=fpDbg(),t=performance.now();let ok;try{ok=fpSwing(t)}catch(e){ok='ERR '+e.message}let txt='';
   for(let i=0;i<62;i++){g.step(16);const m=g.fx().filter(f=>f.k==='mtxt'&&f.t0>=t-1).map(f=>f.t).join(',');if(m)txt=m}const d1=fpDbg();return(d1.cnt.sw-d0.cnt.sw?'swing':'no swing('+ok+')')+(txt?' DMG'+txt:d1.miss-d0.miss?' miss':' NOTHING')+' face '+Math.round(g.h.ang*180/Math.PI)},[x,y]))}return out.join(' | ')};
 await set(['q3=l','m=c','op=d',...KV]);console.log('start dummy:',await mons());console.log('  SW 1.37:',await swings(9.88,11.72,3));
 await set(['op=i']);await p.evaluate(()=>{window.__noAuto=1;fpDuStart();for(let i=0;i<30;i++)__ash.g3.step(33)});console.log('duel:',await mons());
 await p.evaluate(()=>{const g=__ash.g3;for(let k=0;k<8;k++){g.dmg(40);for(let i=0;i<40;i++)g.step(33)}});console.log('after kill:',await mons());
 await set(['op=d']);await p.evaluate(()=>{for(let i=0;i<30;i++)__ash.g3.step(33)});console.log('switched to dummy:',await mons());
 console.log('  SW 1.37:',await swings(9.88,11.72,4));console.log('  S 1.40:',await swings(10.5,11.9,3));console.log('  E 1.2:',await swings(11.7,10.5,2));
 console.log(errs[0]||'no errors');await b.close()})();
