/* ---------- boot ---------- */
function rulesDlg(){dialog(Lx('Как играть'),Lt`<ul class="rules"><li><b>Дорога.</b> «Выйти из лагеря» — на тропу: Склад, Торговец, Кузница, Интендант (пайки) и Распорядитель войны. Подойди к любому — откроется его окно. «На фронт» — сразу к Распорядителю. После 20-го рубежа у лагеря встаёт Ветеран Ордена: продаёт окалину и лунную сталь, каждая покупка дороже; цена остывает после вылазки, а за новый закреплённый рубеж или аванпост — сразу прежняя.</li><li><b>Фронты.</b> Все входы в подземелья — у Распорядителя: склеп, пещеры, топи, недра. Спуск стоит 1 паёк (с аванпоста — дороже); без еды спустишься голодным — с −20% к наибольшему здоровью до конца вылазки. Зелья, стрелы, масло и отмычки герой берёт с собой в момент спуска.</li><li><b>Тихая долина.</b> С дороги прямо вверх, сквозь туман. Пайки там не тратятся; всё найденное ложится в лагерь, когда выходишь через указатель внизу.</li><li><b>Движение.</b> Коснись места на карте — герой сам дойдёт туда по разведанным тропам. Или положи палец и веди в любую сторону — герой идёт, пока палец на экране (на компьютере — стрелки или WASD). Туман рассеивается по мере пути.</li><li><b>Факел.</b> Каждый шаг сжигает масло. Вне боя здоровье понемногу возвращается (с нуля до полного — около 3 минут), и пока оно возвращается, факел горит и стоя: 1 огня за 4 секунды. С полным здоровьем стоять и думать можно сколько угодно; в открытом окне или меню игра на паузе. Когда свет гаснет, из тьмы выходят твари — и стоящего на месте они тоже находят.</li><li><b>Монстры.</b> Заметив тебя, трусливые держатся в стороне (загнанный вплотную трус нападает), а агрессивные бросаются в погоню. Тапни по врагу, чтобы оценить его. Иногда на рубеж забредает <b>пришелец из глубин</b> (фиолетовый круг): он намного сильнее остальных — беги или рискни ради хорошей вещи.</li><li><b>Сундуки.</b> Запертые открываются отмычкой или силой — внутри редкие вещи. Сундуки видно даже в полутени тумана.</li><li><b>Лестница вниз</b> ведёт на следующий, более опасный рубеж. Она в самой дальней части рубежа, а её голубой свет пробивается сквозь туман.</li><li><b>Ловушки</b> спрятаны в полу. Ловкий герой замечает ловушку и останавливается — она остаётся видна, а с механизма он снимает золото и материалы. Не заметил — она срабатывает прямо на карте: от дротиков и обвала можно увернуться, капкан держит на месте. Ловушка не убивает, но ранит.</li><li><b>Мимики</b> притворяются сундуками. Присмотрись: у них видны зубы.</li><li><b>Алтари</b> дают благословение за кровь или наудачу за молитву.</li><li><b>Находки</b> — грибы, перья, клыки, монеты и другие диковины. Каждая даёт бонус до конца вылазки, бонусы складываются. Всё, что действует на героя сейчас, видно в окне «Герой».</li><li><b>Жаровни.</b> Их свет виден издалека. Шагни к жаровне, чтобы подлить огня в факел (+35), — каждая горит один раз.</li><li><b>Арсенал.</b> Оружие, щит, шлем, доспех и обувь видны прямо на герое. Редкость: обычное, редкое, эпическое и уникальное.</li><li><b>Кузница.</b> Ненужные вещи со склада можно разобрать на материалы: серые дают окалину, синие — лунную сталь, фиолетовые — пепел душ, оранжевые — тлеющее сердце. Из материалов кузнец улучшает вещи до +4, а с рудой — до +6. Руда — с глубины: её охраняют Стражи с 25-го рубежа, она бывает в сундуках глубже 30-го и в фиолетовых и оранжевых вещах с глубины (при разборе). Чем выше ступень, тем больше шанс неудачи — тогда сгорают материалы, но не вещь.</li><li><b>Сеты.</b> Редкие вещи «забытого легиона», «из глубин» и «павшего рыцаря» (их имена зелёные) собираются в комплекты. Чем больше вещей одного сета надето — от 2 до 5, — тем сильнее бонус. Сами по себе они слабее обычных редких вещей.</li><li><b>Выход.</b> Добыча твоя, только если донесёшь её до выхода наверх: подъём выводит к Воротам фронта, и всё несённое сразу ложится в лагерь.</li><li><b>Поражение и гибель.</b> Здоровье кончилось не глубже закреплённого рубежа этого фронта — самого глубокого, с которого ты вернулся живым (а на первых 5 рубежах — всегда), — это поражение: Пелена вытащит тебя к костру. Рюкзак потерян, вещи, взятые из убежища, надломлены — слабее на 30%, пока кузнец не починит; найденное в этой вылазке пропадает, даже надетое; зелья, отмычки и стрелы остаются. Глубже — за Пеленой — это гибель: всё как при поражении, но одна надетая вещь остаётся лежать на том рубеже, а зелья, отмычки и стрелы пропадают. Вернуть её можно один раз — у Распорядителя: самому в спасательной вылазке (вещь может забрать Мародёр — придётся его победить), под охраной Ордена (медаль или золото — Мародёра не будет) или отрядом Ордена (медаль и золото — вещь сразу на складе). Ждёт только одна вещь: погибнешь и оставишь другую — прежнюю уже не вернуть. Гибель не сдвигает закреплённый рубеж: от него — Пелена, старт, товары и награды. У каждого фронта он свой. Уровень остаётся всегда.</li><li><b>Рост героя.</b> С каждым уровнем все четыре характеристики растут на 1 сами. Таланты на выбор — на 3, 6, 9, 12, 15, 20, 26, 33 и 40-м уровнях; выбирают их в лагере, бой новый уровень не прерывает. Победы оружием одного вида растят мастерство и открывают его особое свойство. Всё это смотри на Арене.</li><li><b>Глубина.</b> Чем ниже рубеж, тем сильнее враги и богаче добыча. Каждый 5-й рубеж охраняет Страж глубин. Вокруг него круг пепла: войдёшь — стена пепла запрёт вас обоих до конца боя, а прорваться наружу можно только ценой здоровья (Страж тогда залечит раны). Снаружи круга Стража не достать. Если держишься на расстоянии, он бросается рывком: уйди с красной полосы — и он промахнётся. Победа над ним отбивает аванпост: у Распорядителя войны можно сразу начать вылазку с него. На рубеже Стража всегда есть выход наверх: можно отступить, подготовиться к осаде аванпоста и вернуться.</li><li><b>Прорыв.</b> Каждый новый рубеж глубже закреплённого (и глубже 5-го) — прорыв. Вернёшься живым — знаки Ордена: прорыв N — N знаков; с 3-го прорыва подряд — ещё и вещь. 10 знаков — Медаль Ордена: при гибели за Пеленой ею можно оплатить охрану оставленной вещи. Медаль держится одна, знаки при ней ждут.</li><li><b>Метка на враге</b> показывает его силу относительно тебя: серая — ничтожный (награды почти нет), зелёная — лёгкий, жёлтая — по силам, оранжевая — опасный, красная с черепом — смертельно опасный.</li></ul>`,[[Lx('Понятно')]]);}
const PLG={O:['.###.','#...#','#...#','#...#','#...#','#...#','.###.'],R:['####.','#...#','#...#','####.','#.#..','#..#.','#...#'],C:['.####','#....','#....','#....','#....','#....','.####'],A:['.###.','#...#','#...#','#####','#...#','#...#','#...#'],S:['.####','#....','#....','.###.','....#','....#','####.'],H:['#...#','#...#','#...#','#####','#...#','#...#','#...#'],D:['####.','#...#','#...#','#...#','#...#','#...#','####.'],E:['#####','#....','#....','####.','#....','#....','#####'],L:['#....','#....','#....','#....','#....','#....','#####'],V:['#...#','#...#','#...#','#...#','#...#','.#.#.','..#..']};
function paintLogo(cv){const c=cv.getContext('2d'),W=59,Hh=11,on=new Set();c.clearRect(0,0,W,Hh);
  [...'ORCDELVE'].forEach((ch,i)=>PLG[ch].forEach((r,y)=>[...r].forEach((p,x)=>{if(p==='#'){on.add((2+i*7+x)+','+(2+y));on.add((3+i*7+x)+','+(2+y))}}))); // жирные буквы: штрих в 2 пикселя
  const ROW=['#fbf1de','#f2dcbc','#e9c296','#e4a26c','#dc7f44','#c95f2c','#a8431e']; // кость/пепел сверху → огонь снизу
  for(const k of on){const[x,y]=k.split(',').map(Number);c.fillStyle='#170a06';c.fillRect(x-1,y-1,3,3)}
  for(const k of on){const[x,y]=k.split(',').map(Number);c.fillStyle='#3a1608';c.fillRect(x+1,y+1,1,1)}
  for(const k of on){const[x,y]=k.split(',').map(Number);c.fillStyle=ROW[y-2];c.fillRect(x,y,1,1);if(!on.has(x+','+(y-1))&&y<5){c.fillStyle='#fffaf0';c.fillRect(x,y,1,1)}}}
