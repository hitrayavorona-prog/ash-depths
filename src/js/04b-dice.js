/* ---------- кубик d20 (проверки броском, как в настольных ролевых играх) ---------- */
// «Силой» у запертого сундука: на кубике два порога — «откроется» и «добыча цела». Сила и «Громила» снижают оба.
// Шансы ровно прежние: открыть — 0,3+0,02·Сила−0,1·ступень замка (+0,2 Громиле), от 10% до 90%; цела — половина удач (у Громилы 80%).
// Ниже порога «цела», но не ниже «откроется» — открыл, но хрупкое разбилось (золото цело). 20 — всегда чисто, 1 — всегда провал.
// (Пробовали «d20 + Сила против сложности»: у сильного героя прибавка перекрывала весь кубик — 95% чистых вместо 72%.)
function forceP(t){return Math.max(.1,Math.min(.9,.3+stA('str')*.02-t*.1))}
function forceNeed(t){return Math.max(2,21-Math.round(forceP(t)*20)-(has('v_luck')?1:0))} // 6г: Благосклонность — +1 к броску
function forceClean(t){return Math.max(forceNeed(t),21-Math.round(forceP(t)*.5*20)-(has('v_luck')?1:0))}
function forceRoll(t){const d=R(1,20),need=forceNeed(t),clean=forceClean(t);
  return{d,need,clean,out:d===20||d>=clean?'open':d>=need?'broke':'fail'}}
function forceChance(t){return(21-forceNeed(t))/20}

// рисунок кубика: малая картинка с крупными пикселями (как спрайты), число — поверх, чётко
const DIE_PAL={base:'#d8cdb4',hi:'#f4ecd8',mid:'#b8aa8c',lo:'#8a7c62',ink:'#2a2018'};
function dieSprite(tint){const N=36,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d'),m=N/2,r=16;
  const P=k=>[m+r*Math.cos((k*60-90)*Math.PI/180),m+r*Math.sin((k*60-90)*Math.PI/180)],I=k=>[m+r*.52*Math.cos((k*120-90)*Math.PI/180),m+r*.52*Math.sin((k*120-90)*Math.PI/180)+1];
  const tri=(a,b,c2,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.lineTo(...c2);g.closePath();g.fill()};
  const p=[0,1,2,3,4,5].map(P),i=[0,1,2].map(I),pal=tint||DIE_PAL;
  tri(p[0],p[1],i[0],pal.hi);tri(p[5],p[0],i[0],pal.hi);tri(p[1],i[1],i[0],pal.base);tri(p[5],i[0],i[2],pal.base);
  tri(p[1],p[2],i[1],pal.mid);tri(p[4],p[5],i[2],pal.mid);tri(p[2],p[3],i[1],pal.lo);tri(p[3],p[4],i[2],pal.lo);tri(p[3],i[2],i[1],pal.mid);
  tri(i[0],i[1],i[2],pal.base);
  g.strokeStyle=pal.ink;g.lineWidth=1;g.beginPath();p.forEach((q,k)=>k?g.lineTo(...q):g.moveTo(...q));g.closePath();
  i.forEach((q,k)=>{g.moveTo(...q);g.lineTo(...i[(k+1)%3])});[[0,0],[0,1],[0,5],[1,1],[1,2],[1,3],[2,3],[2,4],[2,5]].forEach(([a,b])=>{g.moveTo(...i[a]);g.lineTo(...p[b])});g.stroke();
  // жёсткие пиксели: убираем полупрозрачные края
  const D=g.getImageData(0,0,N,N),x=D.data;for(let k=3;k<x.length;k+=4)x[k]=x[k]>110?255:0;g.putImageData(D,0,0);return c}

