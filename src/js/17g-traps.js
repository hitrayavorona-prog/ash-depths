/* ---------- ловушки в реальном времени (решение владельца 2026-12-16) ---------- */
// Без окон и мини-игр: наступил — сработала прямо на карте, бой и ход не останавливаются.
//  Капкан (в сохранениях — старое имя 'spikes'): урон и держит на месте (1,2 с на 1–5-м рубеже, 2,2 с глубже); бить при этом можно.
//  Дротики: урон и оглушение (0,5 / 1,1 с); через 1,6 с — второй залп вдоль той же линии (красная линия — предупреждение): сойди с неё.
//  Камнепад: 3 обвала (глубже 5-го — 4), каждый 3×3 с тенью-предупреждением (первый 1,0 / 0,8 с, дальше 0,7 / 0,6 с);
//  каждый следующий падает туда, где герой сейчас: идёшь — уходишь, встал — накроет.
// Сработавшая ловушка бьёт и врагов в зоне (сами враги ловушки не включают — обходят), потом её нет до конца рубежа.
// Ловкость сокращает капкан и оглушение (до половины). Героя ловушка не убивает — оставляет 1 здоровья, как и раньше.
let TZ=[],tzObj=null,trRoot=0,trStun=0;
const trAgiK=()=>Math.max(.5,1-(stA('agi')-5)*.01),trDeep=()=>(S.floor||1)>5,trHeld=now=>now<trRoot||now<trStun;
const trCell=n=>[n%W,(n/W)|0],trIn3=(c,i)=>Math.abs(c%W-i%W)<=1&&Math.abs(((c/W)|0)-((i/W)|0))<=1;
function trHurtHero(k){S.lastBy=null;const h=H_(),d=Math.max(1,Math.round(maxHp()*k*(1-red(armorPts())*.5)));h.hp=Math.max(1,h.hp-d);save();const t=performance.now();
  FX.push({k:'htxt',dx:typeof htxtDx==='function'?htxtDx():0,t:'−'+d,col:'#ff5a4f',t0:t},{k:'edge',t0:t},{k:'hhit',t0:t},{k:'shk',a:.35,t0:t});
  try{navigator.vibrate&&navigator.vibrate([60,30,60])}catch(e){}hud();return d}
function trHurtMon(i,frac){const o=S.obj[i];if(!o||o.k!=='mon'||o.m.dummy)return;const m=o.m,d=Math.max(1,Math.round(m.max*frac*(m.boss?.3:1))),t=performance.now();m.hp-=d;
  FX.push({k:'mhit',o,t0:t},{k:'mtxt',o,t:'−'+d,col:'#ffb070',t0:t});
  if(m.hp<=0){if(MF())mfWin(i);else S.obj[i]=null;return}if(MF())mfAggro(i)}
const trMons=f=>{const r=[];for(let i=0;i<W*H;i++){const o=S.obj[i];if(o&&o.k==='mon'&&f(i))r.push(i)}return r};
// сработала (герой уже на клетке n; сама ловушка с карты снята в take)
function trapSpring(n,kind){const now=performance.now(),T=TRAPS[kind]||TRAPS.spikes,deep=trDeep(),P=S.py*W+S.px;if(tzObj!==S.obj){TZ=[];trRoot=trStun=0;tzObj=S.obj} // новый рубеж — старые зоны не тащим
  if(kind==='rocks'){const N=deep?4:3;TZ.push({k:'rocks',N,i:0,waves:[{c:n,t0:now,t1:now+(deep?800:1000)}]});say(T.txt+Lx(' Беги из тени!'));try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}return}
  const d=trHurtHero(T.dmg);
  if(kind==='darts'){const ms=(deep?1100:500)*trAgiK();trStun=Math.max(trStun,now+ms);stopMove();
    const L=trLine(n);TZ.push({k:'darts',cells:L.cells,a:L.a,b:L.b,v:[{t:now,done:1},{t:now+1600,done:0}]});
    for(const i of trMons(i=>L.cells.includes(i)&&i!==P))trHurtMon(i,.15);
    say(T.txt+Lt` −${d} здоровья, ты оглушён. Второй залп — сойди с линии!`,Lt`−${d} здоровья, оглушён. Сойди с линии!`);return}
  const ms=(deep?2200:1200)*trAgiK();trRoot=Math.max(trRoot,now+ms);stopMove();TZ.push({k:'snare',c:n,t0:now,t1:now+ms});
  say(T.txt+Lt` −${d} здоровья. Не двинуться ${(ms/1000).toFixed(1).replace('.',',')} с — отбивайся!`)}