document.querySelectorAll('canvas.plogo').forEach(paintLogo);
function title(){
  const T=$('#title'),h=S.hero,o=S.home,prog=h.lvl>1||o.raids>0;
  const b=[[inRaid()?Lx('Продолжить вылазку'):Lx('Играть'),'play','main'],[Lx('Как играть'),'rules','']]; // «Новая игра» — в настройках (шестерёнка)
  $('#tslog').textContent=Lx('Орки идут из глубин. Орден зовёт.');$('#tset').innerHTML=I('cog');
  $('#tbtn').innerHTML=b.map(([t,k,c])=>`<button data-t="${k}" class="${c}">${t}</button>`).join('');
  $('#tlang').hidden=inRaid();$('#tlang').innerHTML=[['ru','RU'],['th','TH']].map(([k,n])=>`<button data-lang="${k}" class="${LANG===k?'on':''}">${n}</button>`).join('<i>/</i>');
  $('#tmeta').textContent=prog?Lt`Ур. ${h.lvl}`+(o.best?Lt` · рекорд: ${o.best}-й рубеж`:''):'';
  T.hidden=false;$('#tbtn button').focus();
  const tick=ts=>{if(T.hidden)return;drawTitle(ts);requestAnimationFrame(tick)};requestAnimationFrame(tick);
}
// заставка — пиксельная сцена (набросок владельца 2026-12-16): ночь, скалы, в центре светятся Ворота фронта, в проёме — орки с красными глазами,
// герой у костра, летят искры. Рисуется в малом холсте (~144 пикселя в ширину) и растягивается без сглаживания — честные крупные пиксели.
let tcv=null,tLast=0;const TSP=[];
const tHash=i=>{let x=Math.imul((i|0)^0x9e3779b9,0x85ebca6b);x^=x>>>13;x=Math.imul(x,0xc2b2ae35);x^=x>>>16;return(x>>>0)/4294967296};
function drawTitle(ts){
  const c=$('#tc'),cw=c.clientWidth,ch=c.clientHeight;if(!cw||!ch)return;
  const dp=Math.max(1,devicePixelRatio||1),Wd=Math.round(cw*dp),Hd=Math.round(ch*dp);if(c.width!==Wd||c.height!==Hd){c.width=Wd;c.height=Hd}
  const k=Math.max(1,Math.round(Wd/144)),LW=Math.ceil(Wd/k),LH=Math.ceil(Hd/k);
  if(!tcv||tcv.width!==LW||tcv.height!==LH){tcv=document.createElement('canvas');tcv.width=LW;tcv.height=LH}
  const g=tcv.getContext('2d'),t=ts/1000,dt=Math.min(.05,Math.max(0,(ts-tLast)/1000));tLast=ts;
  const F=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},P=(x,y,col)=>F(x,y,1,1,col);
  const cx=LW>>1,gy=Math.round(LH*.555),fl=1+.05*Math.sin(t*7.3)+.04*Math.sin(t*12.1); // fl — дрожь огня
  // небо полосами (без плавных переходов)
  const SKY=['#06050b','#08070e','#0b0912','#0e0c16','#12101b','#16131f'];
  SKY.forEach((col,i)=>F(0,Math.floor(gy*i/SKY.length),LW,Math.ceil(gy/SKY.length)+1,col));
  for(let i=0;i<46;i++){const x=Math.floor(tHash(i)*LW),y=Math.floor(tHash(i+500)*gy*.6);if(Math.sin(t*(.7+tHash(i+9))+i*5)>-.2)P(x,y,i%6?'#2c2840':'#6a6488')}
  // скалы: дальняя гряда выше всего за воротами, ближняя — ниже, с крапом
  const ridge=(top,amp,f,sd,col,spk)=>{for(let x=0;x<LW;x++){const d=Math.abs(x-cx)/LW,hh=top*(1-1.35*d)+amp*(Math.sin(x*f+sd)*.55+Math.sin(x*f*2.7+sd*3)*.3+.5);const y0=Math.round(gy-Math.max(3,hh));F(x,y0,1,gy-y0,col);
    for(let y=y0+1;y<gy;y+=2)if(tHash(x*131+y*7+sd*999)<.12)P(x,y,spk)}};
  ridge(LH*.24,LH*.05,.09,1,'#19141e','#221c26');ridge(LH*.13,LH*.04,.16,4,'#211a20','#2b2228');
  // земля и тропа к воротам
  F(0,gy,LW,LH-gy,'#120e0c');for(let i=0;i<LW*(LH-gy)*.05;i++){const x=Math.floor(tHash(i*3+1)*LW),y=gy+Math.floor(tHash(i*3+2)*(LH-gy));P(x,y,tHash(i*3+3)<.5?'#1b1511':'#0c0907')}
  const pw=y=>14+(y-gy)*.55;for(let y=gy;y<LH;y++){const w=pw(y);F(cx-w,y,w*2,1,'#221a15');for(let x=Math.round(cx-w);x<cx+w;x++)if(tHash(x*31+y*977)<.1)P(x,y,'#2e241c')}
  // ворота: каменные столбы, перемычка, проём с огнём (полосы + шахматный переход)
  const ow=14,oh=Math.round(LH*.19),ot=gy-oh,pl=ow+6,R=7;
  const inArch=(x,y)=>{if(x<cx-ow||x>=cx+ow||y<ot||y>=gy)return false;const ry=ot+R;if(y>=ry)return true;const ex=x<cx?cx-ow+R:cx+ow-R-1,dx=x-ex,dy=y-ry;return (x>=cx-ow+R&&x<cx+ow-R)||dx*dx+dy*dy<=R*R};
  const BAND=['#4a1007','#68180a','#8a240d','#ae3410','#cc4814','#e4621a','#f47e24','#fc9c34','#ffbc58'];
  for(let y=ot;y<gy;y++){const q=(y-ot)/oh*(BAND.length-1)*fl,b0=Math.min(BAND.length-1,Math.floor(q)),fr=q-b0;for(let x=cx-ow;x<cx+ow;x++)if(inArch(x,y))P(x,y,BAND[Math.min(BAND.length-1,b0+((fr>.6&&(x+y)%2)||fr>.85?1:0))])}
  // орки в проёме: силуэты на фоне огня, глаза горят красным и иногда моргают
  g.save();g.beginPath();for(let y=ot;y<gy;y++)for(let x=cx-ow;x<cx+ow;x++)if(inArch(x,y))g.rect(x,y,1,1);g.clip();
  const orc=(x,hgt,col,seed,axe)=>{const b=gy,br=Math.round(Math.sin(t*1.6+seed)*.6),top=b-hgt+br,sw=Math.max(5,Math.round(hgt*.34)),hw=Math.max(2,Math.round(hgt*.13));
    F(x-sw/2,top+hw*2,sw,b-top-hw*2,col);F(x-sw/2-1,top+hw*2+1,sw+2,Math.round(hgt*.28),col); // плечи шире
    F(x-hw,top,hw*2,hw*2+1,col);F(x,b-Math.round(hgt*.28),1,Math.round(hgt*.28),BAND[BAND.length-1]); /* просвет между ног */P(x-hw-1,top-1,col);P(x+hw,top-1,col);P(x-hw-1,top,col);P(x+hw,top,col); // голова и рога шлема
    if(axe){const ax=x+sw/2+1,ay=top+hw;F(ax,ay-3,1,hgt*.55,col);F(ax+1,ay-3,3,4,col);P(ax+4,ay-2,col)}
    const blink=Math.sin(t*.9+seed*3)>.96;if(!blink){P(x-2,top+hw,'#ff3a24');P(x+1,top+hw,'#ff3a24');if(Math.sin(t*4+seed)>0){P(x-2,top+hw-1,'#7a1208');P(x+1,top+hw-1,'#7a1208')}}
    P(x-1,top+hw*2-1,'#d8c8a0');P(x,top+hw*2-1,'#d8c8a0')}; // клыки
  orc(cx+7,Math.round(oh*.36),'#5a1a0c',2,false);orc(cx-6,Math.round(oh*.46),'#2e0c06',5,false);orc(cx+3,Math.round(oh*.54),'#1c0704',9,true);
  g.restore();
  // столбы и перемычка
  for(const s of[-1,1]){const x0=s<0?cx-pl:cx+ow;F(x0,ot-4,pl-ow,oh+4,'#3e383c');F(x0,ot-4,1,oh+4,'#5c5458');F(x0+pl-ow-1,ot-4,1,oh+4,'#2a2528');
    for(let y=ot;y<gy;y+=4)F(x0,y,pl-ow,1,'#2f2a2e');F(x0-1,gy-2,pl-ow+2,2,'#2a2528')}
  F(cx-pl-2,ot-7,(pl+2)*2,4,'#4a4448');F(cx-pl-2,ot-7,(pl+2)*2,1,'#6a6266');F(cx-pl-2,ot-4,(pl+2)*2,1,'#2a2528');
  // свет ворот на земле — ступенчатый
  g.globalCompositeOperation='lighter';for(let y=gy;y<gy+LH*.12;y++){const a=.16*(1-(y-gy)/(LH*.12))*fl;if(a<=0)continue;const w=ow+(y-gy)*.9;g.fillStyle=`rgba(255,110,30,${(Math.round(a*25)/25).toFixed(2)})`;g.fillRect(Math.round(cx-w),y,Math.round(w*2),1)}
  g.globalCompositeOperation='source-over';
  // костёр слева у тропы и его свет — кольцами
  const fx=Math.round(cx-LW*.25),fy=Math.round(gy+(LH-gy)*.22);
  g.globalCompositeOperation='lighter';[[30,.06],[20,.08],[12,.1]].forEach(([r,a])=>{const rr=r*fl;g.fillStyle=`rgba(255,130,40,${a})`;const ry=Math.round(rr*.6);for(let y=-ry;y<=ry;y++){const w=rr*Math.sqrt(Math.max(0,1-(y/(rr*.6))**2));g.fillRect(Math.round(fx-w),fy+y,Math.round(w*2),1)}});g.globalCompositeOperation='source-over';
  F(fx-6,fy,12,2,'#4a2a16');F(fx-5,fy-1,10,1,'#5e361c');P(fx-6,fy,'#2a170c');P(fx+5,fy+1,'#2a170c');
  const fr=Math.floor(t*9)%3,FW=[9,8,8,7,6,5,4,3,2,1];FW.forEach((w,i)=>{const sx=(fr===1&&i>1?1:fr===2&&i>1?-1:0),x0=Math.round(fx-w/2)+sx;F(x0,fy-2-i,w,1,i<2?'#e2483f':i<5?'#ff9a3a':i<8?'#ffd36a':'#fff6d0')});
  // искры: от костра и из ворот, поднимаются и гаснут
  if(!RM&&Math.random()<dt*14)TSP.push({x:fx+(Math.random()-.5)*4,y:fy-4,vx:(Math.random()-.5)*4,vy:-10-Math.random()*8,l:1+Math.random()*1.5,a:0});
  if(!RM&&Math.random()<dt*10)TSP.push({x:cx+(Math.random()-.5)*ow*2,y:ot+Math.random()*oh,vx:(Math.random()-.5)*5,vy:-8-Math.random()*8,l:1.5+Math.random()*2,a:0});
  for(let i=TSP.length-1;i>=0;i--){const p=TSP[i];p.a+=dt;p.x+=p.vx*dt+Math.sin(t*3+i)*dt*3;p.y+=p.vy*dt;if(p.a>p.l||p.y<0){TSP.splice(i,1);continue}P(p.x,p.y,p.a/p.l<.5?'#ffd36a':'#e2683a')}
  // низ темнее — под кнопками (ступенями)
  for(let i=0;i<5;i++){const y0=Math.round(LH*(.8+i*.04));F(0,y0,LW,LH-y0,'rgba(4,3,6,.22)')}
  // на экран: без сглаживания; герой — своим спрайтом, у костра, в его свете
  const o=c.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(tcv,0,0,LW*k,LH*k);
  const hs=26,hx=fx+8,hy=fy+2-hs*.92;o.drawImage(sprite('hero',0,hs*k/dp),Math.round(hx*k),Math.round(hy*k),hs*k,hs*k);
  o.globalCompositeOperation='lighter';o.fillStyle=`rgba(255,120,40,${(.07*fl).toFixed(3)})`;for(let y=0;y<hs;y++){const w=Math.max(0,hs*.5-Math.abs(y-hs*.55)*.4);o.fillRect(Math.round((hx+2)*k),Math.round((hy+y)*k),Math.round(w*k),k)}o.globalCompositeOperation='source-over';
}
// настройки на заставке: пока только «Новая игра» (с подтверждением — герой стирается)
$('#tset').onclick=()=>dialog(Lx('Настройки'),'',[[Lx('Новая игра'),()=>setTimeout(()=>dialog(Lx('Начать с нуля?'),Lx('<p>Герой, убежище и склад будут стёрты.</p>'),[[Lx('Да, с нуля'),()=>{newRun();$('#title').hidden=true}],[Lx('Отмена')]]),0)],[Lx('Закрыть')]]);
$('#tlang').onclick=e=>{const b=e.target.closest('[data-lang]');if(!b||b.dataset.lang===LANG)return;try{save();localStorage.setItem('ashdepths_lang',b.dataset.lang)}catch(x){}location.reload()};
$('#tbtn').onclick=e=>{const b=e.target.closest('[data-t]');if(!b)return;const k=b.dataset.t;
  if(k==='play'){$('#title').hidden=true;if(!onMap())drawCamp();else snap=true}
  else if(k==='rules')rulesDlg();
};
const TH_STATIC={'Стрелы':'ลูกธนู','Заряды':'ประจุ','Настройки':'ตั้งค่า','Рубеж 1':'แนว 1','Лагерь Ордена':'ค่ายแห่งภาคี','Ур.':'เลเวล','Золото':'ทอง','Факел':'คบเพลิง','Ты':'เจ้า','против':'ปะทะ','Удар':'โจมตี','Зелье':'ยา','Бежать':'หนี','Веди пальцем по экрану — герой пойдёт в ту сторону. Тап по врагу — оценить его.':'ลากนิ้วบนหน้าจอ ฮีโร่จะเดินไปทางนั้น แตะที่ศัตรูเพื่อประเมินมัน','Зелье ×0':'ยา ×0','Герой':'ฮีโร่','Вылазка начинается':'การออกสำรวจเริ่มต้นขึ้น','В путь':'ออกเดินทาง','Замок':'กุญแจ','Поддеть штифт':'งัดสลัก','Отступить':'ถอย','Ловушка!':'กับดัก!','Увернуться!':'หลบ!','ВЫЛАЗКИ ВО ТЬМУ':'ดิ่งสู่ความมืด','Пепельные':'ห้วงลึก','глубины':'เถ้าถ่าน','Спускайся во тьму, пока горит факел. Выноси добычу к костру — или потеряешь всё.':'ดิ่งลงสู่ความมืดตราบที่คบเพลิงยังลุกโชน นำของที่ได้กลับมาที่กองไฟ ไม่อย่างนั้นจะสูญเสียทุกอย่าง','Карта подземелья':'แผนที่คุกใต้ดิน','Убежище у костра':'ที่หลบภัยข้างกองไฟ'};
if(LANG==='th'){document.documentElement.lang='th';document.title='Orcdelve';
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);const ns=[];while(w.nextNode())ns.push(w.currentNode);
  ns.forEach(n=>{const t=n.nodeValue.trim();if(t&&TH_STATIC[t]!=null)n.nodeValue=n.nodeValue.replace(t,TH_STATIC[t])});
  document.querySelectorAll('[aria-label],[title]').forEach(e=>['aria-label','title'].forEach(a=>{const v=e.getAttribute(a);if(v&&TH_STATIC[v]!=null)e.setAttribute(a,TH_STATIC[v])}))}
