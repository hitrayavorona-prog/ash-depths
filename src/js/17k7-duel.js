/* ====== Дуэль в комнате пробы боя: первый рабочий противник — Истлевший (паспорт № 2, docs/design/enemy/istlevshij/pasport-2.md) ======
   Только комната пробы: основная игра, экономика, награды и сохранения не затронуты. Все числа — стартовые, баланс не утверждён.
   Пять величин держим раздельно (задел под «боевую стойку» героя и врагов): ход тела (ma), взгляд и корпус (a), направление удара (la — закреплено после фиксации),
   цель (герой) и выбранная картинка стороны (pd). Жёсткой связи между ними нет: противник может смотреть не туда, куда идёт. */
Object.assign(FP_SET,{op:'d',ev:'1',eh:'100',ed:'55',hd:'17',za:'25',sn:'f',cl:'1',dz:'0',ds:'0',dc:'0',ih:'0',ie:'0',ts:'1'});
FP_ROWS_UI.push(['Opponent','op',[['d','Dummy'],['i','Withered']]],['Enemy speed','ev',[['0.8','0.8'],['1','1.0'],['1.2','1.2'],['1.45','1.45']]],['Enemy HP','eh',[['60','60'],['100','100'],['150','150'],['250','250']]],
  ['Enemy damage','ed',[['25','25'],['40','40'],['55','55'],['80','80']]],['Hero damage','hd',[['12','12'],['17','17'],['25','25']]],['Hit zone','za',[['12','Narrow 12°'],['25','Wide 25°']]],['Enemy aim','sn',[['f','Exact'],['8','8 sides']]],
  ['Clean rules','cl',[['1','On'],['0','Off']]],['Show zones','dz',[['0','Off'],['1','On']]],['Show states','ds',[['0','Off'],['1','On']]],['Show bodies','dc',[['0','Off'],['1','On']]],
  ['Hero immortal','ih',[['0','Off'],['1','On']]],['Foe immortal','ie',[['0','Off'],['1','On']]],['Time','ts',[['1','1x'],['0.5','0.5x'],['0.25','0.25x']]]);
