function showRaid(){$('#home').hidden=true;$('#view').hidden=false;$('#raidBar').hidden=false;resize()}
function showHome(){if(fpOn)return fpExit();tab='hub';rdMore=false;$('#home').hidden=false;$('#view').hidden=true;$('#raidBar').hidden=true;renderHome();hud();drawCamp()}
const SHOP=[['arrows',Lx('Стрелы ×10'),Lx('для лука; в колчане 80 стрел, лишние ждут дома'),6],['potion',Lx('Зелье лечения'),Lx('лечит 40% здоровья'),20],['food',Lx('Паёк еды'),Lx('нужен для сытой вылазки'),12],['oil',Lx('Фляга масла'),Lx('+20 к факелу, берётся до 2 на вылазку'),10],['picks',Lx('Отмычка'),Lx('для запертых сундуков, берётся до 5 на вылазку'),8],['ps',Lx('Зелье стремительности'),Lx('15 с, до конца рубежа: шаг в 1,5 раза быстрее, побег +15%. До 2 на вылазку'),20],['pm',Lx('Зелье ярости'),Lx('20 с, до конца рубежа: удары на 35% сильнее. До 2 на вылазку'),25]];
// цена припасов растёт с рекордом: × (множитель рекордного рубежа ÷ множитель 1-го); стрелы — «корнем» (GFR), чтобы лук не застревал
// еда — главная трата поздней игры (Врата): её не удешевлять (decisions.md)
const shopP=(p,k)=>{const b=holdF(); /* цены — по закреплённому рубежу (шаг 3) */return Math.round(p*(k==='arrows'?GFR(b):GF(b))/GF(1))};
const bl=k=>((S&&S.home&&S.home.bld)||{})[k]||0,hngK=()=>Math.max(0,.2-.05*bl('hearth')),potMax=()=>3+bl('pantry'),stashCap=()=>30+15*bl('store');
const BLD=[['pantry',Lx('Кладовая'),'potion',1,n=>Lt`носить до ${3+n} зелий — и в вылазку, и найденных`],['hearth',Lx('Очаг'),'flame',1.3,n=>Lt`лечение вне боя +${40*n}%, голодным — −${20-5*n}% к здоровью, а не −20%`],['forge',Lx('Горн кузницы'),'burst',1.6,n=>Lt`работа кузнеца стоит на ${5*n}% меньше золота`],['store',Lx('Склад'),'chest',.7,n=>Lt`мест на складе: ${30+15*n}`],['hall',Lx('Убранство зала'),'crown',1,n=>[Lx('простые деревянные рамки'),Lx('бронзовые рамки для голов'),Lx('серебряные рамки'),Lx('золотые рамки')][n]]];
const bldCost=(k,n)=>{const b=BLD.find(x=>x[0]===k),base=[300,900,2500][n];return n>2?null:{g:Math.round(base*b[3]/50)*50,m:[{},{scale:6},{moon:3}][n]}};
// товар торговца: по рекорду глубины, но чуть слабее того, что лежит на рекордном рубеже; лучшие вещи — из подземелья.
// 3 обычные вещи и одна «особая»: редкая с шансом 45% (с рекорда 2+), эпическая 12% (с рекорда 4+).
function mStock(){const o=S.home;if(o.mstock&&o.mraid===o.raids)return o.mstock;const f=holdF(),ty=()=>pick(['w','w','a','a','h','s','b']),
    mk=r=>{const p=Math.max(0,Math.floor((f-2)/2)+R(0,1));return srcDo('shop',()=>makeItem(ty(),Math.min(6,p),r,0,p))},x=Math.random(),sr=f>=4&&x<.12?2:f>=2&&x<.45?1:0;
  o.mstock=[mk(0),mk(0),mk(0),mk(sr)];o.mraid=o.raids;save(); /* товар записан сразу: перезагрузка его не меняет (поиск лазеек, 2026-12-20) */return o.mstock}
// цена покупки: обычная ×4 к цене продажи, редкая ×8, эпическая ×12 — хорошая вещь стоит пары удачных вылазок
const buyVal=it=>itemVal(it)*[4,8,12,12][it.r||0];
let tab='hub';
const LOCS=[['shop',Lx('Торговец'),Lx('припасы и скупка')],['gear',Lx('Арсенал'),Lx('вещи и склад')],['smith',Lx('Кузница'),Lx('разбор и улучшение')],['arena',Lx('Арена'),Lx('характеристики и приёмы')],['build',Lx('Постройки'),Lx('улучшай убежище')],['trophy',Lx('Зал трофеев'),Lx('головы и бестиарий')],['log',Lx('Летопись'),Lx('твои вылазки')]];
const PXIP={f:'#ffd04a',o:'#ff8a2a',O:'#c84a18',k:'#120d10',g:'#9a96a2',G:'#5e5a66',d:'#34303a',p:'#4a2596',P:'#8a5ce8',W:'#efe4ff',y:'#f2c444',Y:'#a87420',b:'#b47c42',B:'#74491f',n:'#3e2410',s:'#d4d8e0',S:'#858b97',t:'#4a4e58',r:'#c4402c',R:'#7a2216',c:'#eee2c8',C:'#a99b7f',e:'#e03030',w:'#ece2c8',x:'#a8987a',l:'#4a3a32',u:'#5aa8e8'};
const PXI={
camp:['................','.......kk.......','......kyyk......','.....kyyyyk.....','....kyyykyyk....','...kyyyknkyyk...','..kyyyyknkyyyk..','..kYyyyknkyyYk..','.kYyyyyknkyyyYk.','.kYYyyyknkyyYYk.','kYYYyyyknkyyYYYk','kkkkkkkknkkkkkkk','................','................','................','................'],
food:['................','................','................','.....kkkkkk.....','...kkyybbbbkk...','..kyybbbbbbbBk..','.kybbbybbybbbBk.','.kybbbbbbbbbbBk.','.kbbybbbbybbbBk.','.kbbbbbbbbbbBBk.','.kBbbbbbbbbBBBk.','..kBBBBBBBBBBk..','...kkkkkkkkkk...','................','................','................'],
potion:['................','......kkkk......','......kcck......','......kssk......','......kssk......','.....kssssk.....','....ksseeesk....','...kseeeeeesk...','...keeWeeeeRk...','...keWeeeeeRk...','...keeeeeeeRk...','...kReeeeeRRk...','....kRRRRRRk....','.....kkkkkk.....','................','................'],
go:['................','....kkkkkkkk....','...kggggggggk...','..kggkkkkkkggk..','..kgkppPPppkgk..','..kgkpPWWPpkgk..','..kgkpPWWPpkgk..','..kGkppPWPpkGk..','..kgkpppPppkgk..','..kGkppppppkGk..','..kgkppppppkgk..','..kGkppppppkGk..','.kkgkkkkkkkkgkk.','.kddddddddddddk.','.kkkkkkkkkkkkkk.','................'],
gear:['................', '..kkkk....kkkk..', '.kssSSk..kSggGk.', '.kssssykkyggggk.', '..kksssyyggggkk.', '...ksssSSgggk...', '...ksssSSgggk...', '...kssSSSSggk...', '...ksssSSgggk...', '...kSssSSggGk...', '...kSSsSSgGGk...', '....kSSSSGGk....', '...kyyyyyyyyk...', '...kYYYyyYYYk...', '....kkkkkkkk....', '................'],
shop:['................','......kkkk......','.....kbBBbk.....','......kyyk......','.....kbbbbk.....','....kbbbbbBk....','...kbbbyybbBk...','..kbbbyyyybbBk..','..kbbbbyybbbBk..','..kbbbbbbbbBBk..','..kBbbbbbbBBBk..','...kBBBBBBBBk...','.kyk.kkkkkk.kyk.','kyYyk......kyYyk','.kyk........kyk.','................'],
smith:['......kkkkkkkkk.', '......ksssssssSk', '......kSSSSSSSSk', '......kSSSSSSStk', '......kkkkbbBkkk', '........kbbBk..f', '.......kbbBk.f..', '......kbbBk.kfok', '.....kbbBk.kooOk', '.kkkkkkkkkkkkkk.', 'kssssssssssssSk.', '.kkSSSSSSSSSStk.', '....kkSSSStkk...', '....kSSSSStk....', '...kssssssssk...', '...kkkkkkkkkk...'],
build:['................','.......kk.......','......krrk......','.....krrrrk.....','....krrrrrRk....','...krrrrrrRRk...','..krrrrrrrRRRk..','.kkkkkkkkkkkkkk.','..kbbbbbbbbbbk..','..kbkkkbbkkkbk..','..kbkukbbkukbk..','..kbkkkbbkkkbk..','..kbbbbkkbbbbk..','..kBBBBknkBBBk..','..kkkkkknkkkkk..','................'],
trophy:['................','.k............k.','.kck........kck.','..kck......kck..','..kcck....kcck..','...kkkkkkkkkk...','..kcccccccccck..','..kcccccccccck..','..kckkcccckkck..','..kckekcckekck..','..kcckkcckkcck..','..kcccckkcccck..','...kCccccccCk...','...kckckkckck...','....kkkkkkkk....','................'],
arena:['kk............kk','ksk..........ksk','.ksk........ksk.','..ksk......ksk..','...ksk....ksk...','....ksk..ksk....','.....ksSkSk.....','......kSSk......','.....kSkkSk.....','..kk.kyk.kyk.kk.','..kykyk...kykyk.','...kyk.....kyk..','..kBk.......kBk.','.kBk.........kBk','kyk...........ky','kk.............k'],
rest:['................','.......k........','......kfk.......','.....kffk.......','.....kfofk......','....kffoofk.....','....kfoWofk.....','...kfoWWWofk....','...kfoWWWoOk....','....kOooOOk.....','..kkkkkkkkkkk...','.kBbbBkkBbbBk...','..kkBbbBBbbkk...','...kkkkkkkkk....','................','................'],
log:['................','...kkkkkkkkkk...','..kwwwwwwwwwwk..','..kwllllllllwk..','..kwwwwwwwwwwk..','..kwlllllllwwk..','..kwwwwwwwwwwk..','..kwllllllllwk..','..kwwwwwwwwwwk..','..kwlllllwwwwk..','..kwwwwwwwwwwk..','..kwwwwwwwrrwk..','.kkxxxxxxxRrxkk.','.kxxxxxxxxxxxxk.','.kkkkkkkkkkkkkk.','................']};
function pxIco(c,k,W){const m=PXI[k];if(!m)return false;const n=16,cell=Math.floor(W*.95/n),o=Math.floor((W-cell*n)/2);m.forEach((row,y)=>{for(let x=0;x<n;x++){const ch=row[x];if(ch&&ch!=='.'){c.fillStyle=PXIP[ch];c.fillRect(o+x*cell,o+y*cell,cell,cell)}}});return true}
function locIcon(cv,k){const c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);if(pxIco(c,k,cv.width))return;c.scale(cv.width/100,cv.height/100);
  if(k==='go'){const gl=c.createRadialGradient(50,54,3,50,54,42);gl.addColorStop(0,'rgba(225,205,255,.95)');gl.addColorStop(.45,'rgba(150,110,235,.5)');gl.addColorStop(1,'rgba(120,80,200,0)');c.fillStyle=gl;c.fillRect(0,0,100,100);
    c.fillStyle=grad(c,0,60,0,94,'#d8c49a','#6b5a3e');c.beginPath();c.moveTo(40,94);c.lineTo(60,94);c.lineTo(53,58);c.lineTo(47,58);c.closePath();c.fill();
    c.strokeStyle='#4a4048';c.lineWidth=9;c.beginPath();c.moveTo(24,94);c.lineTo(24,50);c.arc(50,50,26,Math.PI,0);c.lineTo(76,94);c.stroke();
    c.strokeStyle='#9a8e96';c.lineWidth=2;c.stroke();for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;c.fillStyle='#2a2329';c.fillRect(50+Math.cos(a)*26-1,50+Math.sin(a)*26-4,2,8)}
    c.fillStyle='rgba(255,255,255,.85)';for(const[x,y,r]of[[44,40,1.6],[57,47,1.2],[50,32,1.1],[39,55,1]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}return}
  if(k==='shop'){c.beginPath();c.moveTo(30,40);c.quadraticCurveTo(18,88,50,88);c.quadraticCurveTo(82,88,70,40);c.closePath();c.fillStyle=grad(c,0,40,0,88,'#a87a46','#5c3d1f');c.fill();
    c.fillStyle='#5c3d1f';c.fillRect(34,32,32,9);c.strokeStyle='#d1a54c';c.lineWidth=3;c.beginPath();c.moveTo(36,41);c.lineTo(64,41);c.stroke();
    for(const[x,y]of[[22,80],[78,82],[70,74]]){ell(c,x,y,9,4,'#9a7420');ell(c,x,y-2,9,4,'#ffd36a')}c.fillStyle='#ffd36a';c.font='800 22px Alegreya,"Noto Serif Thai",serif';c.textAlign='center';c.fillText('¤',50,72)}
  else if(k==='gear'){c.fillStyle='#4a3a2c';c.fillRect(48,70,4,22);c.fillRect(34,90,32,4);c.save();c.translate(0,-6);gA(c,{t:2,r:0,v:2});gH(c,{t:2,r:0,v:1});c.restore()}
  else if(k==='arena'){[[-.6,'#e3e9f2'],[.6,'#e3e9f2']].forEach(([a])=>{c.save();c.translate(50,56);c.rotate(a);c.fillStyle=grad(c,-3,0,3,0,'#f4f6fa','#8a909a');c.beginPath();c.moveTo(-3,10);c.lineTo(-3,-30);c.lineTo(0,-38);c.lineTo(3,-30);c.lineTo(3,10);c.fill();c.fillStyle='#d1a54c';c.fillRect(-10,10,20,4);c.fillStyle='#4a3222';c.fillRect(-2,14,4,12);c.restore()});
    c.beginPath();c.moveTo(36,60);c.lineTo(64,60);c.lineTo(64,72);c.quadraticCurveTo(64,84,50,90);c.quadraticCurveTo(36,84,36,72);c.closePath();c.fillStyle=grad(c,36,60,64,90,'#a3262a','#5e1416');c.fill();c.strokeStyle='#d1a54c';c.lineWidth=2.5;c.stroke()}
  else if(k==='smith'){const gl=c.createRadialGradient(50,70,2,50,70,40);gl.addColorStop(0,'rgba(255,140,50,.5)');gl.addColorStop(1,'rgba(255,140,50,0)');c.fillStyle=gl;c.fillRect(0,0,100,100);
    c.beginPath();c.moveTo(14,50);c.lineTo(80,50);c.quadraticCurveTo(92,50,94,42);c.lineTo(80,62);c.lineTo(66,62);c.lineTo(62,72);c.lineTo(70,86);c.lineTo(30,86);c.lineTo(38,72);c.lineTo(34,62);c.lineTo(24,62);c.quadraticCurveTo(14,60,14,50);c.closePath();c.fillStyle=grad(c,0,50,0,86,'#8d96a3','#3a3f48');c.fill();c.strokeStyle='#22252b';c.lineWidth=2.5;c.stroke();c.fillStyle='rgba(255,255,255,.25)';c.fillRect(20,50,58,3);
    c.save();c.translate(56,30);c.rotate(-.6);c.fillStyle='#6b4a2e';c.fillRect(-3,-4,6,34);c.fillStyle=grad(c,-14,-14,14,0,'#c9ced6','#5c626c');c.fillRect(-15,-14,30,12);c.restore();
    c.fillStyle='#ffd36a';[[30,40],[38,34],[24,32],[44,42]].forEach(([x,y])=>{c.beginPath();c.arc(x,y,1.8,0,7);c.fill()})}
  else if(k==='build'){c.fillStyle=grad(c,0,50,0,90,'#a87a46','#5c3d1f');c.fillRect(14,72,72,8);c.fillRect(20,62,60,8);c.fillRect(26,52,48,8);c.strokeStyle='#3a2612';c.lineWidth=1.5;[72,62,52].forEach(y=>{c.beginPath();c.moveTo(14,y+8);c.lineTo(86,y+8);c.stroke()});
    c.save();c.translate(60,34);c.rotate(.6);c.fillStyle='#6b4a2e';c.fillRect(-3,-2,6,34);c.fillStyle=grad(c,-14,-14,14,0,'#c9ced6','#5c626c');c.fillRect(-14,-12,28,11);c.restore();
    c.fillStyle='#8d949c';c.fillRect(30,26,3,24);c.beginPath();c.moveTo(26,26);c.lineTo(37,26);c.lineTo(31.5,18);c.fill()}
  else if(k==='trophy'){c.beginPath();c.moveTo(50,10);c.quadraticCurveTo(86,12,88,42);c.quadraticCurveTo(86,78,50,92);c.quadraticCurveTo(14,78,12,42);c.quadraticCurveTo(14,12,50,10);c.fillStyle=grad(c,0,10,0,92,'#6b4a2e','#3a2614');c.fill();c.strokeStyle='#d1a54c';c.lineWidth=2.5;c.stroke();
    c.fillStyle='#e8dcc4';c.beginPath();c.moveTo(34,40);c.quadraticCurveTo(18,28,22,12);c.quadraticCurveTo(28,28,40,34);c.fill();c.beginPath();c.moveTo(66,40);c.quadraticCurveTo(82,28,78,12);c.quadraticCurveTo(72,28,60,34);c.fill();
    c.beginPath();c.arc(50,48,17,0,7);c.fillStyle=grad(c,33,31,67,65,'#f0e6d0','#a89a80');c.fill();c.fillRect(41,58,18,12);c.fillStyle='#1a1210';c.beginPath();c.ellipse(43,48,4.5,5,0,0,7);c.ellipse(57,48,4.5,5,0,0,7);c.fill();c.fillRect(44,64,2,6);c.fillRect(49,64,2,6);c.fillRect(54,64,2,6)}
  else{c.fillStyle=grad(c,0,20,0,86,'#d8c8a0','#9c8a62');c.beginPath();c.roundRect(26,18,48,68,4);c.fill();c.fillStyle='#6b4a2e';c.fillRect(22,14,56,8);c.fillRect(22,82,56,8);
    c.strokeStyle='#6b5a3a';c.lineWidth=2;for(let y=32;y<76;y+=9){c.beginPath();c.moveTo(33,y);c.lineTo(67-(y%18?8:0),y);c.stroke()}ell(c,62,74,6,6,'#a3262a')}
}
/* ---------- кузница ---------- */
const MATN={scale:[Lx('Окалина'),'#b8b2a8',Lx('чешуйки металла, осыпавшиеся при ковке')],moon:[Lx('Лунная сталь'),'#7fb4ff',Lx('сталь, закалённая в холодной воде глубин')],soul:[Lx('Пепел душ'),'#c77dff',Lx('память прежних хозяев эпических вещей')],heart:[Lx('Тлеющее сердце'),'#ffa23d',Lx('уголь, что не гаснет никогда')],ore:[Lx('Руда'),'#5fd0b0',Lx('глубинная руда — для ступеней +5 и +6')],
  wax:[Lx('Пепельный воск'),'#e9d9b0',Lx('воск погребальных свечей, смешанный с пеплом')],tear:[Lx('Слеза глубин'),'#8fe3ff',Lx('капля, застывшая в холодной воде пещер')],
  amber:[Lx('Гнилой янтарь'),'#c4d24a',Lx('смола мёртвых деревьев с болотной гнилью внутри')],basalt:[Lx('Базальт'),'#d0604a',Lx('камень, остывший у огня недр')]};
