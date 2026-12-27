// Проба 18. Перекрытие бойцов и «три ситуации клинка» по восьми направлениям.
// node ov.js over            — доля дальнего бойца, закрытая ближним (0,9 / 1,2 / 1,73 м), и видны ли его ступни
// node ov.js blade 0,45,...  — по направлениям: на каких дистанциях клинок героя касается тела, только накладывается на силуэт на экране, не достаёт; что засчитала игра
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,120))});
 const MODE=process.argv[2]||'over',DIRS=(process.argv[3]||'0,45,90,135,180,225,270,315').split(',').map(Number),set=process.argv.slice(4);
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(set=>{for(const q of ['ih=1','ie=1','mr=0','m=b',...set]){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}
  const g=__ash.g3;fpDuStart();for(let i=0;i<4;i++)g.step(33);
  const cv=g.R.domElement,W=cv.clientWidth,H=cv.clientHeight,RT=new (g.moon.shadow.map.constructor)(W,H),mat=new (g.h.bl.material.constructor)({color:0xffffff});
  window.__W=W;window.__H=H;
  window.__mask=C=>{const vis=g.sc.children.map(o=>o.visible);g.sc.children.forEach(o=>o.visible=o===C.root);const bg=g.sc.background;g.sc.background=null;g.sc.overrideMaterial=mat;g.R.setRenderTarget(RT);g.R.setClearColor(0,1);g.R.clear();g.R.render(g.sc,g.cam);
    const buf=new Uint8Array(W*H*4);g.R.readRenderTargetPixels(RT,0,0,W,H,buf);g.R.setRenderTarget(null);g.R.setClearColor(0x060507,1);g.sc.overrideMaterial=null;g.sc.background=bg;g.sc.children.forEach((o,i)=>o.visible=vis[i]);
    const m=new Uint8Array(W*H);let n=0;for(let i=0;i<W*H;i++)if(buf[i*4]>128){m[i]=1;n++}return{m,n}};
  window.__at=(M,x,hh,z)=>{const q=g3P(x,z,hh,W,H),px=Math.round(q[0]),py=Math.round(q[1]);if(px<0||py<0||px>=W||py>=H)return 0;return M.m[(H-1-py)*W+px]};
  window.__place=(hx,hy,ex,ey)=>{const S=__ash.S(),E=g.eRef;S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);g.snap=1;const fz=()=>{E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.g3lc=performance.now()+9e9;E.la=E.a=Math.atan2(hy-ey,hx-ex);E.hp=100};window.__fz=fz;for(let i=0;i<6;i++){fz();g.step(33)}fz();g.step(1)}},set);
 const NAME={0:'вправо',45:'вправо-вниз',90:'вниз (враг ближе к камере)',135:'влево-вниз',180:'влево',225:'влево-вверх',270:'вверх (враг дальше)',315:'вправо-вверх'};
 const HX=+(process.env.HX||10.5),HY=+(process.env.HY||12.6);
 if(MODE==='over'){for(const a of DIRS){const row=[];for(const d of [0.9,1.2,1.73]){const r=await p.evaluate(([a,d,HX,HY])=>{const g=__ash.g3,ex=HX+Math.cos(a*Math.PI/180)*d,ey=HY+Math.sin(a*Math.PI/180)*d;__place(HX,HY,ex,ey);
     const MH=__mask(g.h),ME=__mask(g.e);let ov=0;for(let i=0;i<MH.m.length;i++)if(MH.m[i]&&ME.m[i])ov++;const far=ey<HY-.01?'e':ey>HY+.01?'h':'',F=far==='e'?g.e:g.h,N=far==='e'?MH:ME,fn=far==='e'?ME.n:far==='h'?MH.n:Math.min(MH.n,ME.n);
     let feet=0;if(far&&F.cs){const v=F.cs.a;for(const[b]of F.cs.f){b.getWorldPosition(v);if(__at(N,v.x,.03,v.z))feet++}}
     return{far,hid:Math.round(100*ov/fn),feet}},[a,d,HX,HY]);row.push(`${String(d).padEnd(4)} закрыто ${String(r.hid).padStart(2)}%${r.far?` (${r.far==='e'?'врага':'героя'}), ступней скрыто ${r.feet}/2`:''}`)}
   console.log((a+'° '+NAME[a]).padEnd(32)+'| '+row.join(' | '))}}
 else{for(const a of DIRS){const out=[];for(let d=+(process.env.D0||0.9);d<=+(process.env.D1||2.6)+.01;d+=+(process.env.DD||0.1)){const r=await p.evaluate(async([a,d,HX,HY])=>{const g=__ash.g3,ex=HX+Math.cos(a*Math.PI/180)*d,ey=HY+Math.sin(a*Math.PI/180)*d;for(let i=0;i<12;i++){if(window.__fz)__fz();g.step(100)}__place(HX,HY,ex,ey);
     const ME=__mask(g.e);g.log=[];g.sr=null;const hp0=g.eRef.hp;const ok=fpSwing(performance.now());let vis=0,on=0;
     for(let i=0;i<30;i++){g.step(15);const E=g.eRef;E.x=ex;E.y=ey;const sw=g.h.sw3;if(sw&&sw.on&&g.bl){on++;const[b,t]=g.bl;for(let k=0;k<=8;k++){const u=k/8;if(__at(ME,b.x+(t.x-b.x)*u,b.y+(t.y-b.y)*u,b.z+(t.z-b.z)*u)){vis=1;break}}}}
     const L=g.log[g.log.length-1]||{},R=g.sr||{};return{ok:!!ok,hit:g.eRef.hp<hp0||L.why===''||L.why==='hit'?1:0,why:L.why,min:R.min==null?9:+R.min.toFixed(2),vis,on,gap:L.gap}},[a,d,HX,HY]);
    out.push({d:+d.toFixed(1),...r})}
   const rng=f=>{const x=out.filter(f).map(o=>o.d);return x.length?(x[0].toFixed(1)+'–'+x[x.length-1].toFixed(1)+(x.length!==Math.round((x[x.length-1]-x[0])*10)+1?'*':'')):'—'};
   console.log((a+'° '+NAME[a]).padEnd(32)+'| клинок касается тела (≤0,25 м от оси): '+rng(o=>o.min<=.25).padEnd(9)+'| игра засчитала: '+rng(o=>o.hit).padEnd(9)+'| только наложение на экране: '+rng(o=>o.vis&&o.min>.25).padEnd(9)+'| чисто мимо с: '+((out.find(o=>!o.vis&&o.min>.25)||{}).d||'—'));
   if(process.env.ROWS)console.log('   '+out.map(o=>`${o.d}:${o.min}${o.hit?'H':'-'}${o.vis?'v':'.'}${o.why||''}${o.gap!=null?"("+o.gap+")":""}`).join(' '))}}
 console.log(errs.join(' | ')||'no errors');await b.close()})();
