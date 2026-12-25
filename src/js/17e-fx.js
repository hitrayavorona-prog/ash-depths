/* ---------- набор эффектов приёмов (пиксельный) ---------- */
// Всё рисуется по пиксельной сетке u=PXU() — в стиле героя и врагов. Один набор на все приёмы:
// • прыжок героя со шлейфом (hjump) и пыль (pdust); • пиксельная стрела и пронзающая стрела с огненным следом;
// • метки на враге, пока действует эффект: звёзды (оглушён), иней (замедлен), капли (кровотечение), трещина (без брони), стрела в полу (пригвождён);
// • ауры стоек героя (оборона, стена, парирование); • крупное название приёма с «стоп-кадром».
const fxQ=(v,u)=>Math.floor(v/u)*u;
function pxDotQ(c,x,y,col,u,s){c.fillStyle=col;c.fillRect(fxQ(x,u),fxQ(y,u),u*(s||1),u*(s||1))}
// линия из пиксельных квадратов
function pxLineQ(c,x0,y0,x1,y1,col,u,sz){const n=Math.max(1,Math.ceil(Math.hypot(x1-x0,y1-y0)/u)),k=sz||1,o=(k-1)*u/2;c.fillStyle=col;for(let i=0;i<=n;i++){const t=i/n;c.fillRect(fxQ(x0+(x1-x0)*t-o,u),fxQ(y0+(y1-y0)*t-o,u),u*k,u*k)}}
// пиксельная стрела: древко, оперение, наконечник. ux,uy — направление (единичное)
function pxArrow(c,X,Y,ux,uy,u,len,glow){const L=len||CS*.5,bx=X-ux*L,by=Y-uy*L;
  if(glow){c.save();c.globalAlpha=.35;pxLineQ(c,bx,by,X,Y,glow,u*2);c.restore()}
  pxLineQ(c,bx,by,X,Y,'#8a6238',u);pxLineQ(c,bx+ux*L*.35,by+uy*L*.35,X-ux*u,Y-uy*u,'#b08a58',u);
  const px=-uy,py=ux;pxDotQ(c,bx-px*u,by-py*u,'#e8dcc4',u);pxDotQ(c,bx+px*u,by+py*u,'#e8dcc4',u);pxDotQ(c,bx-px*u+ux*u,by-py*u+uy*u,'#c8b898',u);pxDotQ(c,bx+px*u+ux*u,by+py*u+uy*u,'#c8b898',u);
  pxDotQ(c,X+ux*u,Y+uy*u,'#f4f0e8',u);pxDotQ(c,X-px*u,Y-py*u,'#a8b0b8',u);pxDotQ(c,X+px*u,Y+py*u,'#a8b0b8',u)}
// пиксельные значки
const STAR3=['..k..','.kwk.','kwywk','.kwk.','..k..'];
const STAR5=['...k...','..kyk..','.kyyyk.','kyywyyk','.kyyyk.','..kyk..','...k...'];
const ICE5=['..c..','c.w.c','.www.','c.w.c','..c..'];
const SHBRK=['kkk.kkk','kss.ssk','ksk.ksk','.ks.sk.','.ksk.k.','..k.k..','...k...'];
// состояния врага (5в, владелец 2026-12-18: «состояния должны быть видны»): значок 7×7 своего цвета над врагом; удар по состоянию — цифра этого цвета и слово
const SNOW7=['...c...','.c.w.c.','..www..','cwwwwwc','..www..','.c.w.c.','...c...'],DROP7=['...k...','..krk..','.krrrk.','.krwrk.','krrrrrk','.krrrk.','..kkk..'],
  ARW7=['f.f....','.f.....','f.s....','...s...','....s..','.....hh','.....hh'],EYE7=['.......','.......','v.....v','.vvvvv.','..v.v..','.v...v.','.......'];
const TEAR=['.r.','rwr','.r.'];
// значки 10×10 (макет 6в, владелец 2026-12-18: «Да» — docs/design/talents-6v-crowd10.png): крупнее прежних 7×7, различаются формой и без цвета
const STV={stun:{n:Lx('оглушён'),w:Lx('оглушён!'),c:'#ffd23a',ic:["....y....", "....y....", "...yyy...", "..yywyy..", "yyywwwyyy", "..yywyy..", "...yyy...", "....y....", "....y...."],p:{y:'#ffd23a',w:'#fff6c0'}},
  pin:{n:Lx('пригвождён'),w:Lx('пригвождён!'),c:'#9fd0ff',ic:["hh........", "h.h.......", ".h.s......", "...s......", "....s.....", ".....s....", "......s...", ".......sff", ".......fff", "........f."],p:{h:'#5a9ad8',s:'#9fd0ff',f:'#eef8ff'}},
  sund:{n:Lx('броня расколота'),w:Lx('по расколу!'),c:'#ff9a5a',ic:["sssss.ssss", "sllls.slls", "slll..slls", "sllll.llls", "slll.lllls", ".sll.llls.", ".slll.lls.", "..sl.lls..", "...s.ls...", "....ss...."],p:{s:'#c8602a',l:'#ff9a5a'}},
  bl:{n:Lx('кровоточит'),w:Lx('по ране!'),c:'#ff5a4f',ic:["....r....", "....r....", "...rrr...", "...rrd...", "..rrrrd..", ".rwrrrrd.", ".rwrrrrd.", ".rrrrrdd.", "..rrddd..", "...ddd..."],p:{r:'#b8142a',d:'#6e0a18',w:'#ffc0c4'}}, /* 6г: малиновая капля посветлее, но не цвета полоски здоровья */
  slow:{n:Lx('замедлен'),w:Lx('замедлен!'),c:'#7ec8ff',ic:["....c....", ".c..w..c.", "..c.w.c..", "...www...", "cwwwwwwwc", "...www...", "..c.w.c..", ".c..w..c.", "....c...."],p:{c:'#7ec8ff',w:'#eef8ff'}},
  blind:{n:Lx('не видит тебя'),w:Lx('не видит!'),c:'#d8b8ff',ic:["..........", "..........", "v........v", ".vv....vv.", "...vvvv...", "..v.vv.v..", ".v..vv..v.", ".........."],p:{v:'#d8b8ff'}},
  // 6в: состояния печатей — без слов над врагом (только значок и вспышка)
  burn:{n:Lx('горит'),w:null,c:'#ff8a3a',ic:["....f.....", "...ff.....", "...fyf..f.", "..fyyf.ff.", ".ffyyyfyf.", ".fyyyyyyf.", "fyyywwyyyf", "fyywwwwyyf", ".fyywwyyf.", "..ffffff.."],p:{f:'#ff5a1a',y:'#ffb43a',w:'#fff0b0'}},
  conf:{n:Lx('растерян'),w:null,c:'#c8a0ff',ic:["..vvvvvv..", ".v......v.", "v..vvvv..v", "v.v....v.v", "v.v.vv.v.v", "v.v.v..v.v", "v.v.vvvv.v", "v..v.....v", ".v..vvvvv.", "..v......."],p:{v:'#c8a0ff'}},
  mark:{n:Lx('метка'),w:null,c:'#4fd8c8',ic:["..........", "....e.....", "...ele....", "..elwle...", ".elwwwle..", "..elwle...", "...ele....", "....e.....", "..........", ".........."],p:{e:'#1f8a80',l:'#2ab8a8',w:'#8ff0e4'}},
  help:{n:Lx('беззащитен'),w:Lx('беззащитен!'),c:'#c79dff'}};
