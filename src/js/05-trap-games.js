/* ---------- мини-игры ловушек ---------- */
function miniGame(kind,d,end){
  const ov=$('#mg'),cv=$('#mgC'),K=$('#mgK'),M=TRAPMG[kind],Wc=300,Hc=240,dpr=Math.min(3,devicePixelRatio||1);
  cv.width=Wc*dpr;cv.height=Hc*dpr;const g=cv.getContext('2d');$('#mgT').textContent=M.g;$('#mgX').textContent=M.d;ov.hidden=false;ov.classList.remove('ok','bad');
  let st='intro',raf=0,t0=0,last=0,res=null,G={},keyL=0,keyR=0;const rnd=(a,b)=>a+Math.random()*(b-a);
  const fin=ok=>{if(res!==null)return;res=ok;st='end';ov.classList.add(ok?'ok':'bad');try{navigator.vibrate&&navigator.vibrate(ok?30:[60,40,60])}catch(e){}
    $('#mgX').textContent=ok?Lx('Получилось! Механизм обезврежен.'):kind==='rocks'?Lx('Подпорка вылетает из рук!'):kind==='darts'?(G.left<=0&&!G.won?Lx('Время вышло — механизм сработал!'):Lx('Нить дёрнулась — механизм взведён!')):Lx('Пружина срывается!');K.innerHTML='';
    setTimeout(()=>{ov.hidden=true;cancelAnimationFrame(raf);cv.onpointerdown=cv.onpointerup=cv.onpointerleave=null;removeEventListener('keydown',kd);removeEventListener('keyup',ku);end(ok)},ok?900:700)};
  const kd=e=>{if(e.key==='ArrowLeft'||e.key==='a')keyL=1;if(e.key==='ArrowRight'||e.key==='d')keyR=1;if((e.key===' '||e.key==='Enter')&&st==='play'&&kind==='darts'){e.preventDefault();tapAt(null)}},ku=e=>{if(e.key==='ArrowLeft'||e.key==='a')keyL=0;if(e.key==='ArrowRight'||e.key==='d')keyR=0};
  addEventListener('keydown',kd);addEventListener('keyup',ku);
  // --- настройка
  if(kind==='spikes'){const L=3+Math.round(d*2);G={pos:[[95,85],[205,85],[95,170],[205,170]],seq:Array.from({length:L},()=>R(0,3)),i:0,lit:-1,litT:0,show:true,on:430-d*120,gap:200-d*60,flash:[]}}
  if(kind==='darts'){const n=2+(d>.5?1:0),red=1+(d>.9?1:0),xs=[];while(xs.length<n+red){const x=R(40,260);if(xs.every(v=>Math.abs(v-x)>34))xs.push(x)}
    const amp=d<.35?0:10+d*16,ramp=d<.75?0:8+d*10;
    G={w:xs.map((x,i)=>({x0:x,x,red:i>=n,cut:0,a:i>=n?ramp:amp,f:rnd(.9,1.5),ph:rnd(0,6.3)})),bx:20,dir:1,sp:110+d*90,tol:9-d*2,miss:0,T:Math.round(11-d*4),left:0}}
  if(kind==='rocks')G={th:rnd(-.1,.1),om:0,dr:0,need:3+d*2.5,ok:0,ins:2.5+d*3,dk:4+d*8,push:3.2,dust:[],hold:0};
  const tapAt=e=>{if(st!=='play')return;const r=cv.getBoundingClientRect(),x=e?(e.clientX-r.left)/r.width*Wc:G.bx,y=e?(e.clientY-r.top)/r.height*Hc:0;
    if(kind==='spikes'){if(G.show)return;const k=G.pos.findIndex(([px,py])=>Math.hypot(px-x,py-y)<44);if(k<0)return;G.flash.push({k,t:performance.now(),good:k===G.seq[G.i]});if(k!==G.seq[G.i])return fin(false);G.i++;if(G.i>=G.seq.length)setTimeout(()=>fin(true),250)}
    if(kind==='darts'){const bx=G.bx,w=G.w.filter(w=>!w.cut&&Math.abs(w.x-bx)<=G.tol+4).sort((a,b)=>Math.abs(a.x-bx)-Math.abs(b.x-bx))[0];if(!w){G.miss++;G.mt=performance.now();if(G.miss>=2)fin(false);return}if(w.red)return fin(false);w.cut=performance.now();G.sp*=1.12;if(G.w.every(w=>w.red||w.cut)){G.won=1;setTimeout(()=>fin(true),300)}}
    if(kind==='rocks'){G.hold=x<Wc/2?-1:1}};
  cv.onpointerdown=e=>{e.preventDefault();tapAt(e)};cv.onpointerup=cv.onpointerleave=()=>{G.hold=0};
  if(location.hash==='#test')window.__mg={G:()=>G,st:()=>st,res:()=>res};
  const start=()=>{st='play';t0=performance.now();last=0;K.innerHTML='';
    $('#mgX').textContent=kind==='spikes'?Lx('Смотри и запоминай…'):kind==='darts'?Lx('Тапни по экрану, когда лезвие над серой нитью.'):Lx('Держи подпорку ровно!')};
  K.innerHTML=Lx('<button class="main">Начать</button><button>Отойти</button>');
  K.children[0].onclick=start;K.children[1].onclick=()=>{st='end';ov.hidden=true;cancelAnimationFrame(raf);removeEventListener('keydown',kd);removeEventListener('keyup',ku);say(Lx('Ты отошёл от ловушки.'))};
  // --- кадр
  function frame(now){const t=st==='play'?(now-t0)/1000:0,dt=Math.min(.05,last?(now-last)/1000:0);last=now;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,Wc,Hc);
    const bg=g.createLinearGradient(0,0,0,Hc);bg.addColorStop(0,'#1d1820');bg.addColorStop(1,'#0e0b10');g.fillStyle=bg;g.fillRect(0,0,Wc,Hc);
    if(kind==='spikes')drawSpikes(now,t);else if(kind==='darts')drawDarts(now,dt);else drawRocks(now,dt);
    raf=requestAnimationFrame(frame)}
  function drawSpikes(now,t){
    g.fillStyle='#3a3238';g.beginPath();g.roundRect(30,22,240,200,10);g.fill();g.strokeStyle='#5a4e55';g.lineWidth=3;g.stroke();
    g.fillStyle='#1a1418';for(let i=0;i<7;i++)for(let j=0;j<6;j++){if((i+j)%2)continue;g.beginPath();g.arc(48+i*34,40+j*34,3,0,7);g.fill()}
    if(st==='play'&&G.show){const per=(G.on+G.gap)/1000,k=Math.floor((t-.5)/per);if(t>.5&&k<G.seq.length){const ph=(t-.5)-k*per;G.lit=ph<G.on/1000?G.seq[k]:-1}else G.lit=-1;if(t>.5+per*G.seq.length+.2){G.show=false;$('#mgX').textContent=Lt`Повтори: ${G.seq.length} пружин${G.seq.length<5?Lx('ы'):''} по порядку.`}}
    G.pos.forEach(([x,y],k)=>{const fl=G.flash.filter(f=>f.k===k&&now-f.t<350).pop(),lit=G.lit===k;
      const gl=g.createRadialGradient(x,y,4,x,y,46);gl.addColorStop(0,lit?'rgba(255,210,90,.75)':fl?(fl.good?'rgba(120,230,140,.7)':'rgba(255,90,80,.7)'):'rgba(0,0,0,0)');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(x-50,y-50,100,100);
      g.fillStyle='#241e22';g.beginPath();g.arc(x,y,30,0,7);g.fill();g.strokeStyle=lit?'#ffd36a':'#a8834a';g.lineWidth=4;
      for(let i=0;i<4;i++){g.beginPath();g.ellipse(x,y-12+i*8+(lit?2:0),18,5,0,0,Math.PI*2);g.stroke()}
      g.fillStyle=lit?'#ffe9a8':'#c9a463';g.beginPath();g.arc(x,y-16,5,0,7);g.fill()});
    if(!G.show&&st!=='intro'){g.fillStyle='#e8dccb';g.font='600 13px system-ui,sans-serif';g.textAlign='center';g.fillText(`${G.i} / ${G.seq.length}`,150,236)}}
  function drawDarts(now,dt){
    if(st==='play'){G.bx+=G.dir*G.sp*dt;if(G.bx>285){G.bx=285;G.dir=-1}if(G.bx<15){G.bx=15;G.dir=1}
      G.left=Math.max(0,G.T-(now-t0)/1000);if(!G.won&&G.left<=0)fin(false);
      G.w.forEach(w=>{if(!w.cut&&w.a)w.x=Math.max(22,Math.min(278,w.x0+Math.sin((now-t0)/1000*w.f+w.ph)*w.a))})}
    g.fillStyle='#2e2830';g.fillRect(0,0,Wc,26);g.fillRect(0,Hc-30,Wc,30);g.fillStyle='#4a3f47';for(let x=0;x<Wc;x+=30){g.fillRect(x,22,28,4);g.fillRect(x+12,Hc-30,28,4)}
    G.w.forEach(w=>{const sw=w.cut?0:Math.sin(now/90+w.x)*1.2;g.strokeStyle=w.red?'#e2453c':'#b8ad9c';g.lineWidth=w.red?3:2.5;
      if(!w.cut){g.beginPath();g.moveTo(w.x,26);g.quadraticCurveTo(w.x+sw,120,w.x,Hc-30);g.stroke()}
      else{const k=Math.min(1,(now-w.cut)/300);g.beginPath();g.moveTo(w.x,26);g.lineTo(w.x-10*k,90+20*k);g.stroke();g.beginPath();g.moveTo(w.x,Hc-30);g.lineTo(w.x+10*k,150-20*k);g.stroke()}
      g.fillStyle=w.red?'#e2453c':'#8a8070';g.beginPath();g.arc(w.x,26,4,0,7);g.fill();if(w.red){g.font='700 10px system-ui';g.textAlign='center';g.fillText(Lx('сигнал'),w.x,Hc-12)}});
    const y=120;g.save();g.translate(G.bx,y);g.fillStyle='#d6dbe3';g.beginPath();g.moveTo(0,-26);g.lineTo(7,-6);g.lineTo(0,6);g.lineTo(-7,-6);g.closePath();g.fill();g.fillStyle='#6b4a2e';g.fillRect(-4,6,8,26);g.restore();
    g.strokeStyle='rgba(255,255,255,.12)';g.setLineDash([4,6]);g.beginPath();g.moveTo(15,y);g.lineTo(285,y);g.stroke();g.setLineDash([]);
    if(G.mt&&now-G.mt<400){g.fillStyle='#ff9a5a';g.font='700 14px system-ui';g.textAlign='center';g.fillText(Lx('Мимо!'),150,60)}
    g.fillStyle='#e8dccb';g.font='600 12px system-ui';g.textAlign='left';g.fillText(Lt`Промахов: ${G.miss} / 2`,8,16);
    if(st!=='intro'){const k=G.left/G.T;g.textAlign='right';g.fillStyle=k<.3?'#ff7a5a':'#e8dccb';g.fillText(Lt`${Math.ceil(G.left)} с`,292,16);g.fillStyle='rgba(0,0,0,.5)';g.fillRect(0,Hc-4,Wc,4);g.fillStyle=k<.3?'#e2453c':'#d6a84a';g.fillRect(0,Hc-4,Wc*k,4)}}
  function drawRocks(now,dt){
    if(st==='play'){const inp=(G.hold||(keyR-keyL));G.dr+=rnd(-1,1)*dt*G.dk;G.dr*=.98;G.om+=(G.th*G.ins+G.dr*.6+inp*G.push)*dt;G.om*=.985;G.th+=G.om*dt;
      if(Math.abs(G.th)<.35)G.ok+=dt;if(Math.abs(G.th)>=1)fin(false);if(G.ok>=G.need)fin(true);if(Math.random()<dt*8)G.dust.push({x:rnd(40,260),y:30,v:rnd(40,90)})}
    // свод
    g.fillStyle='#2e2830';g.beginPath();g.moveTo(0,0);g.lineTo(Wc,0);g.lineTo(Wc,40);g.quadraticCurveTo(150,20,0,40);g.closePath();g.fill();
    g.strokeStyle='#120d10';g.lineWidth=2;[[90,28,110,40],[180,26,170,42],[220,30,240,36]].forEach(([a,b,c,d2])=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d2);g.stroke()});
    G.dust.forEach(p=>{p.y+=p.v*dt;g.fillStyle='rgba(180,170,160,.6)';g.fillRect(p.x,p.y,2,2)});G.dust=G.dust.filter(p=>p.y<Hc);
    // подпорка
    g.save();g.translate(150,200);g.rotate(G.th*.5);g.fillStyle=grad(g,-8,0,8,0,'#8a5a34','#4a2f1a');g.fillRect(-8,-165,16,165);g.fillStyle='#6b4a2e';g.fillRect(-40,-172,80,12);g.restore();
    g.fillStyle='#3a3238';g.fillRect(100,200,100,14);
    // шкала крена
    const bx=30,bw=240,by=Hc-16;g.fillStyle='#2a2328';g.fillRect(bx,by,bw,8);g.fillStyle='rgba(120,230,140,.35)';g.fillRect(150-bw*.35/2,by,bw*.35,8);g.fillStyle='rgba(255,90,80,.35)';g.fillRect(bx,by,14,8);g.fillRect(bx+bw-14,by,14,8);
    g.fillStyle='#ffd36a';g.fillRect(150+G.th*bw/2-3,by-4,6,16);
    // прогресс
    g.fillStyle='#e8dccb';g.font='600 12px system-ui';g.textAlign='center';g.font='700 14px system-ui';g.fillText(st==='play'?Lt`Держи: ${Math.max(0,G.need-G.ok).toFixed(1)} с`:'',150,64);
    if(st==='play'){g.fillStyle='rgba(255,255,255,.06)';g.fillRect(G.hold<0?0:150,40,150,150);g.fillStyle='rgba(255,255,255,.35)';g.font='700 26px system-ui';g.fillText('◀',40,130);g.fillText('▶',260,130)}}
  raf=requestAnimationFrame(frame);
}
const TUTK='ashdelve_tut';
function tutSeen(k){try{return!!JSON.parse(localStorage.getItem(TUTK)||'{}')[k]}catch(e){return false}}
function tutMark(k){try{const o=JSON.parse(localStorage.getItem(TUTK)||'{}');o[k]=1;localStorage.setItem(TUTK,JSON.stringify(o))}catch(e){}}
// обучение при первой встрече: объяснение и кнопка «Начать»; игра стоит, пока игрок не готов
function teach(k,title,body,go){dialog(title,body,[[Lx('Понятно, начать'),()=>{tutMark(k);go()}]])}