const DU_R=.3,DU_GO=1.45,DU_ZR=1.6,DU_TURN=240,DU_TRK=90,DU_STRIDE=.93,DU_KB=.22,DU_HKB=.25;
/* входы в удар и остановки — с четырёх точек шага: кадр шага → [клип удара, клип остановки, кадров, ход тела за последний шаг в клетках] */
const DU_ENT={0:['u1','s1',4,.33],3:['u4','s4',3,.09],6:['u7','s7',3,.19],9:['u10','s10',3,-.06]};
const DU_T={idle:150,first:600,start:90,go:78,ent:78,otv:90,wind:[110,300,50],k:70,hit:[[6,90],[10,110]],miss:[[6,80],[7,110],[8,280],[9,140],[10,120]],hurt:70,dead:80,pHit:300,pMiss:700};
const DU_LOCK=DU_T.wind[0]; /* фиксация направления: меч наверху и замер — за 0,35 сек. до контакта */
const DU_NAME={idle:'idle',start:'starts',walk:'walks',ent:'last step',otv:'windup',wind:'windup',k:'CONTACT',hit:'recovers (hit)',miss:'OPEN (missed)',guard:'stance',go:'resumes',hurt:'hurt',stop:'stops',dead:'dead'};
let fpDu=null,fpClk=null;const fpDuImg=[];
const fpDuOn=()=>fpOn&&!!fpDu&&FP_SET.op==='i',fpClean=()=>fpOn&&FP_SET.cl==='1',fpDuWrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
/* какой рисованный удар героя показать: своя сторона, а пока её нет — ближайший из готовых (вправо или влево). Правила удара при этом одни во все восемь сторон */
function fpPic(d,dx){const ok=q=>FP_ATK[q]&&fpSt.img[q]&&fpSt.img[q].naturalWidth&&(!FP_ATK[q].ud||fpNew()&&!fpSt.dm&&!!fpNsUD(q)&&!!fpNsImg(fpNsUD(q)+'b'+(FP_SET.sd==='o'||FP_SET.sd==='r'?'s':'n'))); /* вверх и вниз — только когда слои этой стороны готовы */return ok(d)?d:ok(d===2||d===6?(dx<0?4:0):d===1||d===7?0:4)?(d===2||d===6?(dx<0?4:0):d===1||d===7?0:4):-1}
/* замедление времени: часы игры идут медленнее настоящих. Ставится один раз и только в пробе (выход из пробы перезагружает страницу) */
function fpDuTime(k){if(!fpClk){const real=performance.now.bind(performance);fpClk={real,b:real(),v:real(),k:1};performance.now=()=>fpClk.v+(fpClk.real()-fpClk.b)*fpClk.k}const v=performance.now();fpClk.b=fpClk.real();fpClk.v=v;fpClk.k=k}
function fpDuSet(k){if(k==='ts')fpDuTime(+FP_SET.ts);if(k==='op'||k==='eh')fpDuStart();if(k==='op')fpOpen=false}
function fpDuLoad(){if(fpDuImg.length||typeof FP_IST==='undefined')return;FP_IST.src.forEach((s,i)=>{const im=new Image();im.src=s;fpDuImg[i]=im})}
/* новая дуэль: мгновенно, с теми же настройками */
function fpDuStart(){const b=$('#fpDuB');if(b)b.hidden=true;fpRoom();FX.length=0;mfNext=0;mfStop=0;mfTgt=null;fpSt.buf=0;fpSt.lk=0;H_().hp=maxHp();fpZero();fpDu=null;
  if(FP_SET.op!=='i'){hud();fpStat();return}fpDuLoad();S.obj[10*W+10]=null;
  const m=mkMon(MON.find(q=>q.id==='dknight'),1),hp=+FP_SET.eh;Object.assign(m,{sk:'tdum',name:'Withered',duel:1,coward:false,xp:0,gold:0,elite:null,deep:0,def:0,max:hp,hp,agg:1,spotted:1});
  fpDu={m,o:{k:'mon',m},x:10.5,y:8.5,a:Math.PI/2,ma:Math.PI/2,la:Math.PI/2,pd:2,st:'idle',t:0,ph:0,ent:null,pause:0,kb:null,over:'',c:{eh:0,em:0,hh:0,t0:performance.now(),t1:0},n:-1};fpDuCell();hud();fpStat()}
function fpDuCell(){const E=fpDu,n=Math.floor(E.y)*W+Math.floor(E.x);if(n===E.n)return;if(E.n>=0&&S.obj[E.n]===E.o)S.obj[E.n]=null;S.obj[n]=E.o;S.seen[n]=2;E.n=n}
/* круг тела и стены: колонны и стены — клетки S.t */
function fpDuFree(x,y,r){for(let cy=Math.floor(y-r);cy<=Math.floor(y+r);cy++)for(let cx=Math.floor(x-r);cx<=Math.floor(x+r);cx++){if(cx<0||cy<0||cx>=W||cy>=H||!S.t[cy*W+cx])continue;
    const nx=Math.max(cx,Math.min(cx+1,x)),ny=Math.max(cy,Math.min(cy+1,y));if((x-nx)**2+(y-ny)**2<r*r)return false}return true}
function fpDuLos(x0,y0,x1,y1){const d=Math.hypot(x1-x0,y1-y0),n=Math.ceil(d/.15);for(let i=1;i<n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;if(S.t[Math.floor(y)*W+Math.floor(x)])return false}return true}
/* шаг тела противника: стены не пускают (скольжение вдоль), сквозь героя не идёт. Возвращает пройденную долю */
function fpDuMove(E,dx,dy){const L=Math.hypot(dx,dy);if(L<1e-6)return 1;const ok=(x,y)=>fpDuFree(x,y,DU_R)&&(Math.hypot(x-S.hx,y-S.hy)>=DU_R+HR||Math.hypot(x-S.hx,y-S.hy)>=Math.hypot(E.x-S.hx,E.y-S.hy));
  const x0=E.x,y0=E.y;if(ok(E.x+dx,E.y+dy)){E.x+=dx;E.y+=dy}else{if(ok(E.x+dx,E.y))E.x+=dx;if(ok(E.x,E.y+dy))E.y+=dy}return Math.hypot(E.x-x0,E.y-y0)/L}