// метка растёт самим значком (Жатва, 6г): ×1 тёмно-бирюзовый ромб, ×2 светлее с уголками, ×3 почти белый
const MARKV=[STV.mark,{ic:["p...e...p.", "...ele....", "..elwle...", ".elwwwle..", "elwwwwwle.", ".elwwwle..", "..elwle...", "...ele....", "p...e...p.", ".........."],p:{e:'#2ab8a8',l:'#4fd8c8',w:'#c8fff4',p:'#4fd8c8'}},{ic:["p...e...p.", ".p.ewe.p..", "..ewwwe...", ".ewwwwwe..", "ewwwwwwwe.", ".ewwwwwe..", "..ewwwe...", ".p.ewe.p..", "p...e...p.", ".........."],p:{e:'#8ff0e4',w:'#ffffff',p:'#c8fff4'}}];
const stV=(k,m)=>k==='mark'&&m&&m.mk>1?MARKV[Math.min(3,m.mk)-1]:STV[k];
// «?» не заметил — жёлтый, «!» заметил или замахнулся — красный, в 1,4 раза выше значков; оба первыми в ряду значков, полоска всегда видна целиком
const ATQ=[".yyyy.", "yy..yy", "yy..yy", "....yy", "...yy.", "..yy..", "..yy..", "......", "..yy..", "..yy.."],ATX=["rrr", "rwr", "rrr", "rrr", "rrr", "rrr", "rrr", "rrr", "rrr", ".r.", "...", "...", "rrr", "rrr"];
// что действует на врага сейчас (порядок — важность; на карте не больше 3 значков)
function mStates(m,now){now=now||performance.now();const L=[],bd=m.blindT>now;if(m.stunT>now&&!(bd&&m.stunT<=m.blindT+50))L.push('stun');if(m.mk)L.push('mark');if(m.brn)L.push('burn');if(m.cfT>now)L.push('conf');if(m.pinT>now)L.push('pin');if(m.sund>now)L.push('sund');if(m.bl)L.push('bl');if(m.slowT>now)L.push('slow');if(bd||!m.boss&&(heroHidden()||now<tkAmbT||now<tgGhostT))L.push('blind');return L}
// значок состояния картинкой (для Арсенала и карточки врага)
const stIcC={};function stIcon(k){if(stIcC[k])return stIcC[k];const V=STV[k],c=document.createElement('canvas');c.width=c.height=12;const g=c.getContext('2d');g.fillStyle='#2a1e22';g.fillRect(0,0,12,12);if(V.ic)pxStamp(g,V.ic,V.p,1,1,1);return stIcC[k]=c.toDataURL()}
// беззащитен из-за состояния (без «не заметил героя» — иначе рамка висела бы на каждом спящем враге)
function mHelpSt(m,now){return m.helpT>now||m.stunT>now||m.slowT>now||m.pinT>now||(!m.boss&&(heroHidden()||now<tkAmbT))}
// 6г: первым в ряду — состояние, под которое у героя взят талант отдачи; остальные — в обычном порядке
const ST_PAY={f_fan:'burn',b_cup:'bl',v_reap:'mark'};
function stOrder(L){const f=[];for(const id in ST_PAY)if(has(id)&&L.includes(ST_PAY[id]))f.push(ST_PAY[id]);return f.length?f.concat(L.filter(k=>!f.includes(k))):L}
function fxStates(m,X,Y,now){const L=stOrder(mStates(m,now)).slice(0,3),at=m.wu||FX.some(f=>f.k==='alert'&&now>=f.t0&&now-f.t0<1100&&S.obj[f.n]&&S.obj[f.n].m===m)?ATX:m.sus&&!m.agg?ATQ:null;if(!L.length&&!at)return;
  const u=PXU(),us=Math.max(1,Math.round(u/2)),gap=us*2,[x0,by0]=mkBar(m,X,Y),bot=Math.round(by0-3);let x=x0;
  const st=(ic,p,a)=>{const yy=bot-ic.length*us,dk={};for(const c in p)dk[c]='#120a0c';if(a<1){ctx.save();ctx.globalAlpha=a}for(const[dx,dy]of D4)pxStamp(ctx,ic,dk,x+dx*us,yy+dy*us,us);pxStamp(ctx,ic,p,x,yy,us);if(a<1)ctx.restore();x+=ic[0].length*us+gap};
  if(at)st(at,at===ATX?{r:'#ff3a2a',w:'#ffb0a0'}:{y:'#ffd23a'},at===ATQ?.6+.4*Math.sin(now/90):1);
  // мини-символы над полоской здоровья, без фона; различаются формой; за 1,5 с до конца мигают
  const end=k=>k==='stun'?m.stunT:k==='pin'?m.pinT:k==='sund'?m.sund:k==='slow'?m.slowT:k==='blind'?m.blindT||0:k==='bl'?now+(m.bl&&m.bl.left||0)*1000:k==='burn'?now+(m.brn&&m.brn.left||0)*1000:k==='conf'?m.cfT:0;
  L.forEach(k=>{const e=end(k),V=stV(k,m);if(e&&e-now<1500&&(now/120|0)%2){x+=V.ic[0].length*us+gap;return}st(V.ic,V.p,1)})}
// 6в: удар приёма с печатью — короткий взрыв пикселей цвета школы вокруг врага
const SBC={fire:['#ff6a2a','#ffb43a','#fff0b0'],blood:['#c8202a','#ff5a4a','#7a0e16'],shadow:['#7a4ac8','#b08aff','#3a2068'],steel:['#e8f0f8','#a4b0bc','#ffffff'],veil:['#4fd8c8','#a8fff0','#e8fff8']};
function fxSealBurst(f,p,ox,oy){if(p>=.38)return;const n=mfCell(f.o);if(n<0)return;const[x,y]=monPos(n),cx=ox+x*CS,cy=oy+(y-.15)*CS,u=PXU(),q=p/.38,C=SBC[f.s]||SBC.fire;ctx.save();ctx.globalAlpha=1-q*q;
  for(let i=0;i<14;i++){const r=((Math.sin((i+f.R*50)*91.7)*43758.5)%1+1)%1,a=i/14*Math.PI*2+r,d=CS*(.2+.32*q)*(.7+.5*r),X=cx+Math.cos(a)*d,Y=cy+Math.sin(a)*d*.8-(f.s==='fire'?q*CS*.2:0)+(f.s==='blood'?q*q*CS*.25:0);pxDotQ(ctx,X,Y,C[i%3],u,i%3?1:1.5)}ctx.restore()}
// удар попал по состоянию: вспышка цвета состояния; слово — раз в 4 с на врага, чтобы не мелькало на каждом ударе
function stHitFx(o,k,t0){const V=STV[k];if(!V)return;const now=performance.now();FX.push({k:'sfl',o,c:V.c,t0});
  if(k==='sund'){const c=mfCellM(o.m);if(c>=0){const[x,y]=monPos(c),P=[];for(let i=0;i<10;i++)P.push({vx:(Math.random()-.5)*3,vy:-.5-Math.random()*1.5,c:['#c8ccd4','#8a929c','#f0f4f8','#ff9a5a'][i%4],s:i%3?1.5:2.5});FX.push({k:'deb',x,y,P,t0})}}o.m._sw=o.m._sw||{};if(V.w&&!(o.m._sw[k]>now)){o.m._sw[k]=now+4000;FX.push({k:'mtxt',o,t:V.w,col:V.c,t0:t0+70,up:.62,big:true})}}
const CHAIN=['.kk.','k..k','.kk.'];
// пыль: клубы пиксельных квадратов (в клетках карты)
function fxDust(x,y,n,col){const P=[];for(let i=0;i<(n||8);i++){const a=Math.random()*Math.PI*2,s=.4+Math.random()*.9;P.push({vx:Math.cos(a)*s,vy:-Math.abs(Math.sin(a))*s*.6-.15,c:col||['#8a7a66','#a89478','#6a5c4c'][i%3],s:Math.random()<.35?2:1})}
  FX.push({k:'pdust',x,y,P,t0:performance.now()})}
// прыжок героя: герой уже стоит на новой клетке, рисуем полёт из старой (fx,fy) — дугой, со шлейфом
function fxJump(fx,fy,dur,h){FX.push({k:'hjump',fx,fy,tx:S.px,ty:S.py,t0:performance.now(),dur:dur||380,h:h===undefined?.55:h})}
function jumpOff(f,q){const e=1-(1-q)*(1-q);return[(f.fx-f.tx)*(1-e),(f.fy-f.ty)*(1-e),Math.sin(q*Math.PI)*f.h]}
// крупное название приёма над героем и короткий стоп-кадр
function fxBanner(t,col){const now=performance.now();FX.push({k:'tban',t,col:col||'#ffe29a',t0:now});if(!RM)mfStop=Math.max(mfStop,now+70)}
// вращение героя («Вихрь»): спрайт быстро разворачивается то влево, то вправо
function heroFlip(){const f=FX.find(f=>f.k==='hspin');if(f&&!RM){const q=(performance.now()-f.t0)/f.dur;if(q>=0&&q<1)return ((q*6)|0)%2===1}return S.face===-1}
// трещины в полу: лучи-ломаные из точки удара (в клетках). R — длина, n — сколько лучей
function crackRays(R,n){const L=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2+(Math.random()-.5)*.5,len=R*(.55+Math.random()*.5),P=[[0,0]];let x=0,y=0;
  for(let j=1;j<=3;j++){const aa=a+(Math.random()-.5)*.7,st=len/3;x+=Math.cos(aa)*st;y+=Math.sin(aa)*st;P.push([x,y])}L.push(P)}return L}
