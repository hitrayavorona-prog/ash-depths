// Макет поля боя «Разбитый мост»: настоящий рендер игры, поле собрано руками, вода нарисована поверх клеток-стен. Игру не меняет.
const {chromium}=require('playwright');(async()=>{const out=process.argv[2];const b=await chromium.launch();const p=await b.newPage({viewport:{width:402,height:860},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));
const U='file://'+process.cwd()+'/index.html#test';await p.goto(U);await p.evaluate(()=>localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}'));await p.reload();await p.waitForTimeout(400);
await p.evaluate(()=>{newRun();const A=__ash,S=A.S(),h=S.hero;S.home.mf=1;document.getElementById('title').hidden=true;window.__noAuto=1;
 h.weapon=A.makeItem('w',3,1,0,3);h.shield=A.makeItem('s',3,1,0,3);h.armor=A.makeItem('a',3,1,0,3);h.helmet=A.makeItem('h',3,1,0,3);h.potions=3;startRaid();S.dun='crypt';enterFloor(3);const[W,H]=A.WH();
 const x0=6,x1=14,y0=8,y1=20,riv=[13,14,15],br=[9,10,11];window.__w=[];
 for(let i=0;i<W*H;i++){const x=i%W,y=(i/W)|0,inn=x>=x0&&x<=x1&&y>=y0&&y<=y1,r=riv.includes(y)&&!br.includes(x);S.t[i]=inn&&!r?0:1;S.obj[i]=null;S.seen[i]=2;if(inn&&r)window.__w.push(i)}
 for(const[x,y]of[[7,10],[13,11],[7,18],[13,18]])S.t[y*W+x]=1;
 S.px=10;S.py=17;S.hx=10.5;S.hy=17.5;S.torch=100;S.chasers=[];S.ret=[];S.ex=S.ey=S.ox=S.oy=-5;S.mood=0;
 const put=(id,x,y,f)=>{const m=mkMon(A.MON().find(q=>q.id===id),3);if(f)Object.assign(m,f);S.obj[y*W+x]={k:'mon',m}};
 put('dknight',10,14);put('skel',9,12);put('skel',11,11);put('ghoul',12,10);put('ghoul',8,10);h.hp=A.maxHp();hud()});
await p.waitForTimeout(900);
await p.evaluate(()=>{const A=__ash,S=A.S();S.seen.fill(2);const old=document.querySelectorAll('.toast');old.forEach(e=>e.remove());
 const L=window.__w.map(n=>A.cellXY(n)),s=Math.abs(A.cellXY(1)[0]-A.cellXY(0)[0]),c=document.createElement('canvas');c.id='wtr';c.style.cssText='position:fixed;inset:0;pointer-events:none;image-rendering:pixelated;z-index:1';c.width=804;c.height=1720;c.style.width='402px';c.style.height='860px';
 const g=c.getContext('2d');g.scale(2,2);const u=s/12;let q=11;const r=()=>(q=q*16807%2147483647)/2147483647;for(const[x,y]of L){const X=x-s/2,Y=y-s/2;for(let j=0;j<12;j++)for(let i=0;i<12;i++){const k=r(),w=Math.sin((X/u+i)*.35+(Y/u+j)*1.1);g.fillStyle=w>.86?'#3b7480':w>.4?'#1f4650':k>.5?'#16333c':'#193a44';g.fillRect(X+i*u,Y+j*u,u+.3,u+.3)}}
 // край моста — доски перил
 const e=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};const xs=L.map(a=>a[0]),ys=L.map(a=>a[1]),lx=Math.max(...xs.filter(v=>v<201))+s/2,rx=Math.min(...xs.filter(v=>v>201))-s/2,ty=Math.min(...ys)-s/2,by=Math.max(...ys)+s/2;for(const x of[lx,rx-5])for(let y=ty;y<by;y+=14){e(x,y,5,14,'#3a2618');e(x,y,5,2,'#6a4a2e')}
 document.body.appendChild(c);const tw=document.createTreeWalker(document.body,4);let t;while(t=tw.nextNode()){if(/Крипта · р\.3/.test(t.data))t.data='Разбитый мост';if(/Масло ×/.test(t.data)){let e=t.parentElement;e.style.visibility='hidden'}}});
await p.addStyleTag({content:'#rmsg{display:none!important}'});await p.waitForTimeout(200);await p.screenshot({path:out});await b.close()})()