// линия дротиков: по строке или столбцу от стены до стены через ловушку (короче — опаснее)
function trLine(n){const[x,y]=trCell(n),walk=(dx,dy)=>{let X=x,Y=y,k=0;while(k<8){const q=(Y+dy)*W+X+dx;if(X+dx<0||Y+dy<0||X+dx>=W||Y+dy>=H||S.t[q])break;X+=dx;Y+=dy;k++}return[X,Y]};
  const h=[walk(-1,0),walk(1,0)],v=[walk(0,-1),walk(0,1)],lh=h[1][0]-h[0][0],lv=v[1][1]-v[0][1],[a,b]=(lv>=1&&(lh<1||lv<lh))?v:h,cells=[];
  for(let Y=a[1];Y<=b[1];Y++)for(let X=a[0];X<=b[0];X++)cells.push(Y*W+X);return{cells,a,b}}
function trShift(s){if(!s)return;trRoot&&(trRoot+=s);trStun&&(trStun+=s);for(const z of TZ){if(z.waves)z.waves.forEach(w=>{w.t0+=s;w.t1+=s;if(w.hitT)w.hitT+=s});if(z.v)z.v.forEach(v=>{v.t+=s;if(v.hitT)v.hitT+=s});if(z.t1)z.t1+=s,z.t0+=s}}
function trTick(dt){if(!S||!inRaid()){TZ=[];return}if(tzObj!==S.obj){TZ=[];trRoot=trStun=0;tzObj=S.obj;return}if(!TZ.length)return;
  if(busy()){const s=dt*1000;trRoot&&(trRoot+=s);trStun&&(trStun+=s);for(const z of TZ){if(z.waves)z.waves.forEach(w=>{w.t0+=s;w.t1+=s});if(z.v)z.v.forEach(v=>v.t+=s);if(z.t1)z.t1+=s,z.t0+=s}return}
  const now=performance.now(),P=S.py*W+S.px,deep=trDeep();
  for(const z of TZ){
    if(z.k==='rocks')for(const w of z.waves){if(w.done||now<w.t1)continue;w.done=1;w.hitT=now;z.i++;
      const T=TRAPS.rocks;if(trIn3(w.c,P)){const d=trHurtHero(T.dmg);say(Lt`Камни накрыли тебя: −${d} здоровья.`)}
      for(const i of trMons(i=>trIn3(w.c,i)))trHurtMon(i,.3);
      FX.push({k:'shk',a:.5,t0:now});if(z.i===1){const c=noise(6);if(c)say(Lt` Грохот разбудил врагов поблизости: ${c}.`.trim())}
      if(z.i<z.N){const t0=now+150;z.waves.push({c:P,t0,t1:t0+(deep?600:700)})}}
    else if(z.k==='darts')for(const v of z.v){if(v.done||now<v.t)continue;v.done=1;v.hitT=now;
      if(z.cells.includes(P)){const d=trHurtHero(.06);say(Lt`Второй залп дротиков: −${d} здоровья.`)}
      for(const i of trMons(i=>z.cells.includes(i)))trHurtMon(i,.15)}}
  TZ=TZ.filter(z=>z.k==='rocks'?!(z.i>=z.N&&now-z.waves[z.waves.length-1].hitT>900):z.k==='darts'?!(z.v.every(v=>v.done)&&now-z.v[z.v.length-1].hitT>600):now<z.t1+500)}
