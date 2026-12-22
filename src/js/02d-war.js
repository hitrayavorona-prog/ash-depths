// ---------- Распорядитель войны: свой экран (макет владельца 2026-12-17) ----------
// Шапка (портрет офицера Ордена, знамя, реплика), вкладки «Фронты | Заказы», список карточек (листается только он), плашка Пелены и строка пайков.
// Реплики — в манере «голоса игры» (docs/plan.md): сухо, по-солдатски, с усмешкой. Намёк на фронт, где игрок давно не был; после рекорда и поражения — свои слова.
const WARL=[Lx('Топи опять шевелятся. Куда направим отряд? Хотя кого я обманываю — отряд это ты.'),
  Lx('Мне платят за то, чтобы я посылал людей вниз. Тебе — за то, чтобы ты возвращался. Не путай.'),
  Lx('Медалей у меня полный ящик. Живых, кому их вручать, — заметно меньше.'),
  Lx('Карта старая, рубежи новые. Сходишь — поправишь. Если вернёшься, конечно.'),
  Lx('Пелена вытащит, пока не полезешь глубже, чем был. Дальше тебя вытащат только собственные ноги.'),
  Lx('Героев у меня хватает. Сытых — ни одного. Паёк возьми.'),
  Lx('Орки лезут каждый день. Удивительно работящий народ. Нам бы так.'),
  Lx('Не смотри на меня так. Я тоже был внизу. Колено до сих пор помнит.'),
  Lx('Кто спешит, того потом долго ищут. Иди спокойно.'),
  Lx('Опять ты. Это хорошо. Значит, не надо писать письмо твоей матери.')];
const WARH={crypt:Lx('В Крипте свечи горят сами по себе. Мне это не нравится. Сходи узнай, кому они светят.'),
  cave:Lx('Пещеры давно молчат. Когда внизу молчат — значит, копят.'),
  swamp:Lx('Топи никого не ждут, но всех принимают. Обратно отпускают не всех.'),
  forge:Lx('Из Недр снова тянет гарью. Либо орки что-то куют, либо кто-то из наших не дошёл до выхода.')};
const WAR_OLD=5; // «давно не был»: столько вылазок без этого фронта
// реплика: после свежего рекорда или поражения (один раз), иначе намёк на заброшенный фронт (через раз), иначе общая — не та же, что в прошлый раз
function warLine(){const o=S.home,D=diaOf(),g=D&&D.g[D.g.length-1];
  if(g&&o.wrSeen!==g.r){o.wrSeen=g.r;const rec=g.e.filter(e=>e.t==='record').pop();
    if(rec&&rec.a.N)return Lt`Слыхал, ты дошёл до ${rec.a.N}-го. Орки тоже слыхали.`;
    if(g.e.some(e=>e.t==='defeat'))return Lx('Вернулся — значит, день не совсем пропащий. Трещины покажи кузнецу.')}
  const fv=o.fv||{},r=o.raids||0,old=r>=WAR_OLD?ORDER.filter(b=>r-(fv[b]||0)>=WAR_OLD).sort((a,b)=>(fv[a]||0)-(fv[b]||0)):[];
  o.wlH=!o.wlH;if(old.length&&o.wlH)return WARH[old[0]];
  let i;do i=Math.floor(Math.random()*WARL.length);while(i===o.wl&&WARL.length>1);o.wl=i;return WARL[i]}

// пиксельный портрет: голова — сеткой (седые волосы и борода, суровые брови), плечи — фигурами (синий плащ, стальные наплечники с золотой каймой, лавр-застёжка)
const WARP={k:'#120c0a',h:'#d4d0c8',H:'#9e9890',g:'#6a655e',s:'#d9a27e',S:'#b47c5a',d:'#8a5640',e:'#1a1210',m:'#5a3024'};
const WARHEAD=['..........kkkkkkkkkk','.........khhhhHhhhhhk','........khhHhhhhhhHhhk','........khHhhhhhhhhHhk','........kHhssssssssHhk',
  '........kHssssssssssHk','........kgHHHssssHHHgk','........kgseessssseegk','........kSsssSddSsssSk','........kSssssSdsssSSk',
  '........ksHHhhhhhhHHsk','........kHhhHmmmmHhhHk','........khhhhhHHhhhhhk','........kHhhhhhhhhhhHk','.........khHhhhhhhHhk',
  '..........kHhhhhhhHk','...........kHhhhhk','............kkkkk'];