function start(data){
  let s=data&&data.hero&&data.home?data:null,ls=null;
  try{const raw=localStorage.getItem(KEY);ls=JSON.parse(raw);if(ls&&ls.hero&&ls.gv!==GVER){localStorage.setItem(KEY+'_bak',raw);localStorage.setItem(KEY+'_bakv',ls.gv||'?')}}catch(e){} /* первая загрузка новой версии — копия сохранения как было (одна, последняя) */
  if(ls&&ls.hero&&ls.home&&(!s||(ls.ts||0)>=(s.ts||0)))s=ls;
  if(!s){try{const v=JSON.parse(localStorage.getItem(OLD));if(v&&v.hero){const h=migrate(v.hero);const home=newHome();home.gold+=h.gold||0;home.potions+=h.potions||0;h.potions=0;delete h.gold;s={mode:'home',hero:h,home}}}catch(e){}}
  if(s&&s.hero&&s.home){S=s;migrate(S.hero);
    if(S.home.picks===undefined)S.home.picks=3;
    if(!S.home.th15){S.home.th15=1;const L=[...SLOTS.map(([k])=>S.hero[k]),...(S.home.stash||[]),...((S.bag&&S.bag.items)||[])];for(const it of L)if(it&&it.th)it.atk=Math.max(1,Math.round(it.atk*1.5/1.35))} /* двуручное ×1,35 → ×1,5 (шаг 7): старым двуручным — новый урон */
    if((S.hero.mxv||0)<MXV){const C=S.hero.mxv===2?MXN2:MXN1,X=S.hero.mx||{};for(const k in X){let x=X[k],l=0;while(l<MXMAX&&x>=C(l)){x-=C(l);l++}X[k]=mxTot(l)+(l<MXMAX?Math.floor(x/C(l)*MXN(l)):0)}S.hero.mxv=MXV} /* новая кривая мастерства: старым сохранениям уровень сохраняем, ничего не отнимаем */
    if(S.home.gates){if(!S.home.bg){S.home.bg={};ORDER.forEach(b=>S.home.bg[b]=S.home.gates.slice())}delete S.home.gates}
    if(!S.home.bd){S.home.bd={};if(S.home.best)ORDER.forEach(k=>S.home.bd[k]=S.home.best)} /* граница Пелены у каждого подземелья своя: старым сохранениям — по общему рекорду, ничего не отнимаем */
    if(!S.home.pf){S.home.pf={};const p=Math.min(PF_MAX,(S.home.best||0)-1);if(p>=2)ORDER.forEach(b=>S.home.pf[b]=p)} /* пройденные рубежи: старым сохранениям засчитываем по рекорду, не глубже 4-го */
    {const h=S.hero,li=o=>{if(o&&o.k==='loot'&&o.L&&o.L.it)locItem(o.L.it)};SLOTS.forEach(([k])=>locItem(h[k]));S.home.stash.forEach(locItem);(S.home.mstock||[]).forEach(locItem);if(S.bag)S.bag.items.forEach(locItem);if(S.obj)S.obj.forEach(li);if(S.sv&&S.sv.obj)S.sv.obj.forEach(li)}
    if(S.mode==='road'){MAPK.forEach(k=>delete S[k]);S.mode='home'} /* дорога сборов не сохраняется: после перезапуска — в лагере */
    if(inRaid()&&S.t&&S.surf)setDims(VW,VH);else setDims(DW,DH);
    {const h=S.hero;['weapon','armor'].forEach(k=>migItem(h[k]));SLOTS.forEach(([k])=>renItem(h[k]));S.home.stash.forEach(renItem);if(S.bag)S.bag.items.forEach(renItem);SLOTS.forEach(([k])=>{if(h[k]===undefined)h[k]=null});if(!h.perks){h.perks=[];h.perkPts=Math.floor(h.lvl/3)}if(h.pkv!==PKV){h.perkBack=(h.perks.length||h.perkPts)?1:0;h.perks=[];h.perkPts=PERK_LV.filter(x=>x<=h.lvl).length;h.offer=[];h.seal=null;h.pkv=PKV} /* таланты 6 школ (шаг 6а): старым героям один раз возвращаем все выборы */if(!h.mast)h.mast={};S.home.stash.forEach(migItem);if(S.bag)S.bag.items.forEach(migItem)}
    if(inRaid()&&S.t){if(S.fog!==2){S.seen=S.seen.map(v=>v?2:0);S.fog=2}if(S.chase){S.chasers=[S.chase];delete S.chase}if(S.torch===undefined)S.torch=100;if(S.b0===undefined)S.b0=Math.max(0,ORDER.indexOf(S.biome||'crypt'));setBiome(S.surf?'meadow':S.biome||'crypt');S.hero.hp=Math.min(S.hero.hp,maxHp());ax=S.px;ay=S.py;snap=true;showRaid();hud();
      if(S.surf&&!S.vale){delete S.sv;extract()} /* старое сохранение в Тихой долине (до дороги сборов): добыча — в лагерь, герой — у Ворот */
      else{say(Lt`С возвращением. ${B.name+Lx(", рубеж ")+S.floor}, в рюкзаке: ${bagTxt()}.`);tmBack();forceBack();if(S.dead)mfDie(S.dead)}}
    else{S.mode='home';showHome()}}
  else newRun();
  if(inRaid()&&S.t)snap=true;else title();
  if(S&&S.sv&&!S.surf)delete S.sv; /* старый снимок долины больше не нужен */
  requestAnimationFrame(frame);
}
if(location.hash==="#test")window.__inv=function(){const E=[],h=S.hero,o=S.home,fin=(v,n)=>{if(typeof v!=='number'||!isFinite(v))E.push(n+Lx(' не число: ')+v)},nn=(v,n)=>{fin(v,n);if(v<0)E.push(n+' < 0: '+v)};
  ['hp','xp','lvl','str','agi','vit','pts','kills'].forEach(k=>fin(h[k],'hero.'+k));['gold','food','potions'].forEach(k=>nn(o[k],'home.'+k));['ps','pm','picks','oil'].forEach(k=>o[k]!==undefined&&nn(o[k],'home.'+k));
  if(o.mat)MATK.forEach(k=>nn(o.mat[k]||0,'mat.'+k));nn(h.potions||0,'hero.potions');nn(h.ps||0,'hero.ps');nn(h.pm||0,'hero.pm');
  {const P=h.perks||[];P.forEach(id=>{if(!perkOf(id))E.push('неизвестный талант '+id)});if(new Set(P).size!==P.length)E.push('талант дважды');if(P.length+(h.perkPts||0)>PERK_LV.filter(x=>x<=h.lvl).length&&!h.adm)E.push('талантов больше, чем уровней: '+P.length+'+'+(h.perkPts||0));if(h.seal&&!P.includes(h.seal))E.push('печать не взята: '+h.seal);P.filter(id=>perkOf(id)&&perkOf(id)[4]==='leg').forEach(id=>{if(schoolCnt(h,perkOf(id)[3])<3)E.push('легендарный без 3 талантов школы: '+id)})}const mh=maxHp();fin(mh,'maxHp');if(h.hp>mh)E.push(`hp ${h.hp} > max ${mh}`);if(h.hp<=0&&!(F&&F.over))E.push(Lx('hp<=0 вне смерти: ')+h.hp);
  const ids=new Set(),chk=(it,w)=>{if(!it)return;if(!['w','a','h','s','b'].includes(it.type))E.push(w+Lx(' тип ')+it.type);if(!(it.r>=0&&it.r<=3))E.push(w+Lx(' редкость ')+it.r);
    UPK.forEach(k=>{if(it[k]!==undefined)nn(it[k],w+'.'+k)});if(!it.name||/undefined|NaN/.test(it.name))E.push(w+Lx(' имя ')+it.name);if((it.up||0)>upCap(it))E.push(w+' up>cap');
    if(it.id){if(ids.has(it.id))E.push(Lx('дубль вещи ')+it.id+' '+it.name);ids.add(it.id)}};
  SLOTS.forEach(([k,t])=>{const it=h[k];chk(it,Lx('надето.')+k);if(it&&it.type!==t&&!(k==='shield'&&isDag(it)&&isDag(h.weapon)))E.push(Lx('не тот слот ')+k+' '+it.type)});o.stash.forEach((it,i)=>chk(it,Lx('склад')+i));
  if(inRaid()){if(!S.t||S.t.length!==W*H)E.push(Lx('карта'));if(S.t[S.py*W+S.px])E.push(Lx('герой в стене'));fin(S.hx===undefined?0:S.hx,'hx');nn(S.torch,'torch');if(S.torch>100)E.push('torch>100');
    S.bag.items.forEach((it,i)=>chk(it,Lx('рюкзак')+i));nn(S.bag.gold,'bag.gold');nn(S.bag.food,'bag.food');nn(S.picks||0,'picks');
    CH().forEach(c=>{const m=S.obj[c.n];if(!m||m.k!=='mon')E.push(Lx('погоня за пустой клеткой ')+c.n)});
    S.obj.forEach((x,n)=>{if(x&&S.t[n])E.push(Lx('объект в стене ')+n+' '+x.k);if(x&&x.k==='mon'){fin(x.m.hp,'mon.hp');if(x.m.hp<=0)E.push(Lx('мёртвый монстр на карте ')+x.m.name)}if(x&&x.k==='loot'&&!x.L)E.push(Lx('пустой лут'))})}
  else MAPK.forEach(k=>{if(S[k]!==undefined&&k!=='bl')E.push(Lx('ключ вылазки дома: ')+k)});
  for(const sel of ['.hud','#msg','#homeBody','#dB','#flog']){const el=$(sel);if(el&&!el.closest('[hidden]')&&/undefined|NaN|\[object/.test(el.textContent))E.push(Lx('текст ')+sel+': '+el.textContent.match(/.{0,40}(undefined|NaN|\[object).{0,20}/)[0])}
  try{JSON.parse(JSON.stringify(S))}catch(e){E.push('save '+e.message)}
  return E};
if(location.hash==="#test")window.__ash={FX:()=>FX,mfn:()=>mfNext,wh:()=>[W,H],hold:()=>holdF(),shopP:(p,k)=>shopP(p,k),canRef:it=>canReforge(it),cellXY:n=>{const r=cv.getBoundingClientRect();return[r.left+(n%W+.5)*CS-camX,r.top+(((n/W)|0)+.5)*CS-camY]},cmb:()=>inCombat(),tp:()=>tpath&&tpath.goal,ctl:()=>CTL,armM:()=>matSh(),armRed:(a,f)=>red(a,f),tkCdMsOf:id=>tkCdMs(TECH.find(t=>t.id===id)),dgV:()=>dodge(),mhp:()=>maxHp(),AFX:()=>AFX,PERKS:()=>PERKS,mats:()=>mats(),upCost:it=>upCost(it),canPay:c=>canPay(c),deepK:f=>deepK(f),need:l=>need(l),perkLv:()=>PERK_LV,diary:()=>DIARY,brLuck:()=>brLuck(),itemVal:it=>itemVal(it),itemTxt:it=>itemTxt(it),fixCost:it=>fixCost(it),bowNear:()=>BOW_NEAR,stfKb:()=>STAFF_KB,power:()=>power(),stunMs:(m,a)=>stunMs(m,a),dodgeCh:m=>dodgeCh(m),monCd:m=>monCd(m),wuMs:m=>wuMs(m),pace:()=>paceK,fx:()=>FX,tpath:()=>tpath,tgt:()=>mfTgt,clrPath:()=>{tpath=null;stopMove()},mfReset:()=>{mfNext=0;tkQ=null},setTgt:m=>{mfTgt=m},blk:()=>blk(),hasShield:()=>hasShield(),pStat:()=>pStat(),heroCd:()=>heroCd(),maxChg:()=>maxChg(),mfCan:n=>mfCan(n),arIn:q=>arIn(q),arOn:()=>arOn(),better:(a,b)=>better(a,b),wKind:()=>wKind(),thBase:it=>thBase(it),mxTot:l=>mxTot(l),mLvl:k=>mLvl(k),mRank:k=>mRank(k),mxGainOf:(m,t)=>mxGainOf(m,t),techList:()=>techList().map(t=>t.id),techAll:()=>TECH.filter(techOpen).map(t=>t.id),techCd:id=>techCd(id),techGuard:()=>techGuard(),MON:()=>MON,FX:()=>FX,buyVal:it=>buyVal(it),GF:f=>GF(f),lock:()=>lock,W:()=>W,walk:q=>{walking=[q];step()},busy:()=>busy(),trz:()=>({TZ,trRoot,trStun,held:trHeld(performance.now()),same:tzObj===S.obj}),TRAPS:()=>TRAPS,bagCap:()=>bagCap(),lightR:()=>lightR(),ordLost:()=>ordLost(),apprRange:it=>apprRange(it),apprLvl:()=>apprLvl(),priceShort:it=>priceShort(it),itemVal:it=>itemVal(it),tipGap:()=>{tipLast=-1e9},WH:()=>[W,H],potMax,stA,CH:()=>CH(),RT:()=>RT(),fleeNow,cam:()=>({CS,camX,camY}),tp:()=>tpath,portrait,S:()=>S,salvage,applyUp,doUp,goSmith,salvageDlg,reforge,canReforge,maxHp,armorPts,blk,SP,baseName,SUF,makeItem,fight,win,ambush,showHome,gear,enterFloor,go,perkDialog,P:()=>P,F:()=>F};
window.claude?.hot?.snapshot?.(()=>S);
window.claude?.hot?.ready?window.claude.hot.ready(start):start(window.claude?.hot?.data??{});
