// подсказка новичку: без оружия, а на складе есть простое оружие на выбор
/* ---------- анимация у наковальни ---------- */
function forgeAnim(it,mode,res,done){
  let ov=$('#forge');if(!ov){ov=document.createElement('div');ov.id='forge';ov.innerHTML='<canvas></canvas><div class="fres"></div>';document.body.append(ov)}
  const cv=ov.querySelector('canvas'),fr=ov.querySelector('.fres');fr.innerHTML='';fr.className='fres';ov.hidden=false;
  const W=340,H=300,dpr=Math.min(3,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');
  const cx=W/2,iy=158,isz=84,P={x:cx+128,y:182},L=142,aHit=Math.atan2(128-P.y,cx+8-P.x),aUp=aHit+0.95;
  const mkIc=x=>{const c=document.createElement('canvas');c.width=c.height=168;itemIcon(c,x);return c};
  const ic0=mkIc(it),ic1=res.after?mkIc(res.after):null;
  /* отклик по виду работы (res.fx): ref — перековка, сиреневые искры; tr — черта, золотое кольцо садится на вещь; tm — закалка, вещь раскаляется цветом материала и уходит в пар;
     ins — вставка, один удар и камень садится; fix — починка, трещины сходятся. Длительность не больше прежней, нажатие пропускает. */
  const fx=res.fx||'',FXC=res.col||(fx==='ref'?'#c9a2ff':fx==='fix'?'#e8f0f6':'#ffd36a'),SPC=fx==='ref'?['#e6d0ff','#9a6cf0']:fx==='tm'||fx==='ins'?[FXC,'#fff1e0']:['#ffd36a','#ff8a2a'];
  const HITS=RM?[0.1,0.2,0.3]:fx==='ins'?[0.7,0.7,0.7]:[0.5,0.95,1.4],END=HITS[2];
  const icT=fx==='tm'?(()=>{const c=document.createElement('canvas');c.width=c.height=168;const q=c.getContext('2d');q.drawImage(ic0,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=FXC;q.globalAlpha=.6;q.fillRect(0,0,168,168);return c})():null;
  const parts=[],shards=[],rnd=(a,b)=>a+Math.random()*(b-a);let shake=0,flash=0,hitN=0,last=0,t0=performance.now(),skipped=false,fin=false;
  const cracks=[0,1,2].map(k=>{const pts=[[cx+rnd(-10,10),iy+rnd(-8,8)]];for(let j=0;j<4;j++){const p=pts[pts.length-1],a=k*2.1+rnd(-.5,.5);pts.push([p[0]+Math.cos(a)*rnd(8,14),p[1]+Math.sin(a)*rnd(8,14)])}return pts});
  const mats=mode==='salv'?Object.entries(res.got).map(([k,n],i,a)=>{const c=document.createElement('canvas');c.width=c.height=120;matIcon(c,k);return{k,n,c,x:cx+(i-(a.length-1)/2)*96}}):[];
  const spark=(x,y,n,col)=>{for(let i=0;i<n;i++){const a=rnd(-Math.PI*.95,-Math.PI*.05),v=rnd(120,340);parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:rnd(.35,.7),t:0,c:col||SPC[Math.random()<.5?0:1],k:'s'})}};
  const steam=()=>{for(let i=0;i<18;i++)parts.push({x:cx+rnd(-34,34),y:iy+rnd(-16,24),vx:rnd(-16,16),vy:rnd(-90,-40),l:rnd(.6,1.1),t:0,r:rnd(7,14),k:'m',c:'#e8f0f6'})};
  const smoke=()=>{for(let i=0;i<14;i++)parts.push({x:cx+rnd(-30,30),y:iy+rnd(-10,20),vx:rnd(-20,20),vy:rnd(-60,-25),l:rnd(.9,1.5),t:0,r:rnd(8,16),k:'m'})};
  const shatter=()=>{const n=3,q=168/n;for(let a=0;a<n;a++)for(let b=0;b<n;b++){const dx=(a-1)*rnd(.8,1.2),dy=(b-1.4);shards.push({sx:a*q,sy:b*q,q,x:cx+(a-1)*isz/3,y:iy+(b-1)*isz/3,vx:dx*rnd(90,170),vy:dy*rnd(80,150)-rnd(60,140),r:0,vr:rnd(-7,7),t:0})}};
  const ease=x=>1-Math.pow(1-x,3);
  function hammerAng(t){if(t>END)return aHit+Math.min(1,(t-END)/.35)*0.95;let st=0;for(const h of HITS){if(t<=h){const d=h-st,p=(t-st)/d;return p<.62?aHit+(aUp-aHit)*ease(p/.62):aUp-(aUp-aHit)*Math.pow((p-.62)/.38,2)}st=h}return aHit}
  function anvil(){g.save();g.translate(cx-50*2.3,200-50*2.3);g.scale(2.3,2.3);g.beginPath();g.moveTo(14,50);g.lineTo(80,50);g.quadraticCurveTo(92,50,94,42);g.lineTo(80,62);g.lineTo(66,62);g.lineTo(62,72);g.lineTo(70,86);g.lineTo(30,86);g.lineTo(38,72);g.lineTo(34,62);g.lineTo(24,62);g.quadraticCurveTo(14,60,14,50);g.closePath();g.fillStyle=grad(g,0,50,0,86,'#8d96a3','#30343b');g.fill();g.strokeStyle='#1a1c20';g.lineWidth=1.2;g.stroke();g.fillStyle='rgba(255,255,255,.22)';g.fillRect(20,50,58,1.6);g.restore()}
  function hammer(a,al){g.save();g.globalAlpha=al;g.translate(P.x,P.y);g.rotate(a);g.fillStyle=grad(g,0,-4,0,4,'#8a5a34','#4a2f1a');g.fillRect(0,-4.5,L,9);g.fillStyle='#2a1a0e';for(let x=20;x<60;x+=8)g.fillRect(x,-4.5,2,9);
    g.translate(L,0);g.fillStyle=grad(g,-14,-26,14,26,'#d6dbe3','#4e545e');g.beginPath();g.roundRect(-13,-27,26,54,4);g.fill();g.strokeStyle='#22252b';g.lineWidth=2;g.stroke();g.fillStyle='rgba(255,255,255,.35)';g.fillRect(-10,-24,4,48);g.restore()}
  function itemAt(t,img,al,sc){g.save();g.globalAlpha=al;const s2=isz*(sc||1);g.drawImage(img,cx-s2/2,iy-s2/2,s2,s2);g.restore()}
  function finish(){if(fin)return;fin=true;
    if(mode==='salv'){fr.innerHTML=Lt`<div class="ft">Разобрано</div><div class="fg">${matTxt(res.got)||Lx('Ничего не уцелело')}</div><button class="main">Готово</button>`;fr.classList.add('on');fr.querySelector('button').onclick=e=>{e.stopPropagation();close()}}
    else setTimeout(close,RM?50:450)}
  function close(){ov.hidden=true;ov.onclick=null;cancelAnimationFrame(raf);done&&done()}
  ov.onclick=()=>{if(fin){if(mode==='salv')close();return}t0-=8000;skipped=true};
  let raf;
  function frame(now){const t=(now-t0)/1000,dt=Math.min(.05,last?(now-last)/1000:0);last=now;
    while(hitN<3&&t>=HITS[hitN]){hitN++;shake=hitN===3?10:6;flash=1;if(!skipped)spark(cx+4,iy-30,hitN===3?34:18);
      if(hitN===3){if(mode==='salv')shatter();else if(res.ok){if(fx==='tm')steam();else for(let i=0;i<3;i++)spark(cx,iy,16,fx==='ref'?'#e6d0ff':fx==='ins'?FXC:'#fff1b0')}else smoke()}}
    shake=Math.max(0,shake-dt*40);flash=Math.max(0,flash-dt*6);
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    const bg=g.createRadialGradient(cx,210,10,cx,210,230);bg.addColorStop(0,`rgba(255,120,40,${.28+flash*.25})`);bg.addColorStop(1,'rgba(20,12,10,0)');g.fillStyle=bg;g.fillRect(0,0,W,H);
    g.save();g.translate(rnd(-shake,shake),rnd(-shake,shake));anvil();
    // предмет
    if(mode==='salv'){if(hitN<3){const j=hitN&&t-HITS[hitN-1]<.12?-4:0;g.save();g.translate(0,j);itemAt(t,ic0,1);g.restore()}}
    else{const won=hitN>=3&&res.ok,k=won?Math.min(1,(t-END)/.4):0;
      if(won&&fx==='tr'){const r=150-ease(k)*96;g.save();g.globalAlpha=Math.min(1,k*2);g.strokeStyle='#ffd36a';g.shadowColor='#ffb347';g.shadowBlur=14;g.lineWidth=2+3*k;g.beginPath();g.arc(cx,iy,r,0,7);g.stroke();g.restore()}
      else if(won&&fx==='ins'){const q=Math.min(1,(t-END)/.28),s=22-12*ease(q),y=iy-76*(1-ease(q));g.save();g.globalAlpha=q<1?1:Math.max(0,1-(t-END-.28)/.45);g.translate(cx,y);g.rotate(Math.PI/4);g.fillStyle=FXC;g.strokeStyle='#fff';g.lineWidth=1.5;g.shadowColor=FXC;g.shadowBlur=16;g.fillRect(-s/2,-s/2,s,s);g.strokeRect(-s/2,-s/2,s,s);g.restore();
        if(q>=1){const k2=Math.min(1,(t-END-.28)/.4);g.save();g.globalAlpha=1-k2;g.strokeStyle=FXC;g.lineWidth=4*(1-k2)+1;g.beginPath();g.arc(cx,iy,18+k2*70,0,7);g.stroke();g.restore()}}
      else if(won&&fx!=='tm'){const r=40+k*120;g.save();g.globalAlpha=1-k;g.strokeStyle=FXC;g.lineWidth=6*(1-k)+1;g.beginPath();g.arc(cx,iy,r,0,7);g.stroke();if(fx!=='fix'){g.translate(cx,iy);for(let i=0;i<12;i++){g.rotate(Math.PI/6);g.fillStyle=fx==='ref'?'rgba(201,162,255,.5)':'rgba(255,220,120,.5)';g.beginPath();g.moveTo(-3,0);g.lineTo(0,-r*1.2);g.lineTo(3,0);g.fill()}}g.restore()}
      const img=won?ic1:ic0,sc=won?1+.18*Math.sin(Math.min(1,k)*Math.PI):1;
      if(won){g.save();g.shadowColor=fx?FXC:'#ffb347';g.shadowBlur=30;itemAt(t,img,1,sc);g.restore();if(icT&&k<1)itemAt(t,icT,1-k,sc)}else{g.save();if(hitN>=3&&!res.ok)g.filter='grayscale(.7) brightness(.8)';itemAt(t,img,1);g.restore();if(icT)itemAt(t,icT,Math.min(1,t/END))}}
    // трещины
    if(mode==='salv'?hitN<3:!(hitN>=3&&res.ok)){g.save();g.lineCap='round';for(let k=fx==='fix'?hitN:0;k<(fx==='fix'?3:fx?0:Math.min(hitN,3));k++){ /* починка: трещины есть с начала и сходятся с каждым ударом; у работ с вещью (черта, закалка, вставка, перековка) трещин нет */const c=cracks[k];g.strokeStyle='#120a06';g.lineWidth=3;g.beginPath();c.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.strokeStyle='rgba(255,170,80,.8)';g.lineWidth=1;g.stroke()}g.restore()}
    // осколки
    for(const q of shards){q.t+=dt;q.vy+=520*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.r+=q.vr*dt;const al=Math.max(0,1-q.t/.9);if(!al)continue;g.save();g.globalAlpha=al;g.translate(q.x,q.y);g.rotate(q.r);const s3=isz/3;g.drawImage(ic0,q.sx,q.sy,q.q,q.q,-s3/2,-s3/2,s3,s3);g.restore()}
    // материалы
    if(mode==='salv'&&t>END+.25){const k=Math.min(1,(t-END-.25)/.45);mats.forEach((m,i)=>{const kk=Math.max(0,Math.min(1,k*1.4-i*.2)),bx=cx+(m.x-cx)*ease(kk),by=iy-10-60*Math.sin(kk*Math.PI)*.6-20*kk,sc=kk<1?.4+.8*kk:1+.05*Math.sin(t*5);
      const gl=g.createRadialGradient(bx,by,4,bx,by,46);gl.addColorStop(0,MATN[m.k][1]+'88');gl.addColorStop(1,MATN[m.k][1]+'00');g.fillStyle=gl;g.fillRect(bx-50,by-50,100,100);
      g.drawImage(m.c,bx-34*sc,by-34*sc,68*sc,68*sc);if(kk>=1){g.font='800 18px Alegreya,"Noto Serif Thai",serif';g.textAlign='center';g.fillStyle=MATN[m.k][1];g.fillText('+'+m.n,bx,by+48);g.font='600 12px system-ui,sans-serif';g.fillStyle='#e8dccb';g.fillText(MATN[m.k][0],bx,by+64)}})}
    g.restore();
    // молот
    hammer(hammerAng(t),t>END?Math.max(0,1-(t-END)/.4):1);
    // искры и дым
    for(let i=parts.length-1;i>=0;i--){const q=parts[i];q.t+=dt;if(q.t>q.l){parts.splice(i,1);continue}const a=1-q.t/q.l;
      if(q.k==='s'){q.vy+=700*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;g.strokeStyle=q.c;g.globalAlpha=a;g.lineWidth=2;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.03,q.y-q.vy*.03);g.stroke()}
      else{q.x+=q.vx*dt;q.y+=q.vy*dt;g.globalAlpha=a*.5;g.fillStyle=q.c||'#6a6470';g.beginPath();g.arc(q.x,q.y,q.r*(1+q.t),0,7);g.fill()}}g.globalAlpha=1;
    if(flash){const fg=g.createRadialGradient(cx,iy-20,4,cx,iy-20,140);fg.addColorStop(0,`rgba(255,240,200,${flash*.6})`);fg.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=fg;g.fillRect(0,0,W,H)}
    if(mode!=='salv'&&hitN>=3&&t>END+.1){g.font=(res.txt?'800 21px':'800 26px')+' Alegreya,"Noto Serif Thai",serif';g.textAlign='center';g.fillStyle=res.ok?(fx?FXC:'#ffd36a'):'#ff7a70';g.globalAlpha=Math.min(1,(t-END-.1)/.25);g.fillText(res.ok?(res.txt||'+'+res.after.up):Lx('Неудача'),cx,60,W-16);g.globalAlpha=1}
    const endT=mode==='salv'?END+1.0:END+.9;if(t>=endT)finish();
    if(!ov.hidden)raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame);
}
function floatHome(got){const t=$('#smithMsg');if(t){t.innerHTML=Lx('Получено: ')+matTxt(got);t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash')}}
function smithFx(){const c=$('#dlg .card');if(!c)return;c.classList.remove('forge');void c.offsetWidth;c.classList.add('forge')}
function matIcon(cv,k){const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/100,cv.height/100);const col=MATN[k][1];
  const gl=c.createRadialGradient(50,55,4,50,55,50);gl.addColorStop(0,col+'55');gl.addColorStop(1,col+'00');c.fillStyle=gl;c.fillRect(0,0,100,100);
  if(k==='scale'){[[30,58,14,-.4],[56,48,16,.3],[48,70,13,.9],[70,66,11,-.2]].forEach(([x,y,r,a])=>{c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(-r,0);c.lineTo(-r*.3,-r*.7);c.lineTo(r,-r*.3);c.lineTo(r*.6,r*.6);c.lineTo(-r*.5,r*.6);c.closePath();c.fillStyle=grad(c,-r,-r,r,r,'#d8d2c8','#6e665c');c.fill();c.strokeStyle='#3a342e';c.lineWidth=2;c.stroke();c.restore()})}
  else if(k==='moon'){c.save();c.translate(50,56);c.beginPath();c.moveTo(-34,8);c.lineTo(-22,-14);c.lineTo(30,-14);c.lineTo(36,8);c.closePath();c.fillStyle=grad(c,-34,-14,36,8,'#dbeaff','#4f7fc4');c.fill();c.beginPath();c.moveTo(-34,8);c.lineTo(36,8);c.lineTo(30,18);c.lineTo(-30,18);c.closePath();c.fillStyle='#35598f';c.fill();c.strokeStyle='#1f3558';c.lineWidth=2;c.stroke();c.fillStyle='rgba(255,255,255,.6)';c.fillRect(-18,-10,30,3);c.restore()}
  else if(k==='soul'){c.beginPath();c.moveTo(16,80);c.quadraticCurveTo(50,30,84,80);c.closePath();c.fillStyle=grad(c,0,40,0,80,'#b58ae0','#4a2a6e');c.fill();c.fillStyle='#e9d6ff';[[42,58],[56,52],[50,66],[64,70],[36,72]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,2.2,0,7);c.fill()});
    c.strokeStyle='rgba(220,190,255,.7)';c.lineWidth=2.5;c.beginPath();c.moveTo(50,46);c.bezierCurveTo(40,36,60,28,48,16);c.stroke()}
  else if(k==='ore'){c.beginPath();c.moveTo(18,70);c.lineTo(26,40);c.lineTo(46,26);c.lineTo(70,32);c.lineTo(84,56);c.lineTo(72,80);c.lineTo(34,84);c.closePath();c.fillStyle=grad(c,18,26,84,84,'#5a5f66','#22262b');c.fill();c.strokeStyle='#111418';c.lineWidth=2.5;c.stroke();
    [[34,50,44,40,52,48],[56,58,66,46,72,60],[40,70,50,62,56,74]].forEach(([a,b,x,y,e,f])=>{c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.lineTo(e,f);c.closePath();c.fillStyle=grad(c,a,y,e,f,'#c8fff0','#2fa98a');c.fill()});c.fillStyle='rgba(255,255,255,.35)';c.fillRect(30,38,10,3)}
  else if(k==='wax'){c.beginPath();c.moveTo(30,84);c.lineTo(30,44);c.quadraticCurveTo(50,34,70,44);c.lineTo(70,84);c.closePath();c.fillStyle=grad(c,30,40,70,84,'#f6ecd0','#a8946a');c.fill();c.strokeStyle='#4a3e28';c.lineWidth=2.5;c.stroke();
    c.fillStyle='#f6ecd0';[[36,50,5,16],[60,48,5,22]].forEach(([x,y,w,h])=>{c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w,y+h);c.quadraticCurveTo(x+w/2,y+h+7,x,y+h);c.closePath();c.fill();c.stroke()});
    c.fillStyle='#6b665e';c.beginPath();c.ellipse(50,43,16,5,0,0,7);c.fill();c.strokeStyle='#2a2622';c.lineWidth=3;c.beginPath();c.moveTo(50,42);c.lineTo(50,28);c.stroke();c.fillStyle='#ff9a3d';c.beginPath();c.arc(50,25,4,0,7);c.fill()}
  else if(k==='tear'){c.beginPath();c.moveTo(50,12);c.bezierCurveTo(50,34,76,50,76,64);c.arc(50,64,26,0,Math.PI);c.bezierCurveTo(24,50,50,34,50,12);c.closePath();c.fillStyle=grad(c,30,20,70,90,'#d8f6ff','#2f86b8');c.fill();c.strokeStyle='#17425e';c.lineWidth=2.5;c.stroke();
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=4;c.lineCap='round';c.beginPath();c.arc(50,64,16,Math.PI*.95,Math.PI*1.35);c.stroke();c.lineCap='butt'}
  else if(k==='amber'){c.beginPath();c.moveTo(22,62);c.lineTo(34,34);c.lineTo(58,24);c.lineTo(80,44);c.lineTo(76,72);c.lineTo(48,84);c.closePath();c.fillStyle=grad(c,22,24,80,84,'#f0e36a','#6f7d1c');c.fill();c.strokeStyle='#2e3410';c.lineWidth=2.5;c.stroke();
    c.fillStyle='rgba(38,46,12,.85)';c.beginPath();c.ellipse(54,56,10,7,.5,0,7);c.fill();[[44,50],[62,64],[58,46]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,2.2,0,7);c.fill()});c.fillStyle='rgba(255,255,255,.45)';c.fillRect(38,36,12,3)}
  else if(k==='basalt'){[[24,84,26,46],[44,84,24,28],[62,84,22,54]].forEach(([x,y,w,h],i)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x,y-h+6);c.lineTo(x+w/2,y-h);c.lineTo(x+w,y-h+6);c.lineTo(x+w,y);c.closePath();c.fillStyle=grad(c,x,y-h,x+w,y,i===1?'#6b6470':'#56505a','#1f1c22');c.fill();c.strokeStyle='#0f0d11';c.lineWidth=2.5;c.stroke()});
    c.strokeStyle='#ff7a4a';c.lineWidth=2.5;c.beginPath();c.moveTo(30,80);c.lineTo(36,66);c.lineTo(32,54);c.moveTo(54,82);c.lineTo(58,64);c.lineTo(52,46);c.moveTo(70,80);c.lineTo(74,62);c.stroke()}
  else{c.beginPath();c.moveTo(50,84);c.bezierCurveTo(14,60,22,26,42,30);c.quadraticCurveTo(50,32,50,40);c.quadraticCurveTo(50,32,58,30);c.bezierCurveTo(78,26,86,60,50,84);c.fillStyle=grad(c,30,30,70,84,'#ffd27a','#c2410c');c.fill();c.strokeStyle='#5a1a06';c.lineWidth=2.5;c.stroke();
    c.strokeStyle='#fff3c4';c.lineWidth=2;c.beginPath();c.moveTo(40,48);c.lineTo(50,60);c.lineTo(46,68);c.stroke()}}
