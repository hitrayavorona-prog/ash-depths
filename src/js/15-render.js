// метка опасности никогда не закрывает врага: по пикселям спрайта (с запасом на покачивание) ищем свободное место
// ближе к верхнему углу клетки; если в клетке места нет — метка встаёт чуть выше, над силуэтом.
const BPOS={};
function bPos(m){const id=skOf(m),v=monV(m),k=id+v+'_'+CS;if(BPOS[k])return BPOS[k];
  const sp=sprite(id,v),w=sp.width,d=sp.getContext('2d').getImageData(0,0,w,w).data,N=50,M=new Uint8Array(N*N),u=Math.max(2,Math.round(CS/26)),sc=Math.ceil(7*u/CS*N);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){const cx=x*N/w|0,cy=y*N/w|0;for(let dy=-4;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=cx+dx,Y=cy+dy;if(X>=0&&Y>=0&&X<N&&Y<N)M[Y*N+X]=1}}
  const free=(x0,y0)=>{for(let y=Math.max(0,y0);y<y0+sc;y++)for(let x=x0;x<x0+sc;x++)if(M[y*N+x])return false;return true};
  let best=null,bc=1e9;for(let y0=-sc;y0<=N-sc;y0++)for(let x0=0;x0<=N-sc;x0++){const c=(y0<0?-y0*3:y0)+Math.min(x0,N-sc-x0)*.6+(x0>N/2?.5:0);if(c<bc&&free(x0,y0)){bc=c;best=[x0/N,y0/N]}}
  return BPOS[k]=best||[0,-sc/N]}
function badge(m,X,Y){if(MF())return;const z=danger(m,true),u=Math.max(2,Math.round(CS/26)),[bx,by]=bPos(m);
  pxStamp(ctx,z.q<DQ_DEAD?STA_SKULL7:STA_DISC7,{k:'#120a0c',c:z.lv[1],h:'rgba(255,255,255,.55)',w:'#f4ecdc',d:'#1a0707'},Math.round(X+bx*CS),Math.round(Y+by*CS),u)}
// полоска сил преследователя: видна, когда он начал уставать; на последней трети мигает, идёт пар и всплывает «выдыхается»
function sparks(fx,fy,ts,col){const u=Math.max(2,Math.round(CS/24));ctx.fillStyle=col;for(let i=0;i<5;i++){const t=(ts/1600+i*.2+fx*.013)%1,x=fx+CS*(.2+((i*37+fx)%60)/100),y=fy+CS*(.85-t*1.2);ctx.globalAlpha=Math.sin(t*Math.PI)*.85;ctx.fillRect(Math.round(x),Math.round(y),u,u)}ctx.globalAlpha=1}
function chaseBar(c,X,Y,ts){if(!c.lm||c.left>=c.lm)return;const q=Math.max(0,c.left/c.lm),u=Math.max(2,Math.round(CS/26)),n=8,on=Math.ceil(q*n),low=q<=.35,
    bw=(n*2+3)*u,x0=Math.round(X+CS/2-bw/2),y0=Math.round(Y+CS-u*2);
  ctx.fillStyle='#120a0c';ctx.fillRect(x0,y0,bw,u*4);ctx.fillStyle='#2a1a1c';ctx.fillRect(x0+u,y0+u,bw-2*u,u*2);
  const blink=low&&!RM&&Math.floor(ts/220)%2;for(let i=0;i<on;i++){ctx.fillStyle=low?(blink?'#fff0b0':'#ffd36a'):'#ff6a3a';ctx.fillRect(x0+u*(2+i*2),y0+u,u,u*2)}
  if(low){for(let k=0;k<2;k++){const t=((ts/900+k*.5)%1),px=X+CS*(.62+t*.25),py=Y+CS*(.34-t*.3);ctx.globalAlpha=(1-t)*.8;ctx.fillStyle='#e8ecf0';ctx.fillRect(Math.round(px),Math.round(py),u*2,u);ctx.fillRect(Math.round(px+u*.5),Math.round(py-u),u,u)}ctx.globalAlpha=1;
    const age=c.pt?Date.now()-c.pt:9e9;if(age<1600){const a=age<1200?1:(1600-age)/400;ctx.save();ctx.globalAlpha=a;ctx.font=`700 ${Math.round(CS*.27)}px "Alegreya Sans",sans-serif`;ctx.textAlign='center';ctx.textBaseline='bottom';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.fillStyle='#ffd36a';
      const ty=Y+CS*.02-(age/1600)*CS*.25;ctx.strokeText(Lx('выдыхается'),X+CS/2,ty);ctx.fillText(Lx('выдыхается'),X+CS/2,ty);ctx.restore()}}}
ART.hero=c=>pxDraw(c,(S&&S.hero)||{},false);ART.heroB=c=>pxDraw(c,(S&&S.hero)||{},true);
function sprite(id,v=0,sz=CS){
  if(id==='hero'||id==='heroB')v=heroSig();
  const k=id+v+'_'+sz;if(cache[k])return cache[k];
  const o=document.createElement('canvas');o.width=o.height=Math.ceil(sz*Math.max(dpr,devicePixelRatio||1));
  const c=o.getContext('2d');c.scale(o.width/100,o.height/100);ART[id](c,v);return cache[k]=o;
}
// портрет врага; Страж глубин не помещается в рамку — проламывает её и выходит за верхний край
// корона-герб легенды: сидит на верхнем крае рамки портрета; свою корону спрайт внутри рамки не рисует (lg=2)
function legCrown(px){const o=px.getContext('2d'),S0=px.width,u=4;o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,S0,S0);
  const G=['.y...y...y.','.yw..w..wy.','.yyy.y.yyy.','.ywyyyyyyy.','.YYrYbYrYY.','.YYYYYYYYY.'],C={y:'#ffd36a',w:'#fff3b8',Y:'#c99a2e',r:'#ff3a2a',b:'#40d8ff'},
    gw=G[0].length,x0=Math.round(S0/2-gw*u/2),y0=48-G.length*u+2*u,on=(x,y)=>G[y]&&G[y][x]&&G[y][x]!=='.';
  o.fillStyle='#140e12';for(let y=-1;y<=G.length;y++)for(let x=-1;x<=gw;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))o.fillRect(x0+x*u,y0+y*u,u,u);
  G.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!=='.'){o.fillStyle=C[ch];o.fillRect(x0+x*u,y0+y*u,u,u)}}))}