function warScene(cv){if(!cv)return;const dp=Math.max(1,devicePixelRatio||1),cw=cv.clientWidth||340,ch=cv.clientHeight||110;cv.width=Math.round(cw*dp);cv.height=Math.round(ch*dp);
  const LW=116,LH=Math.round(LW*ch/cw),k=cv.width/LW,off=document.createElement('canvas');off.width=LW;off.height=LH;const g=off.getContext('2d'),o=cv.getContext('2d');
  const F=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},P=(x,y,c)=>F(x,y,1,1,c),st=performance.now();
  const px0=24,py0=LH-36; // портрет: 32×36 логических пикселей, стоит на нижнем крае
  const fr=now=>{if(!cv.isConnected)return;const t=(now-st)/1000,fl=.5+.5*Math.sin(t*9.1)*Math.sin(t*5.3);
    // каменная кладка
    F(0,0,LW,LH,'#1a1411');for(let y=0;y<LH;y+=6){const sh=(y/6)%2?5:0;F(0,y,LW,1,'#120d0b');for(let x=-sh;x<LW;x+=10)F(x,y,1,6,'#120d0b')}
    for(let i=0;i<40;i++)P(Math.floor(tHash(i+700)*LW),Math.floor(tHash(i+900)*LH),'#241b16');
    // отсвет факела справа и свечей
    g.globalCompositeOperation='lighter';[[96,LH-10,26,.10+.04*fl]].forEach(([x,y,r,a])=>{for(let yy=-r;yy<=r;yy+=1){const w=Math.sqrt(r*r-yy*yy);g.fillStyle=`rgba(255,140,50,${(a*(1-Math.abs(yy)/r)).toFixed(3)})`;g.fillRect(Math.round(x-w),Math.round(y+yy),Math.round(w*2),1)}});g.globalCompositeOperation='source-over';
    // знамя Ордена слева: синее полотнище, золотая кайма, меч и лавр, хвост ласточкой; колышется
    {const bx=4,top=3,bw=15,bh=Math.min(34,LH-8);F(bx-2,top-1,bw+4,2,'#8a6a3a');P(bx-3,top-1,'#e3b14c');P(bx+bw+2,top-1,'#e3b14c');
      for(let i=0;i<bw;i++){const wv=Math.round(Math.sin(t*1.8-i*.45)*.6),x=bx+i,y0=top+1+wv,tail=Math.max(0,4-Math.round(Math.abs(i-(bw-1)/2)*1.2));F(x,y0,1,bh-tail,'#1e2f6e');if(i===0||i===bw-1)F(x,y0,1,bh-tail,'#e3b14c');P(x,y0,'#e3b14c');P(x,y0+bh-tail-1,'#e3b14c');if(i===1||i===bw-2)F(x,y0+1,1,bh-tail-2,'#2c4290')}
      const mx=bx+7,my=top+6;F(mx,my,1,15,'#e3b14c');F(mx-2,my+11,5,1,'#e3b14c');P(mx,my-1,'#f6d27a');F(mx,my+12,1,3,'#a07a2a');
      [[-3,4],[-4,6],[-4,8],[-3,10],[-2,12],[3,4],[4,6],[4,8],[3,10],[2,12]].forEach(([dx,dy])=>{P(mx+dx,my+dy,'#c9a24a');P(mx+dx+(dx<0?1:-1),my+dy+1,'#a07a2a')})}
    // стол со свечами и свитком справа внизу
    {const dy=LH-9;F(68,dy,46,9,'#3a2618');F(68,dy,46,1,'#5a3c24');F(74,dy-3,16,3,'#d8c8a0');F(74,dy-3,2,3,'#a89870');F(88,dy-3,2,3,'#a89870');
      [[96,7],[103,5]].forEach(([x,h],j)=>{F(x,dy-h,3,h,'#e8dcc0');F(x,dy-h,1,h,'#fff4dc');const f2=Math.sin(t*8+j*2)>0?1:0;P(x+1,dy-h-1-f2,'#ffd25a');P(x+1,dy-h-2-f2,'#fff4c8');P(x+1,dy-h-1,'#ff9a3a')});
      F(108,dy-4,5,4,'#6a6a72');F(108,dy-4,5,1,'#8a8a94')}
    // плечи: плащ, наплечники, кираса, лавр-застёжка
    {const cx=px0+15.5;for(let y=py0+14;y<LH;y++){const w=Math.min(16,8+(y-py0-14)*1.3);F(cx-w-1,y,w*2+2,1,'#120c0a');F(cx-w,y,w*2,1,'#22357a');F(cx-w,y,2,1,'#3a52a8');F(cx+w-2,y,2,1,'#16244f')}
      for(let y=py0+17;y<LH;y++)F(cx-5,y,10,1,y%3?'#4a505a':'#3a4048');F(cx-5,py0+17,10,1,'#6c7480');
      F(cx-7,py0+16,14,2,'#a07a2a');F(cx-6,py0+16,12,1,'#e3b14c');
      [[cx-11,1],[cx+11,-1]].forEach(([x,s])=>{for(let yy=-3;yy<=3;yy++){const w=Math.round(5*Math.sqrt(1-(yy/3.6)**2));F(x-w,py0+19+yy,w*2,1,yy<0?'#7c8490':'#5a606c');P(x-w,py0+19+yy,'#e3b14c');P(x+w-1,py0+19+yy,'#e3b14c')}F(x-5,py0+22,10,1,'#e3b14c')});
      const lx=Math.round(cx)-1,ly=py0+24;F(lx-1,ly-1,4,4,'#e3b14c');F(lx,ly,2,2,'#a07a2a');[[-3,0],[-3,2],[-2,4],[4,0],[4,2],[3,4]].forEach(([dx,dy])=>P(lx+dx,ly+dy,'#c9a24a'))}
    // голова; моргает раз в несколько секунд
    const blink=(t%4.3)>4.15;WARHEAD.forEach((row,y)=>{for(let x=0;x<row.length;x++){let c=row[x];if(c==='.')continue;if(blink&&c==='e')c='S';P(px0+x+2,py0+y,WARP[c])}});
    o.imageSmoothingEnabled=false;o.clearRect(0,0,cv.width,cv.height);o.drawImage(off,0,0,LW*k,LH*k);
    if(!RM)requestAnimationFrame(fr)};requestAnimationFrame(fr)}

