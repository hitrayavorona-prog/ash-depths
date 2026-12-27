// точная траектория клинка: шаг 2 мс вокруг контакта, удар проходит свободно (дальность правила 1,39 — все промахи). node geo2.js "0,1,…"
const {chromium}=require('playwright');const DIRS=(process.argv[2]||'0,1,2,3,4,5,6,7').split(',').map(Number),DS=(process.env.DS||'1.45,1.6,1.7,1.8,1.9,2.1').split(',').map(Number);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:440,height:776},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`).click()}},['q3=l','op=d','m=c','rg=1.39']);
 for(const k of DIRS){const a=k*Math.PI/4;console.log('side',k,'(hero looks '+Math.round(a*180/Math.PI)+'°)');
  for(const D of DS){const hx=10.5-Math.cos(a)*D,hy=10.5-Math.sin(a)*D;
   const r=await p.evaluate(([x,y])=>{const g=__ash.g3,S=__ash.S();S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);g.snap=1;for(let i=0;i<60;i++)g.step(16);const t=performance.now();fpSwing(t);
     const R=document.querySelector('#view').getBoundingClientRect(),P=v=>{const q=g.v1.set(v[0],v[1],v[2]).project(g.cam);return[(q.x+1)/2*R.width,(1-q.y)/2*R.height]};
     const seg3=(p1,q1,p2,q2)=>{const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),d1=sub(q1,p1),d2=sub(q2,p2),r=sub(p1,p2),A=dot(d1,d1),E=dot(d2,d2),F=dot(d2,r),C=dot(d1,r),B=dot(d1,d2),den=A*E-B*B;
       let s=den>1e-9?Math.max(0,Math.min(1,(B*F-C*E)/den)):0,u=(B*s+F)/E;if(u<0){u=0;s=Math.max(0,Math.min(1,-C/A))}else if(u>1){u=1;s=Math.max(0,Math.min(1,(B-C)/A))}
       const c1=p1.map((v,i)=>v+d1[i]*s),c2=p2.map((v,i)=>v+d2[i]*u);return Math.hypot(...sub(c1,c2))};
     let m3=9,at=0,tip=0,th=0,ms=1e9,hw=0,e=0;const step=ms_=>{g.step(ms_);e+=ms_;const B=g.bl;if(!B)return;const b=[B[0].x,B[0].y,B[0].z],tp=[B[1].x,B[1].y,B[1].z];
       const d=seg3(b,tp,[10.5,.45,10.5],[10.5,1.65,10.5]);if(d<m3){m3=d;at=e}const tr=Math.hypot(tp[0]-x,tp[2]-y);if(tr>tip){tip=tr;th=tp[1]}
       const pb=P(b),pt=P(tp),a0=P([10.5,.1,10.5]),a1=P([10.5,1.7,10.5]),s2=seg3([...pb,0],[...pt,0],[...a0,0],[...a1,0]);if(s2<ms)ms=s2;if(!hw){const c=P([10.5,1,10.5]),w=P([10.8,1,10.5]);hw=Math.abs(w[0]-c[0])}};
     for(let i=0;i<5;i++)step(16);for(let i=0;i<90;i++)step(2);for(let i=0;i<6;i++)step(16);return{m3,at,tip,th,ms,hw}},[hx,hy]);
   console.log('  ',D.toFixed(2),'| blade–body axis',r.m3.toFixed(2),'m @'+r.at+' ms → '+(r.m3<=.3?'TOUCHES body (r 0.3)':'air')+' | tip reach',r.tip.toFixed(2),'m h',r.th.toFixed(2),'| on screen: blade–dummy axis',Math.round(r.ms),'px, body half-width',Math.round(r.hw),'px →',r.ms<=r.hw?'LOOKS like a hit':'looks clear')}}
 console.log(errs[0]||'no errors');await b.close()})();