/* Материалы фронтов (часть 4д, владелец 2026-12-23): нужны для закалок. У каждого фронта свой (FM_OF).
   Источники: каждый Страж фронта — один раз (отметка o.gm, отдельная от аванпостов o.bg), сразу в лагерь; повторяемо — сундуки и сильные враги
   этого фронта с 10-го рубежа, в рюкзак, как руда. Числа пробные до шага 7. В общих строках материалов показываются только уже встреченные (o.fms). */
const MATB=['scale','moon','soul','heart','ore'],MATF=['wax','tear','amber','basalt'],MATK=[...MATB,...MATF];
const FM_OF={crypt:'wax',cave:'tear',swamp:'amber',forge:'basalt'},FM_F=10,FM_CHEST_P=.08,FM_LCHEST_P=.2,FM_ELITE_P=.15;
const fmHere=()=>S.dun&&!S.surf&&!S.rsc?FM_OF[S.dun]||null:null;
const fmSee=k=>{const o=S.home;if(!fmSeen(k))o.tmNew=1;(o.fms=o.fms||{})[k]=1},fmSeen=k=>{const o=S.home;return!!((o.fms&&o.fms[k])||(o.mat&&o.mat[k]))};
const matShown=()=>MATK.filter(k=>MATB.includes(k)||fmSeen(k));
function bagFm(n){const k=fmHere(),b=S.bag;if(!k||!b||!n)return'';if(!b.mat)b.mat={};b.mat[k]=(b.mat[k]||0)+n;fmSee(k);floatTxt('+'+n+' '+MATN[k][0].toLowerCase(),MATN[k][1]);return k}
const fmTxt=k=>Lt`Страж оставил материал: ${MATN[k][0]}. Уже в лагере.`;
function fmBoss(){const bk=S.dun,k=fmHere();if(!k)return'';const o=S.home,G=o.gm=o.gm||{},L=G[bk]=G[bk]||[];if(L.includes(S.floor))return'';L.push(S.floor);mats()[k]++;fmSee(k);if(S.rs)(S.rs.gm=S.rs.gm||[]).push(k);return k}
// руда (темп, шаг 2в, 2026-12-17): Страж с 25-го рубежа — 1; сундук глубже 30-го — иногда 1; разбор фиолетовой/оранжевой вещи с глубины (сила ≥12, ~25-й рубеж) — 1.
// Малые числа нарочно: основным источником позже станет добыча в жилах (горное дело), а это — дополнение.
const ORE_BOSS_F=25,ORE_CHEST_F=30,ORE_CHEST_P=.1,ORE_LCHEST_P=.2,ORE_SALV_P=12;
function bagOre(n){const b=S.bag;if(!b||!n)return;if(!b.mat)b.mat={};b.mat.ore=(b.mat.ore||0)+n;floatTxt('+'+n+' '+MATN.ore[0].toLowerCase(),MATN.ore[1])}
const UPCAP=[3,4,5,6],UPOPEN=6;
/* шаг 4а (владелец 2026-12-22): заточка без неудач; «Горн кузницы» даёт скидку на золото за работу кузнеца (заточка, починка, перековка), 5% за уровень. Цены — до шага 7 */
const UPC=[null,{m:{scale:3},g:20},{m:{scale:5},g:40},{m:{scale:6,moon:1},g:80},{m:{moon:4},g:150},{m:{soul:3,ore:3},g:300},{m:{heart:1,soul:2,ore:4},g:600}];
const smG=g=>Math.max(1,Math.round(g*(1-.05*bl('forge'))));
const UPK=['atk','arm','hp','blk','flee'];
const mats=()=>{const o=S.home;if(!o.mat)o.mat={};MATK.forEach(k=>{if(o.mat[k]===undefined)o.mat[k]=0});return o.mat};
const matTxt=m=>MATK.filter(k=>m[k]).map(k=>`<span style="color:${MATN[k][1]}">${MATN[k][0]} ×${m[k]}</span>`).join(', ');
const upCap=it=>UPCAP[it.r||0];
const powUp=it=>{const c=JSON.parse(JSON.stringify(it));c.up=(c.up||0)+1;applyUp(c);return pow(c)}; // мощь после улучшения (на копии)
const upCost=it=>{const c=UPC[(it.up||0)+1];return c?{m:c.m,g:smG(c.g)}:null},upF=()=>0; /* upF — для расчётного бота: неудач больше нет */
const canPay=c=>{const m=mats();return S.home.gold>=c.g&&MATK.every(k=>(m[k]||0)>=(c.m[k]||0))};
function applyUp(it){if(!it.b0){it.b0={};UPK.forEach(k=>{if(it[k])it.b0[k]=it[k]})}const u=it.up||0;
  UPK.forEach(k=>{const b=it.b0[k];if(!b)return;let v=b+Math.max(u,Math.round(b*.08*u));if(k==='blk'||k==='flee')v=Math.min(k==='blk'&&it.type==='s'?Math.round(50*SHK[itSk(it)]):50,v);it[k]=Math.max(1,Math.round(v*tmStatK(it,k)))})}
/* разбор без бросков (шаг 4а, владелец 2026-12-22): итог известен заранее и показан до нажатия.
   Надломленная вещь даёт половину каждого материала, округление вниз (чинить перед разбором почти всегда убыточно — совета «сначала почини» нет) */
function salvOut(it){const t=it.t||0,r=it.r||0,o={};const add=(k,n)=>{if(n>0)o[k]=(o[k]||0)+n};
  if(r===0)add('scale',1+Math.floor(t/2));else if(r===1)add('moon',1+Math.floor(t/3));else if(r===2)add('soul',1+Math.floor(t/3));else{add('heart',1);add('soul',2)}
  if(r>=2&&(it.p0??it.p??t)>=ORE_SALV_P)add('ore',1); /* руда — по силе, с которой вещь найдена: усиление её не добавляет (иначе мелкая эпическая + глубокая серая = руда) */add('scale',it.up||0);
  if(it.crk)for(const k in o){o[k]=Math.floor(o[k]/2);if(!o[k])delete o[k]}return o}
function salvage(it){bkLearn(it);return salvOut(it)}
/* ---------- Книга кузнеца (шаг 4в, концепция v3: «вещь — на время, знание — навсегда») ----------
   Свойств в Книге пять — по действию: урон, здоровье, броня, блок щитом, побег (владелец 2026-12-22). Двенадцать имён («волка», «вепря»…)
   остаются в названиях вещей: «мясника», «палача» и «волка» дают одно и то же, отдельных знаний из них не делаем.
   o.book.sf[k]=2 — освоено (разобрал вещь с этим свойством; надломленную — тоже). Состояний два: освоено / не освоено.
   Освоенное свойство кузнец даёт другой вещи при перековке. Свойства комплектов и механики уникальных вещей Книга не знает — их можно только найти. */
const BK_K=['atk','hp','arm','blk','flee'];
const bookOf=()=>{const o=S.home;if(!o.book)o.book={};const b=o.book;if(!b.sf)b.sf={};if(!b.tr)b.tr={};
  for(const q in b.sf)if(SUF[q]){if(b.sf[q]===2&&SUF[q][1])b.sf[SUF[q][1]]=2;delete b.sf[q]} // прежняя запись по именам (рабочая версия 4в): освоил любое имя — освоено действие
  return b};
const itProp=it=>it&&(it.r===1||it.r===2)&&!setOf(it)&&it.sf!=null&&SUF[it.sf]&&SUF[it.sf][1]?it.sf:null; // номер имени свойства; у обычных, уникальных и вещей комплекта — нет
const sfK=i=>SUF[i][1],itPK=it=>{const i=itProp(it);return i==null?null:sfK(i)}; // что свойство даёт
const bkSt=k=>bookOf().sf[k]===2?2:0,pkN=k=>UPN()[k],sufN=i=>LANG==='th'?TH_SUF[i].trim():SUF[i][0];
let bkJust=[]; // только что освоенное — для сообщения после разбора
function bkLearn(it){const t=itTr(it);if(t&&trSt(t)<2){bookOf().tr[t]=2;bkJust.push('t:'+t)}const k=itPK(it);if(!k||bkSt(k))return t||null;bookOf().sf[k]=2;bkJust.push(k);return k}
const bkNew=L=>[...new Set([...L.map(itTr).filter(t=>t&&trSt(t)<2).map(t=>'t:'+t),...L.map(itPK).filter(k=>k&&!bkSt(k))])]; // что освоишь, разобрав эти вещи: сначала черты, потом свойства
const bkOne=k=>k[1]===':'?Lt`черта «${trN(k.slice(2))}»`:Lt`свойство «${pkN(k)}»`;
const bkNewTxt=L=>bkNew(L).map(bkOne).join(' · ');
function bkTell(){if(!bkJust.length)return;const L=bkJust;bkJust=[];save();dialog(Lx('Книга кузнеца'),`<p style="text-align:center">${Lx('Изучено: ')}<b style="color:#8fd18f">${L.map(bkOne).join(', ')}</b></p>${L.some(k=>k[1]===':')?`<p style="text-align:center">${Lx('Черту кузнец может поставить на другую вещь того же вида.')}</p>`:''}${L.some(k=>k[1]!==':')?`<p style="text-align:center">${Lx('Теперь кузнец может дать его другой вещи при перековке.')}</p>`:''}`,[[Lx('Хорошо')]])}
/* ---------- Черты эпических вещей (шаг 4г, макеты v2 утверждены владельцем 2026-12-22) ----------
   Черта меняет, что и когда ты делаешь в бою. Найденная эпическая вещь несёт врождённую черту своего вида (it.tr, it.trI=1) — она мест не занимает.
   Разобрал вещь с чертой — освоил её (o.book.tr[id]=2); 1 — встречал (вещь побывала у героя). Освоенную черту кузнец ставит на любую вещь того же вида:
   занимает 3 места в основе (обычная 4, редкая 6, эпическая 9), на вещи одна черта. Две одинаковые черты на герое не складываются.
   TR_LIVE — черты, чьё действие уже есть в бою: только они выпадают, ставятся и видны в Книге (остальные 17 − N появятся следующими заходами). */