function portraitE(m){const pe=$('#pE'),px=$('#pEx'),sE=$('#sE'),boss=!!m.boss,lg=!boss&&!!m.legend;sE.classList.remove('boss','legend');px.hidden=!boss&&!lg;$('#fight').classList.toggle('bossf',boss);$('#fight').classList.toggle('legf',lg);
  if(lg){portrait(pe,skOf(m),monV(m).replace(/^(\d+\.\d+\.-?\d+\.)1/,'$12'));legCrown(px);void sE.offsetWidth;sE.classList.add('legend');return}
  if(!boss)return portrait(pe,skOf(m),monV(m));
  const c=pe.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,pe.width,pe.height);
  // трещины по ободу рамки
  const W0=pe.width,R0=W0/2;c.strokeStyle='rgba(255,170,110,.85)';c.lineWidth=3;c.lineJoin='bevel';
  [[[-.62,-.78],[-.42,-.5],[-.5,-.32],[-.3,-.2]],[[.6,-.8],[.44,-.55],[.56,-.4],[.38,-.24]],[[-.98,-.18],[-.74,-.1],[-.8,.04]],[[.97,-.24],[.76,-.12],[.84,.02]]].forEach(L=>{c.beginPath();L.forEach(([x,y],i)=>{const X=R0+x*R0,Y=R0+y*R0;i?c.lineTo(X,Y):c.moveTo(X,Y)});c.stroke()});
  const o=px.getContext('2d'),S0=px.width,cx=S0/2,cy=S0/2,r=W0*.5;o.setTransform(1,0,0,1,0,0);o.clearRect(0,0,S0,S0);
  o.save();o.beginPath();o.rect(0,0,S0,cy+4);o.arc(cx,cy,r-2,0,Math.PI*2);o.clip();
  const k=S0*.8/100;o.translate(cx-50*k,cy+r-98*k);o.scale(k,k);ART[skOf(m)](o,monV(m));o.restore();
  // осколки рамки
  o.fillStyle='#3a3238';o.strokeStyle='#120d10';o.lineWidth=1.5;
  [[.16,.2,7],[.82,.16,6],[.1,.34,5],[.9,.32,5],[.28,.08,4],[.7,.06,4]].forEach(([x,y,z],i)=>{const X=x*S0,Y=y*S0;o.beginPath();o.moveTo(X,Y-z);o.lineTo(X+z*.9,Y+z*.3);o.lineTo(X-z*.2,Y+z);o.lineTo(X-z,Y-z*.1);o.closePath();o.fill();o.stroke()});
  void sE.offsetWidth;sE.classList.add('boss')}
function portrait(el,id,v){const c=el.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,el.width,el.height);c.scale(el.width/100,el.height/100);c.translate(0,2);ART[id](c,v)}
/* мало здоровья (решение владельца 2026-12-16: «кучу вещей потерял, не видя, что здоровье на исходе»): ниже LOWHP — красная кайма,
   рядом с «Ударом» прилетает кнопка зелья, телефон один раз вздрагивает при переходе за порог */
const LOWHP=.3;
const lowHp=()=>inRaid()&&!!S.t&&H_().hp>0&&H_().hp<=maxHp()*LOWHP;
let lowWas=false;
function dangerUi(){const lo=lowHp(),b=$('#qpot');if(!b)return;
  if(lo&&!lowWas){try{const T=window.Telegram&&Telegram.WebApp&&Telegram.WebApp.HapticFeedback;if(T)T.notificationOccurred('warning');else if(navigator.vibrate)navigator.vibrate([60,80,60])}catch(e){}}
  lowWas=lo;const h=H_(),show=!fpOn&&inRaid()&&(coachOn||!busy())&&!$('#atkB').hidden,warn=show&&lo&&(h.potions||0)>0;if(warn&&!coachOn)potCoach(); /* зелье — всегда круглой кнопкой слева внизу; мало здоровья — пульсирует */
  if(b.hidden===show)b.hidden=!show;if(b.classList.contains('fly')!==warn){if(warn){b.classList.remove('fly');void b.offsetWidth}b.classList.toggle('fly',warn)}
  if(show){const n=potCount(h),cd=!potReady()&&h.potions>0,t=cd?potWait(true):'',sig=n+'|'+t;b.disabled=!n;if(b._s!==sig){b._s=sig;b.innerHTML=tkImgP()+`<b>${n}</b>`+(cd?`<i>${t}</i>`:'');b.classList.toggle('cd',cd)}}}
function resize(){
  dpr=Math.min(3,window.devicePixelRatio||1);
  const w=view.clientWidth,h=view.clientHeight;
  cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  const n=Math.max(34,Math.min(64,Math.floor(w/9)));
  if(n!==CS){CS=n;cache={}}
  snap=true;
}
const roV=new ResizeObserver(resize);roV.observe(view);
// Мародёр несёт твою вещь: столб света её цвета, как у лежащей вещи, — поверх врагов, чтобы соседи его не закрывали
function marBeam(ox,oy,ts){const R=S.rsc;if(!R||!R.mar||R.mk)return;let n=-1;for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon'&&o.m.mar){n=i;break}}if(n<0||!R.mf&&S.seen[n]<2&&!isChasing(n))return; /* после «пусто» свет виден и в темноте — стрелка у края только для целей за экраном */
  const r=rscRec(R.id),c=r?RAR[r.it.r||0].c:'#ffffff',rr=r?r.it.r||0:0,[fx,fy]=monPos(n),X=ox+(fx-.5)*CS,Y=oy+(fy-.5)*CS,pl=.75+.25*Math.sin(ts/420),bw=CS*.26,bx=X+CS/2,top=Y-CS*(1.2+.15*rr),bot=Y+CS*.2;
  ctx.save();const bm=ctx.createLinearGradient(0,top,0,bot);bm.addColorStop(0,c+'00');bm.addColorStop(1,c);ctx.globalAlpha=(.35+.1*Math.min(3,rr))*pl;ctx.fillStyle=bm;ctx.fillRect(bx-bw/2,top,bw,bot-top);
  ctx.globalAlpha=(.6+.1*Math.min(3,rr))*pl;ctx.fillRect(bx-bw/6,top+CS*.3,bw/3,bot-top-CS*.3);ctx.restore()}
