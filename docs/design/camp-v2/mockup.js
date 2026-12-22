// Макет лагеря v2 по референсу владельца: настоящая игра + надстройка (игру не меняет)
const {chromium}=require('playwright');const OUT='/home/user/ash-depths/docs/design/camp-v2/';
const CSS=`
#campc,.campsc .lvp{display:none!important}
#mk{display:block;width:100%;image-rendering:pixelated;border-bottom:2px solid #3a2a1a}
.mlv{display:flex;align-items:stretch;margin:10px 0 0;border:2px solid #6a5334;background:#120d0b;box-shadow:inset 0 0 0 1px #2a1d10}
.mlv b{display:flex;align-items:center;padding:0 16px 0 12px;font:800 18px var(--fh);color:#efe4cf;background:#2a1e14;clip-path:polygon(0 0,calc(100% - 9px) 0,100% 50%,calc(100% - 9px) 100%,0 100%);white-space:nowrap}
.mlv i{position:relative;flex:1;margin:7px 9px 7px 6px;height:18px;background:#16121c;border:1px solid #3a2e40}
.mlv u{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(#5f8cf0,#3a63d2)}
.mlv em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 13px var(--fb);font-style:normal;color:#fff;text-shadow:0 1px 0 #000}
.goal{margin:8px 0 10px!important;padding:9px 2px!important;background:none!important;border-top:1px solid #3a2e22;border-bottom:1px solid #3a2e22!important;font-size:16px!important}
.goal .gb{all:unset;color:#f0a040;font:700 16px var(--fb);padding-left:14px;border-left:1px solid #5a4630}
.ready{height:auto!important;margin-bottom:14px!important}
.rord{grid-template-columns:1fr auto!important;padding:8px 12px 10px!important}
.rord small{display:none!important}.rord b{grid-column:1!important}.rord em{grid-column:2;grid-row:1}.rord i{grid-column:1/-1;height:8px!important}
.mlv,.rok,.rord,.gofront,.goout,.tile2{clip-path:polygon(4px 0,calc(100% - 4px) 0,100% 4px,100% calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,0 calc(100% - 4px),0 4px)}
`;
function scene(H){ // рисуется в странице
  const cs=document.querySelector('.campsc'),old=document.getElementById('campc');let c=document.getElementById('mk');
  if(!c){c=document.createElement('canvas');c.id='mk';cs.insertBefore(c,cs.firstChild)}c.style.height=H+'px';
  const cw=c.clientWidth,dp=devicePixelRatio,Wd=Math.round(cw*dp),Hd=Math.round(H*dp);c.width=Wd;c.height=Hd;
  const k=Math.max(1,Math.round(Wd/200)),LW=Math.ceil(Wd/k),LH=Math.ceil(Hd/k),b=document.createElement('canvas');b.width=LW;b.height=LH;const g=b.getContext('2d');
  const F=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},P=(x,y,col)=>F(x,y,1,1,col),rn=i=>{const x=Math.sin(i*127.1+11.7)*43758.5453;return x-Math.floor(x)};
  const gy=Math.round(LH*.58),X=f=>Math.round(LW*f);
  // небо
  ['#0a0a18','#0c0c1c','#0f0e21','#131126','#17142b','#1c1830','#221c34'].forEach((col,i,A)=>F(0,Math.floor(gy*i/A.length),LW,Math.ceil(gy/A.length)+1,col));
  for(let i=0;i<60;i++){const x=Math.floor(rn(i)*LW),y=Math.floor(rn(i+200)*gy*.7);P(x,y,i%7===0?'#cfd3f0':i%3?'#3a3a5c':'#7a7ca8')}
  // дальние горы и лес
  for(let x=0;x<LW;x++){const hh=LH*.2+LH*.09*(Math.sin(x*.045+1)*.6+Math.sin(x*.11+2)*.4),y0=Math.round(gy-hh);F(x,y0,1,gy-y0,'#15152a')}
  for(let i=0;i<26;i++){const x=Math.round(i*LW/25+rn(i+40)*4-2),h=Math.round(LH*(.12+rn(i+60)*.1));for(let j=0;j<h;j++){const w=Math.max(1,Math.round((j/h)*5));F(x-w,gy-h+j,w*2,1,i%2?'#0e1420':'#101826')}}
  // земля
  F(0,gy,LW,LH-gy,'#221a12');
  const fx=X(.385),fy=Math.round(gy+(LH-gy)*.52);
  for(let y=gy;y<LH;y++)for(let x=0;x<LW;x++){const d=Math.hypot((x-fx)/1.9,(y-fy)*1.15),n=rn(x*7+y*131);let col=d<14?'#6a4424':d<24?'#523620':d<36?'#3e2a1a':d<52?'#2e2015':'#1e1710';if(n<.13)col=d<24?'#7a5230':d<52?'#3a2a1c':'#17120c';else if(n>.9)col=d<36?'#3a2616':'#120e0a';P(x,y,col)}
  // трава и камни по краям
  for(let i=0;i<70;i++){const x=Math.floor(rn(i+300)*LW),y=gy+1+Math.floor(rn(i+400)*(LH-gy-2));if(Math.hypot((x-fx)/1.9,(y-fy)*1.15)<26)continue;P(x,y,'#2c3a1c');P(x,y-1,i%2?'#3a4a22':'#24301a');if(i%3===0)P(x+1,y,'#1c2614')}
  const rock=(x,y,w)=>{F(x,y-2,w,3,'#4a4650');F(x+1,y-3,w-2,1,'#625e6a');F(x,y,w,1,'#2a2830');P(x+1,y-2,'#7a7684')};
  rock(X(.07),LH-5,8);rock(X(.22),LH-3,6);rock(X(.63),LH-4,9);rock(X(.92),LH-6,7);rock(X(.52),gy+5,4);
  // знамя
  {const px=X(.075),top=gy-Math.round(LH*.36);F(px,top,2,gy-top+7,'#5a4028');F(px,top,1,gy-top+7,'#7a5a38');F(px-1,top-2,4,2,'#c9a25a');
    for(let j=0;j<17;j++){const w=j<13?11:11-(j-12)*2;F(px+2,top+2+j,w,1,j<1?'#b23a30':'#8e2a24');if(w>2)P(px+1+w,top+2+j,'#5e1a18')}
    F(px+6,top+5,2,8,'#e0c070');F(px+4,top+7,6,2,'#e0c070')}
  // большая палатка с крестом
  {const tx=X(.225),w=58,h=Math.round(LH*.3),top=gy+4-h;
    for(let j=0;j<h;j++){const hw=Math.round(8+(w/2-8)*j/h);F(tx-hw,top+j,hw,1,'#b79a70');F(tx,top+j,hw,1,'#8f7652');P(tx-hw,top+j,'#d6bc8e');P(tx+hw-1,top+j,'#5e4c34')}
    F(tx-8,top-1,16,2,'#d6bc8e');F(tx-1,top-4,2,4,'#5a4028');
    for(let j=0;j<h*.6;j++){const hw=Math.round(2+5*j/(h*.6));F(tx+10-hw,gy+4-Math.round(h*.6)+j,hw*2,1,j>h*.3?'#c8641c':'#3a2414')} // вход с тёплым светом
    F(tx-15,top+Math.round(h*.38),2,9,'#6e2a22');F(tx-18,top+Math.round(h*.38)+3,8,2,'#6e2a22');
    // ящики
    const box=(x,y,s)=>{F(x,y-s,s,s,'#6a4a2a');F(x,y-s,s,1,'#8a6438');F(x,y-1,s,1,'#3a2814');F(x+Math.floor(s/2),y-s,1,s,'#4a3420')};box(tx-34,gy+7,9);box(tx-25,gy+8,7);box(tx-31,gy-2,7)}
  // красная палатка
  {const tx=X(.69),w=40,h=Math.round(LH*.2),top=gy+1-h;for(let j=0;j<h;j++){const hw=Math.round(3+(w/2-3)*j/h);F(tx-hw,top+j,hw,1,'#93352b');F(tx,top+j,hw,1,'#6c231d');P(tx-hw,top+j,'#b84a3c')}
    for(let j=0;j<h*.5;j++){const hw=Math.round(1+3*j/(h*.5));F(tx-3-hw,gy+1-Math.round(h*.5)+j,hw*2,1,j>h*.25?'#b8581a':'#2a1410')}F(tx-1,top-3,2,3,'#5a4028')}
  // кузня: навес, горн с трубой, наковальня
  {const qx=X(.885),bw=28,bh=Math.round(LH*.2),top=gy+3-bh;
    F(qx-bw/2,top,bw,bh,'#5a5258');for(let j=0;j<bh;j+=4)for(let i=0;i<bw;i+=6){F(qx-bw/2+i+(j%8?3:0),top+j,5,3,'#6c646a');P(qx-bw/2+i+(j%8?3:0),top+j,'#8a8288')}
    F(qx-bw/2-1,top-2,bw+2,2,'#7a7278');F(qx+3,top-Math.round(LH*.16),9,Math.round(LH*.16),'#5a5258');F(qx+2,top-Math.round(LH*.16)-2,11,2,'#7a7278');for(let j=2;j<LH*.16;j+=4)F(qx+4+(j%8?3:0),top-Math.round(LH*.16)+j,4,2,'#6c646a');
    const ow=14,oh=Math.round(bh*.55),oy=gy+3-oh;F(qx-ow/2,oy,ow,oh,'#2a0e08');F(qx-ow/2+1,oy-1,ow-2,1,'#2a0e08');['#f8a030','#f07a1c','#d8500f','#a8300a'].forEach((col,i)=>F(qx-ow/2+1,oy+1+i*Math.ceil((oh-2)/4),ow-2,Math.ceil((oh-2)/4),col));
    for(let i=0;i<4;i++)F(qx-ow/2+2+i*3,gy+1,2,2,'#ffd36a');
    // навес
    const ax=qx-bw/2-22;F(ax,top-1,24,2,'#6a4a2a');F(ax,top-1,24,1,'#8a6438');F(ax+2,top+1,2,gy+4-top,'#5a4028');F(ax+12,top+1,1,6,'#3a2a1a');F(ax+11,top+7,3,3,'#8a8288');
    // наковальня
    const nx=ax+13,ny=gy+7;F(nx-5,ny-7,11,3,'#4a4852');F(nx-7,ny-7,3,2,'#5c5a66');F(nx-5,ny-7,11,1,'#8a8896');F(nx-2,ny-4,5,2,'#3a3840');F(nx-4,ny-2,9,2,'#4a4852');
    g.globalCompositeOperation='lighter';for(let r=22;r>4;r-=6){g.fillStyle='rgba(255,120,30,.05)';g.fillRect(qx-r,gy-2,r*2,10)}g.globalCompositeOperation='source-over'}
  // костёр: камни, поленья, пламя, свет
  g.globalCompositeOperation='lighter';[[46,.04],[32,.05],[20,.07]].forEach(([r,a])=>{g.fillStyle=`rgba(255,140,40,${a})`;for(let y=-r*.6;y<=r*.6;y++){const w=r*Math.sqrt(Math.max(0,1-(y/(r*.6))**2));g.fillRect(Math.round(fx-w),Math.round(fy-8+y),Math.round(w*2),1)}});g.globalCompositeOperation='source-over';
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=fx+Math.cos(a)*11,y=fy+Math.sin(a)*3.5;F(x-2,y-1,4,3,'#4a4650');F(x-2,y-1,4,1,'#76727e')}
  F(fx-7,fy-1,14,2,'#4a2a16');F(fx-5,fy-2,10,1,'#6e3e1c');
  [15,14,14,13,12,12,11,10,9,8,7,6,5,5,4,3,3,2,2,1,1].forEach((w,i)=>{const sx=Math.round(Math.sin(i*.9)*1.2);F(Math.round(fx-w/2)+sx,fy-3-i,w,1,i<3?'#e2483f':i<8?'#ff8a2a':i<14?'#ffb83a':'#ffe27a');if(w>6)F(Math.round(fx-w/4)+sx,fy-3-i,Math.round(w/2),1,i<4?'#ff9a3a':i<10?'#ffd36a':'#fff6d0')});
  [[-6,-22],[5,-27],[-2,-33],[8,-18],[-9,-14]].forEach(([dx,dy])=>P(fx+dx,fy+dy,'#ffb83a'));
  const o=c.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(b,0,0,LW*k,LH*k);
  // герой — крупнее, в надетом, с настоящим оружием
  const hs=Math.round(LH*.56),hx=X(.565)-hs/2,hy=fy+5-hs*.92;o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round((hx+hs*.28)*k),Math.round((fy+3)*k),Math.round(hs*.44*k),2*k);
  o.drawImage(sprite('hero',0,hs*k/dp),Math.round(hx*k),Math.round(hy*k),hs*k,hs*k)}