function matIcons(root){root.querySelectorAll('canvas[data-mat]').forEach(cv=>matIcon(cv,cv.dataset.mat))}
function troName(t){const cl=Object.values(CLAN).flatMap(o=>Object.values(o)).find(c=>c.sk===t.id),b=cl?cl.name:(MON.find(x=>x.id===t.id)||{}).name||'';return t.lg?Lt`${LEGT[t.lg-1]} · ${b}`:b}
function troStory(t){const bn=BIOMES[t.bio]?BIOMES[t.bio].name:'',d=new Date(t.ts).toLocaleDateString(LANG==='th'?'th-TH':'ru-RU'),rw=plural(t.r,Lx('раунд'),Lx('раунда'),Lx('раундов'));
  const fight=t.hp<=20?Lt`Бой длился ${t.r} ${rw} и едва не стал последним: ты ушёл, истекая кровью (${t.hp}% здоровья).`:t.r<=3?Lt`Быстрая расправа: всего ${t.r} ${rw}, и враг пал.`:t.hp>=70?Lt`Уверенная победа за ${t.r} ${rw}: враг так и не сумел тебя всерьёз ранить.`:Lt`Долгая схватка в ${t.r} ${rw}; ты устоял с ${t.hp}% здоровья.`;
  return Lt`${bn}, ${t.f}-й рубеж · ${d}. ${fight} ${LORE[t.id]||''}`}
function bestiaryCard(id){const b=MON.find(m=>m.id===id);if(!b)return;const o=S.home,K=o.kc||{},f=b.from>=999?holdF():Math.max(b.from,Math.min(b.to||99,holdF())),m=mkMon(b,f);
  const spdW=b.speed>=1.5?Lx('очень быстрый'):b.speed>=1.2?Lx('быстрый'):b.speed>=.9?Lx('как ты'):b.speed>0?Lx('медленный — можно убежать'):Lx('не двигается');
  const perW=b.persist>=.95?Lx('не отстаёт'):b.persist>=.85?Lx('упорный'):Lx('быстро теряет след');
  const nrW=id==='deer'?Lx('убегает от тебя'):b.coward>=.4?Lx('осторожный: часто держится в стороне'):b.coward>=.2?Lx('иногда не нападает первым'):Lx('нападает сразу');
  dialog(b.name,`<canvas id="bstc" width="200" height="200" style="width:120px;height:120px;display:block;margin:0 auto 8px;image-rendering:pixelated"></canvas><p class="lore" style="text-align:center">${LORE[id]||''}</p>`
   +`<dl class="sheet"><dt>${Lx('Повержено')}</dt><dd>${K[id]||0}</dd><dt>${Lx('Встречается')}</dt><dd>${b.from>=999?({deer:Lx('Тихая долина'),boar:Lx('Тихая долина'),boss:Lx('каждый 5-й рубеж'),mimic:Lx('в сундуках'),horror:Lx('из темноты, когда гаснет факел')})[id]||'—':b.to?Lt`рубежи ${b.from}–${b.to}`:Lt`с ${b.from}-го рубежа`}</dd>`
   +`<dt>${Lx('Здоровье')}</dt><dd>${m.max}</dd><dt>${Lx('Урон')}</dt><dd>${m.min}–${m.mx}</dd><dt>${Lx('Броня')}</dt><dd>${m.def}</dd>`
   +`<dt>${Lx('Скорость')}</dt><dd>${spdW}</dd><dt>${Lx('В погоне')}</dt><dd>${perW}</dd><dt>${Lx('Нрав')}</dt><dd>${nrW}</dd>`
   +`<dt>${Lx('Добыча')}</dt><dd>${Lt`${b.gold[0]*f}–${b.gold[1]*f} зол. · опыт ${m.xp}`}</dd></dl>`
   +`<p class="hint" style="text-align:center;margin:0">${Lt`Цифры для ${f}-го рубежа: чем глубже, тем сильнее.`}</p>`,[[Lx('Закрыть')]]);
  troIcon($('#bstc'),id,0,1)}
function troIcon(cv,id,lg,small){const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/100,cv.height/100);
  if(!small){c.beginPath();c.moveTo(50,6);c.quadraticCurveTo(90,8,92,40);c.quadraticCurveTo(90,80,50,96);c.quadraticCurveTo(10,80,8,40);c.quadraticCurveTo(10,8,50,6);c.fillStyle=grad(c,0,6,0,96,'#6b4a2e','#3a2614');c.fill();const hl=bl('hall');if(hl){c.strokeStyle=['','#b0763a','#c9ced6','#ffd36a'][hl];c.lineWidth=7;c.stroke()}c.strokeStyle=lg?'#ffd36a':'#a3262a';c.lineWidth=3;c.stroke();
    c.strokeStyle='rgba(0,0,0,.25)';c.lineWidth=1.5;for(const y of[30,52,74]){c.beginPath();c.moveTo(16,y);c.lineTo(84,y+2);c.stroke()}}
  if(id==='?'){c.save();c.filter='brightness(0) opacity(.5)';c.translate(10,8);c.scale(.8,.8);ART.skel(c);c.restore();c.fillStyle='#9a948c';c.font='800 30px Alegreya,"Noto Serif Thai",serif';c.textAlign='center';c.fillText('?',50,62);return}
  if(!ART[id])return;c.save();if(!small){c.beginPath();c.rect(0,0,100,72);c.clip();c.translate(50,46);c.scale(1.25,1.25);c.translate(-50,-40)}else{c.translate(6,4);c.scale(.88,.88)}ART[id](c);c.restore();
  if(!small&&lg){c.fillStyle='#ffd36a';c.beginPath();c.moveTo(38,18);c.lineTo(38,8);c.lineTo(44,13);c.lineTo(50,4);c.lineTo(56,13);c.lineTo(62,8);c.lineTo(62,18);c.closePath();c.fill();c.strokeStyle='#7a5410';c.lineWidth=1.2;c.stroke()}}
// блок готовности (главный экран): сначала проблемы (красные), потом возможности (золотые) — до 3 строк, у каждой кнопка прямо туда, где это решается.
// Проблем и возможностей нет — «Готов к вылазке» с припасами и заказом, который ближе всего к выполнению
const CRKN={weapon:Lx('Оружие треснуло'),shield:Lx('Щит треснул'),helmet:Lx('Шлем треснул'),armor:Lx('Доспех треснул'),boots:Lx('Обувь треснула')};
let rdMore=false;
function readyRows(){const o=S.home,h=H_(),R=[],bow=wKind()==='bow';
  // без оружия «Готов к вылазке» не пишем (отзыв владельца 2026-12-20: новичок ушёл в Крипту с пустыми руками)
  if(!h.weapon)R.push(o.stash.some(it=>it.type==='w')?['p','gear',Lx('Оружие не надето'),Lx('выбери на складе'),Lx('Выбрать'),'wpn']:['p','shop',Lx('Оружия нет'),Lx('купи у торговца'),Lx('Торговец'),'shop']);
  if(o.stash.length>stashCap())R.push(['p','gear',Lx('Склад переполнен'),Lt`${o.stash.length} из ${stashCap()} — спуск закрыт`,Lx('Арсенал'),'gear']);
  const ck=SLOTS.filter(([k])=>h[k]&&h[k].crk).map(([k])=>k);
  if(ck.length){const c=rdFixCost(ck),mk=MATK.find(k=>c.m[k]);R.push(['p','smith',ck.length>1?Lt`Треснуло вещей: ${ck.length}`:CRKN[ck[0]],Lx('характеристики −30%'),Lx('Починить'),'do:fix','smith',`${c.g} ${Lx('зол.')}`+(mk?` + ${MATN[mk][0].toLowerCase()}`:'')])}
  if(o.food<1){const p=foodP(),lo=o.gold<p;R.push(['p','food',Lx('Нет пайков'),Lt`без еды −${Math.round(hngK()*100)}% здоровья`,lo?Lx('В долг'):Lx('Купить'),lo?'do:loan':'do:food','quarter',`${lo?loanQ():p} ${Lx('зол.')}`])}
  if(o.potions<1){const p=shP('potion'),n=potMax()-o.potions;R.push(['p','potion',Lx('Нет зелий'),Lx('лечиться в бою нечем'),Lx('Пополнить'),'do:pot','shop',Lt`${n} шт. · ${n*p} зол.`])}
  if(o.debt)R.push(['p','food',Lt`Долг Ордену: ${o.debt}`,Lx('вернёшь с добычи'),Lx('Интендант'),'quarter']);
  if(bow&&(o.arrows||0)<QUIVER*.3){const n=Math.ceil((QUIVER-(o.arrows||0))/10);R.push(['p','shop',Lx('Мало стрел'),Lt`${o.arrows||0} из ${QUIVER}`,Lx('Пополнить'),'do:arrows','shop',Lt`${n*10} шт. · ${n*shP('arrows')} зол.`])}
  (o.orders||[]).forEach((q,i)=>{if(q.done)R.push(['o','log',Lx('Заказ выполнен'),ordRw(q),Lx('Забрать'),'claim:'+i])});
  const up=SLOTS.map(([k])=>h[k]).find(it=>it&&!it.crk&&(it.up||0)<upCap(it)&&(it.up||0)+1<=UPOPEN&&upCost(it)&&canPay(upCost(it)));
  if(up)R.push(['o','smith',Lt`Можно улучшить: ${up.name}`,Lx('хватает монет и материалов'),Lx('Кузница'),'smith']);
  if(o.tmNew&&h.weapon&&canTemper(h.weapon))R.push(['o','smith',Lx('У кузнеца новая закалка'),Lx('есть материал фронта'),Lx('Кузница'),'smith']);
  {const L=tvNew();if(L.length)R.push(['o','gear',Lx('Можно превратить приём'),L.map(t=>'«'+t.n+'»').join(', '),Lx('Выбрать'),'tvgo'])}
  if(h.perkPts)R.push(['o','arena',Lx('Доступен талант'),Lx('герой станет сильнее'),Lx('Арена'),'arena']);
  return R}
// кнопки готовности, которые делают дело сразу: пополнить зелья и колчан до полного, паёк (или паёк в долг), починить всё треснувшее
const shP=id=>shopP(SHOP.find(x=>x[0]===id)[3],id);
let rdNote=null,stF='all',arsT='items'; // arsT — вкладка Арсенала: вещи или приёмы
// stF — фильтр склада в Арсенале
// подсказки Арсенала — строками, как в лагере: без оружия, треснуло
function arsRows(){const o=S.home,h=H_(),R=[];
  if(!h.weapon&&o.stash.some(it=>it.type==='w'))R.push(['p','gear',Lx('Нет оружия'),Lx('выбери на складе — у каждого своё владение'),'','']);
  readyRows().filter(r=>r[5]==='do:fix').forEach(r=>R.push(r));return R}