// картинка фронта на карточке: маленькая сцена своего мира (48×36 логических пикселей)
function frontArt(cv,b){const LW=48,LH=36,g=cv.getContext('2d');cv.width=LW;cv.height=LH;
  const F=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},P=(x,y,c)=>F(x,y,1,1,c),H=i=>tHash(i+b.length*97);
  const sky=(a,c)=>{for(let y=0;y<LH;y++){const t=y/LH;g.fillStyle=`rgb(${a.map((v,i)=>Math.round(v+(c[i]-v)*t)).join(',')})`;g.fillRect(0,y,LW,1)}};
  const glow=(x,y,r,rgb,a)=>{for(let yy=-r;yy<=r;yy++)for(let xx=-r;xx<=r;xx++){const d=Math.hypot(xx,yy)/r;if(d<1){g.fillStyle=`rgba(${rgb},${(a*(1-d)).toFixed(3)})`;g.fillRect(x+xx,y+yy,1,1)}}};
  if(b==='crypt'){sky([18,10,8],[52,30,20]);for(let x=0;x<LW;x++){const h=4+Math.round(2*Math.sin(x*.4)+H(x)*2);F(x,LH-h,1,h,'#2a1c14')}
    glow(22,24,11,'255,140,50',.55);
    F(11,9,5,23,'#6a5848');F(28,9,5,23,'#6a5848');F(11,9,1,23,'#8a7660');F(28,9,1,23,'#8a7660');for(let i=0;i<9;i++){const a=Math.PI*i/8;F(22-Math.cos(a)*11,9-Math.sin(a)*7,4,3,i%2?'#7a6654':'#6a5848')}
    F(16,13,12,19,'#140c08');[[18,30,'#e2483f',8],[19,28,'#ff8a3a',6],[20,26,'#ffb84a',4],[21,25,'#ffe08a',2]].forEach(([x,y,c,w])=>F(x,y,w,LH-y-4,c));
    F(3,20,4,12,'#5a4a3c');F(3,18,4,2,'#4a3c30');F(2,30,6,2,'#3a2c22'); // обломок колонны
    F(39,6,1,26,'#4a3020');F(40,7,6,9,'#8a1c18');F(40,7,6,1,'#c9a24a');F(41,16,2,2,'#8a1c18');F(44,16,2,2,'#8a1c18');F(42,10,2,3,'#e3b14c')}
  else if(b==='cave'){sky([6,22,28],[18,52,60]);glow(36,14,9,'110,230,230',.35);
    for(let i=0;i<9;i++){const x=Math.round(H(i)*LW),h=3+Math.round(H(i+20)*7);for(let j=0;j<h;j++)F(x-Math.max(0,Math.round((h-j)/3)),j,1+2*Math.max(0,Math.round((h-j)/3)),1,'#0c1a1e')}
    F(0,24,LW,12,'#123a44');for(let i=0;i<14;i++)F(Math.round(H(i+40)*LW),25+Math.round(H(i+60)*10),3,1,'#3a8a92');
    for(let x=0;x<LW;x++){const h=Math.round(5+3*Math.sin(x*.25+1));F(x,24-h+5,1,1,'#1e4a52')}
    [[34,15],[38,18],[31,19]].forEach(([x,y])=>{F(x,y,2,4,'#6fe0d8');P(x,y-1,'#c8fff8');P(x+1,y+1,'#c8fff8')});
    F(2,22,20,2,'#6a4a2a');F(2,22,20,1,'#8a6a3a');[4,10,16,21].forEach(x=>F(x,24,2,9,'#4a3020'))}
  else if(b==='swamp'){sky([12,20,8],[44,62,24]);glow(30,22,10,'190,235,110',.25);
    F(0,26,LW,10,'#1e2a10');for(let i=0;i<12;i++)F(Math.round(H(i+5)*LW),27+Math.round(H(i+15)*8),4,1,'#4a6a24');
    const tree=(x,h,s)=>{F(x,LH-10-h,2,h,'#1a1408');for(let i=0;i<4;i++){const y=LH-10-h+2+i*3,l=3+Math.round(H(x+i)*4);for(let j=0;j<l;j++)P(x+(i%2?-j:j+1),y-Math.round(j*.5*s),'#1a1408')}};
    tree(6,20,1);tree(40,22,-1);tree(28,14,1);
    F(17,8,1,20,'#3a2a18');F(13,9,9,1,'#3a2a18');F(18,10,5,7,'#7a1c14');F(18,17,2,2,'#7a1c14');F(21,17,2,1,'#7a1c14');F(19,12,3,2,'#c9a24a');
    [[9,25],[33,26],[44,25]].forEach(([x,y])=>{F(x,y,3,1,'#c4e85a');P(x+1,y+1,'#8aa840');P(x+1,y-1,'#eaffa0')});
    for(let y=6;y<18;y+=4)g.fillStyle='rgba(180,200,150,.06)',g.fillRect(0,y,LW,3)}
  else{sky([26,5,3],[90,22,6]);glow(24,30,14,'255,120,40',.5);
    F(0,22,LW,14,'#2a1410');for(let x=0;x<LW;x++){const y=28+Math.round(2*Math.sin(x*.3));F(x,y,1,3,x%5?'#ff8a3d':'#ffd25a');F(x,y+3,1,1,'#c84a1a')}
    [[6,8,6,14],[20,5,5,17],[34,10,7,12]].forEach(([x,y,w,h])=>{F(x,y,w,h,'#2e1916');F(x,y,1,h,'#55302a');F(x-1,y,w+2,2,'#3a201c')});F(11,12,9,2,'#3a201c');
    for(let i=0;i<10;i++)P(Math.round(H(i+70)*LW),Math.round(H(i+80)*22),i%2?'#ffd25a':'#ff8a3d')}
  // рамка-виньетка
  g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,LW,1);g.fillRect(0,LH-1,LW,1);g.fillRect(0,0,1,LH);g.fillRect(LW-1,0,1,LH)}
