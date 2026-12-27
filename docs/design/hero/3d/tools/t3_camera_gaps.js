// Проба 21: сравнение камер. Для каждой камеры — зазор на экране между силуэтами бойцов (в метрах масштаба пола) в 8 направлениях на 1,73 м (предел удара с места) и 2,30 м; высота фигуры на экране
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,hasTouch:true,isMobile:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 const cm=process.argv[2]||'b',set=process.argv.slice(3);
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(set=>{for(const q of ['ih=1','ie=1','mr=0','m=b',...set]){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(e)e.click()}
  const g=__ash.g3;fpDuStart();for(let i=0;i<4;i++)g.step(33);
  const cv=g.R.domElement,W=cv.clientWidth,H=cv.clientHeight,RT=new (g.moon.shadow.map.constructor)(W,H),mat=new (g.h.bl.material.constructor)({color:0xffffff});window.__W=W;window.__H=H;
  window.__mask=C=>{const vis=g.sc.children.map(o=>o.visible);g.sc.children.forEach(o=>o.visible=o===C.root);const bg=g.sc.background;g.sc.background=null;g.sc.overrideMaterial=mat;g.R.setRenderTarget(RT);g.R.setClearColor(0,1);g.R.clear();g.R.render(g.sc,g.cam);
    const buf=new Uint8Array(W*H*4);g.R.readRenderTargetPixels(RT,0,0,W,H,buf);g.R.setRenderTarget(null);g.R.setClearColor(0x060507,1);g.sc.overrideMaterial=null;g.sc.background=bg;g.sc.children.forEach((o,i)=>o.visible=vis[i]);
    const m=new Uint8Array(W*H),P=[];let n=0,y0=H,y1=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(buf[i*4]>128){m[i]=1;n++;if(y<y0)y0=y;if(y>y1)y1=y}}
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(m[i]&&!(m[i-1]&&m[i+1]&&m[i-W]&&m[i+W]))P.push(x,y)}return{m,n,P,hh:y1-y0+1}};
  window.__place=(hx,hy,ex,ey)=>{const S=__ash.S(),E=g.eRef;S.hx=hx;S.hy=hy;S.px=Math.floor(hx);S.py=Math.floor(hy);g.snap=1;const fz=()=>{E.x=ex;E.y=ey;E.st='guard';E.t=0;E.pause=9e9;E.g3lc=performance.now()+9e9;E.la=E.a=Math.atan2(hy-ey,hx-ex);E.hp=100};for(let i=0;i<6;i++){fz();g.step(33)}fz();g.step(1)}},['cm='+cm,...set]);
 const HX=10.5,HY=12.0,out={};let hh=0;
 for(const d of [1.73,2.3]){out[d]=[];for(const a of [0,45,90,135,180,225,270,315]){const r=await p.evaluate(([a,d,HX,HY])=>{const g=__ash.g3;__place(HX,HY,HX+Math.cos(a*Math.PI/180)*d,HY+Math.sin(a*Math.PI/180)*d);const A=__mask(g.h),B=__mask(g.e);let ov=0;for(let i=0;i<A.m.length;i++)if(A.m[i]&&B.m[i])ov++;
    let m=1e9;if(!ov)for(let i=0;i<A.P.length;i+=2)for(let j=0;j<B.P.length;j+=2){const dx=A.P[i]-B.P[j],dy=A.P[i+1]-B.P[j+1],q=dx*dx+dy*dy;if(q<m)m=q}return{gap:ov?-ov/Math.min(A.n,B.n):Math.sqrt(m)/(__W/8.4),hh:A.hh/(__W/8.4)}},[a,d,HX,HY]);out[d].push(r.gap);hh=r.hh}}
 const f=v=>v<0?'×'+Math.round(-v*100)+'%':v.toFixed(2);const g17=out[1.73],g23=out[2.3],side=(g17[0]+g17[4])/2;
 console.log(`${cm} | рост на экране ${hh.toFixed(2)} | 1,73 м: ${g17.map(f).join(' ')} | 2,30 м: ${g23.map(f).join(' ')} | сбоку на 1,73: ${side.toFixed(2)}; враг ниже на 2,30: ${f(g23[2])}; враг выше на 2,30: ${f(g23[6])}`);
 if(errs.length)console.log(errs.join(' | '));await b.close()})();