// «бум» по голове (Оглушение): вспышка-звезда и лучи
function fxBonk(x,y){FX.push({k:'bonk',x,y,t0:performance.now()})}
// «кровотечение» у разных тел: скелет — трещат кости, голем — крошится, тень — тает, живые — кровь. Урон один и тот же
const BLEED={skel:{w:Lx('кости трещат'),c:['#e8e0d0','#fffaf0','#a89a88'],p:'#6a6050'},golem:{w:Lx('крошится'),c:['#8a7a66','#c8b898','#5a4c3e'],p:'#3a3028'},shade:{w:Lx('тает'),c:['#4a2a7a','#9a7ad8','#2a1a4a'],p:'#2a1a4a'}};
const bldOf=m=>BLEED[m&&m.id]||{w:Lx('кровотечение'),c:['#c8231c','#ff6a5a','#8a1a1a'],p:'#8a1010'};
// брызги из раны (в клетках карты)
function fxSpray(x,y,m,n,dx,dy){const C=bldOf(m).c,P=[];for(let i=0;i<(n||12);i++)P.push({vx:(dx||0)*(.5+Math.random())+(Math.random()-.5)*1.8,vy:(dy||0)*(.5+Math.random())-.4-Math.random()*1.3,c:C[i%3]});FX.push({k:'deb',x,y,P,t0:performance.now()})}
// какой враг сейчас станет целью приёма ближнего боя (без смены цели)
function tkPeek(){let n=mfCellM(mfTgt);if(!(n>=0&&mfNear(n)))n=mfNearest(false);return n>=0&&mfNear(n)?n:-1}
let execM=null,execT=0;const execOpen=()=>{const t=TECH.find(x=>x.id==='exec');return !!(t&&inRaid()&&techSlots().includes(t))};
function execMark(now){if(now-execT>120){execT=now;execM=null;if(execOpen()&&techCd('exec')<=0){const n=tkPeek();if(n>=0&&execLow(S.obj[n].m))execM=S.obj[n].m}}return execM}
const SKULL=['.kkk.','kwwwk','kwkwk','kwwwk','.kwk.'];
// искры взрыва: летят во все стороны и падают
function fxEmbers(n){const E=[];for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=.8+Math.random()*1.6;E.push({vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.7-.6,c:['#fff4c0','#ffd040','#ff8a20','#e04010'][i%4]})}return E}
// плавное отбрасывание: враг уже стоит на новой клетке, рисуем его со сдвигом из старой (в клетках)
function kbOff(m){const now=performance.now(),r=fpOn&&m.dummy?fpRailOff(m,now):[0,0]; /* r — манекен пробы на салазках */
  for(const f of FX)if(f.k==='kslide'&&f.m===m){const q=(now-f.t0)/f.dur;if(q>=0&&q<1&&!RM){const e=f.w?1-(1-q)*(1-q)*Math.cos(q*Math.PI*2.5):1-(1-q)*(1-q);return[f.dx*(1-e)+r[0],f.dy*(1-e)+r[1]]}}return r} /* f.w — толчок с отдачей: качнулся от удара, вернулся чуть за место и встал */
// искры отбитого удара в точке встречи (n — клетка врага); big — «Стена»
function fxBlock(n,col,big){mfHero();const[x,y]=monPos(n),dx=x-S.hx,dy=y-S.hy,dl=Math.hypot(dx,dy)||1,now=performance.now();
  FX.push({k:'clang',x:S.hx+dx/dl*.45,y:S.hy+dy/dl*.45,t0:now,col,sm:!big});if(big)FX.push({k:'shk',a:.3,t0:now})}
const SHLD=['.kkkkk.','kbbwbbk','kbwwwbk','kbbwbbk','.kbbbk.','..kbk..','...k...'];
// дымка тени (кинжалы): клубы тёмно-фиолетового дыма
function fxPuff(n){const P=[];for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,sp=.3+Math.random()*.7;P.push({vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6-.35,c:['#2a1a3a','#4a2a6a','#8a6ab8','#1a1024'][i%4],s:Math.random()<.4?2:1})}return P}
// пол под ногами: трещины (crater) и ударная волна (qwave). Рисуется до тумана, под врагами в погоне
function fxFloor(ox,oy,now){const u=PXU();fxAsh(ox,oy,now,u);
  for(const f of FX){const p=(now-f.t0)/1000;if(p<0)continue;
    if(f.k==='crater'&&p<1.6){const a=p<1?1:1-(p-1)/.6,gr=Math.min(1,p/.08),X=ox+f.x*CS,Y=oy+f.y*CS;ctx.save();
      // вмятина: тёмный овал
      ctx.globalAlpha=.6*a;ctx.fillStyle='#0a0604';ctx.beginPath();ctx.ellipse(fxQ(X,u),fxQ(Y,u),CS*f.R*.42,CS*f.R*.16,0,0,7);ctx.fill();
      for(const P of f.L)for(let j=1;j<P.length;j++){const t0=(j-1)/(P.length-1);if(t0>gr)break;const[x0,y0]=P[j-1],[x1,y1]=P[j];
        const xa=X+x0*CS,ya=Y+y0*CS*.5,xb=X+x1*CS,yb=Y+y1*CS*.5;
        // светлая кромка снизу, чёрная щель, в первые 0,4 с из щели светит жар
        ctx.globalAlpha=a*.9;pxLineQ(ctx,xa,ya+u,xb,yb+u,'#d8c0a0',u);
        ctx.globalAlpha=a;pxLineQ(ctx,xa,ya,xb,yb,'#050302',u,j===1?2:1);
        if(p<.4){ctx.globalAlpha=(1-p/.4);pxLineQ(ctx,xa,ya,xb,yb,j===1?'#fff0b0':'#ff9a30',u)}}
      ctx.restore()}
    if(f.k==='scorch'&&p<2.2){const X=ox+f.x*CS,Y=oy+f.y*CS,a=p<1.4?1:1-(p-1.4)/.8;ctx.save();ctx.globalAlpha=.55*a;ctx.fillStyle='#120804';ctx.beginPath();ctx.ellipse(fxQ(X,u),fxQ(Y,u),CS*.42,CS*.16,0,0,7);ctx.fill();
      ctx.globalAlpha=.35*a;ctx.fillStyle='#2a140a';ctx.beginPath();ctx.ellipse(fxQ(X,u),fxQ(Y,u),CS*.6,CS*.22,0,0,7);ctx.fill();
      // тлеющие угольки
      for(let i=0;i<7;i++){const an=i*2.4,r=CS*(.1+.07*(i%4)),gl=.5+.5*Math.sin(now/(120+i*20)+i);ctx.globalAlpha=a*gl*(p<1.6?1:.5);pxDotQ(ctx,X+Math.cos(an)*r*1.6,Y+Math.sin(an)*r*.55,i%2?'#ff8a20':'#ffd040',u)}ctx.restore()}
    if(f.k==='qwave'&&p<.55){const X=ox+f.x*CS,Y=oy+f.y*CS;ctx.save();
      for(const[lag,col,sz]of[[0,'#ffd23a',2],[.08,'#c89048',1],[.16,'#7a5a3a',1]]){const q=(p-lag)/.45;if(q<0||q>1)continue;const R=CS*(.35+f.R*q),n=Math.max(24,Math.round(R/u*1.2));
        ctx.globalAlpha=(1-q)*(lag?.7:1);for(let i=0;i<n;i++){const an=i/n*Math.PI*2;pxDotQ(ctx,X+Math.cos(an)*R-u*(sz-1)/2,Y+Math.sin(an)*R*.45-u*(sz-1)/2,i%3?col:'#fff4c8',u,sz)}}
      // камешки подпрыгивают на волне
      if(!RM)for(let i=0;i<10;i++){const an=i/10*Math.PI*2+.3,q=Math.min(1,p/.4),R=CS*(.4+f.R*q),hop=Math.sin(Math.min(1,p/.3)*Math.PI)*CS*.18;ctx.globalAlpha=1-p/.55;pxDotQ(ctx,X+Math.cos(an)*R,Y+Math.sin(an)*R*.45-hop,i%2?'#8a7a66':'#c8b898',u)}
      ctx.restore()}}}