// тёмный силуэт Стража (рогатый шлем); после встречи — с горящими глазами
const warSil=(()=>{const C={};return met=>{if(C[met])return C[met];const c=document.createElement('canvas');c.width=12;c.height=10;const g=c.getContext('2d'),F=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  const k=met?'#3a2a24':'#0c0808';F(3,2,6,7,k);F(2,4,8,5,k);F(0,0,2,1,k);F(1,1,2,2,k);F(10,0,2,1,k);F(9,1,2,2,k);F(1,8,10,2,k);if(met){F(4,5,1,1,'#ff5a3a');F(7,5,1,1,'#ff5a3a')}else F(4,5,4,1,'#1e1414');
  return C[met]=c.toDataURL()}})();
// старты фронта: 1-й; пройденный 2–4; аванпосты за Стражами; «рекорд − 1». Закрытые — с замком и условием
function warStarts(b){const L=[{f:1,c:1}],pf=pfOf(b),gs=gatesOf(b),lf=lastOf(b);
  if(pf)L.push({f:pf,c:1});if(pf<PF_MAX)L.push({f:PF_MAX,lk:Lt`нужен ${PF_MAX+1}-й`});
  gs.forEach(f=>L.push({f,c:1+gateCost(f)}));const ng=(gs.length?gs[gs.length-1]:1)+5;L.push({f:ng,lk:Lt`Страж ${ng-1}-го`});
  if(lf)L.push({f:lf,c:1+gateCost(lf),rec:1});const open=new Set(L.filter(s=>!s.lk).map(s=>s.f));return L.filter(s=>!s.lk||!open.has(s.f)).sort((a,c)=>a.f-c.f)}
