// соответствие «видимый клинок ↔ начисление урона»: манекен стоит, герой с восьми сторон на разных расстояниях. node geo.js "0,1,2,3" [k=v…]
const {chromium}=require('playwright');const DIRS=(process.argv[2]||'0,1,2,3,4,5,6,7').split(',').map(Number),KV=process.argv.slice(3),DS=(process.env.DS||'0.7,1,1.3,1.45,1.6,1.7,1.8,1.9,2').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:430,height:860},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','op=d','m=c',...KV]);
 for(const k of DIRS){const a=k*Math.PI/4,row=[];
  for(const D of DS){const hx=10.5-Math.cos(a)*D,hy=10.5-Math.sin(a)*D;
   const r=await p.evaluate(([x,y])=>{const g=__ash.g3,S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);g.snap=1;for(let i=0;i<70;i++)g.step(16);
     const free=fpDuFree(x,y,.3),d0=fpDbg(),t=performance.now();let ok;try{ok=fpSwing(t)}catch(e){ok='ERR '+e.message}let txt='',sr=null,ang=0,tm=0;
     for(let i=0;i<62;i++){g.step(16);const F=g.fx();const m=F.filter(f=>f.k==='mtxt'&&f.t0>=t-1).map(f=>f.t).join(',');if(m&&!txt){txt=m;tm=i*16+16}if(g.sr&&g.sr.t0>=t-1)sr={...g.sr};if(i===9)ang=g.h.ang}
     const d1=fpDbg();return{free,ok,txt,tm,sw:d1.cnt.sw-d0.cnt.sw,ref:d1.cnt.ref-d0.cnt.ref,miss:d1.miss-d0.miss,min:sr?sr.min:null,at:sr?sr.at:null,h:sr?sr.h:null,face:ang*180/Math.PI,aim:Math.atan2(10.5-y,10.5-x)*180/Math.PI}},[hx,hy]);
   row.push({D,...r})}
  console.log('dir',k,'aim',Math.round(row[0].aim)+'°');for(const r of row)console.log('  ',r.D.toFixed(2),r.free?'':'[wall]',r.sw?'swing':'NO SWING '+r.ok,r.txt?'DMG '+r.txt+' @'+r.tm:'no dmg'+(r.miss?' (miss)':''),'| blade–axis min',r.min==null?'—':r.min.toFixed(2)+' m @'+Math.round(r.at)+' ms h '+(+r.h).toFixed(2),'| face',Math.round(r.face)+'°')}
 console.log(errs[0]||'no errors');await b.close()})();