const TRAITS={
  otv:['sword',Lx('Ответный клинок'),Lx('Отбил удар — Отбив снова готов через 3 сек., а не через 10.')],
  per:['sword',Lx('Первый удар'),Lx('Первый удар по каждому врагу — всегда крит. Один раз на врага.')],
  mya:['axe',Lx('Мясник'),Lx('Удар по кровоточащему врагу задевает врагов рядом с ним.')],
  zar:['axe',Lx('Зарубка'),Lx('Каждый четвёртый удар подряд по одному врагу проходит сквозь броню. Сменил цель — счёт начинается заново.')],
  tya:['mace',Lx('Тяжёлая рука'),Lx('Удары на треть реже и на треть сильнее. Удар во время замаха врага сбивает ему замах — по одному врагу не чаще раза в 5 сек.')],
  kol:['mace',Lx('Колокол'),Lx('Удар по оглушённому врагу отбрасывает его на клетку. Врезался в стену или в другого врага — получает урон ещё раз. По одному врагу — не чаще раза в 6 сек.')],
  kro:['dagger',Lx('Кровопускание'),Lx('Каждый удар «врасплох» пускает кровь.')],
  tih:['dagger',Lx('Тихая смерть'),Lx('Убил обычного врага ударом врасплох — следующие 3 сек. новые враги тебя не заметят. На Стражей не действует.')],
  zas:['bow',Lx('Засада'),Lx('Первый выстрел по врагу, который тебя не заметил, пригвождает его на 2 сек.')],
  tvr:['bow',Lx('Твёрдая рука'),Lx('Стоишь на месте — каждый следующий выстрел на 10% быстрее, до 30%. Шагнул — разгон пропал.')],
  pch:['staff',Lx('Полная чаша'),Lx('Выстрел при полных зарядах поджигает цель на 3 сек.')],
  isk:['staff',Lx('Последняя искра'),Lx('Выстрел последним зарядом замедляет врага вдвое на 3 сек.')],
  otp:['shield',Lx('Ответ'),Lx('После удачного блока щитом следующий удар — крит. Не чаще раза в 4 сек.')],
  nap:['shield',Lx('Напор'),Lx('Толчок отбрасывает на клетку дальше, и ты шагаешь следом за врагом.')],
  put:['armor',Lx('Путник'),Lx('Вне боя ты ходишь быстрее, а факел гаснет медленнее.')],
  rub:['armor',Lx('Последний рубеж'),Lx('Здоровье упало ниже трети — 4 сек. урон по тебе вдвое меньше. Один раз на рубеже.')],
  shg:['armor',Lx('Тихий шаг'),Lx('Враги замечают тебя на клетку позже.')]};
const TR_LIVE=new Set(['otv','per','mya','zar','tya','kol','kro','tih','zas','tvr','pch','isk','otp','nap','put','rub','shg']); // 4г-1: меч, топор, булава; 4г-2: кинжал, лук, посох; 4г-3: щит и броня — все 17. Пополняется по мере того, как действие черты появляется в бою
/* ===== Закалки (4д, владелец 2026-12-23). Вещь на время: закалка стоит на вещи и уходит вместе с ней.
   Плюс и минус известны до оплаты. Одинаковый плюс работает один раз, минус платит каждая вещь. Замена и снятие — без возврата материала.
   «Каждый третий удар»: попадание обычной атакой (удар или выстрел); промах не в счёт; приёмы не считаются и закалку не запускают; счётчик общий на героя (S.tmN). Числа пробные до шага 7. */
const TM_K={ashK:.9,ashS:2,ashCd:5000,moonMs:2000,blS:3,blD:.3,potK:.75,killHp:.03,stK:.85,stCd:.9,n:3};
const TEMPERS={
  ash:{n:Lx('Пепельная закалка'),mat:'wax',st:'burn',w:[Lx('Каждый третий удар поджигает врага на 2\u00a0сек.'),Lx('Урон оружия −10%.')],a:[Lx('Враг, ударивший тебя вплотную, загорается на 2\u00a0сек. Не чаще раза в 5\u00a0сек.'),Lx('Броня вещи −10%.')]},
  moon:{n:Lx('Лунная закалка'),mat:'tear',st:'slow',w:[Lx('Каждый третий удар замедляет врага на 2\u00a0сек.'),Lx('Урон оружия −10%.')]},
  blood:{n:Lx('Кровавая закалка'),mat:'amber',st:'bl',w:[Lx('Критический удар пускает врагу кровь на 3\u00a0сек.'),Lx('Зелья лечат на четверть слабее.')],a:[Lx('Убил врага — здоровье +3%.'),Lx('Зелья лечат на четверть слабее.')]},
  stone:{n:Lx('Каменная закалка'),mat:'basalt',w:[Lx('Пока стоишь на месте, урон от врагов −15%.'),Lx('Удары на 10% реже.')]}};
const TM_T=()=>LANG==='th'?'การชุบ':'Закалка'; // в словаре «Закалка» — талант школы Стали (другое слово по-тайски); название блока кузницы переводим здесь
const TM_PL=3,TM_G=120,TM_ARM=new Set(['ash','blood']); // места и цена — пробные; на броне и щите — Пепельная и Кровавая, Лунная и Каменная — шаг 6
const itTm=it=>it&&it.tm&&TEMPERS[it.tm]?it.tm:null,tmSide=it=>it.type==='w'?'w':'a',tmUsed=it=>itTm(it)?TM_PL:0;
const tmN=id=>TEMPERS[id].n,tmTx=(id,side)=>TEMPERS[id][side||'w']||TEMPERS[id].w;
const tmList=it=>Object.keys(TEMPERS).filter(id=>it.type==='w'||(TEMPERS[id].a&&TM_ARM.has(id)));
const canTemper=it=>!!it&&!it.oW&&plCap(it)>=TM_PL&&tmList(it).length>0;
const tmFits=it=>plCap(it)-trUsed(it)-insUsed(it)>=TM_PL; // своя закалка освобождает свои места
const tmCost=id=>({g:smG(TM_G),m:{[TEMPERS[id].mat]:1}});
const tmStatK=(it,k)=>(itTm(it)==='ash'||itTm(it)==='moon')&&k===(it.type==='w'?'atk':'arm')?TM_K.ashK:1; // «Пепельная»: урон оружия или броня вещи −10%
const heroTmN=(id,side)=>{const h=H_();return h?SLOTS.filter(([k])=>h[k]&&itTm(h[k])===id&&tmSide(h[k])===side).length:0}; // сколько надетых вещей с такой закалкой
const heroTmAny=id=>heroTmN(id,'w')+heroTmN(id,'a');
const tmPotK=n=>Math.pow(TM_K.potK,n===undefined?heroTmAny('blood'):n); // «Кровавая»: каждая вещь платит свой минус
const tmCdK=()=>heroTmN('stone','w')?1/TM_K.stCd:1; // «Каменная»: удары на 10% реже
const tmStoneK=()=>heroTmN('stone','w')&&inRaid()&&!heroMoving()?(tmTip('stone'),TM_K.stK):1;
function tmTip(id,side){const o=S.home,k=id+(side==='a'?'A':'');if(!o)return;o.tmTip=o.tmTip||{};if(o.tmTip[k])return;o.tmTip[k]=1;hint(Lt`Сработала ${tmN(id).toLowerCase()}. ${tmTx(id,side)[0]}`,tmN(id).toLowerCase())}
// такая же закалка уже на другой надетой вещи той же стороны (броня и щит): плюс один, минус — у каждой; вещь из того же места её заменит — дубля не будет
const tmOther=(it,f)=>{const h=H_(),own=SLOTS.find(([k])=>h[k]===it),my=own?own[0]:slotOf(it.type);return SLOTS.filter(([k])=>k!==my&&h[k]&&h[k]!==it&&f(h[k])).length};
const tmOtherIt=(it,f)=>{const h=H_(),own=SLOTS.find(([k])=>h[k]===it),my=own?own[0]:slotOf(it.type),q=SLOTS.find(([k])=>k!==my&&h[k]&&h[k]!==it&&f(h[k]));return q?h[q[0]]:null}; // какая именно надетая вещь (для предупреждения о повторе)
const tmDup=(it,id)=>tmOtherIt(it,x=>itTm(x)===id&&tmSide(x)===tmSide(it));
// броня и щит: «Пепельная» — ударивший вплотную враг загорается; «Кровавая» — победа лечит
let tmAshT=0;
function tmArmHit(o){if(!o||!o.m||o.m.hp<=0||!heroTmN('ash','a'))return;const now=performance.now();if(now<tmAshT)return;tmAshT=now+TM_K.ashCd;burnMon(o,TM_K.ashS);FX.push({k:'mtxt',o,t:STV.burn.w,col:STV.burn.c,t0:now+120,up:.5});tmTip('ash','a')}
function tmKill(){if(!heroTmN('blood','a'))return;const h=H_(),mh=maxHp();if(h.hp<=0||h.hp>=mh)return;const v=Math.min(mh-h.hp,Math.max(1,Math.round(mh*TM_K.killHp)));h.hp+=v;FX.push({k:'htxt',dx:0,t:'+'+v,col:'#7ee07a',t0:performance.now()+60});tmTip('blood','a')}
function setTemper(it,id){if(id)it.tm=id;else delete it.tm;if(id==='moon')it.tmM=1;else delete it.tmM;applyUp(it)}
// попадание обычной атакой: счётчик третьего удара и крит «Кровавой»
function tmHit(o,s){const h=H_(),id=itTm(h.weapon);if(!id||s.miss||!o||!o.m)return;const m=o.m,now=performance.now(),fx=k=>{FX.push({k:'mtxt',o,t:STV[k].w,col:STV[k].c,t0:now+120,up:.5});tmTip(id)};
  if(id==='blood'){if(s.cr&&m.hp>0){const d=Math.max(2,Math.round(power()*TM_K.blD));if(m.bl){m.bl.left=Math.max(m.bl.left,TM_K.blS);m.bl.d=Math.max(m.bl.d,d)}else m.bl={left:TM_K.blS,d,next:now+1000};fx('bl')}return}
  if(id!=='ash'&&id!=='moon')return;S.tmN=(S.tmN||0)+1;if(S.tmN<TM_K.n)return;S.tmN=0;if(m.hp<=0)return;
  if(id==='ash'){burnMon(o,TM_K.ashS);fx('burn')}else{slowMon(m,Math.round(TM_K.moonMs*standK(m)));fx('slow')}}
function doTemper(key,id){const it=itemBy(key);if(!it||!canTemper(it)||!TEMPERS[id]||!tmList(it).includes(id)||itTm(it)===id||!tmFits(it))return;const c=tmCost(id);if(!canPay(c))return;const o=S.home,m=mats(),old=JSON.parse(JSON.stringify(it));
  MATK.forEach(k=>m[k]-=(c.m[k]||0));o.gold-=c.g;setTemper(it,id);dLog('forge',{I:it.name,k:it.up||0,G:c.g});const h=H_();h.hp=Math.min(h.hp,maxHp());save();renderHome();hud();
  forgeAnim(old,'up',{ok:true,after:it,fx:'tm',col:MATN[TEMPERS[id].mat][1],txt:tmN(id)},()=>{dialog(Lx('Готово'),`<canvas class="ic" id="icb" width="192" height="192" style="width:96px;height:96px;margin:0 auto 10px;box-shadow:0 0 28px #ffb34799;border-color:#ffb347"></canvas><p style="text-align:center">${Lt`${pick(SMITH_SAY)}<br>${tmN(id)} теперь на вещи <b>${itemName(it)}</b>.`}</p>`,[[Lx('Готово')]]);itemIcon($('#icb'),it);smithFx()})}
function trOff(key){const it=itemBy(key),id=itTr(it);if(!id||it.trI)return;dialog(Lx('Снять черту?'),`<p>${Lt`«${trN(id)}» исчезнет с вещи <b>${itemName(it)}</b>. Кузнец её изучил и сможет поставить снова — за плату.`}</p>`,[[Lx('Снять'),()=>{delete it.tr;it.trX=1;const h=H_();h.hp=Math.min(h.hp,maxHp());save();renderHome();hud()}],[Lx('Оставить')]])}
function tmOff(key){const it=itemBy(key),id=itTm(it);if(!id)return;dialog(Lx('Снять закалку?'),`<p>${Lt`${tmN(id)} исчезнет с вещи <b>${itemName(it)}</b>. Материал не вернётся.`}</p>`,[[Lx('Снять'),()=>{setTemper(it,null);const h=H_();h.hp=Math.min(h.hp,maxHp());save();renderHome();hud()}],[Lx('Оставить')]])}
// 4е: вставки. Одна на вещь: материал фронта (общий с закалкой) + одно из двух «когда». Числа пробные (шаг 7). Трофейные вставки Легенд — шаги 5–6.
const INS_K={slowMs:2000,cfMs:2000,cfAmb:4000,brnS:3,keen:1,keenF:2,startMs:3000,calmMs:4000};
const INSERTS={
  wax:[['out',Lx('Вне боя видишь врагов в темноте на клетку дальше.')],['start',Lx('Первые 3\u00a0сек. боя видишь врагов в темноте на 2 клетки дальше.')]],
  tear:[['kb',Lx('Отбросил врага — он замедлен на 2\u00a0сек.')],['blk',Lx('Отбил удар щитом — враг замедлен на 2\u00a0сек.')]],
  amber:[['crit',Lx('Критический удар обычной атакой — враг растерян на 2\u00a0сек.')],['amb',Lx('Удар врасплох — враг растерян на 4\u00a0сек.')]],
  basalt:[['first',Lx('Первый удар по врагу поджигает его на 3\u00a0сек.')],['kill',Lx('Убил врага — соседние враги горят 3\u00a0сек.')]]};
const INS_PL=2,INS_G=80; // места и цена — пробные
const INS_FIT={out:()=>true,start:()=>true,kb:it=>it.type==='w'||it.type==='s',blk:it=>it.type==='s',crit:it=>it.type==='w',amb:it=>isDag(it),first:it=>it.type==='w',kill:it=>it.type==='w'};
const INS_NEED={kb:Lx('нужно оружие или щит'),blk:Lx('нужен щит'),crit:Lx('нужно оружие'),amb:Lx('нужен кинжал'),first:Lx('нужно оружие'),kill:Lx('нужно оружие')};
const itIns=it=>it&&it.ins&&INSERTS[it.ins.id]&&INSERTS[it.ins.id][it.ins.c]?it.ins:null,insUsed=it=>itIns(it)?INS_PL:0;
const insN=id=>MATN[id][0],insTx=(id,c)=>INSERTS[id][c][1],insCk=(id,c)=>INSERTS[id][c][0];
const insFitC=(it,id,c)=>!!INS_FIT[insCk(id,c)](it);
const insList=it=>Object.keys(INSERTS).filter(id=>insFitC(it,id,0)||insFitC(it,id,1));
const canInsert=it=>!!it&&!it.oW&&plCap(it)>=INS_PL&&insList(it).length>0;
const insFits=it=>plCap(it)-trUsed(it)-tmUsed(it)>=INS_PL; // своя вставка освобождает свои места
const insCost=id=>({g:smG(INS_G),m:{[id]:1}});
const heroIns=(id,ck)=>{const h=H_();return!!h&&SLOTS.some(([k])=>{const q=itIns(h[k]);return!!q&&q.id===id&&insCk(id,q.c)===ck})}; // надета ли вещь с такой вставкой и таким «когда»
const insDup=(it,id,c)=>tmOtherIt(it,x=>{const q=itIns(x);return!!q&&q.id===id&&q.c===c});
// слова состояний в тексте вставки открывают подсказку «что это делает» (единый стандарт подсказок)
const INS_ST={tear:'slow',amber:'conf',basalt:'burn'},ST_W=()=>({slow:[STV.slow.n],conf:[STV.conf.n],burn:[STV.burn.n,Lx('горят'),Lx('поджигает')]}),
  ST_TIP={slow:[Lx('Враг бьёт и идёт вдвое медленнее.'),Lx('У крепких врагов проходит быстрее.')],conf:[Lx('Враг бьёт мимо через раз: первый удар — промах.'),Lx('У Стража проходит вдвое быстрее.')],burn:[Lx('Враг теряет здоровье каждую секунду, пока горит.')]};