function fpDuTurn(E,ta,rate,dt){const d=fpDuWrap(ta-E.a),m=rate*Math.PI/180*dt;E.a=fpDuWrap(E.a+Math.max(-m,Math.min(m,d)))}
function fpDuGo(E,st){E.st=st;E.t=0}
/* сторона рисунка: ближайшая из восьми, с запасом 6° на границе, чтобы не дрожала */
function fpDuPd(E){const q=E.a/(Math.PI/4),d=fpDuWrap((q-E.pd)*(Math.PI/4));if(Math.abs(d)>Math.PI/8+.1)E.pd=Math.round(q)&7}
function fpDuTick(dt){const E=fpDu;if(!E||!fpDuOn())return;mfHero();const ms=dt*1000,v=+FP_SET.ev,dx=S.hx-E.x,dy=S.hy-E.y,dist=Math.hypot(dx,dy),ta=Math.atan2(dy,dx),T=DU_T;E.t+=ms;
  if(E.kb){const k=Math.min(1,ms/E.kb.left);fpDuMove(E,E.kb.dx*k,E.kb.dy*k);E.kb.dx*=1-k;E.kb.dy*=1-k;E.kb.left-=ms;if(E.kb.left<=0)E.kb=null}
  const los=fpDuLos(E.x,E.y,S.hx,S.hy),can=!E.over&&los,S_=E.st;
  if(S_==='idle'){if(!E.over&&E.t>=T.first)fpDuGo(E,'start')}
  else if(S_==='start'){fpDuTurn(E,ta,DU_TURN,dt);if(E.t>=5*T.start){E.ph=0;fpDuGo(E,'walk')}}
  else if(S_==='walk'){fpDuTurn(E,ta,DU_TURN,dt);E.ma=E.a;const f0=Math.floor(E.ph);
    /* колонна на пути: упёрся — обходит с той стороны, где герой ближе */
    if(fpDuMove(E,Math.cos(E.ma)*v*dt,Math.sin(E.ma)*v*dt)<.5&&dist>DU_R+HR+.05){const s=E.side||(E.side=Math.sin(ta-E.ma)>=0?1:-1);fpDuMove(E,-Math.sin(E.ma)*s*v*dt,Math.cos(E.ma)*s*v*dt)}else E.side=0;
    E.ph=(E.ph+v*dt/DU_STRIDE*12)%12;const f1=Math.floor(E.ph),en=DU_ENT[f1];
    if(f1!==f0&&en){if(E.over){E.ent=en;fpDuGo(E,'stop')}else if(can&&dist-en[3]<=DU_GO){E.ent=en;fpDuGo(E,'ent')}}}
  else if(S_==='ent'){const n=E.ent[2],Tm=(n-1)*T.ent;fpDuTurn(E,ta,DU_TRK,dt);E.ma=E.a;if(E.t-ms<Tm){const k=Math.min(ms,Tm-(E.t-ms))/Tm*E.ent[3];fpDuMove(E,Math.cos(E.ma)*k,Math.sin(E.ma)*k)}
    if(E.t>=Tm+T.otv){E.t-=Tm+T.otv;E.st='wind';E.lk=0}}
  else if(S_==='otv'){fpDuTurn(E,ta,DU_TRK,dt);if(E.t>=T.otv){E.t-=T.otv;E.st='wind';E.lk=0}}
  else if(S_==='wind'){if(E.t<DU_LOCK)fpDuTurn(E,ta,DU_TRK,dt);else if(!E.lk){E.lk=1;fpDuPd(E);E.la=FP_SET.sn==='8'?E.pd*Math.PI/4:E.a}
    if(E.t>=T.wind[0]+T.wind[1]+T.wind[2]){if(!E.lk){E.lk=1;E.la=E.a}fpDuStrike(E)}}
  else if(S_==='k'){if(E.t>=T.k)fpDuGo(E,E.res)}
  else if(S_==='hit'||S_==='miss'){let s=0;for(const q of T[S_])s+=q[1];if(E.t>=s){E.pause=S_==='hit'?T.pHit:T.pMiss;fpDuGo(E,'guard')}}
  else if(S_==='guard'){fpDuTurn(E,ta,DU_TURN,dt);if(!E.over&&E.t>=E.pause){E.pause=0;if(can&&dist<=DU_GO)fpDuGo(E,'otv');else fpDuGo(E,'go')}}
  else if(S_==='go'){fpDuTurn(E,ta,DU_TURN,dt);if(E.t>=3*T.go){E.ph=9;fpDuGo(E,'walk')}}
  else if(S_==='hurt'){if(E.t>=5*T.hurt){E.pause=0;fpDuGo(E,'guard')}}
  else if(S_==='stop'){if(E.t>=E.ent[2]*T.ent){E.pause=0;fpDuGo(E,'guard')}}
  if(E.st!=='wind'&&E.st!=='k'&&E.st!=='hit'&&E.st!=='miss'&&E.st!=='dead'||E.st==='wind'&&!E.lk)fpDuPd(E);
  /* тела не проходят друг сквозь друга: героя выталкивает из круга противника, если за спиной не стена */
  if(E.st!=='dead'){const d=Math.hypot(S.hx-E.x,S.hy-E.y),D=DU_R+HR;if(d<D&&d>1e-4){const nx=E.x+(S.hx-E.x)/d*D,ny=E.y+(S.hy-E.y)/d*D;if(fpDuFree(nx,ny,HR))fpDuHeroTo(nx,ny)}}
  fpDuCell()}