const rowsH=R=>R.map(([t,ic,ti,sub,bt,act,,pr])=>`<div class="rrow ${t==='p'?'rp':'ro'}"><canvas class="rdi" width="64" height="64" data-loc="${ic}"></canvas><div><b>${ti}</b><small>${sub}</small></div>${bt?`<button data-rd="${act}">${bt}${pr?`<em>${pr}</em>`:''}</button>`:''}</div>`).join(''); // [текст, удалось, время] — вспышка над блоком готовности
function rdFixCost(ck){const h=H_(),c={g:0,m:{}};ck.forEach(k=>{const f=fixCost(h[k]);c.g+=f.g;MATK.forEach(q=>{if(f.m[q])c.m[q]=(c.m[q]||0)+f.m[q]})});return c}
function rdDo(a){const o=S.home,h=H_();let t,ok=true;
  const buy=(id,n,add)=>{const p=shP(id),k=Math.max(0,Math.min(n,Math.floor(o.gold/p)));o.gold-=k*p;if(k)add(k);return k};
  if(a==='fix'){const ck=SLOTS.filter(([k])=>h[k]&&h[k].crk).map(([k])=>k);let n=0;ck.forEach(k=>{if(fixItem('h:'+k))n++});ok=n>0;
    t=!n?Lx('Не хватает золота или материала'):n<ck.length?Lt`Починено ${n} из ${ck.length} — на остальное не хватает`:Lx('Починено — снова в полную силу')}
  else if(a==='pot'){const n=potMax()-o.potions,k=buy('potion',n,k=>o.potions+=k);ok=k>0;t=!k?Lx('Не хватает золота'):k<n?Lt`Куплено зелий: ${k} — на остальные не хватило`:Lt`Куплено зелий: ${k}`}
  else if(a==='arrows'){const n=Math.ceil((QUIVER-(o.arrows||0))/10),k=buy('arrows',n,k=>o.arrows=(o.arrows||0)+k*10);ok=k>0;t=!k?Lx('Не хватает золота'):k<n?Lt`Стрел: ${o.arrows} — на полный колчан не хватило`:Lt`Колчан полон: ${o.arrows}`}
  else if(a==='food'){const k=buy('food',1,()=>o.food++);ok=k>0;t=k?Lx('Паёк куплен'):Lx('Не хватает золота')}
  else if(a==='loan'){const q=orderLoan();t=Lt`Паёк в долг: +${q} к долгу`}
  rdNote=[t,ok,Date.now()];h.hp=maxHp();save();renderHome();hud();drawCamp()}
// «Выбрать оружие»: Арсенал, вещи, фильтр «Оружие»
function goWpn(){tab='gear';arsT='items';stF='w';renderHome();$('#home').scrollTop=0}
// «На фронт» из лагеря: к Распорядителю; «Закрыть» у него вернёт в лагерь (отзыв владельца 2026-12-20)
function goFront(){roadEnter('war');warCamp=1;warMenu()}
const rdMax=()=>innerHeight<760?2:3; // строк готовности: на низком экране (iPhone SE) — 2, чтобы лагерь помещался без прокрутки
function readyBlock(){const o=S.home,h=H_(),R=readyRows(),mx=rdMax(),n=rdMore?R.length:mx,ico=k=>`<canvas class="rdi" width="64" height="64" data-loc="${k}"></canvas>`;
  const bow=wKind()==='bow',rok=`<div class="rok"><b>✓ ${Lx('Готов к вылазке')}</b><span>${I('food')}${o.food}</span><span>${I('potion')}${o.potions}</span><span>${I('key')}${o.picks||0}</span>${bow?`<span>${I('target')}${o.arrows||0}</span>`:''}</div>`;
  /* нет помех к вылазке (только подсказки «можно улучшить», «заказ выполнен»…) — «Готов» с запасами сверху, подсказки под ним (владелец 2026-12-16: подсказка вытесняла «Готов») */
  if(R.length&&!R.some(r=>r[0]==='p')){const k=Math.max(1,mx-1),m=rdMore?R.length:k;return`<div class="ready r${mx}${rdMore?' all':''}">`+rok+(R.length>k&&!rdMore?`<button class="rmore" data-rdmore="1">+${R.length-k}</button>`:'')+rowsH(R.slice(0,m))+rdNoteH()+`</div>`}
  if(!R.length){const L=(o.orders||[]).filter(q=>!q.done).map(q=>[q,Math.min(q.need,ordSum(q))/q.need]).sort((a,b)=>b[1]-a[1]),q=L.length&&L[0][0];
    return`<div class="ready r${mx}">`+rok
      +rdNoteH()+(q?`<div class="rord"><small>${Lx('Заказ · Распорядитель войны')}</small><b>${ordTxt(q)}</b><i><u style="width:${(L[0][1]*100).toFixed(0)}%"></u></i><em>${Math.min(q.need,ordSum(q))} / ${q.need}</em></div>`:'')+`</div>`}
  return`<div class="ready r${mx}${rdMore?' all':''}">`+(R.length>mx&&!rdMore?`<button class="rmore" data-rdmore="1">+${R.length-mx}</button>`:'')+rowsH(R.slice(0,n))
    +rdNoteH()+`</div>`}
function rdNoteH(){const n=rdNote,e=n?Date.now()-n[2]:1e9;return e<2600?`<div class="rnote${n[1]?'':' bad'}" style="animation-delay:-${e}ms">${n[0]}</div>`:''}
// нижняя панель лагеря: Лагерь, Постройки, Трофеи, Летопись, Арена; золотой «!» — есть что сделать (очки на Арене, постройка по карману)
function bnav(){const o=S.home,h=H_(),bnew=BLD.some(([k])=>{const c=bldCost(k,bl(k));return c&&canPay(c)}),N=[['hub','camp',Lx('Лагерь')],['build','build',Lx('Постройки'),bnew],['trophy','trophy',Lx('Трофеи')],['log','log',Lx('Летопись')],['arena','arena',Lx('Арена'),h.perkPts]];
  return`<nav class="bnav">`+N.map(([k,ic,n,b])=>`<button data-tab="${k}" class="${tab===k?'on':''}"><canvas width="64" height="64" data-loc="${ic}"></canvas><span>${n}</span>${b?'<i class="bx g">!</i>':''}</button>`).join('')+`</nav>`}
// строка цели: фронт, где был последним (у старых сохранений — самый глубокий), его рекорд и ближайший неотбитый аванпост со Стражем
function goalLine(){const o=S.home,bd=o.bd||{},f=o.lastF&&BIOMES[o.lastF]?o.lastF:ORDER.reduce((a,b)=>(bd[b]||0)>(bd[a]||0)?b:a,ORDER[0]),B0=BIOMES[f],r=bd[f]||0,g=gatesOf(f),next=(g.length?g[g.length-1]-1:0)+5;
  return`<div class="goal"><span>${r?Lt`${B0.short} · ${r}-й рубеж`:Lt`${B0.short} · первый спуск`}</span><span class="gb">${Lt`Страж · ${next}-й`}</span></div>`}
// строки связей приёма в Арсенале: «Создаёт: оглушён» · «Сильнее по: беззащитному» — цветными значками состояний
const STBY={help:Lx('беззащитному'),pin:Lx('пригвождённому'),sund:Lx('расколотой броне'),bl:Lx('раненому'),stun:Lx('оглушённому'),slow:Lx('замедленному'),blind:Lx('не видящему тебя')};
function tkLinkH(id){const L=tkLinks(id,(H_().tv||{})[id]),chip=(k,t)=>`<span class="tkl" style="--c:${STV[k].c}">${STV[k].ic?`<img src="${stIcon(k)}" alt="">`:''}${t}</span>`;if(!L.mk.length&&!L.by.length)return'';
  return `<div class="tklk">${L.mk.length?`<p><small>${Lx('Создаёт:')}</small>${L.mk.map(k=>chip(k,STV[k].n)).join('')}</p>`:''}${L.by.length?`<p><small>${Lx('Сильнее по:')}</small>${L.by.map(k=>chip(k,STBY[k])).join('')}</p>`:''}</div>`}