const insTxL=(id,c)=>{const t=insTx(id,c),st=INS_ST[id],w=st&&ST_W()[st].find(x=>t.includes(x));return w?t.replace(w,tlk('st:'+st,w)):t};
function setInsert(it,id,c){if(id)it.ins={id,c:c|0};else delete it.ins}
function insTip(id,ck){const o=S.home,k=id+ck;if(!o)return;o.insTip=o.insTip||{};if(o.insTip[k])return;o.insTip[k]=1;hint(Lt`Сработала вставка: ${insN(id).toLowerCase()}. ${insTx(id,INSERTS[id].findIndex(x=>x[0]===ck))}`,Lx('сработала вставка'))}
let insLast=-1e9,insF0=-1e9; // когда герой последний раз бил или был замечен; когда начался бой
function insTouch(){const now=performance.now();if(now-insLast>INS_K.calmMs){insF0=now;if(heroIns('wax','start'))setTimeout(()=>{if(inRaid())insKeen(S.px,S.py)},0)}insLast=now}
// «Пепельный воск»: клетка врага в темноте открывается дальше света (как «Зоркий глаз» лука, но на 1–2 клетки)
function insKeen(x,y){if(S.surf)return;const now=performance.now(),st=now-insF0<INS_K.startMs&&heroIns('wax','start'),out=!st&&now-insLast>INS_K.calmMs&&!CH().length&&heroIns('wax','out');if(!st&&!out)return;
  const r=lightR()+(st?INS_K.keenF:INS_K.keen),L=lightR()+.3;let far=false;
  for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){const X=x+i,Y=y+j;if(X<1||Y<1||X>=W-1||Y>=H-1)continue;const n=Y*W+X,o=S.obj[n],d=Math.hypot(i,j);if(!o||o.k!=='mon'||S.seen[n]===2||d>r+.3||!los(x,y,X,Y))continue;S.seen[n]=2;if(d>L)far=true}
  if(far)insTip('wax',st?'start':'out')}
const insFx=(o,k)=>FX.push({k:'mtxt',o,t:STV[k].w||STV[k].n,col:STV[k].c,t0:performance.now()+160,up:.5});
function insConf(o,ms){const m=o.m,now=performance.now();if(!(m.cfT>now))m.cfN=0;m.cfT=Math.max(m.cfT||0,now+(m.boss?ms/2:ms));insFx(o,'conf')}
function insSlow(o){const m=o.m;if(m.hp<=0)return;slowMon(m,Math.round(INS_K.slowMs*standK(m)));insFx(o,'slow')}
function insHit(o,s,tk,amb){if(!o||!o.m||s.miss)return;const m=o.m,first=!m.insF;m.insF=1;if(m.hp<=0)return;
  if(amb&&heroIns('amber','amb')){insConf(o,INS_K.cfAmb);insTip('amber','amb')}else if(!tk&&s.cr&&heroIns('amber','crit')){insConf(o,INS_K.cfMs);insTip('amber','crit')}
  if(first&&heroIns('basalt','first')){burnMon(o,INS_K.brnS);insFx(o,'burn');insTip('basalt','first')}}
function insKb(o){if(o&&o.m&&heroIns('tear','kb')){insSlow(o);insTip('tear','kb')}}
function insBlk(o){if(o&&o.m&&o.m.hp>0&&heroIns('tear','blk')){insSlow(o);insTip('tear','blk')}}
// огонь от этой вставки дальше сам не перекидывается (m.insB): без цепной реакции по толпе
function insKill(n,o){if(!o||!o.m||o.m.dummy||o.m.beast||(o.m.insB&&o.m.byBurn)||!heroIns('basalt','kill'))return; /* цепь рвём только у сгоревшего от этого огня; убитый ударом — считается */let hit=0;const x=n%W,y=(n/W)|0;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){if(!i&&!j)continue;const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;const q=S.obj[Y*W+X];if(!q||q.k!=='mon'||q.m.hp<=0||q.m.dummy)continue;burnMon(q,INS_K.brnS);q.m.insB=1;insFx(q,'burn');hit++}
  if(hit)insTip('basalt','kill')}
function doInsert(key,id,c){c=+c;const it=itemBy(key),cur=itIns(it);if(!it||!canInsert(it)||!INSERTS[id]||!INSERTS[id][c]||!insFitC(it,id,c)||(cur&&cur.id===id&&cur.c===c)||!insFits(it))return;const cst=insCost(id);if(!canPay(cst))return;const o=S.home,m=mats(),old=JSON.parse(JSON.stringify(it));
  MATK.forEach(k=>m[k]-=(cst.m[k]||0));o.gold-=cst.g;setInsert(it,id,c);dLog('forge',{I:it.name,k:it.up||0,G:cst.g});save();renderHome();hud();
  forgeAnim(old,'up',{ok:true,after:it,fx:'ins',col:MATN[id][1],txt:insN(id)},()=>{dialog(Lx('Готово'),`<canvas class="ic" id="icb" width="192" height="192" style="width:96px;height:96px;margin:0 auto 10px;box-shadow:0 0 28px #ffb34799;border-color:#ffb347"></canvas><p style="text-align:center">${Lt`${pick(SMITH_SAY)}<br>Вставка теперь на вещи <b>${itemName(it)}</b>.`}</p>`,[[Lx('Готово')]]);itemIcon($('#icb'),it);smithFx()})}
function insOff(key){const it=itemBy(key);if(!itIns(it))return;dialog(Lx('Снять вставку?'),`<p>${Lt`Вставка исчезнет с вещи <b>${itemName(it)}</b>. Материал не вернётся.`}</p>`,[[Lx('Снять'),()=>{setInsert(it,null);save();renderHome();hud()}],[Lx('Оставить')]])}
const TR_KINDS=()=>[['sword',Lx('Меч'),'w',0],['axe',Lx('Топор'),'w',1],['mace',Lx('Булава'),'w',2],['dagger',Lx('Кинжал'),'w',5],['bow',Lx('Лук'),'w',3],['staff',Lx('Посох'),'w',4],['shield',Lx('Щит'),'s',0],['armor',Lx('Доспех, шлем, обувь'),'a',0]];
const TR_NONE={sword:Lx('Нет изученных черт для меча'),axe:Lx('Нет изученных черт для топора'),mace:Lx('Нет изученных черт для булавы'),dagger:Lx('Нет изученных черт для кинжала'),bow:Lx('Нет изученных черт для лука'),staff:Lx('Нет изученных черт для посоха'),shield:Lx('Нет изученных черт для щита'),armor:Lx('Нет изученных черт для брони')};
const TR_SALV={sword:Lx('Разбери меч с этой чертой'),axe:Lx('Разбери топор с этой чертой'),mace:Lx('Разбери булаву с этой чертой'),dagger:Lx('Разбери кинжал с этой чертой'),bow:Lx('Разбери лук с этой чертой'),staff:Lx('Разбери посох с этой чертой'),shield:Lx('Разбери щит с этой чертой'),armor:Lx('Разбери броню с этой чертой')};
const TR_PL=3,PL_CAP=[4,6,9],TR_G=150,TR_SOUL=3; // места и цена — пробные до шага 7
const trKind=it=>!it?null:it.type==='w'?WK[it.v||0]:it.type==='s'?'shield':'armor';
const trList=kind=>Object.keys(TRAITS).filter(id=>TRAITS[id][0]===kind&&TR_LIVE.has(id));
const itTr=it=>it&&it.tr&&TRAITS[it.tr]?it.tr:null,trN=id=>TRAITS[id][1],trT=id=>TRAITS[id][2];
const trSt=id=>bookOf().tr[id]||0; // 0 — не встречал, 1 — встречал, 2 — освоено
const plCap=it=>(it.r||0)>2?0:PL_CAP[it.r||0],trUsed=it=>itTr(it)&&!it.trI?TR_PL:0,plUsed=it=>trUsed(it)+tmUsed(it)+insUsed(it); // врождённая черта мест не занимает; закалка — 3 места
const canTrait=it=>!!it&&!it.oW&&(it.r||0)<=2&&trList(trKind(it)).length>0;
const trOpts=it=>canTrait(it)?trList(trKind(it)).filter(id=>id!==itTr(it)&&trSt(id)>0):[]; // встреченные черты вида, кроме той, что уже стоит; поставить можно только освоенную
const trCost=()=>({g:smG(TR_G),m:{soul:TR_SOUL}});
const trFits=it=>plCap(it)-tmUsed(it)-insUsed(it)>=TR_PL; // хватает ли мест: своя поставленная черта освобождает свои 3 места, закалка — занимает
// такая же черта уже на другой надетой вещи — эффекты не складываются, игрок должен знать до оплаты
const trDup=(it,id)=>{const h=H_(),own=SLOTS.find(([k])=>h[k]===it),my=own?own[0]:slotOf(it.type),s=SLOTS.find(([k])=>k!==my&&h[k]&&h[k]!==it&&itTr(h[k])===id);return s?h[s[0]]:null}; // вещь из того же места её заменит — дубля не будет
const heroTr=id=>{const h=H_();return SLOTS.some(([k])=>itTr(h[k])===id)}; // действует ли черта на героя сейчас (одна или несколько вещей — одинаково)
function setTrait(it,id){it.tr=id;delete it.trI;delete it.trX}
// встречал: вещь с чертой побывала у героя (на нём, на складе, в рюкзаке)
function trSee(){const b=bookOf(),h=H_();if(!h)return;[...SLOTS.map(([k])=>h[k]),...(S.home.stash||[]),...((S.bag&&S.bag.items)||[])].forEach(it=>{const id=itTr(it);if(id&&!b.tr[id])b.tr[id]=1})}
// черта при находке и перенос старых вещей: эпическая вещь без черты получает черту своего вида — одну и навсегда (по зерну вещи, не случайно при каждом входе)
let trTold=0;
function trBorn(it,old){if(!it||it.r!==2||it.tr||it.oW||it.trX)return; /* trX — черту сняли намеренно («Снять черту»): родная при загрузке не возвращается */const L=trList(trKind(it));if(!L.length)return;it.tr=L[(it.s||0)%L.length];it.trI=1;if(old)trTold=1}
/* ----- черты в бою (4г-1). Знак срабатывания — без слов: число урона цветом черты (правило 1 из forge-v2 §7); слова — один раз подсказкой ----- */
const TR_COL='#d9a6ff',TR_K={mya:.5,tya:4/3,tyaCd:5000,kolCd:6000,otvCd:3000,kro:.3,tihMs:3000,zasMs:2000,tvr:.1,tvrN:3,pch:3,iskMs:3000,otpCd:4000,putV:1.15,putT:.25,rubMs:4000,rubK:.5,rubHp:1/3,shg:1}; // числа пробные до шага 7
let trZar={m:null,n:0};
function trTip(id){const o=S.home;if(!o)return;o.trTip=o.trTip||{};if(o.trTip[id])return;o.trTip[id]=1;hint(Lt`Сработала черта «${trN(id)}». ${trT(id)}`,Lt`черта «${trN(id)}»`)}
// «Первый удар»: первый попавший удар по врагу — крит, один раз на врага
function trFirst(m){if(m.fst||m.dummy||!heroTr('per'))return false;m.fst=1;trTip('per');return true}
// «Зарубка»: четвёртый подряд попавший обычный удар по одному врагу — сквозь броню
function trZarOn(m){if(!heroTr('zar'))return false;if(trZar.m!==m)trZar={m,n:0};return trZar.n%4===3}
function trZarHit(m,s){if(!s.miss&&trZar.m===m)trZar.n++}
function trSide(i,k,id){const o=S.obj[i];if(!o||o.k!=='mon'||o.m.hp<=0||arShield(i))return;const s=strike(k,trN(id),o.m),t0=performance.now()+70;
  FX.push({k:'mhit',o,t0,miss:!!s.miss,cr:!!s.cr},{k:'mtxt',o,t:s.miss?Lx('уклон'):s.pop[0],col:TR_COL,t0});if(o.m.hp<=0)mfWin(i);else mfAggro(i)}
// после обычного попавшего удара: «Мясник», «Тяжёлая рука», «Колокол». wasSt — был ли враг оглушён до удара; возвращает id сработавшей черты
function trAfter(n,o,wasSt,wasWu,sideFn){const m=o.m,now=performance.now();let hit=null;if(m.hp<=0)return hit;
  if(m.bl&&heroTr('mya')){const X=n%W,Y=(n/W)|0;let any=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const q=(Y+dy)*W+X+dx,p=S.obj[q];if(X+dx<0||X+dx>=W||!p||p.k!=='mon'||S.seen[q]!==2)continue;(sideFn||trSide)(q,TR_K.mya,'mya');any=1}if(any){hit='mya';trTip('mya')}}
  if(wasWu&&heroTr('tya')&&!(m.tyaT>now)){m.tyaT=now+TR_K.tyaCd;m.wu=0;m.at=now+monCd(m)*1000;FX.push({k:'sburst',o,s:'steel',t0:now+40,R:Math.random()});hit='tya';trTip('tya')}
  if(wasSt&&heroTr('kol')&&!(m.kolT>now)&&!m.boss&&(STAND[m.id]||0)<.5){m.kolT=now+TR_K.kolCd;const moved=knockMon(n,o,1,1);hit='kol';trTip('kol');
    if(!moved&&knWall){const s=strike(1,trN('kol'),m),t0=now+120;FX.push({k:'mhit',o,t0,miss:!!s.miss,cr:!!s.cr},{k:'mtxt',o,t:s.miss?Lx('уклон'):s.pop[0],col:TR_COL,big:true,t0,up:.5})}}
  return hit}
// обычный удар оружием: до и после strike. Одни и те же две функции зовут бой на карте и бот (правило 17). sideFn — как бить соседа («Мясник»); по умолчанию — как в игре
function trPre(m){const z=trZarOn(m);if(z)m.crush=1;return{z,k:heroTr('tya')?TR_K.tya:1,st:m.stunT>performance.now(),wu:!!m.wu}}
function trPost(n,o,s,pre,sideFn){trZarHit(o.m,s);if(pre.z&&!s.miss){s.tr='zar';trTip('zar')}if(!s.miss){const t=trAfter(n,o,pre.st,pre.wu,sideFn);if(t)s.tr=s.tr||t}return s.tr||null}
/* ----- 4г-2: кинжал, лук, посох. Те же две функции зовут бой на карте и бот (правило 17) -----
   kind: 'amb' — удар кинжалом «врасплох»; 'bow' — обычный выстрел из лука; 'stf' — обычный выстрел посохом. unw — бот сам говорит, заметил ли враг героя */
let trTvr={c:-1,n:0},trQuietT=0;
// «Твёрдая рука»: во сколько раз короче пауза между выстрелами, пока герой стоит на той же клетке
const trTvrK=()=>trTvr.n&&trTvr.c===S.py*W+S.px&&isBow()&&heroTr('tvr')?1-TR_K.tvr*trTvr.n:1;
function trTvrTick(){trRubTick();if(trTvr.n&&trTvr.c!==S.py*W+S.px)trTvr.n=0} // шагнул — разгон пропал
function trPre2(m,n,kind,unw){if(!kind)return null;const p={kind};
  if(kind==='bow'){p.unw=unw!==undefined?unw:!m.agg&&!m.spotted&&!isChasing(n);if(heroTr('tvr')){const c=S.py*W+S.px,was=trTvr.c===c?trTvr.n:0;p.fast=was>0;trTvr={c,n:Math.min(TR_K.tvrN,was+1)}}}
  if(kind==='stf'){const c=H_().chg||0;p.full=c>=maxChg()-1e-6;p.last=c<2}
  return p}