function fpDuHeroTo(x,y){S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y)}
/* миг контакта: одна проверка. Герой задет, если его середина в зоне: не дальше DU_ZR от опоры противника и не шире раствора от закреплённого направления */
function fpDuStrike(E){const dx=S.hx-E.x,dy=S.hy-E.y,d=Math.hypot(dx,dy),da=Math.abs(fpDuWrap(Math.atan2(dy,dx)-E.la)),now=performance.now();
  let hit=!E.over&&d<=DU_ZR&&da<=+FP_SET.za*Math.PI/180&&fpDuLos(E.x,E.y,S.hx,S.hy),dg=0;if(hit&&!fpClean()&&Math.random()<dodge()){hit=false;dg=1}
  E.res=hit?'hit':'miss';fpDuGo(E,'k');E.zf=[now,hit];
  if(!hit){E.c.em++;if(dg)FX.push({k:'htxt',dx:htxtDx(),t:'dodge',col:'#c8d8f0',t0:htxtAt()});fpStat();return}
  const h=H_(),dm=+FP_SET.ed;E.c.eh++;if(FP_SET.ih!=='1')h.hp-=dm;FX.push({k:'htxt',dx:htxtDx(),t:'−'+dm,col:'#ff5a4f',t0:htxtAt()},{k:'edge',t0:now},{k:'hhit',t0:now},{k:'shk',a:.45,t0:now});mfStop=Math.max(mfStop,now+90);
  try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}
  {const kx=Math.cos(E.la)*DU_HKB,ky=Math.sin(E.la)*DU_HKB;if(fpDuFree(S.hx+kx,S.hy+ky,HR))fpDuHeroTo(S.hx+kx,S.hy+ky);else if(fpDuFree(S.hx+kx,S.hy,HR))fpDuHeroTo(S.hx+kx,S.hy);else if(fpDuFree(S.hx,S.hy+ky,HR))fpDuHeroTo(S.hx,S.hy+ky)}
  if(h.hp<=0){h.hp=0;fpDuEnd('lost')}hud();fpStat()}