// рисование: вызывается из mfDraw каждый кадр
function fxDrawKit(ox,oy,now,HX,HY){const u=PXU();
  for(const f of FX){const p=(now-f.t0)/1000;if(p<0)continue;
    if(f.k==='pdust'&&p<.55){const a=1-p/.55;ctx.save();ctx.globalAlpha=a*.85;for(const d of f.P){const X=ox+(f.x+d.vx*p)*CS,Y=oy+(f.y+d.vy*p-.2*p*p)*CS;pxDotQ(ctx,X,Y,d.c,u,d.s+(p>.3?1:0))}ctx.restore()}
    // шлейф прыжка: два бледных отпечатка героя позади
    if(f.k==='hjump'&&!RM){const q=(now-f.t0)/f.dur;if(q>=0&&q<1){const sp=sprite('hero'),fl=S.face===-1;for(const[lag,al]of[[.14,.35],[.28,.18]]){const qq=q-lag;if(qq<0)continue;const[dx,dy,lf]=jumpOff(f,qq),X=ox+(f.tx+dx)*CS,Y=oy+(f.ty+dy-lf)*CS;
        ctx.save();ctx.globalAlpha=al;ctx.filter='brightness(1.8) saturate(.3)';if(fl){ctx.translate(X*2+CS,0);ctx.scale(-1,1)}ctx.drawImage(sp,X,Y,CS,CS);ctx.restore()}
      // тень на земле под летящим героем
      const[dx,dy]=jumpOff(f,q);ctx.save();ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(ox+(f.tx+dx+.5)*CS,oy+(f.ty+dy+.9)*CS,CS*.24,CS*.06,0,0,7);ctx.fill();ctx.restore()}}
    // пронзающая стрела: летит по всей линии, за ней тянется светящийся след
    if(f.k==='parw'){const q=(now-f.t0)/f.dur;const l=Math.hypot(f.x1-f.x0,f.y1-f.y0)||1,ux=(f.x1-f.x0)/l,uy=(f.y1-f.y0)/l;
      // след: каждый кусок пути светится и тает через 0,3 с после пролёта стрелы
      {const qq=Math.min(1,q),el=(now-f.t0)/1000,sp=l/(f.dur/1000),st=.2;ctx.save();for(let d=0;d<qq*l;d+=st){const age=el-d/sp,a=Math.max(0,1-age/.3);if(a<=0)continue;const xa=ox+(f.x0+ux*d)*CS,ya=oy+(f.y0+uy*d-.15)*CS,xb=ox+(f.x0+ux*Math.min(qq*l,d+st))*CS,yb=oy+(f.y0+uy*Math.min(qq*l,d+st)-.15)*CS;
        ctx.globalAlpha=a*.55;pxLineQ(ctx,xa,ya,xb,yb,'#ff9a30',u,3);ctx.globalAlpha=a;pxLineQ(ctx,xa,ya,xb,yb,a>.6?'#fff4d0':'#ffd070',u,1)}
        if(q<1)for(let i=0;i<3;i++){const d=Math.max(0,q*l-.25-i*.35-((now/40|0)%3)*.08);ctx.globalAlpha=.8-i*.2;pxDotQ(ctx,ox+(f.x0+ux*d)*CS+(i-1)*u*1.5*-uy,oy+(f.y0+uy*d-.15)*CS+(i-1)*u*1.5*ux,'#ffe080',u)}ctx.restore()}
      if(q<1){const hx=f.x0+(f.x1-f.x0)*q,hy=f.y0+(f.y1-f.y0)*q,X=ox+hx*CS,Y=oy+(hy-.15)*CS;pxArrow(ctx,X,Y,ux,uy,u,CS*.55,'#ffd070')}
      else if(q<1.6){const a=1-(q-1)/.6,X=ox+f.x1*CS,Y=oy+(f.y1-.15)*CS;ctx.save();ctx.globalAlpha=a;for(let i=0;i<6;i++){const an=i/6*Math.PI*2,r=(q-1)*CS*1.2;pxDotQ(ctx,X+Math.cos(an)*r,Y+Math.sin(an)*r,i%2?'#ffd070':'#fff4e0',u)}ctx.restore()}}
    // укол: светящийся росчерк от героя сквозь врага
    if(f.k==='thr'&&p<.24){const q=Math.min(1,p/.06),a=1-p/.24,l=Math.hypot(f.x1-f.x0,f.y1-f.y0)||1,ux=(f.x1-f.x0)/l,uy=(f.y1-f.y0)/l,ex=f.x0+ux*(l+.45)*q,ey=f.y0+uy*(l+.45)*q,X0=ox+(f.x0+ux*.25)*CS,Y0=oy+(f.y0+uy*.25-.1)*CS,X1=ox+ex*CS,Y1=oy+(ey-.1)*CS;
      ctx.save();ctx.globalAlpha=a*.6;pxLineQ(ctx,X0,Y0,X1,Y1,f.col||'#ffd36a',u,3);ctx.globalAlpha=a;pxLineQ(ctx,X0,Y0,X1,Y1,'#fffaf0',u,1);pxDotQ(ctx,X1,Y1,'#ffffff',u,2);ctx.restore()}
    // кольцо клинка вокруг героя («Вихрь»): дуга бежит по кругу, за ней тает хвост
    if(f.k==='wring'){const q=(now-f.t0)/f.dur;if(q>=0&&q<1.25){const head=Math.min(1,q)*Math.PI*2.2+f.a0,R=CS*.66,fade=q>1?1-(q-1)/.25:1;ctx.save();
      // широкий серп: три полосы (внешнее золото, сталь, белая кромка), хвост тает
      for(let i=0;i<40;i++){const an=head-i*.085;if(an<f.a0)break;const al=Math.pow(1-i/40,1.4)*fade,cs=Math.cos(an),sn=Math.sin(an);
        for(const[rk,col,sz,am]of[[1.12,'#ffb030',2,.45],[1,'#dfe6f0',2,.85],[.9,'#ffffff',1,1]]){const R2=R*rk*(1.05+.15*Math.min(1,q));ctx.globalAlpha=al*am;pxDotQ(ctx,HX+cs*R2-u*(sz-1)/2,HY+CS*.12+sn*R2*.62-u*(sz-1)/2,i<3?'#ffffff':col,u,sz)}}
      if(q<1)for(let i=0;i<3;i++){const an=head+.2+i*.25;ctx.globalAlpha=.9-i*.25;pxDotQ(ctx,HX+Math.cos(an)*R*1.3,HY+CS*.12+Math.sin(an)*R*.8,'#ffe066',u)}
      ctx.restore()}}
    // звон парирования: лучи искр от точки встречи клинков
    if(f.k==='clang'&&p<.4){const X=ox+f.x*CS,Y=oy+(f.y-.15)*CS,a=1-p/.4;ctx.save();ctx.globalAlpha=a;if(p<.06&&!f.sm){ctx.fillStyle='rgba(255,250,230,.55)';ctx.fillRect(fxQ(X-CS*.5,u),fxQ(Y-CS*.5,u),fxQ(CS,u),fxQ(CS,u))}
      for(let i=0;i<10;i++){const an=i/10*Math.PI*2+.3,sc=f.sm?.6:1,r0=CS*(.08+p*.5)*sc,r1=CS*(.18+p*1.1)*sc;pxLineQ(ctx,X+Math.cos(an)*r0,Y+Math.sin(an)*r0,X+Math.cos(an)*r1,Y+Math.sin(an)*r1,i%2?(f.col||'#ffe066'):'#ffffff',u)}ctx.restore()}
    // обычная стрела — тоже пиксельная
    if(f.k==='arw'&&p<.16){const q=p/.16,x=f.x0+(f.x1-f.x0)*q,y=f.y0+(f.y1-f.y0)*q,l=Math.hypot(f.x1-f.x0,f.y1-f.y0)||1;pxArrow(ctx,ox+x*CS,oy+(y-.15)*CS,(f.x1-f.x0)/l,(f.y1-f.y0)/l,u,CS*.45)}
    // «бум» по голове: белая вспышка, звезда, жёлтые лучи
    if(f.k==='bonk'&&p<.45){const X=ox+f.x*CS,Y=oy+f.y*CS,a=1-p/.45,u2=Math.round(u*1.5);ctx.save();ctx.globalAlpha=a;
      if(p<.07){ctx.fillStyle='rgba(255,250,220,.6)';ctx.fillRect(fxQ(X-CS*.35,u),fxQ(Y-CS*.35,u),fxQ(CS*.7,u),fxQ(CS*.7,u))}
      for(let i=0;i<8;i++){const an=i/8*Math.PI*2+.2,r0=CS*(.12+p*.6),r1=CS*(.22+p*1.1);pxLineQ(ctx,X+Math.cos(an)*r0,Y+Math.sin(an)*r0*.8,X+Math.cos(an)*r1,Y+Math.sin(an)*r1*.8,i%2?'#ffd23a':'#ffffff',u)}
      if(p<.25)pxStamp(ctx,STAR5,{k:'#2a1a04',y:'#ffd23a',w:'#ffffff'},fxQ(X-u2*3.5,u),fxQ(Y-u2*3.5-p*CS*.4,u),u2);ctx.restore()}
    // «Рваная рана»: три росчерка когтями наискосок, по очереди
    if(f.k==='rslash'&&p<.4){const X=ox+f.x*CS,Y=oy+f.y*CS;ctx.save();for(let i=0;i<3;i++){const pi=p-i*.04;if(pi<0)continue;const q=Math.min(1,pi/.06),a=1-Math.max(0,pi-.1)/.3;if(a<=0)continue;
        const o=(i-1)*CS*.2,x0=X+CS*.3+o,y0=Y-CS*.32,x1=X-CS*.3+o,y1=Y+CS*.32,ex=x0+(x1-x0)*q,ey=y0+(y1-y0)*q;
        ctx.globalAlpha=a*.8;pxLineQ(ctx,x0,y0,ex,ey,f.col||'#e2483f',u,2);ctx.globalAlpha=a;pxLineQ(ctx,x0,y0,ex,ey,'#fff4ea',u,1)}ctx.restore()}
    // «Раскол брони»: ломаная трещина пробегает по врагу сверху вниз и вспыхивает
    if(f.k==='sundfx'&&p<.5){const X=ox+f.x*CS,Y=oy+f.y*CS,q=Math.min(1,p/.1),a=p<.25?1:1-(p-.25)/.25,P=f.P;ctx.save();ctx.globalAlpha=a;
      for(let j=1;j<P.length;j++){if((j-1)/(P.length-1)>q)break;const[x0,y0]=P[j-1],[x1,y1]=P[j];pxLineQ(ctx,X+x0*CS,Y+y0*CS,X+x1*CS,Y+y1*CS,'#ff9a5a',u,3);pxLineQ(ctx,X+x0*CS,Y+y0*CS,X+x1*CS,Y+y1*CS,'#fff4d0',u,1)}
      if(p<.06){ctx.fillStyle='rgba(255,220,170,.45)';ctx.fillRect(fxQ(X-CS*.45,u),fxQ(Y-CS*.45,u),fxQ(CS*.9,u),fxQ(CS*.9,u))}ctx.restore()}
    // «Казнь»: лезвие палача падает сверху, красная вспышка
    if(f.k==='guil'&&p<.5){const X=ox+f.x*CS,Y=oy+f.y*CS,q=Math.min(1,p/.12),a=p<.2?1:1-(p-.2)/.3,y0=Y-CS*1.6,head=y0+(Y+CS*.3-y0)*q;ctx.save();ctx.globalAlpha=Math.max(0,a);
      // падающее лезвие: короткий след за кромкой, после удара след гаснет
      if(q<1||p<.16){const tl=CS*(q<1?.8:.8*(1-(p-.12)/.04)),top=Math.max(y0,head-tl);if(tl>0){pxLineQ(ctx,X,top,X,head,'#ff5a4f',u,3);pxLineQ(ctx,X,top,X,head,'#fff8f0',u,1)}
        if(q<1){for(let i=-3;i<=3;i++)pxDotQ(ctx,X+i*u,head+Math.abs(i)*u*.5-u,Math.abs(i)<2?'#ffffff':'#c8ccd4',u)}}
      if(q>=1){for(let i=0;i<8;i++){const an=Math.PI+i/7*Math.PI,r=CS*(.15+(p-.12)*1.4);pxDotQ(ctx,X+Math.cos(an)*r,Y+CS*.3+Math.sin(an)*r*.4,i%2?'#ff5a4f':'#fff0e0',u)}}
      if(p>=.12&&p<.22&&!RM){ctx.globalAlpha=.25*(1-(p-.12)/.1);ctx.fillStyle='#a01010';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)}ctx.restore()}
    // «Стужа»: ледяной осколок с искристым следом
    if(f.k==='ishot'){const q=(now-f.t0)/f.dur;if(q>=0&&q<1){const l=Math.hypot(f.x1-f.x0,f.y1-f.y0)||1,ux=(f.x1-f.x0)/l,uy=(f.y1-f.y0)/l,px=-uy,py=ux,X=ox+(f.x0+(f.x1-f.x0)*q)*CS,Y=oy+(f.y0+(f.y1-f.y0)*q-.15)*CS;ctx.save();
      for(let i=1;i<=6;i++){ctx.globalAlpha=1-i/7;pxDotQ(ctx,X-ux*u*2*i+px*u*((i*7)%3-1),Y-uy*u*2*i+py*u*((i*7)%3-1),i%2?'#bfe6ff':'#7ec8ff',u)}
      ctx.globalAlpha=1;pxDotQ(ctx,X-u,Y-u,'#7ec8ff',u,3);pxDotQ(ctx,X,Y,'#ffffff',u);pxDotQ(ctx,X+ux*u*2,Y+uy*u*2,'#eef8ff',u);pxDotQ(ctx,X+px*u*2,Y+py*u*2,'#bfe6ff',u);pxDotQ(ctx,X-px*u*2,Y-py*u*2,'#bfe6ff',u);ctx.restore()}}
    // ледяной взрыв: льдинки разлетаются, бледная вспышка
    if(f.k==='iburst'&&p<.5){const X=ox+f.x*CS,Y=oy+(f.y-.15)*CS,a=1-p/.5;ctx.save();ctx.globalAlpha=a;if(p<.06){ctx.fillStyle='rgba(220,245,255,.55)';ctx.fillRect(fxQ(X-CS*.45,u),fxQ(Y-CS*.45,u),fxQ(CS*.9,u),fxQ(CS*.9,u))}
      for(let i=0;i<6;i++){const an=i/6*Math.PI*2+.4,r=CS*(.15+p*1.1);pxStamp(ctx,ICE5,{c:'#7ec8ff',w:'#eef8ff'},fxQ(X+Math.cos(an)*r-u*2.5,u),fxQ(Y+Math.sin(an)*r*.8-u*2.5,u),u)}ctx.restore()}
    // «Огненный шар»: крупный пиксельный шар с языками пламени и дымным следом
    if(f.k==='fball'){const q=(now-f.t0)/f.dur;if(q>=0&&q<1){const l=Math.hypot(f.x1-f.x0,f.y1-f.y0)||1,ux=(f.x1-f.x0)/l,uy=(f.y1-f.y0)/l,cx=f.x0+(f.x1-f.x0)*q,cy=f.y0+(f.y1-f.y0)*q-.15-Math.sin(q*Math.PI)*.25,X=ox+cx*CS,Y=oy+cy*CS,fl=(now/50|0)%2;ctx.save();
      for(let i=1;i<=9;i++){const back=i*.09;if(back>q*l+.1)break;const tx=X-ux*back*CS+Math.sin(i*1.7+now/60)*u,ty=Y-uy*back*CS-i*u*.4;ctx.globalAlpha=Math.max(0,1-i/10);pxDotQ(ctx,tx,ty,i<3?'#ffd040':i<5?'#ff8a20':i<7?'#c04010':'#3a2a22',u,i<5?2:1)}
      ctx.globalAlpha=1;pxDotQ(ctx,X-u*3,Y-u*3,'#c03010',u,6);pxDotQ(ctx,X-u*2,Y-u*2,fl?'#ff8a20':'#ff6a10',u,4);pxDotQ(ctx,X-u,Y-u,'#ffd040',u,2);pxDotQ(ctx,X-u,Y-u,'#fff8d0',u);
      for(let i=0;i<4;i++){const an=i/4*Math.PI*2+now/90;pxDotQ(ctx,X+Math.cos(an)*u*3.5,Y+Math.sin(an)*u*3.5,i%2?'#ffd040':'#ff8a20',u)}ctx.restore()}}
    // взрыв: кольца огня от белого к дыму, искры падают
    if(f.k==='fboom'&&p<.7){const X=ox+f.x*CS,Y=oy+(f.y-.15)*CS;ctx.save();if(p<.07){ctx.globalAlpha=.6;ctx.fillStyle='#fff0c0';ctx.fillRect(fxQ(X-CS*.8,u),fxQ(Y-CS*.8,u),fxQ(CS*1.6,u),fxQ(CS*1.6,u))}
      for(const[r0,col,t1]of[[.2,'#fff4c0',.18],[.45,'#ffd040',.3],[.75,'#ff8a20',.42],[1.05,'#d04010',.55],[1.3,'#4a3428',.7]]){if(p>t1)continue;const q=p/t1,R=CS*r0*(.5+q*.9),n=Math.max(10,Math.round(R/u));ctx.globalAlpha=1-q*.7;
        for(let i=0;i<n;i++){const an=i/n*Math.PI*2+r0*3;if((i*7+((now/60)|0))%5===0)continue;pxDotQ(ctx,X+Math.cos(an)*R,Y+Math.sin(an)*R*.75,col,u,r0<.5?2:1)}}
      for(const e of f.E){ctx.globalAlpha=Math.max(0,1-p/.7);pxDotQ(ctx,X+e.vx*p*CS,Y+(e.vy*p+1.6*p*p)*CS,e.c,u)}ctx.restore()}
    // «Выплеск»: луч от героя к врагу, толщина — по числу зарядов; дрожит и искрит
    if(f.k==='beam'&&p<.42){const X0=ox+f.x0*CS,Y0=oy+(f.y0-.2)*CS,X1=ox+f.x1*CS,Y1=oy+(f.y1-.15)*CS,a=p<.18?1:1-(p-.18)/.24,w=Math.min(4,1+Math.ceil(f.w/2)),l=Math.hypot(X1-X0,Y1-Y0)||1,px=-(Y1-Y0)/l,py=(X1-X0)/l,jit=RM?0:Math.sin(now/25)*u*.7;ctx.save();ctx.globalAlpha=a;
      pxLineQ(ctx,X0+px*jit,Y0+py*jit,X1+px*jit,Y1+py*jit,'#5a2ab8',u,w+3);pxLineQ(ctx,X0,Y0,X1,Y1,'#a070f0',u,w+1);pxLineQ(ctx,X0-px*jit*.5,Y0-py*jit*.5,X1,Y1,'#e8d8ff',u,Math.max(1,w-1));
      for(let i=0;i<8+w*2;i++){const t=((i*37)%100)/100,s=(((now/40|0)+i)%3-1)*u*(w+2);pxDotQ(ctx,X0+(X1-X0)*t+px*s,Y0+(Y1-Y0)*t+py*s,i%2?'#ffffff':'#c79dff',u)}
      const R=u*(w+3)*(1+p);for(let i=0;i<12;i++){const an=i/12*Math.PI*2;pxDotQ(ctx,X1+Math.cos(an)*R,Y1+Math.sin(an)*R,i%2?'#e8d8ff':'#a070f0',u)}ctx.restore()}
    // «Вспышка»: вспышка факела — тёплый свет на 2 клетки и огненное кольцо
    if(f.k==='brk'&&p<.6){const X=ox+f.x*CS,Y=oy+(f.y-.1)*CS,q=p/.6;ctx.save();
      ctx.globalAlpha=(1-q)*.55;const gr=ctx.createRadialGradient(X,Y,0,X,Y,CS*2.6);gr.addColorStop(0,'#fff4c8');gr.addColorStop(.4,'#ffb040');gr.addColorStop(1,'rgba(255,120,30,0)');ctx.fillStyle=gr;ctx.fillRect(X-CS*2.6,Y-CS*2.6,CS*5.2,CS*5.2);
      for(const[k,c1,c2]of[[1,'#ffe066','#fff4c8'],[.7,'#ff8a2a','#ffd04a']]){const R=CS*(.3+2.2*Math.min(1,q/.6)*k);ctx.globalAlpha=1-q;for(let i=0;i<20;i++){const an=i/20*Math.PI*2+k;pxDotQ(ctx,X+Math.cos(an)*R,Y+Math.sin(an)*R*.75,i%2?c1:c2,u,k===1?2:1)}}
      ctx.restore()}
    // «Толчок»: синий щит вспыхивает в точке удара и расходится кольцом
    if(f.k==='sbash'&&p<.35){const X=ox+f.x*CS,Y=oy+(f.y-.15)*CS,a=1-p/.35,us=Math.max(2,Math.round(u*1.3));ctx.save();ctx.globalAlpha=a;
      pxStamp(ctx,SHLD,{k:'#0a1420',b:'#5a8ac8',w:'#eef6ff'},fxQ(X-us*3.5,u),fxQ(Y-us*3.5,u),us);
      for(let i=0;i<14;i++){const an=i/14*Math.PI*2,R=CS*(.25+p*1.2);pxDotQ(ctx,X+Math.cos(an)*R,Y+Math.sin(an)*R*.8,i%2?'#9cc2f0':'#eef6ff',u)}ctx.restore()}
    // дымка тени
    if(f.k==='smoke'&&p<.7){const a=1-p/.7;ctx.save();for(const d of f.P){ctx.globalAlpha=a*.9;pxDotQ(ctx,ox+(f.x+d.vx*p)*CS,oy+(f.y+d.vy*p)*CS,d.c,u,d.s+(p>.35?1:0))}ctx.restore()}
    // «Теневой шаг»: бледный след силуэтов от старого места к новому
    if(f.k==='shtrail'&&p<.35&&!RM){const sp=sprite('hero'),a=1-p/.35;ctx.save();ctx.filter='brightness(.4) saturate(.2) hue-rotate(220deg)';for(let i=1;i<=3;i++){const t=i/4,X=ox+(f.x0+(f.x1-f.x0)*t-.5)*CS,Y=oy+(f.y0+(f.y1-f.y0)*t-.5)*CS;ctx.globalAlpha=a*.25*i;ctx.drawImage(sp,X,Y,CS,CS)}ctx.restore()}
    // «Потрошение»: быстрый росчерк накрест, руки по очереди
    if(f.k==='xsl'&&p<.22){const X=ox+f.x*CS,Y=oy+(f.y-.1)*CS,q=Math.min(1,p/.05),a=1-Math.max(0,p-.06)/.16,L=CS*.36,x0=X-L*f.d,y0=Y-L,x1=X+L*f.d,y1=Y+L;ctx.save();ctx.globalAlpha=a*.8;pxLineQ(ctx,x0,y0,x0+(x1-x0)*q,y0+(y1-y0)*q,'#a070f0',u,2);ctx.globalAlpha=a;pxLineQ(ctx,x0,y0,x0+(x1-x0)*q,y0+(y1-y0)*q,'#ffffff',u,1);ctx.restore()}
    // название приёма: вылетает крупно, держится, тает
    if(f.k==='tban'&&p<.95){const sc=RM?1:p<.08?1.5-p/.08*.5:1,a=p>.7?(.95-p)/.25:1,X=HX,Y=HY-CS*(1.3+Math.min(p,.5)*.25);ctx.save();ctx.globalAlpha=Math.max(0,a);
      ctx.font=`900 ${Math.round(CS*.42*sc)}px "Alegreya Sans",sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';const w=ctx.measureText(f.t).width;
      ctx.fillStyle='rgba(10,6,8,.72)';ctx.fillRect(fxQ(X-w/2-u*3,u),fxQ(Y-CS*.27,u),fxQ(w+u*6,u)+u,fxQ(CS*.54,u));ctx.fillStyle=f.col;ctx.fillRect(fxQ(X-w/2-u*3,u),fxQ(Y+CS*.27,u),fxQ(w+u*6,u)+u,u);
      ctx.lineWidth=Math.max(3,u);ctx.strokeStyle='#120a0c';ctx.strokeText(f.t,X,Y);ctx.fillStyle=f.col;ctx.fillText(f.t,X,Y);ctx.restore()}}}
// метки на враге, пока действует эффект (X,Y — левый верхний угол клетки врага на экране)
// силуэт спрайта одним цветом (контур)
const tintWM=new WeakMap();function tintSil(sp,col){let M=tintWM.get(sp);if(!M){M={};tintWM.set(sp,M)}if(!M[col]){const c=document.createElement('canvas');c.width=sp.width;c.height=sp.height;const g=c.getContext('2d');g.drawImage(sp,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.width,c.height);M[col]=c}return M[col]}
function fxMarks(m,X,Y,now){const u=PXU(),us=u;
  if(m.slowT>now){if(!RM){ctx.save();ctx.globalAlpha=.38;ctx.filter='sepia(1) saturate(5) hue-rotate(170deg) brightness(1.15)';monFig(m,X,Y);ctx.restore()}
    for(let i=0;i<3;i++){const ph=(now/600+i*.37)%1,tw=ph<.5;if(!tw)continue;const sx=X+CS*(.18+.3*i)+Math.sin(i*7)*CS*.06,sy=Y+CS*(.25+.22*((i*5)%3));ctx.save();ctx.globalAlpha=1-ph*2;pxStamp(ctx,ICE5,{c:'#7ec8ff',w:'#eef8ff'},fxQ(sx,us),fxQ(sy,us),us);ctx.restore()}
    for(let i=0;i<4;i++){const ix=X+CS*(.2+.2*i);pxDotQ(ctx,ix,Y+CS*.86,'#bfe6ff',u);pxDotQ(ctx,ix,Y+CS*.86-u,i%2?'#eef8ff':'#7ec8ff',u)}}
  // кровотечение (владелец 2026-12-18: «заметнее на телефоне»): широкая лужица под врагом, крупные частые капли-слёзы
  if(m.bl){const B=bldOf(m),pr=.9+.1*Math.sin(now/300);ctx.save();ctx.globalAlpha=.75;ctx.fillStyle=B.p;ctx.beginPath();ctx.ellipse(X+CS/2,Y+CS*.92,CS*.36*pr,CS*.085*pr,0,0,7);ctx.fill();
    ctx.globalAlpha=.9;ctx.fillStyle=B.c[0];ctx.beginPath();ctx.ellipse(X+CS*.44,Y+CS*.915,CS*.18*pr,CS*.045*pr,0,0,7);ctx.fill();pxDotQ(ctx,X+CS*.36,Y+CS*.9,B.c[1],u);ctx.restore();
    for(let i=0;i<3;i++){const ph=(now/520+i/3)%1,dx=X+CS*(.32+.16*i),dy=Y+CS*(.42+.44*ph);ctx.save();ctx.globalAlpha=ph>.85?(1-ph)/.15:1;pxStamp(ctx,TEAR,{k:'#2a0606',r:B.c[0],w:B.c[1]},fxQ(dx,u),fxQ(dy,u),u);ctx.restore()}}
  // 6в, горит: угольки поднимаются от врага и мерцают (без колец под ногами)
  if(m.brn&&!RM){for(let i=0;i<4;i++){const ph=(now/700+i/4)%1,sx=X+CS*(.3+.13*i)+Math.sin(now/180+i*2)*u,sy=Y+CS*(.75-.55*ph);ctx.save();ctx.globalAlpha=ph>.7?(1-ph)/.3:1;pxDotQ(ctx,sx,sy,['#ff5a1a','#ffb43a','#fff0b0','#ff8a3a'][i],u,i%2?1:1.5);ctx.restore()}}
  // броня расколота: трещина через весь силуэт, мерцает
  if(m.sund>now&&!(m.sund-now<500&&((now/90)|0)%2)){const P=[[.4,.26],[.52,.38],[.44,.5],[.58,.62],[.5,.74]],hot=.5+.5*Math.sin(now/110);ctx.save();
    ctx.globalAlpha=.75;for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1];pxLineQ(ctx,X+CS*a+u,Y+CS*b,X+CS*c+u,Y+CS*d,'#1a0e08',u,1)}ctx.globalAlpha=1;
    for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[c,d]=P[i+1];pxLineQ(ctx,X+CS*a,Y+CS*b,X+CS*c,Y+CS*d,hot>.6?'#ffe0c0':'#ff9a5a',u,1)}
    pxLineQ(ctx,X+CS*.44,Y+CS*.5,X+CS*.34,Y+CS*.54,'#ff9a5a',u,1);ctx.restore()}
  if(m.pinT>now){const pl=.5+.5*Math.sin(now/120);ctx.save();ctx.globalAlpha=.6+.4*pl;for(let i=0;i<16;i++){if(i%4===3)continue;const an=i/16*Math.PI*2;pxDotQ(ctx,X+CS/2+Math.cos(an)*CS*.34,Y+CS*.9+Math.sin(an)*CS*.1,i%2?'#bfe6ff':'#5a9ad8',u)}ctx.restore();
    pxArrow(ctx,X+CS*.7,Y+CS*.95,-.5,.87,u,CS*.48,'#bfe6ff')}
  if(m.stunT>now){/* оглушение: 3 крошечные бело-жёлтые звезды кружат нимбом вокруг макушки, ниже полоски, мерцают; в последние 0,5 с кружат медленнее и бледнеют */
    const left=m.stunT-now,end=left<500?left/500:1,dt=Math.min(100,now-(m._stT||now));m._stT=now;m._stA=(m._stA||0)+dt/260*(.35+.65*end);const ss=Math.max(1,Math.round(u*.5));
    for(let i=0;i<3;i++){const an=m._stA+i*2.094,sx=X+CS/2+Math.cos(an)*CS*.2-ss*2.5,sy=Y+CS*.16+Math.sin(an)*CS*.045-ss*2.5,tw=.75+.25*Math.sin(now/90+i*2);ctx.save();ctx.globalAlpha=(Math.sin(an)<0?.7:1)*tw*(.25+.75*end);pxStamp(ctx,STAR3,{k:'#2a1a04',y:'#ffd23a',w:'#fffbe8'},fxQ(sx,ss),fxQ(sy,ss),ss);ctx.restore()}}}
// ауры стоек героя
function fxAura(HX,HY,now){const u=PXU();
  if(now<tkWall){const pl=.6+.4*Math.sin(now/90);ctx.save();ctx.globalAlpha=.55*pl;for(let i=0;i<28;i++){const an=Math.PI+i/27*Math.PI;pxDotQ(ctx,HX+Math.cos(an)*CS*.62,HY+CS*.25+Math.sin(an)*CS*.82,i%3?'#9cc2f0':'#eef6ff',u)}ctx.restore()}
  if(now<tkGuard){ctx.save();for(let i=0;i<12;i++){const an=now/420+i/12*Math.PI*2,fr=Math.sin(an)<0;ctx.globalAlpha=fr?.4:1;const x=HX+Math.cos(an)*CS*.52,y=HY+CS*.32+Math.sin(an)*CS*.17;pxDotQ(ctx,x,y,i%2?'#ffe29a':'#d8a040',u,2);if(!fr&&i%3===0)pxDotQ(ctx,x,y-u*2,'#fff4c8',u)}ctx.restore()}
  if(now<tkParry){const left=Math.max(0,(tkParry-now)/(tkParryLen||1000)),g=(now/70|0)%2;ctx.save();
    // клинок поперёк тела
    const fl=S.face===-1?-1:1;pxLineQ(ctx,HX-fl*CS*.3,HY+CS*.22,HX+fl*CS*.34,HY-CS*.3,'#dfe6f0',u,1);pxLineQ(ctx,HX-fl*CS*.28,HY+CS*.24,HX+fl*CS*.32,HY-CS*.28,g?'#ffffff':'#b8c4d0',u);pxDotQ(ctx,HX+fl*CS*.34,HY-CS*.3,'#ffffff',u,2);
    // кольцо-таймер: сжимается, пока окно открыто
    const R=CS*(.42+.3*left);for(let i=0;i<20;i++){const an=i/20*Math.PI*2;ctx.globalAlpha=.4+.6*left;pxDotQ(ctx,HX+Math.cos(an)*R,HY+CS*.1+Math.sin(an)*R*.7,i%2?'#ffe066':'#fff8e0',u)}ctx.restore()}}
// 6г: заряды героя над головой (макет 6г, владелец 2026-12-18): 10×10, не больше двух, тёмная обводка без подложки;
// готов — короткая белая вспышка; Резня мигает последние 1,5 с
const HCH={"stand": [[".ssssssss.", "slwwllllls", "slwlllllls", "slllllllls", "slllllllls", ".slllllls.", ".slllllls.", "..slllls..", "...slls...", "....ss...."], {"s": "#7a8898", "l": "#c8d2dc", "w": "#ffffff"}], "crit": [["........ww", ".......wwv", "......wwv.", ".....wwv..", "....wwv...", "...wwv....", "g.wwv.....", ".ggv......", ".hgg......", "h........."], {"w": "#f4e8ff", "v": "#b08aff", "g": "#7a4ac8", "h": "#5a3a8a"}], "slay": [["...w..w..w", "..lr.lr.lr", "..lr.lr.lr", ".lr.lr.lr.", ".lr.lr.lr.", ".lr.lr.lr.", "lr.lr.lr..", "lr.lr.lr..", "lr.lr.lr..", "d..d..d..."], {"l": "#ff5a4a", "r": "#a8141e", "w": "#ffd0c8", "d": "#5a0814"}], "bast": [["b.b.bb.b.b", "bbbbbbbbbb", ".bllllllb.", ".bll..llb.", ".bll..llb.", ".bllllllb.", ".bllllllb.", ".bll..llb.", ".bll..llb.", "bbbbbbbbbb"], {"b": "#a4b0bc", "l": "#e8f0f8"}], "emp": [["....yy....", "...ybby...", "..ybwwby..", ".ybwwwwby.", "ybbbwwbbby", "...ybby...", "...ybby...", "...ybby...", "...ybby...", "...yyyy..."], {"y": "#3a6ad8", "b": "#6aa4ff", "w": "#e0ecff"}]};
// порядок важности (6д): то, что сработает от следующего действия, — первым; Стойка — решение игрока, Резня — сама
function heroCh(now){const L=[];if(tgBast)L.push('bast');if(tgEmp)L.push('emp');if(tgCrit)L.push('crit');if(tgStand.rdy)L.push('stand');if(now<tgSlayT)L.push('slay');return L.slice(0,2)}
function fxHeroCh(HX,HY,now){const L=heroCh(now);if(!L.length)return;const us=Math.max(1,Math.round(PXU()/2)),w=10*us,gap=2*us;let x=Math.round(HX-(L.length*w+(L.length-1)*gap)/2);const y=Math.round(HY-CS*.95);
  for(const k of L){const[ic,p]=HCH[k];if(k==='slay'&&tgSlayT-now<1500&&(now/120|0)%2){x+=w+gap;continue}
    const fl=now-(tgRdyT[k]||0)<250,P={},dk={};for(const c in p){P[c]=fl?'#ffffff':p[c];dk[c]='#120a0c'}for(const[dx,dy]of D4)pxStamp(ctx,ic,dk,x+dx*us,y+dy*us,us);pxStamp(ctx,ic,P,x,y,us);x+=w+gap}}
// 6г: Жатва — метка перелетает дугой к соседу (бирюзовые точки, 0,35 с полёт, потом тает)
function fxReapJump(f,p,ox,oy){if(p>=.6)return;const n=mfCell(f.o);if(n<0)return;const[x1,y1]=monPos(n),u=PXU(),q=Math.min(1,p/.35),a=p<.35?1:1-(p-.35)/.25;ctx.save();ctx.globalAlpha=a;
  for(let i=0;i<=18;i++){const t=i/18;if(t>q)break;const x=ox+(f.x0+(x1-f.x0)*t)*CS,y=oy+(f.y0+(y1-f.y0)*t-.2)*CS-Math.sin(t*Math.PI)*CS*.9;pxDotQ(ctx,x,y,i%2?'#4fd8c8':'#e8fff8',u,i%2?1:1.5)}ctx.restore()}

// 6д: Пепельный след — угли с оранжевыми трещинами и искрами, тают за 2 с; мерцают, но не светят
function fxAsh(ox,oy,now,u){if(typeof tgAsh==='undefined'||!tgAsh.length)return;const rn=k=>((Math.sin(k*12.9898)*43758.5)%1+1)%1;
  for(const a of tgAsh){if(a.map!==S.t||S.seen[a.y*W+a.x]!==2)continue;const age=(now-a.t)/2000;if(age>=1)continue;const cx=ox+(a.x+.5)*CS,cy=oy+(a.y+.62)*CS,sd=a.x*31+a.y*17,r=k=>rn(sd+k),hw=CS*.36,hh=CS*.28,fl=.85+.15*Math.sin(now/90+sd);
    ctx.save();ctx.globalAlpha=(1-age)*fl;
    for(let k=0;k<26;k++){const an=r(k)*Math.PI*2,d=Math.sqrt(r(k+50));pxDotQ(ctx,cx+Math.cos(an)*hw*d,cy+Math.sin(an)*hh*d,['#6a140a','#9a240c','#3a0a06'][k%3],u,1.5)}
    for(let k=0;k<7;k++)pxDotQ(ctx,cx+(r(k+120)-.5)*hw*1.5,cy+(r(k+130)-.5)*hh*1.3,k%2?'#ffd06a':'#ff8a2a',u,1);
    for(let k=0;k<2;k++){const t=(now/900+r(k+140))%1;ctx.globalAlpha=(1-age)*(1-t);pxDotQ(ctx,cx+(r(k+150)-.5)*hw*1.2,cy-t*CS*.45,'#ffc04a',u,1)}ctx.restore()}}
// 6д: Бастион — одна расширяющаяся ударная волна (0,3 с); Неутолимый — дуги капель (0,35 с); Призрак — тень 1 с; Второе дыхание — золотой контур 2 с
function fxLeg(f,p,ox,oy,HX,HY,now){const u=PXU();
  if(f.k==='bwave'&&p<.3){const q=p/.3,X=ox+f.x*CS,Y=oy+(f.y+.2)*CS,r=CS*(.45+1.25*q);ctx.save();ctx.globalAlpha=1-q*q;for(let i=0;i<36;i++){const an=i/36*Math.PI*2;pxDotQ(ctx,X+Math.cos(an)*r,Y+Math.sin(an)*r*.72,i%3?'#e8f0f8':'#ffffff',u,q<.5?2:1.5)}
    for(let i=0;i<36;i++){const an=(i+.5)/36*Math.PI*2;pxDotQ(ctx,X+Math.cos(an)*r*.86,Y+Math.sin(an)*r*.62,'#a4b0bc',u,1)}ctx.restore()}
  if(f.k==='bsplash'&&p<.35){const n=mfCell(f.o);if(n<0)return;const[x1,y1]=monPos(n),q=p/.35;ctx.save();
    for(let i=1;i<=7;i++){const t=i/8;if(t>q)break;const x=ox+(f.x0+(x1-f.x0)*t)*CS,y=oy+(f.y0+(y1-f.y0)*t-.1)*CS-Math.sin(t*Math.PI)*CS*.55;pxDotQ(ctx,x,y,i%2?'#ff5a4a':'#b8142a',u,i%2?1:1.5)}ctx.restore()}
  if(f.k==='ghost'&&p<1){ctx.save();ctx.globalAlpha=.35*(1-p);ctx.fillStyle='#7a4ac8';ctx.beginPath();ctx.ellipse(HX,HY+CS*.32,CS*.36,CS*.13,0,0,7);ctx.fill();ctx.restore()}
  if(f.k==='wind'&&p<2){const a=(p<1.6?1:(2-p)/.4)*(.65+.35*Math.sin(now/150));ctx.save();ctx.globalAlpha=a;ctx.strokeStyle='#ffd65a';ctx.lineWidth=u*1.5;ctx.beginPath();ctx.ellipse(HX,HY-CS*.1,CS*.48,CS*.6,0,0,7);ctx.stroke();
    for(let i=0;i<12;i++){const an=i/12*Math.PI*2+now/700;pxDotQ(ctx,HX+Math.cos(an)*CS*.66,HY-CS*.1+Math.sin(an)*CS*.78,i%2?'#ffd65a':'#fff4c0',u,1)}ctx.restore()}}