// следующий непобеждённый Страж фронта (каждый 5-й рубеж); «встречен» — если дошёл до его рубежа
const warGd=b=>{const gs=gatesOf(b);let G=5;while(gs.includes(G+1))G+=5;return{G,met:bdOf(b)>=G}};
let warT='f';
function warCard(b){const o=S.home,Bb=BIOMES[b],bd=bdOf(b),gd=warGd(b),L=warStarts(b),op=L.filter(s=>!s.lk);o.fsel=o.fsel||{};
  const sel=op.find(s=>s.f===o.fsel[b])||op[0],dz=floorDanger(sel.f);
  const chip=s=>s.lk?`<span class="wch lk"><b>${I('lock')}${s.f}</b><small>${s.lk}</small></span>`
    :`<button class="wch${s===sel?' on':''}${s.c>1&&o.food<s.c?' no':''}" data-fs="${b}:${s.f}"><b>${s.f}</b><small>${s.rec?Lx('закреплённый − 1'):`${I('food')}${s.c}`}</small></button>`;
  return `<div class="wfc" style="--fc:${Bb.acc}"><div class="wft"><canvas class="wfa" data-fa="${b}"></canvas><div class="wfm"><h3>${Bb.name}</h3>`
    +`<p>${I('crown')}${bd?Lt`Рекорд: ${bd}-й`:Lx('Рекорд: ещё не был')}<span class="wpe">${Lt`Пелена до ${Math.max(PELENA_SAFE,bd)}-го`}</span></p>`
    +`<p><img class="wsil" src="${warSil(gd.met)}" alt="">${Lt`Страж ${gd.G}-го:`} <b>${gd.met?Lx('Страж глубин'):'???'}</b></p>`
    +(dz?`<p>${I('skull')}${Lx('Опасность:')} <b style="color:${dz.lv[1]}">${dz.q0>=TRIV?Lx('ничтожно'):dz.q>=3?Lx('легко'):dz.q>=DQ_HARD?Lx('по силам'):dz.q>=DQ_DEAD?Lx('опасно'):Lx('смертельно')}</b></p>`:'')+`</div></div>`
    +((S.home.res||[]).length?`<p class="rscW">${rscWarn(b)}</p>`:'')+`<div class="wfs"><span class="wsl">${Lx('Старт')}</span><div class="wchs">${L.map(chip).join('')}</div>`
    +`<button class="main wgo" data-fr="${b}:${sel.f}"${sel.c>1&&o.food<sel.c?' disabled':''}>${I('swords')}${Lx('В бой')}<small>${sel.c===1&&o.food<1&&hngK()>0?Lx('голодным'):I('food')+sel.c}</small></button></div></div>`}