function trSlow(o){slowMon(o.m,TR_K.iskMs);trTip('isk')}
function trPost2(n,o,s,p){if(!p||s.miss)return null;const m=o.m,now=performance.now();let hit=null;
  if(p.kind==='amb'){
    if(m.hp>0&&heroTr('kro')){const d=Math.max(2,Math.round(power()*TR_K.kro));if(m.bl){m.bl.left=Math.max(m.bl.left,3);m.bl.d=Math.max(m.bl.d,d)}else m.bl={left:3,d,next:now+1000};hit='kro'}
    if(m.hp<=0&&heroTr('tih')&&!m.boss&&!m.elite&&!m.legend){trQuietT=now+TR_K.tihMs;for(let i=0;i<W*H;i++){const q=S.obj[i];if(q&&q.k==='mon'&&!q.m.spotted)q.m.sus=0}
      FX.push({k:'tban',t:trN('tih'),col:TR_COL,t0:now+120});hit='tih'}}
  if(p.kind==='bow'){
    if(p.unw&&m.hp>0&&!m.boss&&heroTr('zas')){m.pinT=Math.max(m.pinT||0,now+TR_K.zasMs);const ch=CH().find(x=>x.n===n);if(ch)ch.w=Math.max(ch.w||0,TR_K.zasMs/1000);hit='zas'}
    else if(p.fast)hit='tvr'}
  if(p.kind==='stf'){
    if(p.full&&m.hp>0&&heroTr('pch')){burnMon(o,TR_K.pch,1);hit='pch'}
    if(p.last&&m.hp>0&&heroTr('isk')){slowMon(m,TR_K.iskMs);hit='isk'}}
  if(hit){s.tr=s.tr||hit;trTip(hit)}return hit}
/* ----- 4г-3: щит и броня. Общие для боя на карте и бота: блок считает dmgHero, крит — strike, чуткость — senseR ----- */
let trOtp=0,trOtpCd=0,trRubT=0;
// «Ответ»: удачный блок щитом (или удар, принятый в «Обороне») готовит крит следующему удару; не чаще раза в 4 сек.
function trBlock(){if(!heroTr('otp'))return false;const now=performance.now();if(now<trOtpCd)return false;trOtpCd=now+TR_K.otpCd;trOtp=1;return true}
function trOtpCrit(){if(!trOtp)return false;trOtp=0;trTip('otp');return true}
// «Путник»: вне боя — шаг быстрее, факел гаснет медленнее
const trPutV=()=>heroTr('put')&&!cmbNow()?TR_K.putV:1,trPutT=()=>heroTr('put')&&!cmbNow()&&Math.random()<TR_K.putT;
// «Последний рубеж»: здоровье ниже трети — 4 сек. урон по герою вдвое меньше; один раз на рубеже (S.rubU снимает enterFloor)
const trRubK=()=>performance.now()<trRubT?TR_K.rubK:1;
function trRubTick(){if(S.rubU||!inRaid()||S.surf)return;const h=H_();if(h.hp<=0||h.hp>=maxHp()*TR_K.rubHp||!heroTr('rub'))return;S.rubU=1;trRubT=performance.now()+TR_K.rubMs;
  FX.push({k:'tban',t:trN('rub'),col:TR_COL,t0:performance.now()},{k:'edge',t0:performance.now()});trTip('rub')}
function trTell(){if(!trTold||S.mode!=='home'||!$('#dlg').hidden)return;trTold=0;save();dialog(Lx('Кузнец'),`<p style="text-align:center">${Lx('«Присмотрелся я к твоим эпическим вещам. У каждой — своя черта. Загляни в карточку вещи».')}</p>`,[[Lx('Хорошо')]])}
function doTrait(key,id){const it=itemBy(key);if(!it||!canTrait(it)||!TRAITS[id]||TRAITS[id][0]!==trKind(it)||!TR_LIVE.has(id)||trSt(id)!==2||itTr(it)===id||!trFits(it))return;const c=trCost();if(!canPay(c))return;const o=S.home,m=mats(),old=JSON.parse(JSON.stringify(it));
  MATK.forEach(k=>m[k]-=(c.m[k]||0));o.gold-=c.g;setTrait(it,id);dLog('forge',{I:it.name,k:it.up||0,G:c.g});save();renderHome();hud();
  forgeAnim(old,'up',{ok:true,after:it,fx:'tr',txt:trN(id)},()=>{dialog(Lx('Готово'),`<canvas class="ic" id="icb" width="192" height="192" style="width:96px;height:96px;margin:0 auto 10px;box-shadow:0 0 28px #ffb34799;border-color:#ffb347"></canvas><p style="text-align:center">${Lt`${pick(SMITH_SAY)}<br>Черта «${trN(id)}» теперь на вещи <b>${itemName(it)}</b>.`}</p>`,[[Lx('Готово')]]);itemIcon($('#icb'),it);smithFx()})}
const REF_G=50,refG=()=>smG(REF_G);
const canReforge=it=>!!it&&!it.oW&&itProp(it)!=null;
const refOpts=it=>canReforge(it)?BK_K.filter(k=>bkSt(k)&&k!==itPK(it)&&(k!=='blk'||it.type==='s')):[]; // на что можно перековать: освоенное, подходящее вещи и не то, что уже есть
// имя для свойства k на этой вещи: одно из имён группы, своё у каждой вещи (по её зерну) — показ и работа дают одно и то же
const sfFor=(it,k)=>{const G=SUF.map((_,i)=>i).filter(i=>SUF[i][1]===k&&sufOk(it.type,i));return G[(it.s||0)%G.length]};
// перековка: свойство вещи меняется на k. Имя меняется только у редкой вещи; у эпической своё имя остаётся
function reforge(it,k){const old=SUF[it.sf][1],mul=[0,1,1.6,2][it.r],base=it.b0||it,i=sfFor(it,k);
  base[old]=Math.max(0,(base[old]||0)-SUFV(old,it.p??it.t??0,mul));if(!base[old])delete base[old];it.sf=i;
  base[k]=(base[k]||0)+SUFV(k,it.p??it.t??0,mul);if(k==='blk'||k==='flee')base[k]=Math.min(45,base[k]);
  if(it.b0){UPK.forEach(k=>{if(!it.b0[k])delete it[k]});applyUp(it)}
  if(it.r===1){it.name=baseNameRu(it)+' '+SUF[i][0];it.nr=it.name;locItem(it)}return pkN(k)}
const refOut=(it,k)=>{const c=JSON.parse(JSON.stringify(it));reforge(c,k);return c};
/* «Как у надетой» (концепция v3 §6): что кузнец может повторить на вещи из сделанного на надетой вещи того же места и вида.
   Одна функция считает подсказку в карточке, блок в кузнице и саму работу (правило 17). Ничего не делается само.
   Считается только освоенное и подходящее: свойство — если оно в Книге, заточка — не выше предела редкости. */
const POT_K=1.2; // подсказка в карточке — если после работы вещь сильнее надетой на 20%: рабочая гипотеза до баланса (шаг 7), не мерило качества находки
function repPlan(it){const h=H_();if(!it||it.oW)return null;const w=h[slotOf(it.type)];if(!w||w===it||w.oW||otherKind(it,w)||it.type!==w.type)return null;
  const c=JSON.parse(JSON.stringify(it)),cost={g:0,m:{}},steps={},add=x=>{cost.g+=x.g;for(const k in x.m)cost.m[k]=(cost.m[k]||0)+x.m[k]};
  const wt=itTr(w);if(wt&&!itTr(c)&&canTrait(c)&&trSt(wt)===2&&trFits(c)){setTrait(c,wt);add(trCost());steps.tr=wt}
  const wk=itPK(w);if(wk&&refOpts(c).includes(wk)){reforge(c,wk);add({g:refG(),m:{soul:1}});steps.sf=wk}
  const tu=Math.min(w.up||0,upCap(c));while((c.up||0)<tu){const x=upCost(c);if(!x)break;add(x);c.up=(c.up||0)+1;applyUp(c);steps.up=c.up}
  return !steps.sf&&!steps.up&&!steps.tr?null:{after:c,cost,steps,worn:w}}
const repTxt=P=>P.steps.tr?[Lt`Черта «${trN(P.steps.tr)}»`,P.steps.sf?Lt`свойство «${pkN(P.steps.sf)}»`:'',P.steps.up?Lt`заточка +${P.steps.up}`:''].filter(Boolean).join(' · '):P.steps.sf&&P.steps.up?Lt`Свойство «${pkN(P.steps.sf)}» и заточка до +${P.steps.up}`:P.steps.sf?Lt`Свойство «${pkN(P.steps.sf)}»`:Lt`При заточке до +${P.steps.up}`;
// главная характеристика героя с этой вещью — та же строка, что в таблице сравнения
function repStat(it,P){const two=canOff(it)&&!H_().shield?'shield':undefined,A=heroWith(it,two),B=heroWith(P.after,two);if(it.type==='w')return[Lx('Урон'),A.dmg.join('–'),B.dmg.join('–')];
  const N={arm:Lx('Броня'),hp:Lx('Здоровье'),blk:Lx('Блок'),flee:Lx('Побег')},k=['arm','blk','hp','flee'].find(q=>A[q]!==B[q]);return k?[N[k],A[k]+(k==='blk'||k==='flee'?'%':''),B[k]+(k==='blk'||k==='flee'?'%':'')]:null}
function potHint(it,key){if(!key||'sbg'.indexOf(key[0])<0)return'';const P=repPlan(it);if(!P||score(P.after)<score(P.worn)*POT_K)return'';const st=repStat(it,P);if(!st)return'';const camp=key[0]==='s'&&!inRaid();
  return`<${camp?'button data-pot="1"':'div'} class="kpot">${I('burst')}<span><b>${Lx('Можно улучшить в кузнице')}</b><em>${repTxt(P)}: ${st[0].toLowerCase()} ${st[2]}</em><small>${Lt`Стоимость: ${P.cost.g} золота`}${MATK.filter(k=>P.cost.m[k]).map(k=>matIc(k,P.cost.m[k])).join('')}</small></span>${camp?'<i>›</i>':''}</${camp?'button':'div'}>`}
function doRep(key){const it=itemBy(key),P=it&&repPlan(it);if(!P||!canPay(P.cost))return;const o=S.home,m=mats(),old=JSON.parse(JSON.stringify(it));MATK.forEach(k=>m[k]-=(P.cost.m[k]||0));o.gold-=P.cost.g;
  Object.keys(it).forEach(k=>{if(!(k in P.after))delete it[k]});Object.assign(it,P.after);dLog('forge',{I:it.name,k:it.up||0,G:P.cost.g});save();renderHome();hud();
  forgeAnim(old,'up',{ok:true,after:it},()=>{dialog(Lx('Готово'),`<canvas class="ic" id="icb" width="192" height="192" style="width:96px;height:96px;margin:0 auto 10px;box-shadow:0 0 28px #ffb34799;border-color:#ffb347"></canvas><p style="text-align:center">${Lt`${pick(SMITH_SAY)}<br>Теперь это <b>${itemName(it)}</b>.`}</p>`,[[Lx('Готово')]]);itemIcon($('#icb'),it);smithFx()})}
const SMITH_SAY=[Lx('Молот опускается, металл поёт.'),Lx('Искры гаснут на наковальне.'),Lx('Кузнец довольно хмыкает.')];
// починка надломленной вещи (правило поражения, 2026-12-14): ¼ цены целой вещи золотом (кратно 5, не меньше 5) + 1 материал её редкости
const REPM=['scale','moon','soul','heart'];
// починка (идея автора 2026-12-14): материал редкости вещи ×1; нет его — материал ступенью ниже ×2, двумя ×5, тремя ×15.
// Берётся ближайший, которого хватает; дороже материал не тратится (чтобы случайно не сжечь сердце на серую вещь)
const FIXX=[1,2,5,15];
const fixOpts=it=>{const t=Math.min(3,it.r||0);return FIXX.slice(0,t+1).map((n,d)=>[REPM[t-d],n])};
const fixCost=it=>{const w=Object.assign({},it);delete w.crk;const g=smG(Math.max(5,Math.round(itemVal(w)/4/5)*5)),m=mats(),op=fixOpts(it),[k,n]=op.find(([q,c])=>(m[q]||0)>=c)||op[0];return{g,m:{[k]:n}}};
// починка с откликом: трещины сходятся под молотом; done(ok) — после анимации (или сразу, если не хватило золота или материала)
function fixAnim(key,done){const it=itemBy(key),old=it&&it.crk?JSON.parse(JSON.stringify(it)):null,ok=fixItem(key);if(ok&&old)forgeAnim(old,'up',{ok:true,after:it,fx:'fix',txt:Lx('Починено')},()=>done&&done(true));else done&&done(false);return ok}
function fixItem(key){const it=itemBy(key);if(!it||!it.crk)return false;const c=fixCost(it);if(!canPay(c))return false;S.home.gold-=c.g;const m=mats();MATK.forEach(k=>m[k]-=(c.m[k]||0));delete it.crk;dLog('fix',{G:c.g});save();return true}
const salvagePreview=salvOut;
/* Усиление (шаг 4б, владелец 2026-12-22): любимая вещь получает силу вещи того же вида с более глубокого рубежа; та расходуется вместе с материалом
   редкости любимой вещи. Заточка, особые свойства, имя и летопись сохраняются. Обычные вещи не усиливаются. Не выше закреплённого рубежа
   (после сервера — чужая глубокая вещь). Список, цена, итог до нажатия и сам результат считаются одними функциями (правило 17). Числа пробные — до шага 7 */
const bstF=it=>itFl(it)||Math.max(1,itP(it)*2-1);          // у вещей без рубежа (куплены, «до летописи») — самый мелкий рубеж, где встречается такая сила
let BOOST_ON=false; // концепция v3 (владелец 2026-12-22): усиление выключено — оно вытесняло находки (forge-audit.md). Код сохранён; вернуться при проектировании поздней игры
const canBoost=it=>BOOST_ON&&!!it&&!it.oW&&(it.r||0)>=1;
const bstKind=(a,b)=>a.type===b.type&&(a.type!=='w'||(a.v||0)===(b.v||0)); // вид: меч к мечу (одно- или двуручный), доспех к доспеху, шлем к шлему…
// вещи со склада: ok — подходят (лучшая первой: сильнее, затем дешевле), weak — с рубежа глубже, но не сильнее, deep — глубже закреплённого рубежа
function bstSrc(it){const ok=[],weak=[],deep=[],hf=holdF();
  S.home.stash.forEach(x=>{if(!x||x.id===it.id||x.lk||x.oW||!bstKind(it,x)||bstF(x)<=bstF(it))return;
    if(itP(x)<=itP(it))weak.push(x);else if(bstF(x)>hf)deep.push(x);else ok.push(x)});
  ok.sort((a,b)=>itP(b)-itP(a)||(a.r||0)-(b.r||0)||(a.up||0)-(b.up||0)||itemVal(a)-itemVal(b));return{ok,weak,deep}}