function aura(m,X,Y){if(m.legend){const t=performance.now()/400,a=.35+.15*Math.sin(t);ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.86,CS*.44,CS*.15,0,0,7);ctx.fillStyle=`rgba(255,236,170,${a})`;ctx.fill();ctx.strokeStyle='#fff0b8';ctx.lineWidth=2.5;ctx.stroke();
  const cx=X+CS/2,cy=Y+CS*.02+Math.sin(t)*CS*.02,k=CS*.11;ctx.beginPath();ctx.moveTo(cx-k,cy+k*.6);ctx.lineTo(cx-k,cy-k*.4);ctx.lineTo(cx-k*.5,cy+k*.1);ctx.lineTo(cx,cy-k*.7);ctx.lineTo(cx+k*.5,cy+k*.1);ctx.lineTo(cx+k,cy-k*.4);ctx.lineTo(cx+k,cy+k*.6);ctx.closePath();ctx.fillStyle='#ffd36a';ctx.fill();ctx.strokeStyle='#7a5410';ctx.lineWidth=1.2;ctx.stroke();return}
  if(m.mar){const r=S.rsc&&rscRec(S.rsc.id),c=r?RAR[r.it.r||0].c:'#ffffff';ctx.save();ctx.globalAlpha=.5;ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.86,CS*.42,CS*.14,0,0,7);ctx.fillStyle=c;ctx.fill();ctx.globalAlpha=1;ctx.strokeStyle=c;ctx.lineWidth=2.5;ctx.stroke();ctx.restore();return} /* Мародёр: круг цвета твоей вещи; столб света — поверх (marBeam) */
  if(!m.elite&&!m.boss&&!m.deep)return;ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.86,CS*.4,CS*.13,0,0,7);ctx.fillStyle=m.boss?'rgba(226,40,40,.45)':m.deep?'rgba(150,80,255,.45)':'rgba(240,190,80,.4)';ctx.fill();ctx.strokeStyle=m.boss?'#ff4a3d':m.deep?'#a070ff':'#f0c060';ctx.lineWidth=2;ctx.stroke()}
setInterval(()=>{if(!S||!inRaid()||!S.t)return;bfUi();if(S.pcdT&&Date.now()<S.pcdT+1200)hud();if(F&&!$('#fight').hidden)skUi();
  /* восстановление здоровья — в vitalTick (04-movement.js), по времени игры */},500);