function renderHome(){
  const o=S.home,h=H_(),B_=$('#homeBody');
  const ic=(it,key)=>`<canvas class="ic${rq(it)}${it.crk?' crk':''}" width="88" height="88" data-ic="${key}" style="border-color:${RAR[it.r||0].c}"></canvas>`;
  // шапка раздела — одна строка: назад, название, монеты (общая шапка лагеря в разделах скрыта); на дороге — как раньше
  const back=t=>onRoad()?`<div class="back"><button data-road="1">${Lx('← Дорога')}</button>`+Lt`<h2>${t}</h2><span style="color:var(--gold);font-weight:700;white-space:nowrap">${o.gold} зол.</span></div>`
    :`<div class="back b1"><button data-tab="hub" class="bk" aria-label="${Lx('Лагерь')}">←</button><h2>${t}</h2><div class="bcoin"><canvas width="9" height="9"></canvas><b>${o.gold}</b></div></div>`;
  const SL=Object.fromEntries(SLOTS.map(x=>[x[0],x]));
  const slotEl=k=>`<div class="pslot${h[k]?' on':''}" data-slot="${k}"${h[k]?` style="border-color:${RAR[h[k].r||0].c}"`:''}>${h[k]&&h[k].crk?'<i class="sbx r">!</i>':''}${h[k]?ic(h[k],'h:'+k)+powB(h[k])+matTag(h[k]):`<span class="slot0">${I({weapon:'sword',shield:'shield',helmet:'helm',armor:'armor',boots:'boot'}[k])}</span><small>${k==='shield'&&isDag(h.weapon)?Lx('Левая рука'):SL[k][2]}</small>`}</div>`;
  const doll=()=>`<div class="lvpw">${Lt`Уровень ${h.lvl}`} · ${Lt`Мощь ${heroPow()}`}</div><div class="doll"><div class="dc">${['helmet','armor','boots'].map(k=>slotEl(k)).join('')}</div><div class="dmid"><canvas class="nichecv"></canvas></div><div class="dc">${['weapon','shield'].map(k=>slotEl(k)).join('')}</div></div>`
    +`<div class="dstats"><span>${I('sword')}<b>${atkMin()}–${atkMax()}</b><small>${Lx('урон')}</small></span><span>${I('shield')}<b>${armorPts()}</b><small>${Lx('броня')}</small></span><span>${I('heart')}<b>${maxHp()}</b><small>${Lx('здоровье')}</small></span></div>`
    +heroProps();
  // склад: фильтр, новые первыми, потом по редкости и мощи; на клетке — метка «Новое» (вещь ещё не открывали) и материал; заполненные ряды + один пустой
  const sgrid=()=>{const F={all:()=>1,w:it=>it.type==='w',a:it=>it.type!=='w'},L=o.stash.map((it,i)=>[it,i]).filter(([it])=>(F[stF]||F.all)(it)).sort((a,b)=>(b[0].nw?1:0)-(a[0].nw?1:0)||(b[0].r||0)-(a[0].r||0)||score(b[0])-score(a[0])),
      n=L.length,cells=stF==='all'?(n>=stashCap()?n:Math.min(stashCap(),Math.ceil(n/5)*5+5)):Math.ceil(n/5)*5,rs=[...new Set(L.map(([it])=>it.r||0))].sort();
    if(!n&&stF!=='all')return`<div class="empty">${Lx('Пусто.')}</div>`;
    return`<div class="sgrid" id="prepSt">${Array.from({length:cells},(_,q)=>{const e=L[q];if(!e)return'<div class="sc"></div>';const[it,i]=e;return`<div class="sc">${ic(it,'s:'+i)}${matTag(it)}${it.lk?`<i class="tlk">${I('lock')}</i>`:''}${it.nw?`<i class="tg nw">${Lx('Новое')}</i>`:''}</div>`}).join('')}</div>`
      +(rs.length?`<p class="rleg">${Lx('Редкость:')} ${rs.map(r=>`<span><i style="background:${RAR[r].c}"></i>${RAR[r].n}</span>`).join('')}</p>`:'')};
  const sflt=()=>`<div class="sflt">${[['all',Lx('Всё')],['w',Lx('Оружие')],['a',Lx('Броня')],['m',Lx('Материалы')]].map(([k,t])=>`<button data-sf="${k}" class="${stF===k?'on':''}">${t}</button>`).join('')}</div>`;
  const matsH=()=>{const m=mats();return`<div class="mats">${matShown().map(k=>`<div title="${MATN[k][2]}"><canvas class="mi" width="60" height="60" data-mat="${k}"></canvas><span>${MATN[k][0]}</span><b style="color:${MATN[k][1]}">${m[k]||0}</b></div>`).join('')}</div><p class="hint" style="text-align:center">${Lx('Материалы тратятся в Кузнице.')}</p>`};
  let html='';
  if(tab==='hub'){ordTick(); // заказы обновляются, когда лагерь на экране (как считает и быстрый бот)
    const sub={shop:Lt`${o.potions} зелий · ${o.picks||0} отмычек`,gear:Lt`склад ${o.stash.length} / ${stashCap()}`,arena:Lt`уровень ${h.lvl}`,smith:MATK.some(k=>mats()[k])?MATK.filter(k=>mats()[k]).map(k=>({scale:Lx('окалина'),moon:Lx('сталь'),soul:Lx('пепел'),heart:Lx('сердце'),ore:Lx('руда')})[k]+' '+mats()[k]).slice(0,3).join(' · '):Lx('материалов нет'),build:Lt`уровней: ${BLD.reduce((a,b)=>a+bl(b[0]),0)} из ${BLD.length*3}`,trophy:(o.tro||[]).length?Lt`голов: ${(o.tro||[]).length}`:Lx('стены пока пусты'),log:Lt`вылазок ${o.saved}/${o.raids}`};
    const LN=Object.fromEntries(LOCS.map(x=>[x[0],x[1]]));
    const bd=k=>k==='arena'&&h.perkPts?`<span class="bdg">★</span>`:'';
    const tile=(k,n)=>`<button class="tile" data-tab="${k}"><canvas width="96" height="96" data-loc="${k}"></canvas><b>${n}</b>${bd(k)}</button>`;
    const RA=new Set(readyRows().map(r=>r[6]||r[5])); // плитка с «!», если в её разделе есть проблема или возможность из блока готовности
    const nx=need(h.lvl),lvUp=o.lvSeen!==undefined&&o.lvSeen<h.lvl;o.lvSeen=h.lvl;if(lvUp)campBurst=1; // новый уровень с прошлого раза — табличка вспыхивает, над героем сноп искр
    html=`<div class="campsc"><canvas id="campc" aria-label="${Lx('Лагерь у костра')}"></canvas>`
      +(o.fireTip?'':`<span class="ftip">${Lx('отдых')}</span>`)+`</div>`
      +`<button class="lvp${lvUp?' lvup':''}" data-hero="1" aria-label="${Lx('Герой')}"><b>${Lt`Ур. ${h.lvl}`}</b><i><u style="width:${Math.min(100,h.xp/nx*100).toFixed(1)}%"></u><em>${h.xp} / ${nx}</em></i></button>`
      +goalLine()
      +readyBlock()
      +`<button id="front" class="gofront">${Lx('На фронт')}</button>`+`<div class="gorow"><button id="go" class="goout"><canvas width="64" height="64" data-loc="go"></canvas><span><b>${Lx('Выйти из лагеря')}</b><small>${Lx('дорога · Тихая долина')}</small></span></button><button id="fptry" class="goout gotry"><b>${Lx('Проба боя')}</b></button></div>` /* проба боя — прямо из лагеря (владелец 2026-12-25); выход из пробы возвращает сюда */
      +`<div class="tiles2">`+[['gear',LN.gear],['shop',LN.shop],['smith',LN.smith],['quarter',Lx('Интендант')]].map(([k,n])=>`<button class="tile2" ${k==='quarter'?'data-rd="quarter"':`data-tab="${k}"`}><canvas width="64" height="64" data-loc="${k==='quarter'?'food':k}"></canvas><b>${n}</b>${RA.has(k)||(k==='gear'&&tkAlert())?'<i class="bx">!</i>':''}</button>`).join('')+`</div>`
      ;
  }else if(tab==='shop'){
    html=back(Lx('Торговец'))+sackHtml()+Lt`<p class="hint">«Припасы для тех, кто спускается во тьму. Добычу тоже возьму — по честной цене».</p>
    ${SHOP.map(([k,n,d,p0],_,__,p=shopP(p0,k))=>Lt`<div class="row"><span class="rowi">${I({potion:'potion',food:'food',oil:'oil',picks:'key',ps:'wind',pm:'burst',arrows:'bow'}[k]||'dot')}</span><div style="flex:1"><b>${n}</b> <span style="color:var(--dim)">(есть ${k==='arrows'?(o.arrows||0):k==='potion'?o.potions:k==='food'?o.food:k==='oil'?(o.oil||0):k==='ps'?(o.ps||0):k==='pm'?(o.pm||0):(o.picks||0)})</span><small>${d}</small></div><button data-buy="${k}"${o.gold<p?' disabled':''}>Купить · ${p}</button></div>`).join('')+(holdF()>1?'<p class="hint">'+Lx('Цены на припасы растут вместе с закреплённым рубежом — самым глубоким, с которого ты вернулся живым: глубже — богаче добыча, дороже и снаряжение в дорогу.')+'</p>':'')}
    <h2>Снаряжение</h2><p class="hint" style="margin-bottom:4px">${Lx('Товар обновляется после каждой вылазки и зависит от закреплённого рубежа. Лучшие вещи — только в подземелье.')}</p>${mStock().length?mStock().map((it,i)=>Lt`<div class="row">${ic(it,'m:'+i)}<div><b style="color:${RAR[it.r||0].c}">${itemName(it)}</b>${better(it,h[slotOf(it.type)])?Lx(' <span class="up" title="лучше надетого">▲</span>'):''}<small>${itemTxt(it)}</small></div><button data-mbuy="${i}"${o.gold<buyVal(it)?' disabled':' class="can"'}>Купить · ${buyVal(it)}</button></div>`).join(''):Lx('<div class="empty">Всё раскуплено. Загляни после следующей вылазки.</div>')}
    <h2>Скупка</h2>${o.stash.length?o.stash.map((it,i)=>Lt`<div class="row">${ic(it,'s:'+i)}<div><b>${itemName(it)}</b><small>${itemTxt(it)}</small></div><button data-sell="${i}">Продать · ${itemVal(it)}</button></div>`).join(''):Lx('<div class="empty">Продавать нечего: склад пуст.</div>')}`;
  }else if(tab==='gear'&&arsT==='tech'){
    {const tt=techTab();html=back(Lx('Арсенал'))+arsSeg()+tt} // сначала вкладка: она отмечает приёмы просмотренными, и «!» гаснет
  }else if(tab==='gear'){
    html=back(Lx('Арсенал'))+arsSeg()+doll()+((R=>R.length||rdNote?`<div class="arows">${rowsH(R)}${rdNoteH()}</div>`:'')(arsRows()))
    +`<div class="sth"><h2>${Lx('Склад')} <span>${o.stash.length} / ${stashCap()}</span></h2></div>`+sflt()+(stF==='m'?matsH():sgrid())
    +(o.arsTip?'':`<p class="hint" style="text-align:center;margin-top:6px">${Lx('Нажми на вещь — сравнить с надетым, надеть, продать или разобрать.')}</p>`);
  }else if(tab==='smith'){o.smV=1;smithEnter();html=(smT==='b'?back(Lx('Книга кузнеца')).replace('data-tab="hub"','data-smt="u"'):back(Lx('Кузница')).replace('<div class="bcoin">',`<button class="kbkb" data-smt="b" aria-label="${Lx('Книга кузнеца')}">${I('book')}<span>${Lx('Книга')}</span></button><div class="bcoin">`))+smithHtml();
  }else if(tab==='arena'){
    html=back(Lx('Арена'))+Lt`<p class="hint">Характеристики растут сами с уровнем. Лук и кинжал берут от Ловкости вдвое больше урона.</p>
    ${ptsBox(h)}
    ${STATS.map(([k,n,d])=>Lt`<div class="st"><span>${I(k==='vit'?'heart':k)}<b style="font-size:16px;color:var(--ink)">${n}</b> · ${d}</span><b>${h[k]}</b><small class="stu">+1/ур.</small></div>`).join('')}
    <dl class="sheet" style="margin-top:12px"><dt>Уровень</dt><dd>${h.lvl} (опыт ${h.xp} / ${need(h.lvl)})</dd><dt>Урон</dt><dd>${atkMin()}–${atkMax()}</dd><dt>Крит / уклонение</dt><dd>${Math.round(crit()*100)}% / ${Math.round(dodge()*100)}%</dd><dt>Здоровье</dt><dd>${maxHp()}</dd></dl>
    <h2>Таланты</h2>${h.perkPts?Lt`<button data-perk="1" class="main" style="width:100%;margin-bottom:8px">Выбрать талант (${h.perkPts})</button>`:''}${(()=>{const P=h.perks||[],sl=h.seal&&has(h.seal)?perkOf(h.seal):null;return `<button class="row prow tpg" data-tpage="1"><span class="tpi">${P.length?P.map(id=>`<canvas data-pi="${id}" style="--c:${schOf(perkOf(id)[3])[2]}"></canvas>`).join(''):''}</span><div><b>${Lt`Взято ${P.length} из ${PERK_LV.length}`}</b>${h.draft?`<em class="rsm">${Lx('пересборка не закончена')}</em>`:''}<small>${P.length?(sl?Lt`Действует: ${sl[1]}`:Lx('все таланты и школы')):Lx('Первый талант — на 3-м уровне.')}</small></div><span class="chev">›</span></button>`})()}
    ${masteryHtml(h)}`;
  }else if(tab==='build'){const m=mats();
    html=back(Lx('Постройки'))+Lx('<p class="hint">Каждая постройка улучшает убежище навсегда. Нужны золото и материалы из кузницы.</p>')
    +BLD.map(([k,n,ico,_,eff])=>{const lv=bl(k),c=bldCost(k,lv),can=c&&canPay(c),need=c?[Lt`${c.g} зол.`,...MATK.filter(q=>c.m[q]).map(q=>`<span style="color:${(m[q]||0)>=c.m[q]?MATN[q][1]:'#ff7a70'}">${c.m[q]} ${MATN[q][0].toLowerCase()}</span>`)].join(', '):'';
      return Lt`<div class="row"><span class="rowi">${I(ico)}</span><div style="flex:1"><b>${n}</b> <span style="color:var(--gold)">${'★'.repeat(lv)}<span style="color:var(--dim)">${'☆'.repeat(3-lv)}</span></span><small>${lv?Lt`сейчас: ${eff(lv)}`:Lx('ещё не построено')}${c?Lt`<br>дальше: ${eff(lv+1)} · ${need}`:''}</small></div>${c?Lt`<button data-bld="${k}"${can?' class="can"':' disabled'}>${lv?Lx('Улучшить'):Lx('Построить')}</button>`:Lx('<button disabled>Готово</button>')}</div>`}).join('');
  }else if(tab==='trophy'){const T=(o.tro||[]).map((t,i)=>[t,i]).reverse(),K=o.kc||{};
    html=back(Lx('Зал трофеев'))+Lx('<p class="hint">Здесь висят головы Стражей и Легенд, которых ты одолел и донёс до убежища. Погибнешь с головой в рюкзаке — она останется в глубинах.</p>')
    +Lx('<h2>Головы</h2>')+(T.length?T.map(([t,i])=>Lt`<div class="row tro"><canvas class="ic" width="120" height="120" data-tro="${i}" style="width:64px;height:64px;border-color:${t.lg?'#ffd36a':'#ff4a3d'}"></canvas><div><b style="color:${t.lg?'#ffd36a':'#ff8a7a'}">${troName(t)}</b><small>${troStory(t)}</small></div></div>`).join(''):Lx('<div class="empty">Стены пусты. Победи Стража глубин или Легенду и вернись живым.</div>'))
    +Lx('<h2>Бестиарий</h2>')+MON.filter(m=>K[m.id]).map(m=>`<button class="row bst" data-bst="${m.id}">`+Lt`<canvas class="ic" width="88" height="88" data-mon="${m.id}"></canvas><div><b>${m.name}</b> <span style="color:var(--dim)">· повержено: ${K[m.id]}</span><small>${LORE[m.id]||''}</small></div>`+`<span class="chev">›</span></button>`).join('')+(MON.some(m=>!K[m.id])?Lt`<div class="row"><canvas class="ic" width="88" height="88" data-mon="?"></canvas><div><b style="color:var(--dim)">Неизвестные твари: ${MON.filter(m=>!K[m.id]).length}</b><small>Победи их, чтобы узнать больше.</small></div></div>`:'');
  }else if(tab==='rest'){
    html=back(Lx('Отдых'))+Lx('<p class="hint">Тёплый костёр, тишина и пара минут, чтобы перевести дух.</p>')
    +Lx('<h2>Язык</h2>')+`<div class="lrow">${[['ru','Русский'],['th','ภาษาไทย']].map(([k,n])=>`<button data-lng="${k}" class="${LANG===k?'main':''}">${n}</button>`).join('')}</div>`
    +`<button data-rules="1" style="width:100%;margin-top:14px">${Lx('Как играть')}</button><button data-tips="1" style="width:100%;margin-top:8px">${tipsOff()?Lx('Советы в вылазке: выключены'):Lx('Советы в вылазке: включены')}</button><button data-tut="1" style="width:100%;margin-top:8px">${Lx('Показать обучение заново')}</button><button data-title="1" style="width:100%;margin-top:8px">${Lx('Главное меню')}</button>`;
  }else{
    const dv=diaOn();html=back(Lx('Летопись'))+(dv?`<div class="sflt">${[['d',Lx('Дневник')],['n',Lx('Цифры')]].map(([k,t])=>`<button data-lg="${k}" class="${logT===k?'on':''}">${t}</button>`).join('')}</div>`:'')+(dv&&logT==='d'?diaryHtml():Lt`<dl class="sheet"><dt>Вылазок начато</dt><dd>${o.raids}</dd><dt>Вернулся живым</dt><dd>${o.saved}</dd><dt>Поражений</dt><dd>${o.defeats||0}</dd><dt>Гибелей</dt><dd>${o.lost}</dd><dt>Самый глубокий рубеж</dt><dd>${o.best||'—'}</dd><dt>Аванпосты</dt><dd>${ORDER.filter(b=>gatesOf(b).length).map(b=>BIOMES[b].short+': '+gatesOf(b).join(', ')).join('; ')||Lx('ещё не открыты')}</dd><dt>Врагов повержено</dt><dd>${h.kills}</dd><dt>Уровень героя</dt><dd>${h.lvl}</dd></dl>
    <p class="hint">Здесь будут записаны твои подвиги. Когда появятся другие игроки, летопись станет таблицей лучших.</p>
    <button data-new="1" style="width:100%">Начать игру заново</button>`);if(!(dv&&logT==='d'))html=html.replace('</dl>','</dl>'+statsHtml());
  }
  if(!onRoad())html+=tab==='smith'?smithNav():bnav(); /* в Кузнице внизу — её вкладки (выход — «←» в шапке) */ // нижняя панель — только в лагере (на дороге окна НПС открываются без неё)
  document.body.classList.toggle('hubtab',tab==='hub');document.body.classList.toggle('smtab',tab==='smith'&&!onRoad());
  B_.innerHTML=html;B_.querySelectorAll('.bcoin canvas').forEach(c=>coinPx(c));
  perkIcons(B_);decor(B_);matIcons(B_);B_.querySelectorAll('canvas[data-ic]').forEach(cv=>{const[a,b]=cv.dataset.ic.split(':');itemIcon(cv,a==='h'?h[b]:a==='m'?(o.mstock||[])[+b]:o.stash[+b])});
  if(tab!=='smith')smIn=0;else{smScene(B_.querySelector('.kscv'));smFace(B_.querySelector('.kscf'))}
  B_.querySelectorAll('canvas[data-loc]').forEach(cv=>locIcon(cv,cv.dataset.loc));B_.querySelectorAll('[data-sell]').forEach(b=>{if((o.stash[+b.dataset.sell]||{}).lk){b.disabled=true;b.textContent=Lx('Под замком')}});B_.querySelectorAll('canvas[data-fi]').forEach(cv=>itemIcon(cv,itemBy(cv.dataset.fi)));B_.querySelectorAll('canvas[data-bkg]').forEach(cv=>{const[ty,v]=cv.dataset.bkg.split(':');if(!cv._it)cv._it=(()=>{const r0=Math.random;let q=7;Math.random=()=>{q=(q*16807)%2147483647;return q/2147483647};const it=makeItem(ty,3,0,+v,3);Math.random=r0;return it})();itemIcon(cv,cv._it)});trTell();fitTiles();
  B_.querySelectorAll('canvas[data-tro]').forEach(cv=>{const t=o.tro[+cv.dataset.tro];troIcon(cv,t.id,t.lg)});B_.querySelectorAll('canvas[data-mon]').forEach(cv=>troIcon(cv,cv.dataset.mon,0,1));
  const sp=$('#shp');if(sp)portrait(sp,'hero');
}
$('#home').addEventListener('click',e=>{
  if(e.target.id==='campc'&&S){const c=e.target,r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,f=c._fire,hh=c._hero; // тап по сцене: костёр — отдых, герой — карточка
    if(f&&Math.hypot(x-f[0],y-f[1])<48){S.home.fireTip=1;tab='rest';renderHome();$('#home').scrollTop=0;return}
    if(hh&&Math.abs(x-hh[0])<34&&y>hh[1]-10&&y<f[1]+16)return sheet();return}
  const icn=e.target.closest('canvas[data-ic]');if(icn&&S){if(tab==='gear')S.home.arsTip=1;return itemCard(icn.dataset.ic)}
  {const tp=e.target.closest('[data-tip]');if(tp&&S)return tipShow(tp.dataset.tip);if(e.target.closest('#matTip')&&!e.target.closest('.tipx'))return; /* подсказка: нажатие на название не выбирает и не покупает */const mt=!e.target.closest('button')&&e.target.closest('[data-mt]');if(mt&&S)return matTip(mt.dataset.mt);matTipOff()} // значок материала: название и где взять
  const t=e.target.closest('button');if(!t||!S)return;const o=S.home,h=H_(),d=t.dataset;
  if(d.rdmore){rdMore=true;renderHome();return}
  if(d.rd){const a=d.rd;if(a.startsWith('do:'))return rdDo(a.slice(3));if(a.startsWith('claim:')){ordClaim(+a.slice(6));renderHome();hud();return}if(a==='quarter')return quarterMenu();if(a==='wpn')return goWpn();if(a==='tvgo'){const L=tvNew();tab='gear';arsT='tech';if(L[0])tkCur=L[0].id;renderHome();$('#home').scrollTop=0;return}tab=a;renderHome();$('#home').scrollTop=0;return} // строка готовности — сразу туда, где решается
  if(t.id==='go')return roadEnter('camp');
  if(t.id==='fptry')return fpStart();
  if(t.id==='front'){if(!h.weapon)return dialog(Lx('Идти без оружия?'),`<p>${Lx('Без оружия урон слабый.')}</p>`,[[Lx('Выбрать оружие'),goWpn],[Lx('Идти так'),goFront]]);return goFront()} // «На фронт»: сразу к Распорядителю войны
  if(d.road)return roadBack();
  if(d.oclaim!==undefined)return ordClaim(+d.oclaim);
  if(d.sack){if(h.sack||o.gold<SACK_G)return;o.gold-=SACK_G;h.sack={cap:2};save();renderHome();hud();return}
  if(d.hero)return sheet(); // табличка уровня над героем — карточка героя
  if(d.bst)return bestiaryCard(d.bst);
  if(d.lng){if(d.lng!==LANG){try{save();localStorage.setItem('ashdepths_lang',d.lng)}catch(x){}location.reload()}return}
  if(d.rules)return rulesDlg();
  if(d.tips){try{const o=JSON.parse(localStorage.getItem(TUTK)||'{}');if(o.off)delete o.off;else o.off=1;localStorage.setItem(TUTK,JSON.stringify(o))}catch(e){}return renderHome()}
  if(d.tut){try{const off=tutSeen('off');localStorage.removeItem(TUTK);if(off)tutMark('off')}catch(e){}return dialog(Lx('Обучение'),Lx('<p>Объяснения и советы снова появятся, когда ты впервые встретишь ловушку, замок, погоню и другое.</p>'),[[Lx('Хорошо')]])}
  if(d.title){tab='hub';renderHome();return title()}
  if(d.ast){arsT=d.ast;renderHome();return}
  if(d.tvc)return tvDlg(d.tvc);
  if(d.tks!==undefined||d.tki||d.tkput){const y=$('#home').scrollTop;if(d.tks!==undefined){tkSel=+d.tks;tkCur=(techSlots()[tkSel]||{}).id||null}if(d.tki)tkCur=d.tki;if(d.tkput&&tkCur)techSet(tkSel,tkCur);renderHome();$('#home').scrollTop=y;return}
  if(d.tab){tab=d.tab;renderHome();$('#home').scrollTop=tab==='hub'?0:$('#camp').offsetHeight;return}
  if(d.perk)return perkDialog();
  if(d.tpage)return perkPage();
  if(d.fix){const ok=fixAnim(d.fix);renderHome();const t=$('#smithMsg');if(t){t.textContent=ok?Lx('Вещь починена — снова в полную силу.'):Lx('Не хватает золота или материала.');t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash')}return}
  if(d.salv!==undefined)return salvageDlg(+d.salv);
  if(d.smt){smT=d.smt;renderHome();$('#home').scrollTop=0;return}
  if(d.facc){smOpen=smOpen===d.facc?'':d.facc;const y=$('#home').scrollTop;renderHome();$('#home').scrollTop=y;return}
  if(d.fcard)return homeCard(d.fcard);
  if(d.fsel){if(lpDone){lpDone=0;return}smId=d.fsel;const y=$('#home').scrollTop,sx=(t.parentElement||{}).scrollLeft;renderHome();$('#home').scrollTop=y;const f=$('#homeBody .fstrip');if(f)f.scrollLeft=sx;return}
  if(d.fup)return doUp(d.fup);
  if(d.fbst)return doBoost(d.fbst,d.src);
  if(d.fbsn){const it=itemBy(smKey(smId)),L=it?bstSrc(it).ok:[],i=L.findIndex(x=>x.id===d.fbsn);smBs=L.length?L[(i+1)%L.length].id:null;const y=$('#home').scrollTop;renderHome();$('#home').scrollTop=y;return}
  if(d.fref)return doRef(d.fref,d.i);
  if(d.ftopt){smTr=d.ftopt;const y=$('#home').scrollTop;renderHome();$('#home').scrollTop=y;return}
  if(d.ftr)return doTrait(d.ftr,d.i);
  if(d.ftmopt){smTm=d.ftmopt;const y=$('#home').scrollTop;renderHome();$('#home').scrollTop=y;return}
  if(d.ftm)return doTemper(d.ftm,d.i);
  if(d.ftmoff)return tmOff(d.ftmoff);
  if(d.ftroff)return trOff(d.ftroff);
  if(d.finsopt||d.finsc){if(d.finsopt){smIns=d.finsopt;smInsC=0}else smInsC=+d.finsc;const y=$('#home').scrollTop;renderHome();$('#home').scrollTop=y;return}
  if(d.fins)return doInsert(d.fins,d.i,d.c);
  if(d.finsoff)return insOff(d.finsoff);
  if(d.bkop){bkOp=bkOp===d.bkop?'':d.bkop;const y=$('#home').scrollTop;renderHome();$('#home').scrollTop=y;return}
  if(d.fropt){smRf=d.fropt;const y=$('#home').scrollTop;renderHome();$('#home').scrollTop=y;return}
  if(d.frep)return doRep(d.frep);
  if(d.smf){smF=d.smf;renderHome();return}
  if(d.salt||d.salall||d.salclr){if(lpDone){lpDone=0;return}const y=$('#home').scrollTop;if(d.salt){const it=o.stash.find(x=>x&&x.id===d.salt);if(it&&it.lk){const m=$('#smithMsg');if(m){m.textContent=it.oW?Lx('Оружие Ордена не разбирается.'):Lx('Вещь под замком — сними замок в её карточке, чтобы разобрать.');m.classList.remove('flash');void m.offsetWidth;m.classList.add('flash')}return}salSel.has(d.salt)?salSel.delete(d.salt):salSel.add(d.salt)}if(d.salall)o.stash.forEach(it=>{if(it&&!(it.r||0)&&!it.up&&!it.crk&&!it.lk&&!itWorked(it))salSel.add(it.id)});if(d.salclr)salSel.clear();renderHome();$('#home').scrollTop=y;
    /* «Все обычные» не берёт улучшенные и надломленные (в них вложены материалы) — говорим об этом, а не молчим (тестер 2026-12-21) */
    if(d.salall){const sk=o.stash.filter(it=>it&&!(it.r||0)&&!it.lk&&(it.up||it.crk)&&!salSel.has(it.id)).length,m=$('#smithMsg');if(sk&&m){m.textContent=Lt`Улучшенные и надломленные вещи кнопка не отмечает — в них вложены материалы. Таких здесь: ${sk}. Отметь их нажатием по одной.`;m.classList.remove('flash');void m.offsetWidth;m.classList.add('flash')}}return}
  if(d.salgo)return salvageSel();
  if(d.sf){stF=d.sf;renderHome();return}
  if(d.lg){logT=d.lg;renderHome();return}
  if(d.rcopy){rstCopy();return}
  if(d.new)return dialog(Lx('Начать с нуля?'),Lx('<p>Герой, убежище и склад будут стёрты.</p>'),[[Lx('Да, с нуля'),()=>{tab='hub';newRun()}],[Lx('Отмена')]]);
  else if(d.unequip){o.stash.push(h[d.unequip]);h[d.unequip]=null;fixHands()}
  else if(d.eq!==undefined){const it=o.stash[+d.eq];if(it)wkAsk(it,()=>{const j=o.stash.indexOf(it);if(j<0)return;o.stash.splice(j,1);wear(it,x=>o.stash.push(x));save();renderHome();hud()})}
  else if(d.sell!==undefined){const it=o.stash[+d.sell];if(!it||it.lk)return;const go=()=>{const i=o.stash.indexOf(it);if(i<0)return;o.stash.splice(i,1);o.gold+=itemVal(it);dLog('sell',{G:itemVal(it)},{sum:'G'})};
    return sellAsk(it,()=>{go();h.hp=maxHp();save();renderHome();hud();drawCamp()})}
  else if(d.mbuy!==undefined){const st=mStock(),it=st[+d.mbuy];if(!it||o.gold<buyVal(it))return;if(o.stash.length>=stashCap())return dialog(Lx('Склад полон'),Lx('<p>Купленную вещь некуда положить. Освободи место на складе или расширь его в Постройках.</p>'),[[Lx('Понятно')]]);o.gold-=buyVal(it);st.splice(+d.mbuy,1);delete it.nw;o.stash.push(it)}
  else if(d.bld){const lv=bl(d.bld),c=bldCost(d.bld,lv);if(!c||!canPay(c))return;const m=mats();MATK.forEach(k=>m[k]-=(c.m[k]||0));o.gold-=c.g;(o.bld=o.bld||{})[d.bld]=lv+1;const b=BLD.find(x=>x[0]===d.bld);setTimeout(()=>dialog(b[1],Lt`<p>Готово! ${b[1]} — уровень ${lv+1}. ${b[4](lv+1)}.</p>`,[[Lx('Отлично')]]),0)}
  else if(d.buy){const p=shopP(SHOP.find(x=>x[0]===d.buy)[3],d.buy);if(o.gold<p)return;o.gold-=p;if(d.buy==='arrows')o.arrows=(o.arrows||0)+10;else if(d.buy==='potion')o.potions++;else if(d.buy==='oil')o.oil=(o.oil||0)+1;else if(d.buy==='picks')o.picks=(o.picks||0)+1;else if(d.buy==='ps'||d.buy==='pm')o[d.buy]=(o[d.buy]||0)+1;else o.food++}
  h.hp=maxHp();save();renderHome();hud();drawCamp();
});
// Кузница: долгое нажатие на значок вещи — карточка (короткое — отметка в «Разобрать», выбор в «Улучшить»)
let lpT=0,lpDone=0;
$('#home').addEventListener('pointerdown',e=>{const b=e.target.closest('.ftl,.fst');clearTimeout(lpT);lpDone=0;if(!b)return;lpT=setTimeout(()=>{const k=b.dataset.fsel?smKey(b.dataset.fsel):'s:'+b.dataset.si;if(!k)return;lpDone=1;homeCard(k)},480)});
['pointerup','pointercancel','pointerleave','scroll'].forEach(ev=>$('#home').addEventListener(ev,()=>clearTimeout(lpT),true));
// герой в Арсенале: тёмный фон, тёплый свет снизу, искры, тень под ногами (витраж убран 2026-12-16)
function drawNiche(cv,ts){const w=cv.clientWidth,hh=cv.clientHeight;if(!w||!hh)return;const r=Math.min(2,devicePixelRatio||1);
  if(cv.width!==Math.round(w*r)||cv.height!==Math.round(hh*r)){cv.width=Math.round(w*r);cv.height=Math.round(hh*r)}
  const g=cv.getContext('2d'),t=(ts||0)/1000,cx=w/2,yb=hh*.9,fl=1+Math.sin(t*7)*.04+Math.sin(t*11.3)*.03;g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,hh);
  let gl=g.createRadialGradient(cx,yb,4,cx,yb,Math.min(w*.5,hh*.8)*fl);gl.addColorStop(0,'rgba(255,130,50,.34)');gl.addColorStop(.5,'rgba(255,110,40,.1)');gl.addColorStop(1,'rgba(255,110,40,0)');g.fillStyle=gl;g.fillRect(0,0,w,hh);
  gl=g.createRadialGradient(cx,hh*.45,4,cx,hh*.45,w*.42);gl.addColorStop(0,'rgba(255,190,120,.08)');gl.addColorStop(1,'rgba(255,190,120,0)');g.fillStyle=gl;g.fillRect(0,0,w,hh);
  g.fillStyle='rgba(8,5,6,.85)';g.beginPath();g.ellipse(cx,yb,Math.min(w*.3,hh*.32),hh*.05,0,0,7);g.fill();
  for(let i=0;i<12;i++){const sp=12+(i%5)*6,y=yb-((t*sp+i*53)%(yb*.9)),x=w*.18+((i*61.7+Math.sin(t*.9+i)*9)%(w*.64)+w*.64)%(w*.64),a=Math.min(1,y/yb*1.3)*(.5+.5*Math.sin(t*3+i));g.fillStyle=`rgba(255,${150+(i%3)*30},70,${a*.7})`;g.fillRect(x,y,i%4?1.6:2.4,i%4?1.6:2.4)}
  const s=Math.min(w*1.1,hh*.9),bob=Math.sin(t*2.1)*s*.006;g.imageSmoothingEnabled=false;g.drawImage(sprite('hero',0,Math.round(s)),cx-s/2,yb-s*.94+bob,s,s);
}

// сцена лагеря на главном экране (2026-12-16): пиксель-арт в духе заставки — ночь, костёр, герой в его свете, палатки, знамя Ордена,
// вдали светятся ворота фронта, искры. Рисуется в малом холсте (~150 пикселей в ширину) и растягивается без сглаживания
let ccv=null,cLast=0,campBurst=0;const CSP=[];
// своя случайность для искр костра: анимация не должна тратить игровой Math.random (иначе бот и игра расходятся)
let crS=12345;const crr=()=>(crS=(Math.imul(crS,1103515245)+12345)>>>0)/4294967296;
/* сцена лагеря v2 (макет владельца 2026-12-22): знамя и палатка Ордена, костёр в камнях, красная палатка, кузня с наковальней.
   Неподвижное рисуется один раз в cbg; каждый кадр — звёзды, знамя, огни, искры и герой */
let cbg=null;
function campBg(LW,LH,gy,fx,fy){const b=document.createElement('canvas');b.width=LW;b.height=LH;const g=b.getContext('2d');
  const F=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},P=(x,y,col)=>F(x,y,1,1,col),X=f=>Math.round(LW*f),rn=tHash,RH=Math.min(LH,112);
  ['#0a0a18','#0c0c1c','#0f0e21','#131126','#17142b','#1c1830','#221c34'].forEach((col,i,A)=>F(0,Math.floor(gy*i/A.length),LW,Math.ceil(gy/A.length)+1,col));
  for(let x=0;x<LW;x++){const hh=RH*.2+RH*.09*(Math.sin(x*.045+1)*.6+Math.sin(x*.11+2)*.4),y0=Math.round(gy-hh);F(x,y0,1,gy-y0,'#1c1a34')} // дальняя гряда
  for(let i=0;i<26;i++){const x=Math.round(i*LW/25+rn(i+40)*4-2),h=Math.round(LH*(.12+rn(i+60)*.1));for(let j=0;j<h;j++){const w=Math.max(1,Math.round((j/h)*5));F(x-w,gy-h+j,w*2,1,i%2?'#0f1622':'#131c2a')}} // ели
  for(let y=gy;y<LH;y++)for(let x=0;x<LW;x++){const d=Math.hypot((x-fx)/1.9,(y-fy)*1.15),n=rn(x*7+y*131);let col=d<14?'#6a4424':d<24?'#523620':d<36?'#3e2a1a':d<52?'#2e2015':'#1e1710';if(n<.13)col=d<24?'#7a5230':d<52?'#3a2a1c':'#17120c';else if(n>.9)col=d<36?'#3a2616':'#120e0a';P(x,y,col)}
  for(let i=0;i<70;i++){const x=Math.floor(rn(i+300)*LW),y=gy+1+Math.floor(rn(i+400)*(LH-gy-2));if(Math.hypot((x-fx)/1.9,(y-fy)*1.15)<26)continue;P(x,y,'#2c3a1c');P(x,y-1,i%2?'#3a4a22':'#24301a');if(i%3===0)P(x+1,y,'#1c2614')}
  const rock=(x,y,w)=>{F(x,y-2,w,3,'#4a4650');F(x+1,y-3,w-2,1,'#625e6a');F(x,y,w,1,'#2a2830');P(x+1,y-2,'#7a7684')};
  rock(X(.07),LH-5,8);rock(X(.22),LH-3,6);rock(X(.63),LH-4,9);rock(X(.92),LH-6,7);rock(X(.52),gy+5,4);
  {const px=X(.075),top=gy-Math.round(RH*.36);F(px,top,2,gy-top+7,'#5a4028');F(px,top,1,gy-top+7,'#7a5a38');F(px-1,top-2,4,2,'#c9a25a')} // древко знамени
  {const tx=X(.225),w=58,h=Math.round(RH*.3),top=gy+4-h; // палатка Ордена
    for(let j=0;j<h;j++){const hw=Math.round(8+(w/2-8)*j/h);F(tx-hw,top+j,hw,1,'#b79a70');F(tx,top+j,hw,1,'#8f7652');P(tx-hw,top+j,'#d6bc8e');P(tx+hw-1,top+j,'#5e4c34')}
    F(tx-8,top-1,16,2,'#d6bc8e');F(tx-1,top-4,2,4,'#5a4028');
    for(let j=0;j<h*.6;j++){const hw=Math.round(2+5*j/(h*.6));F(tx+10-hw,gy+4-Math.round(h*.6)+j,hw*2,1,j>h*.3?'#c8641c':'#3a2414')}
    F(tx-15,top+Math.round(h*.38),2,9,'#6e2a22');F(tx-18,top+Math.round(h*.38)+3,8,2,'#6e2a22');
    const box=(x,y,s)=>{F(x,y-s,s,s,'#6a4a2a');F(x,y-s,s,1,'#8a6438');F(x,y-1,s,1,'#3a2814');F(x+Math.floor(s/2),y-s,1,s,'#4a3420')};box(tx-34,gy+7,9);box(tx-25,gy+8,7);box(tx-31,gy-2,7)}
  {const tx=X(.69),w=40,h=Math.round(RH*.2),top=gy+1-h;for(let j=0;j<h;j++){const hw=Math.round(3+(w/2-3)*j/h);F(tx-hw,top+j,hw,1,'#93352b');F(tx,top+j,hw,1,'#6c231d');P(tx-hw,top+j,'#b84a3c')} // красная палатка
    for(let j=0;j<h*.5;j++){const hw=Math.round(1+3*j/(h*.5));F(tx-3-hw,gy+1-Math.round(h*.5)+j,hw*2,1,j>h*.25?'#b8581a':'#2a1410')}F(tx-1,top-3,2,3,'#5a4028')}
  {const qx=X(.885),bw=28,bh=Math.round(RH*.2),top=gy+3-bh,ch=Math.round(RH*.16); // кузня: горн, труба, навес, наковальня
    F(qx-bw/2,top,bw,bh,'#5a5258');for(let j=0;j<bh;j+=4)for(let i=0;i<bw;i+=6){F(qx-bw/2+i+(j%8?3:0),top+j,5,3,'#6c646a');P(qx-bw/2+i+(j%8?3:0),top+j,'#8a8288')}
    F(qx-bw/2-1,top-2,bw+2,2,'#7a7278');F(qx+3,top-ch,9,ch,'#5a5258');F(qx+2,top-ch-2,11,2,'#7a7278');for(let j=2;j<ch;j+=4)F(qx+4+(j%8?3:0),top-ch+j,4,2,'#6c646a');
    const ow=14,oh=Math.round(bh*.55),oy=gy+3-oh;F(qx-ow/2,oy,ow,oh,'#2a0e08');F(qx-ow/2+1,oy-1,ow-2,1,'#2a0e08');
    const ax=qx-bw/2-22;F(ax,top-1,24,2,'#6a4a2a');F(ax,top-1,24,1,'#8a6438');F(ax+2,top+1,2,gy+4-top,'#5a4028');F(ax+12,top+1,1,6,'#3a2a1a');F(ax+11,top+7,3,3,'#8a8288');
    const nx=ax+13,ny=gy+7;F(nx-5,ny-7,11,3,'#4a4852');F(nx-7,ny-7,3,2,'#5c5a66');F(nx-5,ny-7,11,1,'#8a8896');F(nx-2,ny-4,5,2,'#3a3840');F(nx-4,ny-2,9,2,'#4a4852')}
  for(let i=0;i<9;i++){const a=i/9*Math.PI*2,x=fx+Math.cos(a)*11,y=fy+Math.sin(a)*3.5;F(x-2,y-1,4,3,'#4a4650');F(x-2,y-1,4,1,'#76727e')} // камни костра
  F(fx-7,fy-1,14,2,'#4a2a16');F(fx-5,fy-2,10,1,'#6e3e1c');return b}