// вещь после усиления (копия): основа каждой характеристики растёт так же, как росла бы у новой вещи той же редкости и с тем же свойством
function bstOut(it,src){const c=JSON.parse(JSON.stringify(it)),p1=itP(it),p2=itP(src),K=RAR[it.r||0].k,mul=[0,1,1.6,2][it.r||0],sk=it.sf!=null&&SUF[it.sf]?SUF[it.sf][1]:null,T=ITB[it.type]||{},base=c.b0||c;
  UPK.forEach(k=>{const v=base[k];if(!v)return;const g=q=>(T[k]?K*itb(it.type,k,q):0)+(sk===k?SUFV(k,q,mul):0),a=g(p1),b=g(p2);if(!a||b<=a)return;
    let n=Math.round(v*b/a);if(k==='blk'||k==='flee')n=Math.min(k==='blk'&&it.type==='s'?Math.round(50*SHK[itSk(it)]):45,n);base[k]=Math.max(v,n)});
  if(c.p0===undefined)c.p0=p1;c.p=p2;c.pf=bstF(src);if(c.b0)applyUp(c);return c}
// цена: материал редкости любимой вещи ×1 и золото — прирост цены вещи у торговца ×BST_K (кратно 5, не меньше 20).
// BST_K=1,25: даже с лучшим Горном (−15%) усилить и продать — в убыток
const BST_K=1.25;
function bstCost(it,src){const v=x=>{const w=Object.assign({},x);delete w.crk;return itemVal(w)};return{m:{[REPM[Math.min(3,it.r||0)]]:1},g:smG(Math.max(20,Math.round((v(bstOut(it,src))-v(it))*BST_K/5)*5))}}
function doBoost(key,sid,sure){const it=itemBy(key),o=S.home;if(!canBoost(it))return;const src=bstSrc(it).ok.find(x=>x.id===sid);if(!src)return;const c=bstCost(it,src);if(!canPay(c))return;
  if(!sure&&((src.r||0)>=2||src.up))return dialog(Lx('Усилить?'),Lt`<p style="text-align:center"><b style="color:${RAR[src.r||0].c}">${esc(src.name)}</b> — ценная вещь. Она будет уничтожена.</p>`,[[Lx('Усилить'),()=>doBoost(key,sid,1)],[Lx('Отмена')]]);
  const m=mats(),old=JSON.parse(JSON.stringify(it));MATK.forEach(k=>m[k]-=(c.m[k]||0));o.gold-=c.g;o.stash.splice(o.stash.indexOf(src),1);Object.assign(it,bstOut(it,src));
  const h=H_();h.hp=maxHp();save();renderHome();hud();
  forgeAnim(old,'up',{ok:true,after:it},()=>{dialog(Lt`Усиление: ${it.pf}-й рубеж`,`<canvas class="ic" id="icb" width="192" height="192" style="width:96px;height:96px;margin:0 auto 10px;box-shadow:0 0 28px #ffb34799;border-color:#ffb347"></canvas><p style="text-align:center">${Lt`${pick(SMITH_SAY)}<br>Теперь это <b>${itemName(it)}</b>.`}</p>`,[[Lx('Готово')]]);itemIcon($('#icb'),it);smithFx()})}
// «Разобрать хлам» убран (2026-12-20): ткань или кожа слабее лат по броне, но не хлам. Разбор — по одной вещи; общий «Разобрать выбранное» — в блоке «Кузница»
/* «Разобрать выбранное» (шаг 2, 2026-12-21): игрок сам отмечает вещи на складе — игра ничего не отмечает за него («Отметить серые» — тоже его нажатие).
   Надетое в список не попадает. Ценные (эпические, уникальные, заточенные, надломленные) перед разбором перечислены по имени. */
// доработанная вещь (поставленная черта, закалка, вставка) — ценная: в неё вложен редкий материал. Массовый разбор её не отмечает, перед разбором и продажей — названа
const itWorked=it=>!!it&&!!(itTm(it)||itIns(it)||(itTr(it)&&!it.trI)),itDear=it=>!!it&&((it.r||0)>=2||!!it.up||!!it.crk||itWorked(it));
const workedTxt=it=>[itTr(it)&&!it.trI?Lt`черта «${trN(itTr(it))}»`:'',itTm(it)?tmN(itTm(it)).toLowerCase():'',itIns(it)?Lt`вставка «${insN(itIns(it).id).toLowerCase()}»`:''].filter(Boolean).join(', ');
const WORK_LOSS=()=>Lx('Черты, закалки и вставки на них пропадут. Материалы за них не вернутся.');
/* правило 20: ценную вещь (эпическую, уникальную, заточенную, доработанную) торговец с одного нажатия не забирает — и в лавке, и из карточки вещи */
function sellAsk(it,go){if(!((it.r||0)>=2||it.up||itWorked(it)))return go();dialog(Lx('Продать?'),`<p style="text-align:center">${Lt`<b style="color:${RAR[it.r||0].c}">${esc(it.name)}</b> уйдёт торговцу за ${itemVal(it)} золота. Выкупить её будет нельзя.`}</p>`+(itWorked(it)?`<p class="hint" style="text-align:center;color:#ff9a8a">${Lt`Пропадёт: ${workedTxt(it)}. Материал не вернётся.`}</p>`:''),[[Lx('Продать'),go],[Lx('Отмена')]])}
let salSel=new Set();
const salList=()=>{const o=S.home,L=o.stash.filter(it=>it&&!it.lk&&salSel.has(it.id));salSel=new Set(L.map(it=>it.id));return L};
const salTot=L=>{const o={};L.forEach(it=>{const p=salvOut(it);for(const k in p)o[k]=(o[k]||0)+p[k]});return o};
const CRK_HALF=()=>Lx('Надломленная вещь при разборе даст вдвое меньше материалов.');
function salSum(L){const o=salTot(L);return MATK.filter(k=>o[k]).map(k=>`<span style="color:${MATN[k][1]}">${MATN[k][0].toLowerCase()} ${o[k]}</span>`).join(', ')||Lx('ничего')}
function salvageSel(){const o=S.home,L=salList();if(!L.length)return;const val=L.filter(itDear);
  const go=()=>{const got={},m=mats();let n=0;L.forEach(it=>{const i=o.stash.indexOf(it);if(i<0)return;o.stash.splice(i,1);n++;const g=salvage(it);for(const k in g)got[k]=(got[k]||0)+g[k]});
    MATK.forEach(k=>m[k]+=(got[k]||0));salSel.clear();dLog('salv',{n},{sum:'n'});save();renderHome();hud();forgeAnim(L[0],'salv',{got},()=>{floatHome(got);bkTell()})};
  dialog(Lx('Разобрать отмеченное?'),Lt`<p style="text-align:center">Вещей: ${L.length}. Вернуть их будет нельзя.</p><p style="text-align:center">Получишь: ${salSum(L)}</p>`
    +(bkNew(L).length?`<p style="text-align:center">${Lx('Изучишь')}: <b style="color:#8fd18f">${bkNewTxt(L)}</b></p>`:'')+(L.some(it=>it.crk)?`<p class="hint" style="text-align:center;color:#ff9a8a">${CRK_HALF()}</p>`:'')
    +(val.length?`<p class="hint" style="text-align:center;color:#ff9a8a">${Lx('Среди них ценные: ')}${val.map(it=>`<b style="color:${RAR[it.r||0].c}">${esc(it.name)}</b>`).join(', ')}</p>`:'')+(L.some(itWorked)?`<p class="hint" style="text-align:center;color:#ff9a8a">${WORK_LOSS()}</p>`:''),[[Lx('Разобрать'),go],[Lx('Отмена')]])}
/* Кузница (общий дизайн шага 2, владелец 2026-12-21 «Делай»): две вкладки внизу — «Улучшить» и «Разобрать» — вместо длинного списка.
   Шаг 4а (2026-12-22): заточка и разбор без бросков, операции «Улучшить» — раскрывающимися блоками (виден итог каждой), кузнец с репликой (08b-smith.js).
   «Ковать», Книга кузнеца, усиление и осознанная перековка — части 4б–4е */