/* удар героя дошёл (зовётся из mfHit в миг контакта): вне своей атаки противник отшатывается и сдвигается; в замахе и ударе — урон проходит, но атака не срывается */
function fpDuHurt(ux,uy){const E=fpDu;if(!E||E.st==='dead')return;E.c.hh++;if(FP_SET.ie==='1'&&E.m.hp<1)E.m.hp=1;if(E.m.hp<=0)return;
  if(['idle','start','walk','guard','go','stop','hurt'].includes(E.st)){E.kb={dx:ux*DU_KB,dy:uy*DU_KB,left:120};fpDuGo(E,'hurt')}fpStat()}
function fpDuKill(){const E=fpDu;if(!E)return;E.m.hp=0;fpDuGo(E,'dead');E.kb=null;fpDuEnd('won')}
function fpDuEnd(r){const E=fpDu;if(E.over)return;E.over=r;E.c.t1=performance.now();stopMove();let b=$('#fpDuB');
  if(!b){b=document.createElement('div');b.id='fpDuB';b.innerHTML='<b></b><button>Fight again</button>';b.querySelector('button').onclick=()=>fpDuStart();$('#view').append(b)}
  b.firstChild.textContent=r==='won'?'Victory':'Defeat';b.className=r;setTimeout(()=>{if(fpDu===E&&E.over)b.hidden=false},r==='won'?900:500);fpStat()}
const fpDuOver=()=>fpDuOn()&&!!fpDu.over; /* дуэль окончена: герой не бьёт; после поражения и не ходит */
function fpDuStat(){const E=fpDu;if(!fpDuOn())return'';const c=E.c,t=((c.t1||performance.now())-c.t0)/1000;return` · Duel: enemy hit ${c.eh} · enemy missed ${c.em} · hero landed ${c.hh} · hero HP ${Math.max(0,Math.round(H_().hp))} · enemy HP ${Math.max(0,Math.round(E.m.hp))} · ${t.toFixed(1)} s`}
/* кадр противника: [клип, номер кадра] по состоянию и времени в нём */
function fpDuFrame(E){const T=DU_T,t=E.t,seq=L=>{let s=0;for(const q of L){s+=q[1];if(t<s)return q[0]}return L[L.length-1][0]};
  switch(E.st){case'idle':return['pokoj',Math.floor(t/T.idle)%8];case'start':return['start',Math.min(4,Math.floor(t/T.start))];case'walk':return['walk',Math.floor(E.ph)%12];
    case'ent':return[E.ent[0],Math.min(E.ent[2]-1,Math.floor(t/T.ent))];case'stop':return[E.ent[1],Math.min(E.ent[2]-1,Math.floor(t/T.ent))];case'otv':return['ataka',1];
    case'wind':return['ataka',t<T.wind[0]?2:t<T.wind[0]+T.wind[1]?3:4];case'k':return['ataka',5];case'hit':return['ataka',seq(T.hit)];case'miss':return['ataka',seq(T.miss)];
    case'go':return['go',Math.min(2,Math.floor(t/T.go))];case'hurt':return['uron',Math.min(4,Math.floor(t/T.hurt))];case'dead':return['smert',Math.min(11,Math.floor(t/T.dead))];default:return['ataka',11]}}
/* рисунок противника: X, Y — левый верх его клетки (как у всех фигур карты); опора — середина тела, низ стоп, там же, где у героя */
function fpDuSprite(X,Y){const E=fpDu,K=typeof FP_IST==='undefined'?null:FP_IST;if(!E||!K)return;fpDuLoad();const im=fpDuImg[E.pd];if(!im||!im.naturalWidth)return;
  const[c,f]=fpDuFrame(E),i=K.cl[c][0]+f,u=Math.max(1,Math.round(CS*.0213*dpr))/dpr,q=v=>Math.round(v*dpr)/dpr;
  ctx.drawImage(im,(i%K.cols)*K.cw,Math.floor(i/K.cols)*K.ch,K.cw,K.ch,q(X+CS/2-K.px*u),q(Y+CS*.96-K.py*u),K.cw*u,K.ch*u)}