// рисунок поверх карты
function trDraw(ox,oy,ts){if(!TZ.length||tzObj!==S.obj)return;const now=performance.now();let u=Math.max(2,Math.round(CS/12));
  const rock=(x,y,s,c)=>{ctx.fillStyle=c||'#6e655c';ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),s,s);ctx.fillStyle='#9a8f82';ctx.fillRect(Math.round(x-s/2),Math.round(y-s/2),Math.max(1,s>>1),Math.max(1,s>>2))};
  for(const z of TZ){
    if(z.k==='rocks')for(const w of z.waves){const[cx,cy]=trCell(w.c);
      if(!w.done){const q=Math.min(1,Math.max(0,(now-w.t0)/(w.t1-w.t0))),pl=.5+.5*Math.sin(now/70);
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=cx+dx,Y=cy+dy;if(X<0||Y<0||X>=W||Y>=H||S.t[Y*W+X])continue;const px=ox+X*CS,py=oy+Y*CS;
          ctx.fillStyle=`rgba(0,0,0,${.18+.4*q})`;ctx.fillRect(px,py,CS,CS);ctx.strokeStyle=`rgba(255,70,50,${.35+.45*pl*q})`;ctx.lineWidth=Math.max(1,u>>1);ctx.strokeRect(px+1,py+1,CS-2,CS-2)}
        if(q>.55){const k=(q-.55)/.45;for(let j=0;j<5;j++){const rx=ox+(cx-.9+((j*37)%18)/10)*CS,ry=oy+(cy-2.4+k*2.4+((j*13)%7)/10)*CS;rock(rx,ry,u*(3+(j%2)))}}}
      else{const p=(now-w.hitT)/900;if(p>1)continue;ctx.save();ctx.globalAlpha=1-p;
        for(let j=0;j<9;j++){const a=j/9*Math.PI*2,r=(.4+p*1.1)*CS;ctx.fillStyle='rgba(150,140,128,.55)';ctx.beginPath();ctx.arc(ox+(cx+.5)*CS+Math.cos(a)*r,oy+(cy+.5)*CS+Math.sin(a)*r*.6,CS*(.18+p*.2),0,7);ctx.fill()}
        for(let j=0;j<7;j++)rock(ox+(cx-.8+((j*29)%17)/10)*CS,oy+(cy-.6+((j*11)%13)/10)*CS+p*CS*.2,u*2);ctx.restore()}}
    else if(z.k==='darts'){const A=z.a,B=z.b;
      for(const v of z.v){if(!v.done&&now>v.t-650){const pl=.5+.5*Math.sin(now/60);ctx.fillStyle=`rgba(255,60,40,${.25+.35*pl})`;
          for(const c of z.cells){const[X,Y]=trCell(c);ctx.fillRect(ox+X*CS+(A[1]===B[1]?0:CS*.42),oy+Y*CS+(A[1]===B[1]?CS*.42:0),A[1]===B[1]?CS:CS*.16,A[1]===B[1]?CS*.16:CS)}}
        const p=(now-(v.hitT||v.t))/260;if(v.done&&p>=0&&p<1){const hz=A[1]===B[1];for(let j=0;j<3;j++){const t=Math.min(1,p*1.3-j*.12);if(t<0)continue;
            const x=ox+(A[0]+(B[0]-A[0]+1)*t)*CS,y=oy+(A[1]+(B[1]-A[1]+1)*t)*CS,off=(j-1)*CS*.18;ctx.fillStyle='#d8d0c0';
            if(hz)ctx.fillRect(Math.round(x-CS*.3),Math.round(y+CS*.5+off),Math.round(CS*.3),Math.max(2,u>>1));else ctx.fillRect(Math.round(x+CS*.5+off),Math.round(y-CS*.3),Math.max(2,u>>1),Math.round(CS*.3))}}}}
    else if(z.k==='snare'){const[X,Y]=trCell(z.c),open=now>z.t1,px=ox+(open?X+.5:S.hx)*CS,py=oy+(open?Y+.5:S.hy)*CS+CS*.28,al=open?Math.max(0,1-(now-z.t1)/500):1;
      ctx.save();ctx.globalAlpha=al;const w=CS*.86,g=open?CS*.22:CS*.06,u0=u;u=Math.round(u*1.5);ctx.fillStyle='#4e525a';ctx.fillRect(Math.round(px-w/2),Math.round(py-g-u),Math.round(w),u);ctx.fillRect(Math.round(px-w/2),Math.round(py+g),Math.round(w),u);
      ctx.fillStyle='#c9ced6';for(let j=0;j<5;j++){const x=px-w/2+u+j*(w-2*u)/4;ctx.fillRect(Math.round(x),Math.round(py-g),Math.max(1,u>>1),u);ctx.fillRect(Math.round(x),Math.round(py+g-u+1),Math.max(1,u>>1),u)}
      if(!open){const k=1-(now-z.t0)/(z.t1-z.t0);ctx.strokeStyle='rgba(255,210,120,.85)';ctx.lineWidth=Math.max(2,u>>1);ctx.beginPath();ctx.arc(px,py-CS*.95,CS*.16,-Math.PI/2,-Math.PI/2+k*Math.PI*2);ctx.stroke()}
      u=u0;ctx.restore()}}
  // оглушение: звёздочки над героем
  if(now<trStun){const hx=ox+S.hx*CS,hy=oy+(S.hy-.75)*CS;ctx.fillStyle='#ffe08a';for(let j=0;j<3;j++){const a=now/200+j*2.1;ctx.fillRect(Math.round(hx+Math.cos(a)*CS*.28)-u/2,Math.round(hy+Math.sin(a)*CS*.1)-u/2,u,u)}}}