function warBody(){return warT==='o'?warBoard():rscCards()+ORDER.map(warCard).join('')}
function warFoot(){const o=S.home,zero=o.food<1;
  return ''
    +`<button class="wfd${zero?' zero':''}" data-wq="1">${I('food')}<b>${Lt`Пайков: ${o.food}`}</b><span>${Lx('купить у интенданта')} →</span></button>`}
// перерисовать список и низ (вкладки, выбор старта) — без перезапуска сцены в шапке
function warFill(keep){const L=$('#dB .wrl');if(!L)return;const st=keep?L.scrollTop:0;L.innerHTML=warBody();$('#dB .wrf').innerHTML=warFoot();L.scrollTop=st;
  const nd=(S.home.orders||[]).filter(q=>q.done).length;$('#dB .wrtab').innerHTML=`<button data-wt="f"${warT==='f'?' class="on"':''}>${I('swords')}${Lx('Фронты')}</button><button data-wt="o"${warT==='o'?' class="on"':''}>${I('scroll')}${Lx('Заказы')}${nd?`<i class="bdg">${nd}</i>`:''}</button>`;
  L.querySelectorAll('canvas[data-fa]').forEach(cv=>frontArt(cv,cv.dataset.fa));const OL=S.home.orders||[];L.querySelectorAll('canvas[data-oq]').forEach(cv=>{const q=OL[+cv.dataset.oq];if(q)ordIcon(cv,q)});matIcons(L);rscIcons(L);L.classList.toggle('ob',warT==='o')}
function warMenu(tabO){const o=S.home;stopMove();ordTick();if(tabO)warT=tabO;
  dialog(Lx('Распорядитель войны'),`<div class="wr"><div class="wrh"><div class="wrn"><canvas class="lul" width="16" height="28"></canvas><h2>${Lx('Распорядитель войны')}</h2><canvas class="lul r" width="16" height="28"></canvas></div>`
    +`<div class="wrs"><canvas id="wrSc"></canvas><p class="wrb">${warLine()}</p></div></div><div class="wrtab"></div><div class="wrl"></div><div class="wrf"></div></div>`,[[Lx('Закрыть'),()=>{if(warCamp)roadHome()}]]);
  $('#dT').hidden=true;$('#dlg').classList.add('war');$('#dlg .card').classList.add('war');save();
  $('#dB').querySelectorAll('.lul').forEach(lvLaurel);warFill();warScene($('#wrSc'));
  $('#dB').onclick=e=>{const t=e.target.closest('button');if(!t||t.disabled)return;const d=t.dataset;
    if(d.wt){if(warT!==d.wt){warT=d.wt;warFill()}return}
    if(d.fs){const[b,f]=d.fs.split(':');o.fsel=o.fsel||{};o.fsel[b]=+f;save();return warFill(1)}
    if(d.wq){$('#dlg').hidden=true;return quarterMenu(warMenu)}
    if(d.oclaim!==undefined)return ordClaim(+d.oclaim,()=>warMenu('o'));
    if(d.rso){const r=rscRec(d.rso);if(r)retScr({left:r.it,dun:r.dun,fl:r.fl,war:1},()=>warMenu(),()=>warMenu());return}
    if(d.rsg){$('#dlg').hidden=true;return rscGo(d.rsg)}
    if(d.fr){const[b,f]=d.fr.split(':'),r=(o.res||[])[0];if(r&&!r.wn)return rscAsk(r,b,()=>{$('#dlg').hidden=true;descend(b,+f)});$('#dlg').hidden=true;descend(b,+f)}}}