function fpDuFig(F,ox,oy){const E=fpDu;if(!fpDuOn())return;const X=ox+(E.x-.5)*CS,Y=oy+(E.y-.5)*CS;
  F.push([E.st==='dead'?Y-CS*.2:Y,()=>{if(E.st!=='dead'||E.t<400){ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.95,CS*.3,CS*.1,0,0,7);ctx.fill()}fpDuSprite(X,Y)}])}
/* отладочные слои (по умолчанию выключены): зона удара, круги тел, состояние */
function fpDuDebug(ox,oy){const E=fpDu;if(!fpDuOn())return;const px=x=>ox+x*CS,py=y=>oy+y*CS,now=performance.now();ctx.save();ctx.lineWidth=2;
  if(FP_SET.dz==='1'&&E.st!=='dead'){const atk=['ent','otv','wind','k'].includes(E.st),A=E.st==='wind'&&E.lk||E.st==='k'?E.la:E.a,w=+FP_SET.za*Math.PI/180,fl=E.zf&&now-E.zf[0]<350;
    if(atk||fl){const a=fl?E.la:A;ctx.beginPath();ctx.moveTo(px(E.x),py(E.y));ctx.arc(px(E.x),py(E.y),DU_ZR*CS,a-w,a+w);ctx.closePath();
      ctx.fillStyle=fl?(E.zf[1]?'rgba(255,60,50,.45)':'rgba(255,255,255,.3)'):E.lk&&E.st==='wind'?'rgba(255,170,40,.3)':'rgba(255,230,120,.14)';ctx.fill();ctx.strokeStyle=fl||E.lk&&E.st==='wind'?'#ffb030':'rgba(255,230,120,.5)';ctx.stroke()}
    ctx.strokeStyle='rgba(120,200,255,.6)';ctx.beginPath();ctx.arc(px(S.hx),py(S.hy),fpReach()*CS,0,7);ctx.stroke(); /* дальность удара героя */
    ctx.setLineDash([6,6]);ctx.strokeStyle='rgba(255,230,120,.45)';ctx.beginPath();ctx.arc(px(E.x),py(E.y),DU_GO*CS,0,7);ctx.stroke();ctx.setLineDash([])} /* с этой дистанции противник начинает удар */
  if(FP_SET.dc==='1'){ctx.strokeStyle='#7fe08a';ctx.beginPath();ctx.arc(px(S.hx),py(S.hy),HR*CS,0,7);ctx.stroke();ctx.fillStyle='#7fe08a';ctx.fillRect(px(S.hx)-2,py(S.hy)-2,4,4);
    ctx.strokeStyle='#ff8a7a';ctx.beginPath();ctx.arc(px(E.x),py(E.y),DU_R*CS,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(px(E.x),py(E.y));ctx.lineTo(px(E.x+Math.cos(E.a)*.5),py(E.y+Math.sin(E.a)*.5));ctx.stroke()}
  if(FP_SET.ds==='1'){const t=DU_NAME[E.st]+(E.st==='wind'?(E.lk?' · LOCKED':' · tracking'):'')+(E.st==='guard'&&E.pause?' · pause':'');ctx.font='600 '+Math.round(CS*.2)+'px sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#120a0c';ctx.fillStyle=E.st==='miss'?'#8fe08a':E.st==='k'||E.st==='wind'&&E.lk?'#ffb030':'#f4ead8';
    ctx.strokeText(t,px(E.x),py(E.y-1.75));ctx.fillText(t,px(E.x),py(E.y-1.75))}
  ctx.restore()}
function fpDuDbg(){const E=fpDu;return E?{on:fpDuOn(),st:E.st,x:E.x,y:E.y,a:E.a,la:E.la,pd:E.pd,lk:E.lk|0,t:E.t,hp:E.m.hp,over:E.over,c:Object.assign({},E.c),frame:fpDuFrame(E),img:fpDuImg.filter(i=>i&&i.naturalWidth).length}:null}