function drawCampPx(c,ts){const cw=c.clientWidth,ch=c.clientHeight;if(!cw||!ch)return;
  const dp=Math.max(1,devicePixelRatio||1),Wd=Math.round(cw*dp),Hd=Math.round(ch*dp);if(c.width!==Wd||c.height!==Hd){c.width=Wd;c.height=Hd}
  const k=Math.max(1,Math.round(Wd/200)),LW=Math.ceil(Wd/k),LH=Math.ceil(Hd/k);
  if(!ccv||ccv.width!==LW||ccv.height!==LH){ccv=document.createElement('canvas');ccv.width=LW;ccv.height=LH;cbg=null}
  const g=ccv.getContext('2d'),t=RM?0:(ts||0)/1000,dt=Math.min(.05,Math.max(0,((ts||0)-cLast)/1000));cLast=ts||0;
  const F=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},P=(x,y,col)=>F(x,y,1,1,col),X=f=>Math.round(LW*f);
  const RH=Math.min(LH,112),gy=LH-Math.round(RH*.42),fl=1+.05*Math.sin(t*7.3)+.04*Math.sin(t*12.1),fx=X(.385),fy=Math.round(gy+(LH-gy)*.52);
  if(!cbg)cbg=campBg(LW,LH,gy,fx,fy);g.drawImage(cbg,0,0);
  for(let i=0;i<60;i++){const x=Math.floor(tHash(i)*LW),y=Math.floor(tHash(i+200)*gy*.7);if(y<gy-RH*.3&&Math.sin(t*(.6+tHash(i+19))+i*5)>-.4)P(x,y,i%7===0?'#cfd3f0':i%3?'#3a3a5c':'#7a7ca8')}
  {const px=X(.075),top=gy-Math.round(RH*.36); // полотнище знамени колышется
    for(let i=0;i<11;i++){const wv=Math.round(Math.sin(t*2.2-i*.55)*(i/11)*1.4),len=i<3||i>7?14:17;F(px+2+i,top+2+wv,1,len,i===10?'#5e1a18':i===0?'#b23a30':'#8e2a24');
      if(i===4||i===5)F(px+2+i,top+5+wv,1,8,'#e0c070');if(i>=2&&i<=7)F(px+2+i,top+7+wv,1,2,'#e0c070')}}
  {const qx=X(.885),bh=Math.round(RH*.2),ow=14,oh=Math.round(bh*.55),oy=gy+3-oh,s=Math.ceil((oh-2)/4); // жар горна
    ['#f8a030','#f07a1c','#d8500f','#a8300a'].forEach((col,i)=>F(qx-ow/2+1,oy+1+i*s,ow-2,Math.min(s,oh-1-i*s),col));for(let i=0;i<4;i++)if(Math.sin(t*5+i*2)>-.5)F(qx-ow/2+2+i*3,gy+1,2,2,'#ffd36a');
    g.globalCompositeOperation='lighter';for(let r=22;r>4;r-=6){g.fillStyle=`rgba(255,120,30,${(.05*fl).toFixed(3)})`;g.fillRect(qx-r,gy-2,r*2,10)}g.globalCompositeOperation='source-over'}
  g.globalCompositeOperation='lighter';[[46,.04],[32,.05],[20,.07]].forEach(([r,a])=>{const rr=r*fl;g.fillStyle=`rgba(255,140,40,${a})`;for(let y=-Math.round(rr*.6);y<=rr*.6;y++){const w=rr*Math.sqrt(Math.max(0,1-(y/(rr*.6))**2));g.fillRect(Math.round(fx-w),Math.round(fy-8+y),Math.round(w*2),1)}});g.globalCompositeOperation='source-over';
  const fr=Math.floor(t*9)%3;[15,14,14,13,12,12,11,10,9,8,7,6,5,5,4,3,3,2,2,1,1].forEach((w,i)=>{const sx=Math.round(Math.sin(i*.9+fr*2.1)*(i>2?1.3:0));F(Math.round(fx-w/2)+sx,fy-3-i,w,1,i<3?'#e2483f':i<8?'#ff8a2a':i<14?'#ffb83a':'#ffe27a');if(w>6)F(Math.round(fx-w/4)+sx,fy-3-i,Math.round(w/2),1,i<4?'#ff9a3a':i<10?'#ffd36a':'#fff6d0')});
  const hs=Math.round(RH*.56),hx=X(.565)-hs/2,hy=fy+5-hs*.92;
  if(!RM&&crr()<dt*12)CSP.push({x:fx+(crr()-.5)*6,y:fy-14,vx:(crr()-.5)*5,vy:-10-crr()*8,l:1+crr()*1.4,a:0});
  if(campBurst){campBurst=0;const bx=hx+hs/2,by=hy+hs*.1;for(let i=0;i<36;i++){const a=crr()*Math.PI*2,v=8+crr()*16;CSP.push({x:bx,y:by,vx:Math.cos(a)*v,vy:Math.sin(a)*v-8,l:.8+crr()*1.2,a:0})}}
  for(let i=CSP.length-1;i>=0;i--){const q=CSP[i];q.a+=dt;q.x+=q.vx*dt+Math.sin(t*3+i)*dt*3;q.y+=q.vy*dt;if(q.a>q.l||q.y<0){CSP.splice(i,1);continue}P(q.x,q.y,q.a/q.l<.5?'#ffd36a':'#e2683a')}
  const o=c.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(ccv,0,0,LW*k,LH*k);
  // герой — своим спрайтом (в надетом), справа от костра, в его свете
  o.fillStyle='rgba(0,0,0,.35)';o.fillRect(Math.round((hx+hs*.28)*k),Math.round((fy+3)*k),Math.round(hs*.44*k),2*k);
  o.drawImage(sprite('hero',0,hs*k/dp),Math.round(hx*k),Math.round(hy*k),hs*k,hs*k);
  c._fire=[fx*k/dp,(fy-6)*k/dp];c._hero=[(hx+hs/2)*k/dp,hy*k/dp];
  const ft=c.parentNode&&c.parentNode.querySelector('.ftip');if(ft){const L=Math.round(c._fire[0]-ft.offsetWidth/2)+'px',T=Math.round(c._fire[1]+18)+'px';if(ft.style.left!==L)ft.style.left=L;if(ft.style.top!==T)ft.style.top=T}} // где костёр и макушка героя (в CSS-пикселях): для тапов и подписи