// первая обычная вылазка, пока вещь ждёт: один раз — окно с риском; дальше — красная строка на карточке фронта
function rscAsk(r,b,go){r.wn=1;save();dialog(Lx('Ты ещё не вернул вещь'),`<p>${Lt`На рубеже тебя всё ещё ждёт вещь: <b>${esc(r.it.name)}</b>.`} ${rscRisk(r)} ${Lt`На этом фронте Пелена защищает до ${Math.max(PELENA_SAFE,bdOf(b))}-го рубежа включительно.`}</p>`,[[Lx('На фронт'),go],[Lx('Идти за вещью'),()=>rscGo(r.id)],[Lx('Отмена'),()=>warMenu()]])}

// ---------- вкладка «Заказы»: доска с пергаментами (макет владельца 2026-12-17) ----------
// На заказе: иконка типа, задание крупно, полоска прогресса, награда иконками, срок с песочными часами. Выполненный — золотой, печать «Выполнено» и «Забрать».
// «для кузницы» под материалом — пока игрок ни разу не открыл кузницу (o.smV).
function ordIcon(cv,q){const N=20,g=cv.getContext('2d');cv.width=cv.height=N;const F=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},P=(x,y,c)=>F(x,y,1,1,c);
  F(0,0,N,N,'#2a1e14');F(1,1,N-2,N-2,'#3a2a1c');
  if(q.k==='kill'&&ART[q.id]){const s=sprite(q.id,0,40);g.imageSmoothingEnabled=false;g.drawImage(s,-1,0,N+2,N+2);return}
  if(q.k==='lchest'){F(3,8,14,9,'#5a3416');F(3,8,14,1,'#9a6430');F(3,5,14,3,'#7a4a22');F(4,4,12,1,'#9a6430');F(3,11,14,1,'#8d949c');F(6,5,1,12,'#8d949c');F(13,5,1,12,'#8d949c');F(9,10,3,4,'#d1a54c');P(10,12,'#2a1e14');F(3,16,14,1,'#2c1a0c');return}
  if(q.k==='deep'){F(4,3,12,15,'#120c0a');F(3,2,14,1,'#6a5848');F(3,2,1,16,'#6a5848');F(16,2,1,16,'#6a5848');for(let i=0;i<4;i++){F(5+i,14-i*3,11-i*2,2,'#8a7660');F(5+i,15-i*3,11-i*2,1,'#5a4a3c')}F(9,4,2,3,'#7fe0ff');P(9,7,'#3a8aa0');return}
  if(q.k==='elite'){for(let a=0;a<40;a++){const t=a/40*Math.PI*2;P(Math.round(10+Math.cos(t)*7),Math.round(10+Math.sin(t)*7),a%3?'#e3b14c':'#ffe08a')}F(7,6,6,6,'#e8e0d0');F(6,8,8,3,'#e8e0d0');F(7,8,2,2,'#2a1e14');F(11,8,2,2,'#2a1e14');F(8,12,4,2,'#c8c0b0');P(9,13,'#2a1e14');return}
  // без зелий: красная склянка, перечёркнутая
  F(8,3,4,3,'#c8b894');F(7,6,6,2,'#a83030');F(5,8,10,8,'#c83a3a');F(6,9,3,3,'#ff8a7a');F(5,16,10,1,'#6a1a1a');for(let i=0;i<14;i++){F(3+i,3+i,2,2,'#f3e6c8');P(3+i,4+i,'#2a1e14')}}