let smT='u',smId=null,smF='all',smOpen=null,smOpId=null,smBs=null,smRf=null,smTr=null,smTm=null,smIns=null,smInsC=0,bkOp=null; // smRf — выбранное свойство для перековки; // smBs — выбранная расходуемая вещь для усиления // smOpen: раскрытый блок («»— все свёрнуты, null — выбрать самому)
const smKey=id=>{const o=S.home,h=H_();const k=SLOTS.find(([q])=>h[q]&&h[q].id===id);if(k)return'h:'+k[0];const i=o.stash.findIndex(it=>it&&it.id===id);return i<0?null:'s:'+i};
function goSmith(key,blk){const it=itemBy(key);tab='smith';smIn||smithEnter();smT='u';smId=it?it.id:null;if(blk){smOpId=smId;smOpen=blk}const e=$('#isheet');if(e)e.remove();renderHome();$('#home').scrollTop=0}
const costH=c=>{const m=mats();return MATK.filter(k=>c.m[k]).map(k=>`<span data-mt="${k}" class="${(m[k]||0)>=c.m[k]?'':'no'}">${matIc(k,c.m[k])}</span>`).join('')+`<span class="${S.home.gold>=c.g?'':'no'}"><span class="mic">${I('coin')}${c.g}</span></span>`};
const UPN=()=>({atk:Lx('Урон'),arm:Lx('Броня'),hp:Lx('Здоровье'),blk:Lx('Блок щитом'),flee:Lx('Побег')});
const fArt=(t,txt,cost,btn)=>`<div class="fact"><h4>${t}</h4>${txt}${cost||btn?`<div class="frow"><div class="fcost">${cost||''}</div>${btn||''}</div>`:''}</div>`;
function smithUp(){const o=S.home,h=H_(),eq=SLOTS.filter(([k])=>h[k]).map(([k])=>h[k]),st=o.stash.filter(Boolean).slice().sort((a,b)=>(b.r||0)-(a.r||0)||itFl(b)-itFl(a)),L=[...eq,...st];
  if(!L.length)return`<div class="empty">${Lx('Пока нечего улучшать.')}</div>`;
  if(!smId||!smKey(smId))smId=L[0].id;const key=smKey(smId),it=itemBy(key),worn=key[0]==='h',u=it.up||0,cap=upCap(it),c=upCost(it),r=RAR[it.r||0],f=itFl(it);
  const strip=`<div class="fstrip">${L.map(x=>{const k=smKey(x.id),xf=itFl(x);return`<button class="fst${x.id===smId?' on':''}" data-fsel="${x.id}"><canvas class="ic${rq(x)}${x.crk?' crk':''}" width="104" height="104" data-fi="${k}" style="border-color:${RAR[x.r||0].c}"></canvas>${k[0]==='h'?`<em>${Lx('надето')}</em>`:''}${x.lk?`<i class="tlk">${I('lock')}</i>`:''}<small>${xf?Lt`Р. ${xf}`:'&nbsp;'}</small></button>`}).join('')}</div>`;
  const sel=`<button class="fsel" data-fcard="${key}" aria-label="${Lx('Характеристики')}"><canvas class="ic${rq(it)}" width="128" height="128" data-fi="${key}" style="border-color:${r.c}"></canvas><div><b style="color:${r.c}">${itemName(it)}</b><small>${worn?Lx('надето · '):''}${f?Lt`${f}-й рубеж`+' · ':''}${Lt`заточка +${u} · максимум +${cap}`}</small><div class="pips">${Array.from({length:cap},(_,q)=>`<i${q<u?' class="f"':''}></i>`).join('')}</div></div><i class="fgo">›</i></button>`;
  // блоки: [ключ, заголовок, итог одной строкой, нехватка?, содержимое]
  const B=[],row=(c,btn)=>`<div class="frow"><div class="fcost">${costH(c)}</div>${btn}</div>`,lackP=lk=>lk?`<p class="warn">${lk}</p>`:'';let A='';
  if(it.crk){const fc=fixCost(it),lk=lackTxt(fc);B.push(['fix',Lx('Починка'),lk||Lx('Вернёт полные характеристики'),lk,`<p>${Lx('Характеристики надломленной вещи снижены на 30%. Починка восстановит их.')}</p><div class="kres">${UPK.filter(k=>it[k]).map(k=>`<p><span>${UPN()[k]}</span><b>${Math.round(it[k]*crkK(it))} → <em>${it[k]}</em></b></p>`).join('')}</div>`+lackP(lk)+row(fc,`<button class="main" data-fix="${key}"${lk?' disabled':''}>${Lx('Починить')}</button>`)])}
  if(canBoost(it)){const Q=bstSrc(it),N=UPN(),f0=bstF(it),keep=`<p class="kkeep">${Lx('Заточка, особые свойства, имя и летопись сохранятся.')}</p>`;
    if(Q.ok.length){const src=Q.ok.find(x=>x.id===smBs)||Q.ok[0],bc=bstCost(it,src),nx=bstOut(it,src),lk=lackTxt(bc),ks=UPK.filter(k=>it[k]&&nx[k]!==it[k]),sv=(o,k)=>Math.round(o[k]*crkK(it));
      const one=Lt`Рубеж ${f0} → ${nx.pf}`+(ks[0]?` · ${N[ks[0]]} ${sv(it,ks[0])} → ${sv(nx,ks[0])}`:'');
      B.push(['bst',Lx('Усиление'),lk||one,lk,`<div class="kres"><p><span>${Lx('Рубеж')}</span><b>${f0} → <em>${nx.pf}</em></b></p>${ks.map(k=>`<p><span>${N[k]}</span><b>${sv(it,k)} → <em>${sv(nx,k)}</em></b></p>`).join('')}</div>`+keep
        +`<div class="kuse"><canvas class="ic${rq(src)}${src.crk?' crk':''}" width="104" height="104" data-fi="${smKey(src.id)}" style="border-color:${RAR[src.r||0].c}"></canvas><span><small>${Lx('Расходуется:')}</small><b style="color:${RAR[src.r||0].c}">${itemName(src)}</b><small>${Lt`${bstF(src)}-й рубеж`}</small><small class="warn">${Lx('Эта вещь будет уничтожена.')}</small></span>${Q.ok.length>1?`<button data-fbsn="${src.id}">${Lx('Другая')}</button>`:''}</div>`
        +lackP(lk)+row(bc,`<button class="main" data-fbst="${key}" data-src="${src.id}"${lk?' disabled':''}>${Lx('Усилить')}</button>`)])}
    else{const need=Lt`Принеси ${itKind(it)} с рубежа глубже ${f0}-го`,d=Q.deep[0],w=Q.weak[0];
      B.push(['bst',Lx('Усиление'),need,need,`<p>${need}${LANG==='th'?' ':'. '}${Lx('Кузнец израсходует эту вещь, а твоя получит её силу.')}</p>`+keep
        +(d?`<p class="warn">${Lt`${itemName(d)} — с ${bstF(d)}-го рубежа. Усилить до него можно, когда вернёшься оттуда живым.`}</p>`:w?`<p class="warn">${Lt`${itemName(w)} — не сильнее этой вещи, не подойдёт.`}</p>`:'')])}}
  if(it.oW)A+=fArt(Lx('Оружие Ордена'),`<p>${Lx('Орден выдал его взамен потерянного. Точить и перековывать нельзя — только чинить.')}</p>`);
  else if(u>=cap)A+=fArt(Lt`Заточка +${cap} — предел`,`<p>${Lx('Сильнее эту вещь заточкой не сделать.')}</p>`);
  else{const nx=JSON.parse(JSON.stringify(it));nx.up=u+1;applyUp(nx);const N=UPN(),ch=UPK.filter(k=>it[k]).map(k=>`${N[k]} <b>${Math.round(it[k]*crkK(it))} → ${Math.round(nx[k]*crkK(it))}</b>`).join(' · '),lk=lackTxt(c),ore=c.m.ore&&(mats().ore||0)<c.m.ore;
    B.push(['up',Lt`Заточка +${u} → +${u+1}`,lk||ch,lk,`<p>${ch}</p>`+(ore?`<p>${Lt`Для +${u+1} нужна руда. Её добывают у Стражей с ${ORE_BOSS_F}-го рубежа.`}</p>`:'')+lackP(lk)+row(c,`<button class="main" data-fup="${key}"${lk?' disabled':''}>${Lx('Заточить')}</button>`)])}
  if(canReforge(it)){const rc={m:{soul:1},g:refG()},O=refOpts(it),N=UPN(),cur=pkN(itPK(it));
    if(O.length){if(!O.includes(smRf))smRf=O[0];const nx=refOut(it,smRf),lk=lackTxt(rc),ks=UPK.filter(k=>(it[k]||0)!==(nx[k]||0)),sv=(q,k)=>Math.round((q[k]||0)*crkK(it)),tx=Lt`Сейчас свойство «${cur}». Выбери новое:`;
      B.push(['ref',Lx('Перековка'),lk||Lt`Сменить свойство «${cur}»`,lk,`<p>${tx}</p><div class="kopt">${O.map(k=>`<button data-fropt="${k}" class="${k===smRf?'on':''}"><b>${N[k]}</b></button>`).join('')}</div>`
        +`<div class="kres">${ks.map(k=>`<p><span>${N[k]}</span><b>${sv(it,k)} → <em${sv(nx,k)<sv(it,k)?' class="dn"':''}>${sv(nx,k)}</em></b></p>`).join('')}</div>`+lackP(lk)+row(rc,`<button class="main" data-fref="${key}" data-i="${smRf}"${lk?' disabled':''}>${Lx('Перековать')}</button>`)])}
    else{const tx=Lx('Нет изученных свойств для этой вещи');B.push(['ref',Lx('Перековка'),tx,tx,`<p>${Lx('Кузнец даёт вещи свойство, которое он изучил. Чтобы изучить свойство, разбери вещь с ним.')}</p><div class="frow"><div class="fcost"></div><button data-smt="b">${Lx('Книга')}</button></div>`])}}
  if(canTrait(it)&&(trSee(),itTr(it)||trOpts(it).length)){const cur=itTr(it),O=trOpts(it),ok=O.filter(id=>trSt(id)===2),tc=trCost(),cap=plCap(it),
      plTx=plN,sub=cur?Lt`«${trN(cur)}»`+(it.trI?' · '+Lx('родная'):''):Lx('нет'),
      trO=cur&&!it.trI?`<div class="frow"><div class="fcost"></div><button data-ftroff="${key}">${Lx('Снять черту')}</button></div>`:'', /* снять можно только черту, поставленную кузнецом: родная мест не занимает */
      curH=`<div class="ktc"><small>${Lx('Текущая черта')}</small><p>${cur?tlk('tr:'+cur,trN(cur))+`<em>${it.trI?Lx('Родная')+' · ':''}${plTx(plUsed(it))}</em>`:`<span>${Lx('нет')}</span>`}</p></div>`;
    if(ok.length&&trFits(it)){if(!ok.includes(smTr))smTr=ok[0];const lk=lackTxt(tc),u0=plUsed(it),dup=trDup(it,smTr);
      B.push(['tr',Lx('Черта'),lk||sub,lk,curH+`<div class="ktc"><small>${Lx('Новая черта')}</small>${O.map(id=>trSt(id)===2?`<button class="ktr2${id===smTr?' on':''}" data-ftopt="${id}"><i class="rd"></i>${tlk('tr:'+id,trN(id))}<em>${plTx(TR_PL)}</em></button>`:`<div class="ktr2 no"><i class="rd"></i>${tlk('tr:'+id,trN(id))}<em>${Lx('Не изучена')}</em></div>`).join('')}</div>`
        +plBar(u0,tmUsed(it)+insUsed(it)+TR_PL,cap,TR_PL)
        +(cur?`<p class="warn">${tlk('w:swap:'+cur,I('warn')+Lx('Замена черты'),'w')}</p><p class="warn">${Lt`«${trN(cur)}» исчезнет с этой вещи.`}${trSt(cur)<2?' '+Lx('Кузнец её ещё не изучил.'):''}</p>`+(trSt(cur)<2?`<p>${Lx('Чтобы изучить черту, разбери предмет с ней.')}</p>`:''):'')+(dup?`<p class="note">${Lt`«${trN(smTr)}» уже есть на другой надетой вещи: ${dup.name}. Одинаковые черты не складываются.`}</p>`:'')
        +lackP(lk)+row(tc,`<button class="main" data-ftr="${key}" data-i="${smTr}"${lk?' disabled':''}>${cur?Lx('Заменить'):Lx('Установить')}</button>`)+trO])}
    else if(ok.length){const tx=Lx('Не хватает мест');B.push(['tr',Lx('Черта'),tx,tx,curH+`<p><b>${Lt`Черте нужно ${plTx(TR_PL)}, свободно ${cap-tmUsed(it)-insUsed(it)} из ${cap}.`}</b></p><p>${Lx('Сними закалку или вставку — и место освободится.')}</p>`+trO,1])}
    else{const tx=TR_NONE[trKind(it)];B.push(['tr',Lx('Черта'),cur?sub:tx,cur?'':tx,curH+`<p><b>${tx}</b></p><p>${Lx('Чтобы изучить черту, разбери предмет с ней.')}</p><div class="frow"><div class="fcost"></div><button data-smt="b">${Lx('Книга')}</button></div>`,1])}}
  if(canTemper(it)&&(itTm(it)||MATF.some(fmSeen))){const cur=itTm(it),sd=tmSide(it),L=tmList(it).filter(id=>id!==cur),ok=L.filter(id=>fmSeen(TEMPERS[id].mat)),cap=plCap(it),u0=plUsed(it),N=UPN();
    const pm=id=>`<div class="ktm"><p class="pl"><i>+</i>${tmTx(id,sd)[0]}</p><p class="mn"><i>−</i>${tmTx(id,sd)[1]}</p></div>`,off=cur?`<button data-ftmoff="${key}">${Lx('Снять закалку')}</button>`:'';
    const curH=`<div class="ktc"><small>${Lx('Текущая закалка')}</small><p>${cur?tlk('tm:'+cur+':'+sd,tmN(cur))+`<em>${plN(TM_PL)}</em>`:`<span>${Lx('нет')}</span>`}</p></div>`+(cur?pm(cur):'');
    if(!tmFits(it)){const tx=Lx('Не хватает мест');B.push(['tm',TM_T(),tx,tx,curH+`<p><b>${Lt`Закалке нужно ${plN(TM_PL)}, свободно ${cap-trUsed(it)-insUsed(it)} из ${cap}.`}</b></p><p>${Lx('Сними черту или вставку — и место освободится.')}</p>`,1])}
    else if(ok.length){if(!ok.includes(smTm))smTm=ok[0];const tc=tmCost(smTm),lk=lackTxt(tc),nx=JSON.parse(JSON.stringify(it));setTemper(nx,smTm);const ks=UPK.filter(k=>(it[k]||0)!==(nx[k]||0)),sv=(q,k)=>Math.round((q[k]||0)*crkK(it)),dupI=tmDup(it,smTm),pn=tmOther(it,x=>itTm(x)==='blood');
      B.push(['tm',TM_T(),lk||(cur?tmN(cur):Lx('нет')),lk,curH+`<div class="ktc"><small>${cur?Lx('Новая закалка'):Lx('Выбери закалку')}</small>${L.map(id=>ok.includes(id)?`<button class="ktr2${id===smTm?' on':''}" data-ftmopt="${id}"><i class="rd"></i>${tlk('tm:'+id+':'+sd,tmN(id))}<em data-mt="${TEMPERS[id].mat}">${matIc(TEMPERS[id].mat,mats()[TEMPERS[id].mat]||0)}</em></button>`:`<div class="ktr2 no"><i class="rd"></i>${tlk('tm:'+id+':'+sd,tmN(id))}<em>${Lx('Материал не найден')}</em></div>`).join('')}</div>`
        +pm(smTm)+(ks.length?`<div class="kres">${ks.map(k=>`<p><span>${N[k]}</span><b>${sv(it,k)} → <em${sv(nx,k)<sv(it,k)?' class="dn"':''}>${sv(nx,k)}</em></b></p>`).join('')}</div>`:'')
        +plBar(u0,trUsed(it)+insUsed(it)+TM_PL,cap,TM_PL)
        +(cur?`<p class="warn">${Lt`${tmN(cur)} исчезнет с этой вещи. Материал не вернётся.`}</p>`:'')
        +(dupI?`<p class="note">${Lt`Такая закалка уже есть на другой надетой вещи: ${dupI.name}. Плюс не сложится, а минус добавится.`}</p>`:'')
        +(smTm==='blood'&&pn>0?`<p class="note">${Lt`Вместе с другими вещами зелья будут лечить на ${Math.round((1-tmPotK(pn+1))*100)}% слабее.`}</p>`:'')
        +lackP(lk)+row(tc,`<button class="main" data-ftm="${key}" data-i="${smTm}"${lk?' disabled':''}>${cur?Lx('Заменить'):Lx('Закалить')}</button>`)+(off?`<div class="frow"><div class="fcost"></div>${off}</div>`:'')])}
    else B.push(['tm',TM_T(),cur?tmN(cur):Lx('нет'),'',curH+(L.length?`<div class="ktc"><small>${Lx('Другие закалки')}</small>${L.map(id=>`<div class="ktr2 no"><i class="rd"></i>${tlk('tm:'+id+':'+sd,tmN(id))}<em>${Lx('Материал не найден')}</em></div>`).join('')}</div>`:'')+(off?`<div class="frow"><div class="fcost"></div>${off}</div>`:''),1])}
  if(canInsert(it)&&(itIns(it)||MATF.some(fmSeen))){const cur=itIns(it),L=insList(it),ok=L.filter(fmSeen),cap=plCap(it),u0=plUsed(it),free=cap-trUsed(it)-tmUsed(it);
    const one=(id,c)=>`<div class="ktm"><p class="pl"><i>+</i><span>${insTxL(id,c)}</span></p></div>`,offRow=cur?`<div class="frow"><div class="fcost"></div><button data-finsoff="${key}">${Lx('Снять вставку')}</button></div>`:'';
    const curH=`<div class="ktc"><small>${Lx('Текущая вставка')}</small><p>${cur?tlk('mt:'+cur.id,insN(cur.id))+`<em>${plN(INS_PL)}</em>`:`<span>${Lx('нет')}</span>`}</p></div>`+(cur?one(cur.id,cur.c):'');
    const noMat=id=>`<div class="ktr2 no"><i class="rd"></i>${tlk('mt:'+id,insN(id))}<em>${Lx('Материал не найден')}</em></div>`;
    if(!insFits(it)){const tx=Lx('Не хватает мест');B.push(['ins',Lx('Вставка'),tx,tx,curH+`<p><b>${Lt`Вставке нужно ${plN(INS_PL)}, свободно ${free} из ${cap}.`}</b></p><p>${Lx('Сними черту или закалку — и место освободится.')}</p>`,1])}
    else if(ok.length){if(!ok.includes(smIns))smIns=ok[0];const same=c=>!!cur&&cur.id===smIns&&cur.c===c,can=c=>insFitC(it,smIns,c)&&!same(c);if(!can(smInsC))smInsC=can(0)?0:can(1)?1:-1;
      const sel=smInsC>=0,tc=insCost(smIns),lk=sel?lackTxt(tc):'',dup=sel&&insDup(it,smIns,smInsC);
      B.push(['ins',Lx('Вставка'),lk||(cur?insN(cur.id):Lx('нет')),lk,curH
        +`<div class="ktc"><small>${cur?Lx('Новая вставка'):Lx('Выбери материал')}</small>${L.map(id=>ok.includes(id)?`<button class="ktr2${id===smIns?' on':''}" data-finsopt="${id}"><i class="rd"></i>${tlk('mt:'+id,insN(id))}<em data-mt="${id}">${matIc(id,mats()[id]||0)}</em></button>`:noMat(id)).join('')}</div>`
        +`<div class="ktc"><small>${Lx('Выбери условие')}</small>${[0,1].map(c=>can(c)?`<button class="ktr2 kic${c===smInsC?' on':''}" data-finsc="${c}"><i class="rd"></i><span>${insTxL(smIns,c)}</span></button>`:`<div class="ktr2 kic no"><span>${insTxL(smIns,c)}<small>${same(c)?Lx('Уже стоит на этой вещи'):Lt`Не подходит: ${INS_NEED[insCk(smIns,c)]}`}</small></span></div>`).join('')}</div>`
        +plBar(u0,trUsed(it)+tmUsed(it)+INS_PL,cap,INS_PL)
        +(cur?`<p class="warn">${Lx('Прежняя вставка исчезнет с этой вещи. Материал не вернётся.')}</p>`:'')
        +(dup?`<p class="note">${Lt`Такая вставка уже есть на другой надетой вещи: ${dup.name}. Эффект не сложится.`}</p>`:'')
        
        +lackP(lk)+row(tc,`<button class="main" data-fins="${key}" data-i="${smIns}" data-c="${smInsC}"${lk||!sel?' disabled':''}>${cur?Lx('Заменить'):Lx('Вставить')}</button>`)+offRow])}
    else B.push(['ins',Lx('Вставка'),cur?insN(cur.id):Lx('нет'),'',curH+`<div class="ktc"><small>${Lx('Материалы для вставки')}</small>${L.map(noMat).join('')}</div>`+offRow,1])}
  if(!worn){const P=repPlan(it);if(P){const st=repStat(it,P),lk=lackTxt(P.cost),one=[P.steps.tr?Lt`черта «${trN(P.steps.tr)}»`:'',P.steps.sf?Lt`свойство «${pkN(P.steps.sf)}»`:'',P.steps.up?Lt`заточка +${P.steps.up}`:''].filter(Boolean).join(' · ');
    B.splice(B.findIndex(b=>b[0]==='fix')+1,0,['rep',Lx('Как у надетой'),lk||one,lk,`<p>${Lt`Кузнец сделает то же, что сделано на надетой вещи: ${one}.`}</p>`+(itTm(P.worn)||itIns(P.worn)?`<p class="note">${Lx('Закалку и вставку кузнец не повторяет: поставь их отдельно.')}</p>`:'')+(st?`<div class="kres"><p><span>${st[0]}</span><b>${st[1]} → <em>${st[2]}</em></b></p></div>`:'')+lackP(lk)+row(P.cost,`<button class="main" data-frep="${key}"${lk?' disabled':''}>${Lx('Повторить')}</button>`)])}}
  if(smOpId!==it.id||smOpen===null||(smOpen&&!B.some(b=>b[0]===smOpen))){smOpId=it.id;smOpen=B.length?(B.find(b=>b[0]==='fix')||B.find(b=>!b[3]&&!b[5])||B[0])[0]:''} // открыт самый нужный: починка, иначе первый доступный
  if(smOpen==='tm')delete S.home.tmNew; // блок «Закалка» открыт — отметка «новое» снята
  const acc=B.map(([id,t,sub,lk,body])=>{const on=smOpen===id;return`<div class="kacc${on?' open':''}"><button class="kh" data-facc="${id}"><span><b>${t}${id==='tm'&&S.home.tmNew?`<i class="knw">${Lx('Новое')}</i>`:''}</b>${on?'':`<small${lk?' class="warn"':''}>${sub}</small>`}</span><i class="chv"></i></button>${on?`<div class="kb">${body}</div>`:''}</div>`}).join('');
  return strip+sel+`<div id="smithMsg" class="smsg"></div>`+acc+A}