// «Ты вернулся» (общий дизайн шага 2): герой у костра и добыча; поражение — костёр погас, тлеют угли
let rcv=null;
/* «Ты вернулся»: победа — герой у костра с сундуком; поражение — сидит у тлеющих углей, голова опущена (силуэт, лицом к огню) */
let rpc=null; /* поражение: поза «сидит, голова опущена» собирается из спрайта героя */
function drawRet(c,ts){const cw=c.clientWidth,ch=c.clientHeight;if(!cw||!ch)return;const ok=c.dataset.ok==='1';
  const dp=Math.max(1,devicePixelRatio||1),Wd=Math.round(cw*dp),Hd=Math.round(ch*dp);if(c.width!==Wd||c.height!==Hd){c.width=Wd;c.height=Hd}
  const k=Math.max(1,Math.round(Wd/96)),LW=Math.ceil(Wd/k),LH=Math.ceil(Hd/k);
  if(!rcv||rcv.width!==LW||rcv.height!==LH){rcv=document.createElement('canvas');rcv.width=LW;rcv.height=LH}
  const g=rcv.getContext('2d'),t=(ts||0)/1000,F=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},P=(x,y,col)=>F(x,y,1,1,col);
  const gy=Math.round(LH*.64),fl=1+.05*Math.sin(t*7.3)+.04*Math.sin(t*12.1);
  ['#08070b','#0b090e','#0e0b11','#120e14','#16111a'].forEach((col,i,A)=>F(0,Math.floor(gy*i/A.length),LW,Math.ceil(gy/A.length)+1,col));
  for(let x=0;x<LW;x++){const hh=LH*.2*(1-Math.sin(x/LW*Math.PI))+LH*.05*(.5+.5*Math.sin(x*.31+1));F(x,0,1,hh,'#050407')} // свод пещеры
  for(let x=0;x<LW;x++){const hh=LH*.08*(.5+.5*Math.sin(x*.13+2)),y0=Math.round(gy-hh);F(x,y0,1,gy-y0,'#1a141c')}
  F(0,gy,LW,LH-gy,'#15100d');for(let i=0;i<LW*(LH-gy)*.08;i++)P(Math.floor(tHash(i*3+5)*LW),gy+Math.floor(tHash(i*3+6)*(LH-gy)),tHash(i*3+7)<.5?'#1e1712':'#0c0907');
  const fx=Math.round(LW*(ok?.42:.4)),fy=Math.round(gy+(LH-gy)*.5);
  /* тёплый свет: на победе — широкий, до стен и свода; на поражении — тусклое красное пятно у углей */
  g.globalCompositeOperation='lighter';
  (ok?[[70,.045],[48,.06],[30,.08],[16,.1]]:[[20,.05],[10,.08]]).forEach(([r,a])=>{const rr=r*fl,ry=Math.round(rr*.62);g.fillStyle=ok?`rgba(255,128,40,${a})`:`rgba(200,50,20,${a})`;for(let y=-ry;y<=ry;y++){const w=rr*Math.sqrt(Math.max(0,1-(y/ry)**2));g.fillRect(Math.round(fx-w),fy+y-6,Math.round(w*2),1)}});
  g.globalCompositeOperation='source-over';
  F(fx-8,fy,16,2,'#4a2a16');F(fx-7,fy-1,14,1,'#5e361c');F(fx-9,fy+1,3,1,'#3a2010');F(fx+6,fy+1,3,1,'#3a2010'); // поленья
  if(ok){const fr=Math.floor(t*9)%3;[13,12,12,11,10,9,8,7,5,4,3,2,1].forEach((w,i)=>{const sx=fr===1&&i>2?1:fr===2&&i>2?-1:0;F(Math.round(fx-w/2)+sx,fy-2-i,w,1,i<3?'#e2483f':i<7?'#ff9a3a':i<10?'#ffd36a':'#fff6d0')});
    for(let i=0;i<7;i++){const a=(t*.7+i*.15)%1;P(fx+Math.sin(t*1.3+i*2)*4*a+(i-3),fy-12-a*24,a<.5?'#ffd36a':'#e2683a')}}
  else{F(fx-6,fy-2,12,1,'#3a3036');F(fx-4,fy-3,8,1,'#4a4044');F(fx-2,fy-4,4,1,'#3a3036');for(let i=0;i<6;i++)if(Math.sin(t*2+i*1.7)>.1)P(fx-5+i*2,fy-2-(i%2),i%3?'#c2410c':'#ff6a2a');
    for(let i=0;i<3;i++){const a=(t*.25+i*.33)%1;g.globalAlpha=.5*(1-a);P(fx+Math.sin(t*.8+i*2)*2*a,fy-6-a*16,'#6a6068');g.globalAlpha=1}} // тонкий дым
  const o=c.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(rcv,0,0,LW*k,LH*k);
  if(ok){const hs=Math.round(LH*.6),hx=fx+6,hy=fy+3-hs*.92;o.drawImage(sprite('hero',0,hs*k/dp),Math.round(hx*k),Math.round(hy*k),hs*k,hs*k);
    const bs=Math.round(LH*.3);o.drawImage(sprite('chest',0,bs*k/dp),Math.round((fx-9-bs)*k),Math.round((fy+3-bs)*k),bs*k,bs*k)}
  else{const hD=Math.round(LH*.78*k),sp=sprite('hero',0,hD/dp),sw=sp.width,gY=Math.round((fy+3)*k),x0=Math.round((fx+3)*k);
    if(!rpc||rpc.width!==hD){rpc=document.createElement('canvas');rpc.width=rpc.height=hD}const q=rpc.getContext('2d');q.setTransform(1,0,0,1,0,0);q.clearRect(0,0,hD,hD);q.imageSmoothingEnabled=false;
    const nk=.22,tb=.6,dy=Math.round(hD*.24),sx=.62,R=(a,b)=>Math.round(a*b); /* сидит: туловище ниже, ноги поджаты (сжаты), голова склонена к огню; меч стоит рядом */
    q.drawImage(sp,R(.08,sw),R(tb,sw),R(.84,sw),R(1-tb,sw),R(.02,hD),R(tb,hD)+dy-R(.02,hD),R(.84,hD),R(.18,hD)); // колени — сжатые ноги, чуть к огню
    q.drawImage(sp,0,R(nk,sw),sw,R(tb-nk,sw),0,R(nk,hD)+dy,hD,R(tb-nk,hD));
    q.drawImage(sp,R(sx,sw),0,sw-R(sx,sw),R(nk,sw),R(sx,hD),dy+R(.04,hD),hD-R(sx,hD),R(nk,hD)); // верх меча — не наклоняется
    const px=hD*.45,py=nk*hD+dy+hD*.02;q.save();q.translate(px,py);q.rotate(-.3);q.drawImage(sp,0,0,R(sx,sw),R(nk,sw),-px,-nk*hD+hD*.06,R(sx,hD),R(nk,hD));q.restore();
    q.globalCompositeOperation='source-atop';const gr=q.createLinearGradient(0,0,hD,0);gr.addColorStop(0,'rgba(255,110,40,.3)');gr.addColorStop(.45,'rgba(14,8,14,.42)');gr.addColorStop(1,'rgba(8,5,10,.7)');q.fillStyle=gr;q.fillRect(0,0,hD,hD);q.globalCompositeOperation='source-over';
    const bot=Math.round(hD*(tb+.16))+dy;o.drawImage(rpc,x0,gY-bot)}}