// окно броска. o: {title, need, clean, roll:{d,out}, verdict:{open,broke,fail,crit}}. Сначала игрок видит, сколько нужно, и сам жмёт «Бросить»; тап во время броска — сразу итог, тап на итоге — сразу дальше; done() — после «Дальше»
function diceRoll(o,done){
  let ov=$('#forge');if(!ov){ov=document.createElement('div');ov.id='forge';ov.innerHTML='<canvas></canvas><div class="fres"></div>';document.body.append(ov)}
  const cv=ov.querySelector('canvas'),fr=ov.querySelector('.fres');ov.hidden=false;
  const W=340,H=300,dpr=Math.min(3,devicePixelRatio||1);cv.width=W*dpr;cv.height=H*dpr;const g=cv.getContext('2d');
  const r=o.roll,crit=r.d===20,fum=r.d===1,res=crit?'crit':r.out,DUR=RM?.25:.8;
  const spr=dieSprite(),sprC=crit?dieSprite({base:'#f0c458',hi:'#fff4c0',mid:'#d8a640',lo:'#a87420',ink:'#3a2408'}):fum||r.out==='fail'?dieSprite({base:'#b86a5e',hi:'#e0968a',mid:'#8a4a40',lo:'#5e2e28',ink:'#1e0c0a'}):spr;
  const col={crit:'#ffd36a',open:'#9be08a',broke:'#e8c27a',fail:'#ff7a70'}[res];
  let st='wait',closed=false,landT=0,t0=0,last=0,face=R(1,20),nextF=0,raf,parts=[],shake=0;const rnd=(a,b)=>a+Math.random()*(b-a);
  const head=()=>`<div class="fg" style="margin-bottom:6px">${o.title}</div><div class="ft" style="font-size:19px">${Lt`Нужно выбросить ${o.need}+`}</div><div class="fg" style="margin:-2px 0 4px;color:#9be08a">${Lt`${o.clean}+ — добыча цела`}</div><div class="fg" style="color:var(--dim);font-size:13px;max-width:290px;margin:0 auto 12px">${Lt`${o.note} 20\u00a0— всегда чисто, 1\u00a0— всегда провал.`}</div>`;
  fr.innerHTML=head()+`<button class="main">${Lx('Бросить')}</button>`;fr.className='fres on';
  const go=()=>{if(st!=='wait')return;st='roll';t0=performance.now();fr.classList.remove('on')};
  fr.querySelector('button').onclick=e=>{e.stopPropagation();go()};
  function land(){st='end';landT=performance.now();shake=crit?10:fum||r.out==='fail'?8:4;const n=crit?40:r.out==='fail'?14:22;
    for(let k=0;k<n;k++){const a=rnd(0,Math.PI*2),v=rnd(80,crit?320:200);parts.push({x:W/2,y:140,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:rnd(.5,1.1),t:0,c:crit?(Math.random()<.5?'#fff4c0':'#ffd36a'):col})}
    try{navigator.vibrate&&navigator.vibrate(crit?[40,40,90]:60)}catch(e){}
    fr.innerHTML=`<div class="ft" style="color:${col}">${o.verdict[res]}</div><div class="fg">${Lt`Выпало ${r.d} · нужно ${o.need}+, добыча цела — с ${o.clean}+`}</div>`;
    fr.classList.add('on');setTimeout(close,crit?1400:1100)} // дальше — само, без лишней кнопки; тап — сразу
  function close(){if(closed)return;closed=true;cancelAnimationFrame(raf);ov.onclick=null;ov.hidden=true;fr.className='fres';fr.innerHTML='';done&&done()}
  ov.onclick=()=>{if(st==='wait')go();else if(st==='roll')t0-=DUR*1000;else if(st==='end'&&performance.now()-landT>200)close()};
  function frame(now){const dt=Math.min(.05,last?(now-last)/1000:0);last=now;
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
    const bg=g.createRadialGradient(W/2,150,10,W/2,150,200);bg.addColorStop(0,st==='end'?col+'55':'rgba(255,190,110,.18)');bg.addColorStop(1,'rgba(20,12,10,0)');g.fillStyle=bg;g.fillRect(0,0,W,H);
    let x=W/2,y=140,rot=0,sc=1,img=spr,num=face;
    if(st==='wait'){const t=now/1000;y+=Math.sin(t*2.2)*4;rot=Math.sin(t*1.3)*.08;num=20}
    else if(st==='roll'){const p=Math.min(1,(now-t0)/1000/DUR),e=1-Math.pow(1-p,3);
      // бросок: взлетает, крутится, отскакивает и замирает; грани мелькают всё реже
      y=140-Math.abs(Math.sin(e*Math.PI*2.5))*(1-e)*110;rot=(1-e)*e*28;sc=1+.15*Math.sin(e*Math.PI);
      if(now>=nextF){let f;do f=R(1,20);while(f===face);face=f;nextF=now+30+p*p*220}num=face;if(p>=1)land()}
    else{img=sprC;num=r.d;rot=0}
    if(shake){shake=Math.max(0,shake-dt*30);x+=rnd(-shake,shake);y+=rnd(-shake,shake)}
    // тень
    g.fillStyle='rgba(0,0,0,.4)';g.beginPath();g.ellipse(W/2,232,62*(1-(140-y)/300),10,0,0,7);g.fill();
    if(st==='end'&&crit){g.save();g.translate(W/2,140);g.rotate(now/1600);g.fillStyle='rgba(255,220,120,.16)';for(let k=0;k<10;k++){g.rotate(Math.PI/5);g.beginPath();g.moveTo(0,0);g.lineTo(-14,-150);g.lineTo(14,-150);g.fill()}g.restore()}
    g.save();g.translate(x,y);g.rotate(rot);g.scale(sc,sc);g.imageSmoothingEnabled=false;g.drawImage(img,-72,-72,144,144);
    g.font="800 40px Alegreya,'Noto Serif Thai',Georgia,serif";g.textAlign='center';g.textBaseline='middle';g.lineWidth=5;g.strokeStyle='rgba(20,12,8,.85)';
    g.strokeText(String(num),0,10);g.fillStyle=st==='end'?(crit?'#fff4c0':r.out==='fail'?'#ffd0c8':'#fffaf0'):'#fffaf0';g.fillText(String(num),0,10);g.restore();
    for(const q of parts){q.t+=dt;q.vy+=420*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;const a=1-q.t/q.l;if(a<=0)continue;g.globalAlpha=a;g.fillStyle=q.c;g.fillRect(Math.round(q.x)-2,Math.round(q.y)-2,4,4)}
    g.globalAlpha=1;parts=parts.filter(q=>q.t<q.l);
    raf=requestAnimationFrame(frame)}
  raf=requestAnimationFrame(frame);
  if(window.__diceAuto)setTimeout(go,0); // для проверок: бросок сразу
}