const plN=n=>n===1?Lt`${n} место`:n>=2&&n<=4?Lt`${n} места`:Lt`${n} мест`;
const plBar=(u0,u1,cap,add)=>{const k=u1-(add||0);return`<div class="kpl"><p><span>${Lx('Места для доработок')}</span><b>${u0}/${cap} → ${u1}/${cap}</b></p><div>${Array.from({length:cap},(_,q)=>`<i${q<k?' class="t"':q<u1?' class="n"':''}></i>`).join('')}</div><p class="kpll">${k>0?`<i class="t"></i>${Lx('занято')}`:''}<i class="n"></i>${Lx('добавится')}</p></div>`};
const MATG={scale:Lx('Не хватает окалины'),moon:Lx('Не хватает лунной стали'),soul:Lx('Не хватает пепла душ'),heart:Lx('Не хватает тлеющего сердца'),ore:Lx('Не хватает руды'),gold:Lx('Не хватает золота')};
// чего не хватает на работу: одно — словами, несколько — списком
function lackTxt(c){const m=mats(),L=MATK.filter(k=>(m[k]||0)<(c.m[k]||0));if(S.home.gold<c.g)L.push('gold');return!L.length?'':L.length===1?(MATG[L[0]]||Lx('Не хватает: ')+MATN[L[0]][0].toLowerCase()):Lx('Не хватает: ')+L.map(k=>k==='gold'?Lx('золото'):MATN[k][0].toLowerCase()).join(', ')}
/* нажатие на значок материала — название и где его взять (шаг 4а: новичок ещё не знает значков) */
const MATW={scale:Lx('разбор обычных вещей; иногда — с врагов и из ловушек.'),moon:Lx('разбор редких вещей; с 20-го рубежа иногда падает с врагов.'),soul:Lx('разбор эпических вещей.'),heart:Lx('разбор уникальных вещей.'),ore:Lx('Стражи с 25-го рубежа; иногда — сундуки глубже 30-го и разбор эпических вещей с глубины.')};
Object.keys(FM_OF).forEach(b=>Object.defineProperty(MATW,FM_OF[b],{get:()=>Lt`Стражи фронта «${BIOMES[b].name}» — один раз с каждого; сундуки и сильные враги там же с ${FM_F}-го рубежа.`}));
/* Единый компонент подсказок (владелец 2026-12-22). Название механики — золотой текст с пунктиром: <span class="tlk" data-tip="вид:ключ">.
   Нажатие открывает карточку поверх экрана: ничего не сдвигает, ничего не выбирает и не покупает; закрывается нажатием мимо или крестиком.
   Тексты берутся из данных игры (правило 17): tr — TRAITS, mt — MATN/MATW, w — предупреждения. Новые виды добавляются сюда же. */
function tipData(key){const[t,id,x]=key.split(':');
  if(t==='mt'&&MATN[id]){const d=MATN[id][2];return{h:matIc(id,'')+MATN[id][0],L:[d[0].toUpperCase()+d.slice(1)+'.',Lx('Где взять: ')+MATW[id]]}}
  if(t==='tm'&&TEMPERS[id]){const T=tmTx(id,x),k=TEMPERS[id].mat;return{h:tmN(id),L:['+ '+T[0],'− '+T[1],...((id==='ash'||id==='moon')&&x!=='a'?[Lx('Считаются попадания обычной атакой. Промахи и приёмы не в счёт.')]:id==='blood'&&x!=='a'?[Lx('Считаются криты обычной атаки, не приёмов.')]:[]),Lt`Материал: ${MATN[k][0]}.`+' '+Lx('Где взять: ')+MATW[k]]}}
  if(t==='tr'&&TRAITS[id])return{h:trN(id),L:[trT(id),trSt(id)===2?Lx('Изучена: кузнец ставит её на вещи того же вида.'):Lx('Не изучена.')+' '+TR_SALV[TRAITS[id][0]]+'.']};
  if(t==='st'&&ST_TIP[id]){const n=STV[id].n;return{h:n[0].toUpperCase()+n.slice(1),L:ST_TIP[id]}}
  if(t==='w'&&id==='swap'&&TRAITS[x])return{h:Lx('Замена черты'),w:1,L:[Lx('На вещи может быть только одна черта. Новая встанет на место старой.'),trSt(x)===2?Lt`«${trN(x)}» кузнец уже изучил и сможет поставить снова — за плату, она займёт ${TR_PL} места.`:Lt`«${trN(x)}» кузнец ещё не изучил и вернуть её не сможет. Чтобы изучить черту, разбери предмет с ней.`]};
  return null}
function tipShow(key){const e=$('#matTip'),d=e&&tipData(key);if(!d)return;if(!e.hidden&&e.dataset.k===key)return tipOff();e.dataset.k=key;e.hidden=false;e.classList.toggle('w',!!d.w);
  setH(e,`<i class="tipx" aria-label="${Lx('Закрыть')}">×</i><b>${d.h}</b>${d.L.map(x=>`<span>${x}</span>`).join('')}`);matIcons(e)}
function tipOff(){const e=$('#matTip');if(e&&!e.hidden){e.hidden=true;e.dataset.k=''}}
const tlk=(key,txt,cls)=>`<span class="tlk${cls?' '+cls:''}" data-tip="${key}" role="button">${txt}</span>`;
const matTip=k=>tipShow('mt:'+k),matTipOff=tipOff;
function doUp(key){const it=itemBy(key);if(!it||it.oW)return;const o=S.home,m=mats(),u=it.up||0,c=upCost(it);if(!c||u>=upCap(it)||!canPay(c))return;
  MATK.forEach(k=>m[k]-=(c.m[k]||0));o.gold-=c.g;const old=JSON.parse(JSON.stringify(it));
  it.up=u+1;applyUp(it);dLog('forge',{I:it.name,k:it.up,G:c.g});const h=H_();h.hp=maxHp();save();renderHome();hud();
  forgeAnim(old,'up',{ok:true,after:it},()=>{dialog(Lt`Заточка +${it.up}`,`<canvas class="ic" id="icb" width="192" height="192" style="width:96px;height:96px;margin:0 auto 10px;box-shadow:0 0 28px #ffb34799;border-color:#ffb347"></canvas><p style="text-align:center">${Lt`${pick(SMITH_SAY)}<br>Теперь это <b>${itemName(it)}</b>.`}</p>`,[[Lx('Готово')]]);itemIcon($('#icb'),it);smithFx()})}
function doRef(key,i){const it=itemBy(key),o=S.home,m=mats(),g=refG();if(!it||!refOpts(it).includes(i)||(m.soul||0)<1||o.gold<g)return;m.soul--;o.gold-=g;const old=JSON.parse(JSON.stringify(it)),nm=reforge(it,i);save();renderHome();hud();forgeAnim(old,'up',{ok:true,after:it,fx:'ref',txt:'«'+nm+'»'},()=>dialog(Lx('Перековка'),Lt`<p style="text-align:center">Новое свойство — «${nm}». ${itemTxt(it)}.</p>`,[[Lx('Хорошо')]]))}
// «Разобрать»: плитки по 4 в ряд, отметка — нажатием, «подержи» — карточка; итог и кнопка — внизу, над вкладками
const SMF=[['all',Lx('Все')],['0',Lx('Обычные')],['1',Lx('Редкие')],['2',Lx('Эпич.')],['3',Lx('Уник.')]];
function smithSal(){const o=S.home,all=o.stash.map((it,i)=>[it,i]).filter(([it])=>it),cnt=r=>all.filter(([it])=>String(it.r||0)===r).length;
  if(smF!=='all'&&!cnt(smF))smF='all';
  if(!all.length)return`<div class="empty">${Lx('Склад пуст.')}</div>`;
  const L=all.filter(([it])=>smF==='all'||String(it.r||0)===smF).sort((a,b)=>(b[0].r||0)-(a[0].r||0)||((b[0].org&&b[0].org.f)||0)-((a[0].org&&a[0].org.f)||0));
  return`<div class="fchips">${SMF.filter(([k])=>k==='all'||cnt(k)).map(([k,n])=>`<button data-smf="${k}" class="${smF===k?'on':''}">${n} ${k==='all'?all.length:cnt(k)}</button>`).join('')}</div>`
    +`<div class="salbar"><button data-salall="1">${Lx('Все обычные')}</button><button data-salclr="1"${salList().length?'':' disabled'}>${Lx('Снять отметки')}</button></div>`
    +`<div class="fgrid">${L.map(([it,i])=>{const on=salSel.has(it.id),f=itFl(it),hr=(it.hs||{}).r;return`<button class="ftl${on?' on':''}${it.lk?' lk':''}" data-salt="${it.id}" data-si="${i}"><canvas class="ic${rq(it)}${it.crk?' crk':''}" width="128" height="128" data-fi="s:${i}" style="border-color:${RAR[it.r||0].c}"></canvas>${on?'<i class="ck">✓</i>':''}${it.lk?`<i class="tlk">${I('lock')}</i>`:''}${hr>=5?`<i class="ths">${Lt`${hr} выл.`}</i>`:''}<small>${f?Lt`Р. ${f}`:'&nbsp;'}</small></button>`}).join('')}</div>`
    +`<p class="hint fhint">${Lx('Нажми — отметить. Подержи — рассмотреть. Вещи под замком не отмечаются.')}</p><div id="smithMsg" class="smsg"></div>`}
function smithBar(){const L=salList(),n=L.length,g=L.reduce((a,it)=>a+itemVal(it),0);
  return`<div class="fsb">${L.some(it=>it.crk)?`<p class="fwarn">${CRK_HALF()}</p>`:''}<div class="fsl"><span><small>${Lx('Отмечено')}</small><b>${n}</b></span><span><small>${Lx('Получишь')}</small><b>${n?salSumI(L):'—'}</b></span><span><small>${Lx('Продажа')}</small><b>${n?Lt`${g} зол.`:'—'}</b></span></div>${bkNew(L).length?`<p class="flearn"><small>${Lx('Изучишь')}</small><b>${bkNewTxt(L)}</b></p>`:''}<button class="main salgo" data-salgo="1"${n?'':' disabled'}>${n?Lt`Разобрать ${n}`:Lx('Отметь вещи для разбора')}</button></div>`}
function salSumI(L){const o=salTot(L);return MATK.filter(k=>o[k]).map(k=>matIc(k,'×'+o[k])).join('')||Lx('ничего')}
function smithBook(){trSee();const n=BK_K.filter(bkSt).length,K=TR_KINDS().filter(k=>trList(k[0]).length),all=K.flatMap(k=>trList(k[0])),tn=all.filter(id=>trSt(id)===2).length;
  if(bkOp===null)bkOp='sf';
  const sf=`<div class="kbl">${BK_K.map(k=>bkSt(k)?`<p class="ok"><b>${pkN(k)}</b><em>${I('check')}${Lx('Изучено')}</em></p>`:`<p><b>${pkN(k)}</b><em>${Lx('Не изучено')}</em><small>${k==='blk'?Lx('Разбери щит с этим свойством'):Lx('Разбери вещь с этим свойством')}</small></p>`).join('')}</div><p>${Lx('Изученное свойство кузнец даёт другой вещи при перековке.')}</p>`;
  const tr=K.map(([kind,name,ty,v],gi)=>{const L=trList(kind),seen=L.filter(id=>trSt(id)>0),un=L.length-seen.length;
    return`<h5 class="kbg"><canvas width="88" height="88" data-bkg="${ty}:${v}"></canvas>${name}</h5><div class="kbl">${seen.map(id=>trSt(id)===2?`<p class="ok"><b>${trN(id)}</b><em>${I('check')}${Lx('Изучена')}</em><span class="tx">${trT(id)}</span></p>`:`<p><b>${trN(id)}</b><em>${Lx('Не изучена')}</em><span class="tx">${trT(id)}</span><small>${TR_SALV[kind]}</small></p>`).join('')}${un?`<p class="un"><b>${Lt`Не встречал: ${un}`}</b></p>`:''}</div>`}).join('')+`<p>${Lx('Изученную черту кузнец ставит на вещь того же вида. На вещи — одна черта.')}</p>`;
  const sec=(id,t,sub,body)=>`<div class="kacc kbs${bkOp===id?' open':''}"><button class="kh" data-bkop="${id}"><span><b>${t}</b><small>${sub}</small></span><i class="chv"></i></button>${bkOp===id?`<div class="kb">${body}</div>`:''}</div>`;
  if(!K.length)return`<div class="kbk"><h4>${Lx('Свойства')}</h4><small>${Lt`Изучено ${n} из ${BK_K.length}`}</small>${sf}</div>`; // пока в игре нет ни одной черты — прежняя страница
  return sec('sf',Lx('Свойства'),Lt`Изучено ${n} из ${BK_K.length}`,sf)+sec('tr',Lx('Черты'),Lt`Изучено ${tn} из ${all.length}`,tr)}
function smithHtml(){if(smT==='b')return smithBook()+`<div id="matTip" class="ktip" hidden></div>`;const m=mats();return(smT==='u'?smithHead():'')+`<div class="fmats">${matShown().map(k=>`<span data-mt="${k}" title="${MATN[k][0]}">${matIc(k,`<b style="color:${MATN[k][1]}">${m[k]||0}</b>`)}</span>`).join('')}</div><div id="matTip" class="ktip" hidden></div>`+(smT==='s'?smithSal():smithUp())}
function smithNav(){return`<div class="fbot">${smT==='s'&&S.home.stash.length?smithBar():''}<nav class="bnav ftabs">${[['u',Lx('Улучшить'),'burst'],['s',Lx('Разобрать'),'gem']].map(([k,n,i])=>`<button data-smt="${k}" class="${smT===k?'on':''}">${I(i)}<span>${n}</span></button>`).join('')}</nav></div>`}
function salvageDlg(i,back){const o=S.home,it=o.stash[i];if(!it||it.lk)return;const go=()=>{if(o.stash[i]!==it)return;o.stash.splice(i,1);dLog('salv',{n:1},{sum:'n'});const got=salvage(it),m=mats();MATK.forEach(k=>m[k]+=(got[k]||0));save();renderHome();hud();forgeAnim(it,'salv',{got},()=>{floatHome(got);back&&back();bkTell()})};
  if(itDear(it))dialog(Lx('Разобрать?'),Lt`<p style="text-align:center">${it.name.startsWith('«')?Lx('Вещь ')+itemName(it):Lx('Вещь «')+itemName(it)+'»'} будет разобрана на материалы. Вернуть её будет нельзя.</p>`+`<p style="text-align:center">${Lx('Получишь: ')}${salSum([it])}</p>`+(bkNew([it]).length?`<p style="text-align:center">${Lx('Изучишь')}: <b style="color:#8fd18f">${bkNewTxt([it])}</b></p>`:'')+(it.crk?'<p class="hint" style="text-align:center;color:#ff9a8a">'+CRK_HALF()+'</p>':'')+(itWorked(it)?`<p class="hint" style="text-align:center;color:#ff9a8a">${Lt`Пропадёт: ${workedTxt(it)}. Материал не вернётся.`}</p>`:''),[[Lx('Разобрать'),go],[Lx('Отмена'),back||null]]);else go()}