function drawCamp(ts){
  document.querySelectorAll('#dB canvas.retcv').forEach(cv=>drawRet(cv,ts));
  const c=$('#camp');if($('#home').hidden)return;
  {const cc=$('#campc');if(cc)drawCampPx(cc,ts)}
  document.querySelectorAll('#homeBody canvas.nichecv').forEach(cv=>drawNiche(cv,ts));if(!c.offsetWidth)return;
  const w=c.clientWidth,hh=c.clientHeight,r=Math.min(3,devicePixelRatio||1);
  if(c.width!==Math.round(w*r)){c.width=Math.round(w*r);c.height=Math.round(hh*r)}
  const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);
  let bg=g.createLinearGradient(0,0,0,hh);bg.addColorStop(0,'#0c0a0e');bg.addColorStop(1,'#231a1c');g.fillStyle=bg;g.fillRect(0,0,w,hh);
  g.fillStyle='#17131a';g.beginPath();g.moveTo(0,hh);g.lineTo(0,hh*.25);g.quadraticCurveTo(w*.5,-hh*.35,w,hh*.25);g.lineTo(w,hh);g.closePath();g.fill();
  g.fillStyle='#2a2025';g.fillRect(0,hh*.82,w,hh*.18);
  const fx=w*.5,fy=hh*.8,fl=1+Math.sin((ts||0)/140)*.05;
  let gl=g.createRadialGradient(fx,fy,4,fx,fy,hh*1.1*fl);gl.addColorStop(0,'rgba(255,140,60,.45)');gl.addColorStop(1,'rgba(255,140,60,0)');g.fillStyle=gl;g.fillRect(0,0,w,hh);
  g.fillStyle='#4a2f1d';g.save();g.translate(fx,fy);g.rotate(.25);g.fillRect(-26,-4,52,8);g.rotate(-.5);g.fillRect(-26,-4,52,8);g.restore();
  const fs=hh*.32*fl;
  g.beginPath();g.moveTo(fx-18,fy);g.quadraticCurveTo(fx-20,fy-fs*.5,fx,fy-fs);g.quadraticCurveTo(fx+20,fy-fs*.5,fx+18,fy);g.closePath();
  let ff=g.createLinearGradient(0,fy-fs,0,fy);ff.addColorStop(0,'#ffd36a');ff.addColorStop(1,'#e2483f');g.fillStyle=ff;g.fill();
  g.beginPath();g.moveTo(fx-8,fy);g.quadraticCurveTo(fx-9,fy-fs*.35,fx,fy-fs*.6);g.quadraticCurveTo(fx+9,fy-fs*.35,fx+8,fy);g.fillStyle='#fff1b8';g.fill();
  const s=hh*.55;g.drawImage(sprite('hero',0,128),fx+s*.35,fy-s*.86,s,s);
  g.drawImage(sprite('chest',0,128),fx-s*1.45,fy-s*.8,s*.8,s*.8);
  g.drawImage(sprite('food',0,128),fx-s*.85,fy-s*.62,s*.6,s*.6);
}
let LSC=null;
function loading(sub,sc,ttl,txt,btn){
  const L=$('#load');LSC=sc?{...sc,v:sc.v!=null?sc.v:R(0,3),t0:performance.now()}:null;$('#lgo').textContent=btn||Lx('В путь');$('#lsub').textContent=sub||Lx('Вылазка начинается');$('#ln').textContent=ttl||B.name;$('#lx').textContent=txt||B.text;$('#lp').style.width='0';$('#lgo').style.visibility='hidden';L.hidden=false;
  const t0=performance.now();
  const tick=ts=>{if(L.hidden)return;drawLoad(ts);const k=Math.min(1,(ts-t0)/1600);$('#lp').style.width=k*100+'%';if(k>=1){$('#lgo').style.visibility='visible'}requestAnimationFrame(tick)};
  requestAnimationFrame(tick);
}
$('#lgo').onclick=()=>{$('#load').hidden=true;const d=LSC&&LSC.done;LSC=null;if(d)d()};
function drawLoad(ts,c=$('#lc'),B=window.__B()){
  const w=c.clientWidth,h=c.clientHeight,r=Math.min(2,devicePixelRatio||1);if(!w||!h)return;
  if(c.width!==Math.round(w*r)||c.height!==Math.round(h*r)){c.width=Math.round(w*r);c.height=Math.round(h*r)}
  const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);
  let bg=g.createLinearGradient(0,0,0,h);bg.addColorStop(0,B.sky[0]);bg.addColorStop(1,B.sky[1]);g.fillStyle=bg;g.fillRect(0,0,w,h);
  const gl=g.createRadialGradient(w/2,h*.72,10,w/2,h*.72,Math.max(w,h)*.7);gl.addColorStop(0,`rgba(${B.glow},.55)`);gl.addColorStop(1,`rgba(${B.glow},0)`);g.fillStyle=gl;g.fillRect(0,0,w,h);
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  B.lay.forEach((col,i)=>{
    g.fillStyle=col;const amp=h*(.1+i*.07),n=6+i*3;
    if(B.id!=='meadow'){g.beginPath();g.moveTo(0,0);for(let k=0;k<=n;k++){const x=k/n*w;g.lineTo(x-w/n/2,amp*(.4+rnd()));g.lineTo(x,amp*.2)}g.lineTo(w,0);g.closePath();g.fill()}
    const base=h*(.62+i*.12);g.beginPath();g.moveTo(0,h);g.lineTo(0,base);
    for(let k=0;k<=n;k++){const x=k/n*w;if(B.id==='swamp'&&i<2)g.quadraticCurveTo(x-w/n/2,base-amp*(.6+rnd()),x,base-amp*.3*rnd());else g.lineTo(x,base-amp*.5*rnd()-(B.id==='cave'?amp*.6*rnd():0))}
    g.lineTo(w,h);g.closePath();g.fill();
    if(B.id==='meadow'&&i<2)for(let k=0;k<7+i*4;k++){const x=rnd()*w,y=base-amp*.3,tr=h*(.05+i*.03)*(.7+rnd()*.6);g.fillStyle=col;g.fillRect(x-2,y-tr*.4,4,tr*.5);g.beginPath();g.moveTo(x,y-tr*1.6);g.lineTo(x+tr*.5,y-tr*.2);g.lineTo(x-tr*.5,y-tr*.2);g.fill()}
    if(i===0){
      if(B.id==='crypt')for(let k=1;k<5;k++){const x=k/5*w;g.fillStyle=col;g.fillRect(x-14,h*.18,28,h*.5);g.fillStyle=`rgba(${B.glow},.9)`;g.beginPath();g.ellipse(x,h*.62-8+Math.sin(ts/200+k)*1.5,3,7,0,0,7);g.fill()}
      if(B.id==='forge'){const y=h*.7;const lv=g.createLinearGradient(0,y,0,y+h*.08);lv.addColorStop(0,'#ffd36a');lv.addColorStop(1,'#e2483f');g.fillStyle=lv;g.beginPath();g.moveTo(0,y);for(let x=0;x<=w;x+=20)g.lineTo(x,y+Math.sin(x/40+ts/400)*4);g.lineTo(w,y+h*.08);g.lineTo(0,y+h*.08);g.fill()}
      if(B.id==='cave'){g.fillStyle='rgba(120,230,240,.25)';for(let k=0;k<7;k++){const y=h*.74+k*6;g.fillRect(w*.2+Math.sin(ts/500+k)*20,y,w*.6-k*20,1.5)}}
    }
  });
  for(let k=0;k<26;k++){const x=(rnd()*w+ts*.01*(k%3+1))%w,y=h*(.2+rnd()*.6)-((ts*.02*(k%4+1))%(h*.4));
    g.fillStyle=B.id==='swamp'?'rgba(200,140,255,.8)':`rgba(${B.glow},.85)`;g.beginPath();g.arc(x,y,1+k%3*.6,0,7);g.fill()}
  if(B.id==='swamp'){for(let k=0;k<6;k++){const x=w*(.1+k*.16),y=h*.8-(k%2)*12;g.fillStyle='#e8dcc4';g.fillRect(x-1.5,y,3,10);g.fillStyle=`rgba(${B.glow},.95)`;g.beginPath();g.ellipse(x,y,9,5,0,Math.PI,0);g.fill()}}
  if(B.id==='cave'){for(let k=0;k<5;k++){const x=w*(.12+k*.19),y=h*.78-(k%2)*10;g.fillStyle=`rgba(${B.glow},.9)`;g.beginPath();g.moveTo(x,y-22);g.lineTo(x+7,y);g.lineTo(x-7,y);g.fill()}}
  if(B.id==='title')return;
  if(LSC&&c.id==='lc')return drawScene(g,w,h,ts,LSC);
  const s=Math.min(w,h)*.22;g.drawImage(sprite('hero',0,128),w/2-s/2,h*.84-s,s,s);
}
function heroProps(g,s,v,ts){
    if(v===0||v===2){g.save();g.translate(s*.8,s*.62);g.rotate(v===0?-.35:2.5);g.fillStyle=grad(g,-s*.02,0,s*.02,0,'#f4f6fa','#8a909a');g.fillRect(-s*.022,-s*.5,s*.044,s*.46);g.beginPath();g.moveTo(-s*.022,-s*.5);g.lineTo(0,-s*.56);g.lineTo(s*.022,-s*.5);g.fill();g.fillStyle='#d1a54c';g.fillRect(-s*.07,-s*.05,s*.14,s*.035);g.fillStyle='#4a3222';g.fillRect(-s*.018,-s*.015,s*.036,s*.09);g.restore()}
    if(v===1){g.fillStyle='#6b4a2e';g.save();g.translate(s*.37,s*.64);g.rotate(-.25);g.fillRect(-s*.02,-s*.4,s*.04,s*.42);g.restore();const fy=s*.2+Math.sin(ts/90)*s*.01;g.fillStyle='#ff9a3a';g.beginPath();g.ellipse(s*.29,fy,s*.05,s*.09+Math.sin(ts/70)*s*.01,0,0,7);g.fill();g.fillStyle='#ffe08a';g.beginPath();g.ellipse(s*.29,fy+s*.02,s*.025,s*.05,0,0,7);g.fill()}
    if(v===2){g.beginPath();g.arc(s*.2,s*.62,s*.17,0,7);g.fillStyle=grad(g,0,s*.45,0,s*.8,'#a3262a','#5e1416');g.fill();g.strokeStyle='#d1a54c';g.lineWidth=s*.03;g.stroke();g.fillStyle='#d1a54c';g.beginPath();g.arc(s*.2,s*.62,s*.04,0,7);g.fill()}
    if(v===3){g.save();g.translate(s*.8,s*.64);g.rotate(.12);g.fillStyle=grad(g,-s*.02,0,s*.02,0,'#8a6440','#4a3020');g.fillRect(-s*.022,-s*.58,s*.044,s*.86);g.restore();const gy=s*.06+Math.sin(ts/200)*s*.01,gl=g.createRadialGradient(s*.86,gy,1,s*.86,gy,s*.14);gl.addColorStop(0,'rgba(150,220,255,.95)');gl.addColorStop(1,'rgba(150,220,255,0)');g.fillStyle=gl;g.beginPath();g.arc(s*.86,gy,s*.14,0,7);g.fill()}
}
function drawScene(g,w,h,ts,L){
  const up=L.k!=='down',N=7,x0=w*.08,x1=w*.92,yT=h*.4,yB=h*.86,sw=(x1-x0)/N,ri=(yB-yT)/N;
  const top=i=>up?yB-(i+1)*ri:yT+i*ri,sx=i=>up?x0+i*sw:x0+i*sw;
  if(up){const lg=g.createRadialGradient(x1,yT-ri,4,x1,yT-ri,w*.6);lg.addColorStop(0,'rgba(255,214,140,.55)');lg.addColorStop(1,'rgba(255,214,140,0)');g.fillStyle=lg;g.fillRect(0,0,w,h)}
  for(let i=0;i<N;i++){const y=top(i);g.fillStyle=grad(g,0,y,0,h,'#5a534c','#1c1917');g.fillRect(sx(i)-1,y,sw+2,h-y);g.fillStyle='rgba(255,240,220,.22)';g.fillRect(sx(i),y,sw,2.5);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(sx(i)+sw-1,y,2,h-y)}
  if(!up){const dk=g.createLinearGradient(x0,0,x1,0);dk.addColorStop(0,'rgba(0,0,0,0)');dk.addColorStop(1,'rgba(0,0,0,.75)');g.fillStyle=dk;g.fillRect(0,yT-ri,w,h)}
  const per=3000,p=((ts-L.t0)%per)/per,u=p*N,i=Math.min(N-1,Math.floor(u)),fr=u-i,s=Math.min(w,h)*.24;
  const ss=t=>t<0?0:t>1?1:t*t*(3-2*t),x=x0+u*sw,hop=Math.sin(Math.min(1,Math.max(0,(fr-.55)/.45))*Math.PI)*ri*.55;
  const y=up?top(i)-ss((fr-.55)/.45)*ri-hop:top(i)+ss((fr-.55)/.45)*ri-hop;
  const al=Math.min(1,p/.08,(1-p)/.08);g.save();g.globalAlpha=Math.max(0,al);g.translate(x-s/2,y-s*.93);
  if(L.k!=='down'){g.fillStyle=grad(g,0,s*.2,0,s*.7,'#9a7448','#5a3e22');g.beginPath();g.ellipse(s*.74,s*.42,s*.2,s*.22,.3,0,7);g.fill();g.strokeStyle='#3a2612';g.lineWidth=s*.02;g.stroke();g.fillStyle='#ffd36a';g.beginPath();g.arc(s*.7,s*.24,s*.03,0,7);g.arc(s*.8,s*.27,s*.025,0,7);g.fill();g.strokeStyle='#d1a54c';g.lineWidth=s*.025;g.beginPath();g.moveTo(s*.6,s*.26);g.lineTo(s*.86,s*.3);g.stroke()}
  if(L.k==='down'&&!H_().shield){const fx=s*.16,fy=s*.18+Math.sin(ts/90)*s*.01,gl=g.createRadialGradient(fx,fy,2,fx,fy,s*1.2);gl.addColorStop(0,'rgba(255,170,70,.45)');gl.addColorStop(1,'rgba(255,170,70,0)');g.fillStyle=gl;g.fillRect(-s,-s,s*3,s*3)}
  g.drawImage(sprite('hero',0,128),0,0,s,s);
  if(L.k==='down'&&!H_().shield)heroProps(g,s,1,ts);
  if(L.k==='upboss'&&ART[L.id]){const hs=s*.42,hx=-s*.12,hy=s*.6+Math.sin(ts/160)*s*.015,k=hs/55;g.strokeStyle='#3a2612';g.lineWidth=s*.02;g.beginPath();g.moveTo(s*.2,s*.62);g.lineTo(hx+hs*.5,hy+hs*.1);g.stroke();
    g.save();g.beginPath();g.ellipse(hx+hs/2,hy+hs*.48,hs*.5,hs*.48,0,0,7);g.clip();g.translate(hx+hs/2,hy);g.scale(k,k);g.translate(-50,-6);ART[L.id](g);g.restore()}
  g.restore();
}
const STATS=[['str',Lx('Сила'),Lx('урон мечом, топором и булавой')],['agi',Lx('Ловкость'),Lx('урон луком и кинжалами, крит, уклонение')],['vit',Lx('Выносливость'),Lx('здоровье')],['int',Lx('Разум'),Lx('урон посоха')]];
const itemBy=key=>{const[a,b]=key.split(':');if(a==='v'){const h=H_();return S.home.stash.find(x=>x&&x.id===b)||SLOTS.map(([k])=>h[k]).find(x=>x&&x.id===b)||null} /* v — только посмотреть (экран «Добыча») */
  return a==='m'?(S.home.mstock||[])[+b]:a==='h'?H_()[b]:a==='b'?(S.bag&&S.bag.items[+b]):a==='g'?(S.obj&&S.obj[+b]&&S.obj[+b].k==='loot'?S.obj[+b].L.it:null):S.home.stash[+b]};