(async()=>{const br=await chromium.launch();
 for(const [nm,w,h,sh,st] of [['big',402,874,232,'ok'],['se',375,667,150,'ok'],['big-warn',402,874,232,'warn']]){
  const p=await(await br.newContext({viewport:{width:w,height:h},deviceScaleFactor:2})).newPage();await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(500);
  const info=await p.evaluate(st=>{newRun();const S=__ash.S(),o=S.home,h=S.hero;h.lvl=10;h.xp=477;o.gold=1085;o.bd={crypt:6};o.food=9;o.potions=2;o.picks=0;o.fireTip=1;
   const it=__ash.makeItem('w',8,2,4);if(st==='ok')h.weapon=it;else o.stash.push(it);
   const m='skel';o.orders=[{k:'kill',id:m,need:7,prog:1,exp:o.raids+3,rw:{g:60,m:{}}}];
   document.getElementById('title').hidden=true;renderHome();document.getElementById('dlg').hidden=true;return m},st).catch(e=>'ERR '+e.message);
  console.log(nm,info);
  await p.addStyleTag({content:CSS});
  await p.evaluate(()=>{const S=__ash.S(),h=S.hero,cs=document.querySelector('.campsc'),nx=+document.querySelector('.lvp em').textContent.split('/')[1];const d=document.createElement('div');d.className='mlv';d.innerHTML=`<b>Ур. ${h.lvl}</b><i><u style="width:${(h.xp/nx*100).toFixed(1)}%"></u><em>${h.xp} / ${nx}</em></i>`;cs.after(d);
   const gb=document.querySelector('.goal .gb');gb.textContent=gb.textContent.replace(/.*?(\d+).*/,'Страж · $1-й')});
  await p.evaluate(`(${scene.toString()})(${sh})`);await p.waitForTimeout(300);await p.evaluate(`(${scene.toString()})(${sh})`);
  await p.screenshot({path:OUT+nm+'.png'});await p.close()}
 await br.close()})();