// найденная ловушка: мигающая красная рамка (видна и в полутени — герой уже знает, что она там)
function trapFrame(X,Y,n,ts){const pl=RM?.7:.6+.3*Math.sin(ts/260+n),lw=Math.max(2,Math.round(CS/20));ctx.strokeStyle=`rgba(255,70,50,${pl})`;ctx.lineWidth=lw;ctx.strokeRect(X+lw,Y+lw,CS-lw*2,CS-lw*2)}
function frame(ts){if(fpClk)ts=performance.now(); /* проба: замедление времени — кадр считает по часам игры */
  const raw=ts-last,dt=Math.min(.05,raw/1000||0);last=ts;gapTick();rstTick(dt,raw);vitalTick(raw);
  if(!onMap()&&S)drawCamp(ts);else if(!$('#dlg').hidden)document.querySelectorAll('#dB canvas.retcv').forEach(cv=>drawRet(cv,ts)); /* итоги вылазки открываются уже на дороге сборов: сцену у костра рисуем и там (2026-12-21: была пустой) */
  if(onMap()&&S.t&&view.clientWidth){
    const w=view.clientWidth,h=view.clientHeight;
    if(fpOn)fpContact(performance.now()); /* проба: кадр контакта решается до шага героя — пауза попадания начинается ровно с контакта */
    if(!(performance.now()<mfStop)){moveHero(dt);fpDuTick(dt);chaseMove(dt);retMove(dt);mapFightTick();if(!busy())susTick(performance.now())}trTick(dt);fxBar();chgTick();dangerUi();ctlDimTick(performance.now());if(admNoCdOn&&inRaid()){H_().chg=maxChg();if((S.arrows||0)<20)S.arrows=20}if(admGodOn&&inRaid()&&H_().hp<maxHp())H_().hp=maxHp();ax=S.hx-.5;ay=S.hy-.5;
    let tx=(ax+.5)*CS-w/2,ty=(ay+.5)*CS-h/2+ctlCamY();
    if(onRoad()){const RWp=W*CS,RHp=H*CS;tx=RWp>w?Math.max(0,Math.min(RWp-w,tx)):(RWp-w)/2;ty=RHp>h?Math.max(0,Math.min(RHp-h,ty)):(RHp-h)/2} // дорога короткая: камера не уходит за её край
    const mw=W*CS,mh=H*CS;
    // камера всегда держит героя в центре (как в долине); за краем карты — темнота

    {const f=fpCamT(w,h);if(f)[tx,ty]=f}
    const kc=snap?1:Math.min(1,dt*8);camX+=(tx-camX)*kc;camY+=(ty-camY)*kc;snap=false;
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=`rgb(${B.vr})`;ctx.fillRect(0,0,w,h);
    const x0=Math.max(0,Math.floor(camX/CS)),y0=Math.max(0,Math.floor(camY/CS)),x1=Math.min(W-1,Math.ceil((camX+w)/CS)),y1=Math.min(H-1,Math.ceil((camY+h)/CS));
    const sj=FXs*CS*.14,ox=Math.round(-camX+(Math.random()-.5)*sj),oy=Math.round(-camY+(Math.random()-.5)*sj),glows=[],far=[],stairs=[],outs=[],glimpse=[],trapsL=[],rlab=[],FIGS=[];
    const fpRm=fpRoomDraw(ox,oy); /* комната пробы боя: пол и стены — одной картинкой */
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
      const n=y*W+x,sv=S.seen[n],ob=S.obj[n];if(ob&&ob.k==='brazier'&&!ob.used)far.push([ox+x*CS,oy+y*CS]);if(x===S.ex&&y===S.ey)stairs.push([ox+x*CS,oy+y*CS,sv]);if(x===S.ox&&y===S.oy)outs.push([ox+x*CS,oy+y*CS,sv]);if(!sv)continue;
      const X=ox+x*CS,Y=oy+y*CS,hh=(((x*7349)^(y*1931))*2654435761)>>>0;
      if(fpRm){if(S.t[n])continue}else{
      if(S.t[n]){const fl=q=>q>=0&&q<W*H&&!S.t[q],mk=(y<H-1&&fl(n+W)?1:0)|(y>0&&fl(n-W)?2:0)|(x<W-1&&fl(n+1)?4:0)|(x>0&&fl(n-1)?8:0);
        ctx.drawImage(sprite('wall',(hh>>>8)%6*16+mk),X,Y,CS,CS);continue}
      ctx.drawImage(sprite('floor',(hh>>>12)%3*64+(hh>>>4)%(hh%7===0?40:8)),X,Y,CS,CS);
      if(!S.surf&&y>0&&S.t[n-W]){const u=Math.max(1,Math.round(CS/25));ctx.fillStyle='rgba(0,0,0,.42)';ctx.fillRect(X,Y,CS,u*2);ctx.fillStyle='rgba(0,0,0,.2)';ctx.fillRect(X,Y+u*2,CS,u*2)}}
      if(sv<2){const om=S.obj[n];if(om&&((om.k==='mon'&&om.m.brn)||(om.k==='mon'&&om.m.spotted&&!isChasing(n)&&!FX.some(f=>f.k==='lunge'&&f.n===n))||om.k==='chest'||om.k==='lchest'||(om.k==='trap'&&om.found)))glimpse.push([om,X,Y,n]);continue}
      const dk=S.dec&&S.dec[n]?(S.dec[n]===ASH_DEC?'brzash':S.dec[n]===PATH_DEC?'rpath':B.dec[S.dec[n]-1]):null;if(dk){ctx.drawImage(sprite(dk,dk==='candle'||dk==='lava'?((ts/(dk==='lava'?420:190)|0)+n)%3:(hh>>>16)%3),X,Y,CS,CS);if(GLOWDEC[dk])glows.push([X+CS/2,Y+CS*.6])}
      if(x===S.ex&&y===S.ey)ctx.drawImage(sprite('exit'),X,Y,CS,CS);
      if(x===S.ox&&y===S.oy){ctx.drawImage(sprite('out'),X,Y,CS,CS);glows.push([X+CS/2,Y+CS/2])}
      const o=S.obj[n];if(o&&o.k==='loot'){if(!FX.some(f=>f.k==='fly'&&f.to===n&&performance.now()-f.t0<450)){const bob=RM?0:Math.sin(ts/380+n)*CS*.04,col=lootCol(o.L);
          // вещь: столб света цвета редкости (по листу владельца 2026-12-18) — добычу не спутать с врагами и значками
          if(o.L.t==='gear'){const r=o.L.it.r||0,pl=.75+.25*Math.sin(ts/420+n),bw=CS*.26,bx=X+CS/2,top=Y-CS*(1.1+.15*r);ctx.save();const bm=ctx.createLinearGradient(0,top,0,Y+CS*.75);bm.addColorStop(0,col+'00');bm.addColorStop(1,col);
            ctx.globalAlpha=(.3+.1*Math.min(3,r))*pl;ctx.fillStyle=bm;ctx.fillRect(bx-bw/2,top,bw,Y+CS*.75-top);ctx.globalAlpha=(.55+.1*Math.min(3,r))*pl;ctx.fillRect(bx-bw/6,top+CS*.3,bw/3,Y+CS*.75-top-CS*.3);
            ctx.globalAlpha=.5*pl;ctx.fillStyle=col;ctx.beginPath();ctx.ellipse(bx,Y+CS*.8,CS*.3,CS*.08,0,0,7);ctx.fill();ctx.restore()}
          ctx.save();ctx.globalAlpha=.5+Math.sin(ts/500+n)*.15;const g=ctx.createRadialGradient(X+CS/2,Y+CS*.6,0,X+CS/2,Y+CS*.6,CS*.55);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(X,Y,CS,CS);ctx.restore();const k=o.L.t==='gear'?.72:.9;ctx.drawImage(lootSpr(o.L),X+CS*(1-k)/2,Y+CS*(1-k)/2-bob,CS*k,CS*k)}}
      else if(o&&!(o.k==='trap'&&!o.found)&&!(o.k==='mon'&&(isChasing(n)||retAt(n)||o.m.duel))&&!FX.some(f=>f.k==='lunge'&&f.n===n)){const kb=o.k==='mon'?kbOff(o.m):null;if(o.k==='mon'&&sv===2){const m=o.m;FIGS.push([Y+(kb?kb[1]*CS:0),()=>{if(kb){ctx.save();ctx.translate(kb[0]*CS,kb[1]*CS)}aura(m,X,Y);monFig(m,X,Y);badge(m,X,Y);if(kb)ctx.restore()}])}else{if(kb){ctx.save();ctx.translate(kb[0]*CS,kb[1]*CS)}if(o.k==='mon'){aura(o.m,X,Y);monFig(o.m,X,Y)}else ctx.drawImage(o.k==='brazier'&&!o.used?sprite('brazier',[0,2,3][((ts/150|0)+n)%3]):o.k==='camp'?sprite('camp',((ts/150|0)+n)%3):sprite(o.k,ov(o)),X,Y,CS,CS);if(o.k==='mon')badge(o.m,X,Y);if(kb)ctx.restore()}if(roadSolid(o)){rlab.push([X,Y,rName(o),o.k==='fgate'?'#ff8a7a':o.k==='vgo'||o.k==='vexit'?'#cfe8b0':'#ffd36a']);if(o.k==='camp')glows.push([X+CS/2,Y+CS*.6])}if(o.k==='trap')trapsL.push([X,Y,n]);if(o.k==='relic'&&rlKnown(o.id)){const r=RELICS[RID(o.id)];rlab.push([X,Y,r[1],r[5]])}}
      if(o&&(o.k==='loot'||o.k==='potion'||o.k==='gold'||o.k==='food'||o.k==='oil')&&Math.hypot(x+.5-S.hx,y+.5-S.hy)<=lightR()+.3){const L=o.k==='loot'?o.L:o.k==='gold'?{t:'gold',v:gm(o.v)}:{t:o.k},tx=lootShort(L);if(tx)rlab.push([X,Y,tx,lootCol(L)])}
    }
    fxFloor(ox,oy,ts); // трещины и волна по полу — под врагами в погоне и под туманом
    {if(!fogC){fogC=document.createElement('canvas')}if(fogC.width!==W||fogC.height!==H){fogC.width=W;fogC.height=H}const fc=fogC.getContext('2d'),id=fc.createImageData(W,H),[r0,g0,b0]=B.vr.split(',').map(Number);
      for(let i=0;i<W*H;i++){const v=S.seen[i];id.data[i*4]=r0;id.data[i*4+1]=g0;id.data[i*4+2]=b0;id.data[i*4+3]=v>=2?0:v===1?190:255}fc.putImageData(id,0,0);
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(fogC,ox,oy,W*CS,H*CS)}
    for(const[om,X,Y,n]of glimpse){if(om.k==='trap'){trapsL.push([X,Y,n]);continue}if(om.k==='mon'){aura(om.m,X,Y);ctx.globalAlpha=.85;monFig(om.m,X,Y)}else{ctx.globalAlpha=.7;ctx.drawImage(sprite(om.k,ov(om)),X,Y,CS,CS)}ctx.globalAlpha=1}
    let hx=ox+ax*CS,hy=oy+ay*CS;{const[mx,my]=mfHeroOff();hx+=mx;hy+=my}{const L=FX.find(f=>f.k==='hl');if(L){const q=Math.min(1,(performance.now()-L.t0)/600),dx=(L.n%W)-ax,dy=((L.n/W)|0)-ay;let e,j=0;if(q<.25)e=-.15*Math.sin(q/.25*Math.PI/2);else if(q<.5){const u=(q-.25)/.25;e=-.15+.85*u*u;j=Math.sin(u*Math.PI)*.35}else{const u=(q-.5)/.5;e=.7*(1-u*u*(3-2*u))}hx+=dx*e*CS;hy+=dy*e*CS-j*CS}}
    if(tpath&&tpath.goal>=0){const gx=ox+(tpath.goal%W+.5)*CS,gy=oy+(((tpath.goal/W)|0)+.8)*CS,pu=1+Math.sin(ts/150)*.12;ctx.strokeStyle='rgba(255,230,160,.85)';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(gx,gy,CS*.3*pu,CS*.11*pu,0,0,7);ctx.stroke()}
    // герой рисуется вместе с врагами, по порядку сверху вниз (шаг 5: фигуры крупнее клетки — нижний должен закрывать верхнего)
    const heroDraw=()=>{if(fpOn&&fpHeroDraw(hx,hy))return;const[gx,gy,HS]=figBox('hero',0,hx,hy,FIG_KH),sp=sprite('hero',0,Math.round(HS)),SW=sp.width,SH=sp.height,mvg=S.moving,ph=Math.sin(ts/105),by=gy-(mvg?Math.abs(ph)*HS*.05:0),fl=heroFlip();ctx.save();if(heroHidden()||ghostOn()){ctx.globalAlpha=heroHidden()?.38+.08*Math.sin(ts/120):.5;ctx.filter='saturate(.3) brightness(.7) hue-rotate(220deg)'}if(fl){ctx.translate(hx*2+CS,0);ctx.scale(-1,1)}
      if(!mvg)ctx.drawImage(sp,gx,by,HS,HS);else{// шаг: двигаются только голени и сапоги (ниже щита и руки с оружием); ноги рисуются ПОД телом и щитом
        const cut=.8,lL=Math.max(0,ph)*HS*.06,lR=Math.max(0,-ph)*HS*.06;ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(hx+CS/2,hy+CS*.9,CS*.26,CS*.06,0,0,7);ctx.fill();
        ctx.drawImage(sp,0,SH*cut,SW/2,SH*(1-cut),gx,by+HS*cut-lL,HS/2,HS*(1-cut));ctx.drawImage(sp,SW/2,SH*cut,SW/2,SH*(1-cut),gx+HS/2,by+HS*cut-lR,HS/2,HS*(1-cut));
        ctx.drawImage(sp,0,0,SW,SH*cut,gx,by,HS,HS*cut)}
      ctx.restore()};
    const cx=hx+CS/2,cy=hy+CS/2,fl=1+Math.sin(ts/170)*.03+Math.sin(ts/53)*.015;
    if(S.surf){const g=ctx.createRadialGradient(cx,cy,CS*3,cx,cy,Math.max(w,h)*.8);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(20,28,22,.45)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
    if(S.vale)valeFog(ox,oy,ts); // Пелена по краям долины
    if(onRoad())roadFog(ox,oy,w,ts); // Пелена над развилкой: долина откроется позже
    else{const TL=S.torch>30?1:S.torch>0?.55+.45*S.torch/30:.38;
    const g=ctx.createRadialGradient(cx,cy,CS*2*fl*TL,cx,cy,CS*6.5*fl*TL);
    g.addColorStop(0,`rgba(${B.vr},0)`);g.addColorStop(1,`rgba(${B.vr},${S.torch>0?.7:.93})`);
    ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
    const t=ctx.createRadialGradient(cx,cy,0,cx,cy,CS*2.6);t.addColorStop(0,`rgba(${B.light},.16)`);t.addColorStop(1,`rgba(${B.light},0)`);ctx.fillStyle=t;ctx.fillRect(0,0,w,h)}
    // найденные ловушки — поверх темноты факела: герой знает, где они, и видит их издалека, как лестницу
    // подписи: изученные реликвии (наступить или обойти) и добыча в свете факела
    for(const[X,Y,n]of trapsL){const o=S.obj[n];if(!o)continue;ctx.globalAlpha=.9;ctx.drawImage(sprite('trap',ov(o)),X,Y,CS,CS);ctx.globalAlpha=1;trapFrame(X,Y,n,ts)}
    for(const[fx,fy,sv]of stairs){const pl=.75+Math.sin(ts/400)*.25,cx2=fx+CS/2,cy2=fy+CS/2,q=ctx.createRadialGradient(cx2,cy2,0,cx2,cy2,CS*2);q.addColorStop(0,`rgba(120,190,255,${.38*pl})`);q.addColorStop(1,'rgba(120,190,255,0)');ctx.fillStyle=q;ctx.fillRect(fx-CS*1.5,fy-CS*1.5,CS*4,CS*4);if(sv<2){ctx.globalAlpha=.85;ctx.drawImage(sprite('exit'),fx,fy,CS,CS);ctx.globalAlpha=1}if(!RM)sparks(fx,fy,ts,'#b8e8ff')}
    for(const[fx,fy,sv]of outs){const pl=.75+Math.sin(ts/450)*.25,cx2=fx+CS/2,cy2=fy+CS/2,q=ctx.createRadialGradient(cx2,cy2,0,cx2,cy2,CS*2.4);q.addColorStop(0,`rgba(255,226,150,${.45*pl})`);q.addColorStop(1,'rgba(255,226,150,0)');ctx.fillStyle=q;ctx.fillRect(fx-CS*2,fy-CS*2,CS*5,CS*5);
      const bm=ctx.createLinearGradient(0,fy-CS*3,0,fy+CS);bm.addColorStop(0,'rgba(255,236,180,0)');bm.addColorStop(1,`rgba(255,236,180,${.3*pl})`);ctx.fillStyle=bm;ctx.beginPath();ctx.moveTo(cx2-CS*.18,fy-CS*3);ctx.lineTo(cx2+CS*.18,fy-CS*3);ctx.lineTo(cx2+CS*.42,fy+CS*.8);ctx.lineTo(cx2-CS*.42,fy+CS*.8);ctx.fill();
      if(sv<2){ctx.globalAlpha=.9;ctx.drawImage(sprite('out'),fx,fy,CS,CS);ctx.globalAlpha=1}if(!RM)sparks(fx,fy,ts,'#fff0b0')}
    for(const[fx,fy]of far){const fl2=1+Math.sin(ts/150+(fx-ox)/CS*1.7)*.06,q=ctx.createRadialGradient(fx+CS/2,fy+CS/2,0,fx+CS/2,fy+CS/2,CS*1.7*fl2);q.addColorStop(0,'rgba(255,160,70,.45)');q.addColorStop(1,'rgba(255,160,70,0)');ctx.fillStyle=q;ctx.fillRect(fx-CS*1.2,fy-CS*1.2,CS*3.4,CS*3.4);ctx.drawImage(sprite('brazier',0),fx,fy,CS,CS)}
    for(const[gx,gy]of glows){const q=ctx.createRadialGradient(gx,gy,0,gx,gy,CS*1.3);q.addColorStop(0,`rgba(${B.glow},.28)`);q.addColorStop(1,`rgba(${B.glow},0)`);ctx.fillStyle=q;ctx.fillRect(gx-CS*1.3,gy-CS*1.3,CS*2.6,CS*2.6)}
    ctx.setLineDash([5,4]);ctx.strokeStyle='rgba(220,215,205,.6)';ctx.lineWidth=2;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const o=S.obj[y*W+x];if(o&&o.k==='mon'&&o.m.coward&&o.m.spotted&&S.seen[y*W+x]&&!isChasing(y*W+x)){ctx.beginPath();ctx.ellipse(ox+x*CS+CS/2,oy+y*CS+CS*.86,CS*.36,CS*.12,0,0,7);ctx.stroke()}}
    ctx.setLineDash([]);
    FIGS.push([hy,heroDraw]);
    fpRoomFront(FIGS,ox,oy,hx,hy);fpDuFig(FIGS,ox,oy);
    for(const r of RT()){const o=S.obj[r.n];if(!o||o.k!=='mon'||isChasing(r.n)||S.seen[r.n]!==2)continue;const fx=r.fx===undefined?r.n%W+.5:r.fx,fy=r.fy===undefined?((r.n/W)|0)+.5:r.fy,X=ox+(fx-.5)*CS,Y=oy+(fy-.5)*CS;FIGS.push([Y,()=>{
      aura(o.m,X,Y);monFig(o.m,X,Y-(RM||r.w>0?0:Math.abs(Math.sin(ts/140+r.n))*CS*.03));badge(o.m,X,Y);if(r.w>0){const u=PXU();pxStamp(ctx,STA_Q,{k:'#120a0c',w:'#f4ead8',y:'#b8862a'},Math.round(X+(bPos(o.m)[0]<.5?CS-u*8:u)),Math.round(Y+bPos(o.m)[1]*CS),u)}}])}
    for(const c of CH()){const o=S.obj[c.n];if(!o||FX.some(f=>f.k==='lunge'&&f.n===c.n))continue;const kb=kbOff(o.m),fx=(c.fx===undefined?c.n%W+.5:c.fx)+kb[0],fy=(c.fy===undefined?((c.n/W)|0)+.5:c.fy)+kb[1],X=ox+(fx-.5)*CS,Y=oy+(fy-.5)*CS,pl=.55+Math.sin(ts/160)*.35;
      FIGS.push([Y,()=>{ctx.strokeStyle=`rgba(226,72,63,${pl})`;ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.86,CS*.4,CS*.14,0,0,7);ctx.stroke();aura(o.m,X,Y);
      monFig(o.m,X,Y-(RM?0:Math.abs(Math.sin(ts/70+c.n))*CS*.05));badge(o.m,X,Y);chaseBar(c,X,Y,ts)}])}
    FIGS.sort((a,b)=>a[0]-b[0]);for(const f of FIGS)f[1]();
    arDraw(ox,oy,ts);arDrawCharge(ox,oy,ts);trDraw(ox,oy,ts);mfDraw(ox,oy,ts);fpDuDebug(ox,oy);if(S.rsc)marBeam(ox,oy,ts);
    // подписи добычи — поверх врагов и эффектов, чтобы враг рядом не закрывал текст
    if(rlab.length){ctx.save();ctx.font=`700 ${Math.round(CS*.22)}px "Alegreya Sans",sans-serif`;ctx.textAlign='center';ctx.textBaseline='bottom';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.85)';
      for(const[X,Y,tx,col]of rlab){const hw=ctx.measureText(tx).width/2+3,cx=Math.min(Math.max(X+CS/2,hw),w-hw);ctx.fillStyle=col;ctx.strokeText(tx,cx,Y+CS*.36);ctx.fillText(tx,cx,Y+CS*.36)} /* подпись в своей клетке: не налезает на предмет сверху (скрин владельца 2026-12-18: «Паёк» у основания булавы) */ /* подпись не уходит за край экрана */ctx.restore()}
    if(!busy()){const tg=[];if(S.ox>=0&&!S.surf)tg.push([S.ox,S.oy,'#f5d48b',1]);{const t=S.rsc&&rscTarget();if(t)tg.push([t[0],t[1],t[2],2])} /* спасательная: стрелка к вещи цвета её редкости */ /* выход наверх: стрелка есть и пока он не найден (2026-12-20) */if(S.ex>=0&&!S.surf&&(S.known||S.seen[S.ey*W+S.ex]))tg.push([S.ex,S.ey,'#9fd4ff',2]); /* лестница вниз: голубая стрелка, как только её нашёл (владелец 2026-12-20: отошёл исследовать — видно, куда вернуться); на знакомом рубеже — сразу */
      if(MF()&&mfTgt){const n=mfCellM(mfTgt);if(n>=0&&mfCan(n)&&!onScr(n)){const[fx,fy]=monPos(n);tg.push([fx-.5,fy-.5,'#ff5a4f'])}} // выбранная цель за краем экрана — красная стрелка: туда летят выстрелы
      const aT=58,aB=h-ctlArrowBot(),aM=22; /* стрелки у края: не под шапкой и строкой сообщений, не под полем ходьбы и зельем */
      for(const[TX,TY,col,up]of tg){const X=ox+TX*CS+CS/2,Y=oy+TY*CS+CS/2;if(X<-CS*.2||X>w+CS*.2||Y<-CS*.2||Y>h+CS*.2){const cx3=w/2,cy3=(aT+aB)/2,dx=X-cx3,dy=Y-cy3,k=Math.min((w/2-aM)/Math.abs(dx||1e-6),((aB-aT)/2)/Math.abs(dy||1e-6)),px=cx3+dx*k,py=cy3+dy*k,a=Math.atan2(dy,dx),low=up&&S.torch<30&&!RM,pl=up===1?(low?.65+Math.sin(ts/200)*.35:1):up?.9:.7+Math.sin(ts/300)*.3;
      ctx.save();ctx.translate(px,py);if(up){const gc=up===1?'245,212,139':'159,212,255',g=ctx.createRadialGradient(0,0,2,0,0,low?22:18);g.addColorStop(0,`rgba(${gc},${.4*pl})`);g.addColorStop(1,`rgba(${gc},0)`);ctx.fillStyle=g;ctx.fillRect(-24,-24,48,48)}
      ctx.rotate(a);ctx.globalAlpha=pl;ctx.fillStyle=col;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(12,0);ctx.lineTo(-9,-10);ctx.lineTo(-4,0);ctx.lineTo(-9,10);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore()}}}
    if(lowHp()){const r=H_().hp/maxHp(),k=1+Math.max(0,(LOWHP-r)/LOWHP)*.7,t=(ts%860)/860,beat=RM?.5:Math.max(Math.exp(-(((t-.02)/.07)**2)),.6*Math.exp(-(((t-.24)/.07)**2))),a=Math.min(.6,(.2+.2*beat)*k),g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.max(w,h)*.7);
      g.addColorStop(0,'rgba(170,10,10,0)');g.addColorStop(1,`rgba(170,10,10,${a.toFixed(3)})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)} // мало здоровья: красноватая кайма бьётся, как сердце (решение владельца 2026-12-16)
    const now=performance.now();FX=FX.filter(f=>now-f.t0<(f.k==='txt'?1900:f.k==='death'?4200:f.k==='wind'?2100:1100));let shake=0;
    for(const f of FX){const p=(now-f.t0)/1000;if(p<0)continue;
      if(f.k==='sus'&&S.obj[f.n]&&S.obj[f.n].m&&S.obj[f.n].m.sus&&S.seen[f.n]===1){ // на свету «?» — в ряду значков над полоской (fxStates); здесь — только враг в тумане
        const X=ox+(f.n%W)*CS+CS/2,Y=oy+((f.n/W)|0)*CS,u=Math.max(1,Math.round(PXU()));ctx.globalAlpha=.6+.4*Math.sin(now/90);
        pxStamp(ctx,STA_Q,{k:'#1a1207',w:'#fff4e0',y:'#e0a020'},Math.round(X-u*3.5),Math.round(Y+CS*.2-u*11),u);ctx.globalAlpha=1}
      if(f.k==='alert'&&S.obj[f.n]){const X=ox+(f.n%W)*CS+CS/2,Y=oy+((f.n/W)|0)*CS;
        if(p<.8){ctx.strokeStyle=`rgba(226,72,63,${.9*(1-p/.8)})`;ctx.lineWidth=3;ctx.beginPath();ctx.arc(X,Y+CS/2,CS*(.45+p*1.3),0,7);ctx.stroke()}
        const sc=RM?1:p<.2?p/.2*1.25:p<.35?1.25-(p-.2)/.15*.25:1;ctx.globalAlpha=p>.85?Math.max(0,(1.1-p)/.25):1;
        if(S.obj[f.n].k!=='mon'){const u=Math.max(1,Math.round(PXU()*sc));pxStamp(ctx,STA_BUB,{k:'#1a0707',w:'#fff4e0',r:'#e2241a'},Math.round(X-u*3.5),Math.round(Y+CS*.2-u*11),u)}ctx.globalAlpha=1}
      if(f.k==='edge'&&p<.6){const a=.4*(1-p/.6),g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.28,w/2,h/2,Math.max(w,h)*.72);g.addColorStop(0,'rgba(210,30,30,0)');g.addColorStop(1,`rgba(210,30,30,${a})`);ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}
      if(f.k==='flash'&&p<.45){ctx.fillStyle=`rgba(210,30,30,${.42*(1-p/.45)})`;ctx.fillRect(0,0,w,h);shake=Math.max(shake,1-p/.45)}
      if(f.k==='fly'){const q=Math.min(1,(now-f.t0)/450);if(q<1){const x0=f.from%W+.5,y0=((f.from/W)|0)+.5,x1=f.to%W+.5,y1=((f.to/W)|0)+.5,x=x0+(x1-x0)*q,y=y0+(y1-y0)*q-Math.sin(q*Math.PI)*.9,k=(f.L.t==='gear'?.6:.75)*CS;ctx.drawImage(lootSpr(f.L),ox+x*CS-k/2,oy+y*CS-k/2,k,k)}}
      if(f.k==='copen'&&p<.75){const X=ox+(f.n%W)*CS,Y=oy+((f.n/W)|0)*CS,a=1-p/.75;ctx.save();ctx.globalAlpha=a;const g=ctx.createRadialGradient(X+CS/2,Y+CS/2,0,X+CS/2,Y+CS/2,CS*1.6);g.addColorStop(0,'rgba(255,215,130,.85)');g.addColorStop(1,'rgba(255,215,130,0)');ctx.fillStyle=g;ctx.fillRect(X-CS*1.2,Y-CS*1.2,CS*3.4,CS*3.4);
        ctx.strokeStyle='rgba(255,225,150,.9)';ctx.lineWidth=2;for(let i=0;i<10;i++){const an=i/10*Math.PI*2+f.n,r0=CS*(.3+p*.6),r1=CS*(.5+p*1.3);ctx.beginPath();ctx.moveTo(X+CS/2+Math.cos(an)*r0,Y+CS/2+Math.sin(an)*r0);ctx.lineTo(X+CS/2+Math.cos(an)*r1,Y+CS/2+Math.sin(an)*r1);ctx.stroke()}
        const sc=1+Math.sin(Math.min(1,p/.3)*Math.PI)*.18;ctx.drawImage(sprite(f.s,f.v),X+CS/2-CS*sc/2,Y+CS/2-CS*sc/2-p*CS*.3,CS*sc,CS*sc);ctx.restore()}
      if(f.k==='txt'&&p<1.8){const X=ox+(ax+.5)*CS,Y=oy+(ay)*CS-Math.min(p,.6)*CS*.9-Math.max(0,p-.6)*CS*.15;ctx.save();ctx.globalAlpha=p>1.4?Math.max(0,(1.8-p)/.4):1;ctx.font=`700 ${Math.round(CS*.3)}px "Alegreya Sans",sans-serif`;ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.fillStyle=f.col;ctx.strokeText(f.t,X,Y);ctx.fillText(f.t,X,Y);ctx.restore()}
      if(f.k==='imp'&&p<.35){const X=ox+(f.n%W+.5)*CS,Y=oy+(((f.n/W)|0)+.5)*CS,a=1-p/.35;ctx.save();ctx.strokeStyle=`rgba(255,240,200,${a})`;ctx.lineWidth=3;for(let i=0;i<8;i++){const an=i/8*Math.PI*2+.3,r0=CS*(.15+p*.6),r1=CS*(.3+p*1.2);ctx.beginPath();ctx.moveTo(X+Math.cos(an)*r0,Y+Math.sin(an)*r0);ctx.lineTo(X+Math.cos(an)*r1,Y+Math.sin(an)*r1);ctx.stroke()}ctx.restore();shake=Math.max(shake,.5*(1-p/.35))}
      if(f.k==='death')drawDeath(f,p,ox,oy);
      if(f.k==='cbreak'&&p<.9){const X=ox+(f.n%W)*CS,Y=oy+((f.n/W)|0)*CS,u=Math.max(2,Math.round(CS/11)),g=p*p*CS*2.2,a=1-p/.9;ctx.save();
        if(f.big){const sp=sprite('lchest',f.v),q=sp.width/2,qh=sp.height/2;ctx.globalAlpha=a;
          for(let i=0;i<4;i++){const sx=i%2,sy=i>>1,dx=sx?1:-1,dy=sy?.4:-1;ctx.save();ctx.translate(X+CS*(.25+sx*.5)+dx*p*CS*.7,Y+CS*(.25+sy*.5)+dy*p*CS*.5+g*.6);ctx.rotate(dx*p*(1.5+i*.3));ctx.drawImage(sp,sx*q,sy*qh,q,qh,-CS/4,-CS/4,CS/2,CS/2);ctx.restore()}
          ctx.fillStyle='#8a7a66';for(let i=0;i<6;i++){const an=i/6*Math.PI*2+f.n,r=CS*(.2+p*.7);ctx.globalAlpha=.35*a;ctx.beginPath();ctx.arc(X+CS/2+Math.cos(an)*r,Y+CS*.7+Math.sin(an)*r*.4-p*CS*.3,CS*(.12+p*.18),0,7);ctx.fill()}}
        ctx.globalAlpha=a;for(const c of f.P){ctx.fillStyle=c.c;ctx.fillRect(Math.round(X+CS/2+c.vx*p*CS),Math.round(Y+CS*.55+c.vy*p*CS+g),u*c.s,u)}ctx.restore()}
      if(f.k==='shk'&&p<.16)shake=Math.max(shake,f.a*(1-p/.16));
      if(f.k==='lunge'){const x=f.n%W,y=(f.n/W)|0,q=Math.min(1,p/.4),e=Math.sin(q*Math.PI)*.55;drawFig(f.id,f.v||0,ox+(x+(S.px-x)*e)*CS,oy+(y+(S.py-y)*e)*CS,FIG_K)}
    }
    FXs=RM?0:shake;
  }
  requestAnimationFrame(frame);
}