const ordHg=(()=>{let u;return()=>{if(u)return u;const c=document.createElement('canvas');c.width=9;c.height=13;const g=c.getContext('2d'),F=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  F(0,0,9,2,'#8a5a2a');F(0,11,9,2,'#8a5a2a');F(1,0,7,1,'#b07a3e');for(let y=2;y<11;y++){const w=Math.max(1,Math.round(Math.abs(y-6.5)*1.3));F(4.5-w/2|0,y,w+1,1,'#d8e8ee')}F(3,3,3,2,'#e3b14c');F(4,5,1,4,'#e3b14c');F(2,9,5,2,'#e3b14c');return u=c.toDataURL()}})();
const ordSeal=(()=>{let u;return()=>{if(u)return u;const c=document.createElement('canvas');c.width=10;c.height=12;const g=c.getContext('2d'),F=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  F(0,0,10,8,'#c9a24a');F(1,1,8,7,'#1e2f6e');F(1,8,8,1,'#c9a24a');F(2,9,6,1,'#c9a24a');F(3,10,4,1,'#c9a24a');F(2,8,6,1,'#1e2f6e');F(3,9,4,1,'#1e2f6e');F(4,2,2,6,'#e3b14c');F(3,4,4,1,'#e3b14c');return u=c.toDataURL()}})();
function ordTitle(q){return q.k==='kill'?Lt`Победи: ${monName(q.id)} ×${q.need}`:q.k==='deep'?Lt`Спустись на ${q.need}-й рубеж: ${BIOMES[q.dun].name}`:q.k==='elite'?Lt`Победи элиту (золотой круг) ×${q.need}`:q.k==='lchest'?Lt`Открой запертые сундуки ×${q.need}`:Lt`Победи ${q.need} врагов за вылазку без зелий`}
function warBoard(){const o=S.home,L=ordTick(),sm=!o.smV;
  return `<div class="obd"><p class="obh">${Lx('Засчитывается, только если вернёшься живым.')}</p>`+L.map((q,i)=>{const left=q.exp-o.raids,p=q.done?q.need:Math.min(q.need,q.prog||0),pc=Math.round(p/q.need*100);
    const mats=Object.keys(q.rw.m).map(k=>`<span class="orm"><canvas width="40" height="40" data-mat="${k}"></canvas><span><b>${MATN[k][0]} ×${q.rw.m[k]}</b>${sm?`<small>${Lx('для кузницы')}</small>`:''}</span></span>`).join('');
    return `<div class="opc${q.done?' done':''}"><img class="osl" src="${ordSeal()}" alt=""><canvas class="oic" data-oq="${i}"></canvas><div class="opm"><b class="opt">${ordTitle(q)}</b>`
      +`<div class="opb"><i style="width:${pc}%"></i><span>${q.k==='deep'?Lt`рубеж ${p} / ${q.need}`:`${p} / ${q.need}`}</span></div>`
      +`<div class="orw"><span class="org">${pxI('coin')}<b>${q.rw.g}</b></span>${mats}${q.rw.it?`<span class="ori">${Lx('+ редкая вещь')}</span>`:''}</div></div>`
      +(q.done?`<div class="ops"><em class="ostp">${Lx('Выполнено')}</em><button class="main" data-oclaim="${i}">${Lx('Забрать')}</button></div>`
        :`<div class="ops"><span class="otm"><img src="${ordHg()}" alt=""><span>${Lx('Срок:')}<b>${left} ${plural(left,Lx('вылазка'),Lx('вылазки'),Lx('вылазок'))}</b></span></span></div>`)+`</div>`}).join('')+`</div>`}