function drawDlg(){const p=$('#shp');if(p)portrait(p,'hero');drawRelicIcons($('#dB'));$('#dB').querySelectorAll('canvas[data-ic]').forEach(cv=>itemIcon(cv,itemBy(cv.dataset.ic)))}
const IC={cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/><circle cx="12" cy="12" r="6.5"/>',
bow:'<path d="M7 3c6 3 6 15 0 18"/><path d="M7 3v18"/><path d="M4 12h14"/><path d="M15 9l3 3-3 3"/>',
 coin:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/>',
 food:'<path d="M4 13a8 5.5 0 0 1 16 0v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M8.5 10.5v3M12 9.5v4M15.5 10.5v3"/>',
 potion:'<path d="M9 3h6M10 3v5.5l-5 8.5a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3L14 8.5V3"/><path d="M7.3 14.5h9.4"/>',
 oil:'<path d="M12 3c3 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6.5 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
 key:'<circle cx="8" cy="8" r="4"/><path d="M11 11l9 9M16 16l2.2-2.2M18.5 18.5l2-2"/>',
 chest:'<rect x="3" y="9" width="18" height="11" rx="2"/><path d="M3 13h18M12 11.5v3M5 9a7 4.5 0 0 1 14 0"/>',
 star:'<path d="M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.5l-5.1 2.8 1.1-5.8-4.3-4 5.8-.7z"/>',
 sword:'<path d="M20 4L9.5 14.5M20 4h-4.5M20 4v4.5M7 12.5l4.5 4.5M4 20l3.5-3.5"/>',
 swords:'<path d="M4 4l11 11M20 4L9 15M13 17l4-4M7 13l4 4M3.5 20.5l3-3M20.5 20.5l-3-3"/>',
 target:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8" fill="currentColor"/>',
 heart:'<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
 armor:'<path d="M8 4l4 2 4-2 4 3-2.5 3.5V20h-11v-9.5L4 7z"/><path d="M12 6v14"/>',
 boot:'<path d="M8 3h5v9l5.5 2.2a2.5 2.5 0 0 1 1.5 2.3V19H5v-3l3-3z"/><path d="M5 19h15"/>',
 skull:'<path d="M12 3a7.5 7.5 0 0 0-7.5 7.5c0 2.7 1.3 4.3 2.8 5.3V20h9.4v-4.2c1.5-1 2.8-2.6 2.8-5.3A7.5 7.5 0 0 0 12 3z"/><circle cx="9" cy="11" r="1.6"/><circle cx="15" cy="11" r="1.6"/><path d="M10.5 20v-2M13.5 20v-2"/>',
 flame:'<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.4-4 2.4-5 .3 1.6 1 2.6 2 3 0-3 .6-5.5.6-8z"/>',
 str:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
 agi:'<path d="M20 4C12 4 6 10 6 18l-2 2M6 18c6 0 10-4 12-8M9.5 14.5h5"/>',
int:'<path d="M12 3l2.3 5.2 5.7.6-4.3 3.8 1.3 5.6L12 15.3 7 18.2l1.3-5.6L4 8.8l5.7-.6z"/>',
staff:'<path d="M6 21L16 7"/><circle cx="17.5" cy="5.5" r="2.5"/><path d="M20.5 2.5l-1 1M21 7h-1.2"/>',
dagger:'<path d="M14 4l6-1-1 6-8 8-3-3z"/><path d="M7 13l4 4M5 19l3-3"/>',
 wind:'<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
 scroll:'<path d="M7 4h11a2 2 0 0 1 2 2v1.5h-4M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7.5"/><path d="M9 10h6M9 14h5"/>',
 helm:'<path d="M4.5 15a7.5 7.5 0 0 1 15 0v4h-15z"/><path d="M4.5 15h15M12 7.5V19"/>',
 exit:'<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
 burst:'<path d="M12 2.5l1.8 5.6 5.5-2-3.5 4.7 4.7 3.6-5.9-.2.3 6-3-5.1-3.1 5.1.4-6-5.9.2 4.6-3.6-3.5-4.7 5.5 2z"/>',
 drop:'<path d="M12 3c3 4.5 6 8 6 11a6 6 0 0 1-12 0c0-3 3-6.5 6-11z"/>',
 eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
 map:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
 crown:'<path d="M3.5 8l4.5 4 4-7 4 7 4.5-4-1.5 11h-14z"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 book:'<path d="M6 4h11a1 1 0 0 1 1 1v15H7a1.5 1.5 0 0 1-1.5-1.5V5A1 1 0 0 1 6 4z"/><path d="M9 9h6M9 13h6"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
 gem:'<path d="M6 4h12l3.5 5L12 20.5 2.5 9z"/><path d="M2.5 9h19M9 4l3 16.5L15 4"/>',
 dot:'<path d="M12 7l5 5-5 5-5-5z"/>',warn:'<path d="M12 3 2 20h20L12 3z"/><path d="M12 10v5"/><path d="M12 17.4v.2"/>'};
const I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]||IC.dot}</svg>`;
$('#msgW').querySelector('.lgi').innerHTML=I('scroll');
const DTI=[[Lx('Уровень'),'star'],[Lx('Урон'),'sword'],[Lx('Крит'),'target'],[Lx('Здоровье'),'heart'],[Lx('Броня'),'armor'],[Lx('Блок'),'shield'],[Lx('Побег'),'boot'],[Lx('Приёмы'),'scroll'],[Lx('Побеждено'),'skull'],[Lx('Рюкзак'),'chest'],[Lx('Отмычки'),'key'],[Lx('Алтарь'),'flame'],[Lx('Мастерство'),'swords'],[Lx('Цена'),'coin'],[Lx('Нрав'),'eye'],[Lx('Удар'),'sword'],[Lx('Скорость'),'wind'],[Lx('Прогноз'),'swords'],[Lx('Пришелец'),'star'],[Lx('Босс'),'crown'],[Lx('Элита'),'crown'],[Lx('Вылаз'),'map'],[Lx('Вернул'),'map'],[Lx('Погиб'),'skull'],[Lx('Глубже'),'star'],[Lx('Лучш'),'star'],[Lx('Золот'),'coin'],[Lx('Вещ'),'chest']];
const H2I={'Улучшение':'burst','Разбор':'gem','Скупка':'coin','Склад':'chest','Таланты':'star','Мастерство':'swords','Приёмы':'scroll','Добыча':'chest'};Object.assign(H2I,{'เสริมพลัง':'burst','แยกชิ้นส่วน':'gem','รับซื้อ':'coin','คลัง':'chest','พรสวรรค์':'star','ความชำนาญ':'swords','ท่าโจมตี':'scroll','ของที่ได้':'chest'});
function decor(root){if(!root)return;
  root.querySelectorAll('dl.sheet dt').forEach(dt=>{if(dt.querySelector('.i'))return;const t=dt.textContent.trim(),m=DTI.find(([k])=>t.startsWith(k));dt.insertAdjacentHTML('afterbegin',I(m?m[1]:'dot','dt'))});
  root.querySelectorAll('h2').forEach(h=>{if(h.querySelector('.i')||h.closest('.back'))return;const n=H2I[h.textContent.trim()];if(n)h.insertAdjacentHTML('afterbegin',I(n,'h2i'))})}
function bfUi(){const e=$('#bfs');if(!e)return;const t=Object.keys(BUFF).filter(buff).map(k=>Lt`<span class="bf">${I(BUFF[k][3])}${Math.ceil((S.bf[k]-Date.now())/1000)}с</span>`).join('');if(e.innerHTML!==t)e.innerHTML=t}
const setCd=id=>{(S.cdT||(S.cdT={}))[id]=Date.now()+SKILLS.find(k=>k.id===id).cd*1000*(1-SP('cd'))};
const cdLeft=id=>Math.max(0,Math.ceil((((S.cdT||{})[id]||0)-Date.now())/1000));
let skSig='';
function skUi(force){if(!F)return;const h=H_(),o=F.over;const parts=SKILLS.map(k=>{const lock=h.lvl<k.lvl,cd=cdLeft(k.id);return[k,lock,cd]});const sig=o+parts.map(x=>x[1]+':'+x[2]).join(',');if(!force&&sig===skSig)return;skSig=sig;
  $('#sk').innerHTML=parts.map(([k,lock,cd])=>`<button data-k="${k.id}"${o||lock||cd?' disabled':''} title="${k.info}">${I({power:'burst',guard:'shield',bleed:'drop'}[k.id])}${k.name}<small>${lock?Lx('с ')+k.lvl+Lx(' ур.'):cd?Lx('через ')+cd+Lx(' с'):k.info.split(',')[0]}</small></button>`).join('')}

/* ===== Арсенал → «Приёмы» (пункт 8, шаг 5а; ориентир владельца): карточка надетого оружия, слоты N/4, все приёмы с описанием ===== */
const WKI={sword:[Lx('Меч'),Lx('ближний бой')],axe:[Lx('Топор'),Lx('ближний бой')],mace:[Lx('Булава'),Lx('ближний бой')],bow:[Lx('Лук'),Lx('дальний бой')],staff:[Lx('Посох'),Lx('магия · дальний бой')],dagger:[Lx('Кинжал'),Lx('ближний бой · скрытность')]};
const arsSeg=()=>`<div class="aseg"><button data-ast="items" class="${arsT==='items'?'on':''}">${Lx('Вещи')}</button><button data-ast="tech" class="${arsT==='tech'?'on':''}">${Lx('Приёмы')}${tkAlert()?'<i class="pend">!</i>':''}</button></div>`;
/* выбор превращения: 3 варианта с ролями; первый раз — бесплатно, смена — за золото */
function tvDlg(id){const t=TECH.find(x=>x.id===id),T=TV[id],h=H_();if(!t||!T)return;const cur=(h.tv||{})[id],cost=cur!=null?TVCOST[T.lv/10]:0;let sel=cur!=null?cur:-1;
  const body=()=>`<p class="hint" style="text-align:center;margin:0 0 8px">${cur!=null?Lt`Сменить превращение — ${cost} золота (у тебя ${S.home.gold})`:Lx('Выбор можно сменить позже в лагере за золото.')}</p><div class="tvl">${T.v.map((x,i)=>x?[x[0],x[1],i]:null).filter(Boolean).map(([n,d,i])=>`<button class="tvo${i===sel?' on':''}${i===cur?' cur':''}" data-tvo="${i}"><i style="background:${TVR[i][1]}">${TVR[i][0]}</i><b>${n}${i===cur?' ✓':''}</b><small>${d}</small></button>`).join('')}</div>`;
  const go=()=>{if(sel<0||sel===cur)return;if(tvSet(id,sel)){tkCur=id;renderHome()}};
  dialog(Lt`Превращение: ${t.n}`,body(),[[cur!=null?Lt`Сменить за ${cost}`:Lx('Превратить'),go,true],[Lx('Позже')]]);
  $('#dB').onclick=e=>{const b=e.target.closest('[data-tvo]');if(!b)return;sel=+b.dataset.tvo;$('#dB').innerHTML=body();const k=$('#dK button[data-i="0"]');k.disabled=sel===cur||(cost>0&&S.home.gold<cost)}}
let tkSel=0,tkCur=null; // Арсенал → «Приёмы»: выбранный слот и приём в карточке
function techTab(){const h=H_(),w=h.weapon,wk=wKind();if(!w||!wk)return`<div class="empty">${Lx('Надень оружие — у каждого свои приёмы.')}</div>`;
  const sh=hasShield(),th=isTH(w),pool=techPool(),slots=techSlots(),open=TECH.filter(techOpen),cap=sh||thMel()?TK_MAX:3,choice=open.length>TK_MAX;
  const fill=[...slots];for(const t of pool)if(fill.length<cap&&!fill.includes(t)&&!techOpen(t))fill.push(t); // пустые места — ближайшие закрытые приёмы
  if(tkSel>=cap||!fill[tkSel])tkSel=0;let cur=TECH.find(t=>t.id===tkCur);if(!cur||!pool.includes(cur))cur=fill[tkSel]||pool[0];tkCur=cur&&cur.id;
  const ml=t=>mLvl(t.w==='shield'?'shield':wk);
  const slot=i=>{if(i>=cap)return`<div class="tk2s off"><span class="tkm tkm0"></span><b>${th?Lx('Двуручное'):Lx('Нужен щит')}</b></div>`;const t=fill[i],op=techOpen(t);
    const tn=tvReady(t)&&!((h.tv||{})[t.id]!=null);return`<button class="tk2s${choice&&i===tkSel?' sel':''}${op?'':' lock'}" data-tks="${i}">${tkImg(t,!op)}${tn?'<i class="pend tvn">✦</i>':''}<b>${t.n}</b>${op?'':`<small>${Lt`владение ${t.lv}`}</small>`}</button>`};
  const cell=t=>{const op=techOpen(t),on=slots.includes(t);
    const tn=tvReady(t)&&!((h.tv||{})[t.id]!=null);return`<button class="tk2c${t===cur?' cur':''}${op?'':' lock'}" data-tki="${t.id}">${tkImg(t,!op)}${on?'<i class="ok">✓</i>':''}${tn?'<i class="pend tvn">✦</i>':''}<b>${t.n}</b>${op?'':`<small>${Lt`владение ${t.lv}`}</small>`}</button>`};
  let card='';if(cur){const op=techOpen(cur),k=slots.indexOf(cur);let act;
    let stt='';if(!op)stt=Lt`Откроется: владение ${cur.lv} (сейчас ${ml(cur)})`;else if(k>=0&&(!choice||k===tkSel))stt=Lt`В слоте ${k+1}`; /* статус — строкой в шапке карточки, кнопка — только когда есть что сделать */
    if(stt)act='';
    else act=`<button class="tk2b go" data-tkput="1">${Lt`Поставить в слот ${tkSel+1}`}</button>`;
    let tvh='';const T=TV[cur.id];if(T&&op){const lv=tvLv(cur),v=(h.tv||{})[cur.id];
      if(lv<T.lv)tvh=`<div class="tvp"><small>${Lt`Превращение: владение ${T.lv} (сейчас ${lv})`}</small><i><u style="width:${Math.min(100,lv/T.lv*100).toFixed(0)}%"></u></i></div>`;
      else if(v==null)tvh=`<button class="tk2b tvgo" data-tvc="${cur.id}">✦ ${Lx('Выбрать превращение')}</button>`;
      else tvh=`<div class="tvc"><span><b style="color:${TVR[v][1]}">✦ ${T.v[v][0]}</b> <small>· ${TVR[v][0]}</small><br><small>${T.v[v][1]}</small></span><button class="tvch" data-tvc="${cur.id}">${Lx('Сменить')}</button></div>`}
    card=`<div class="tk2d"><div class="tk2dh">${tkImg(cur,!op,'big')}<span><b>${cur.n}${stt?` <em class="tk2st${op?'':' lk'}">${stt}</em>`:''}</b><small>${cur.w==='shield'?Lx('щит'):cur.w==='th'?Lx('двуручное'):Lx('оружие')} · ${Lt`перезарядка ${cur.cd} с`}${cur.chg?' · '+(cur.chg==='all'?Lx('все заряды'):Lt`заряды: ${cur.chg}`):''}</small></span></div><p>${cur.d[0].toUpperCase()+cur.d.slice(1)}${/[.!?]$/.test(cur.d)?'':'.'}</p>${tkLinkH(cur.id)}${tvh}${act}</div>`}
  h.tkSeen=[...new Set([...(h.tkSeen||[]),...open.map(t=>t.id)])];save();
  const wn=WKI[wk][0]+(sh?' '+Lx('и щит'):'');
  return`<div class="tk2w"><div class="tk2t">${Lt`В бою · ${wn.toLowerCase()} · ${cap} слота`}</div><div class="tk2g4">${Array.from({length:TK_MAX},(_,i)=>slot(i)).join('')}</div></div>
    <div class="tk2a"><b>${Lx('Доступные приёмы')}</b><small>${choice?Lx('слот → приём → «Поставить»'):th?Lx('двуручное — без щита'):!sh?Lx('со щитом будет 4 слота'):Lx('все открытые — в бою')}</small></div>
    <div class="tk2g3">${pool.map(cell).join('')}</div>${card}`}
