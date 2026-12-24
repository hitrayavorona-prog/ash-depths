// В бою ходьба не открывает окон: предметы — преграда для обоих, действие — коротким нажатием (владелец 2026-12-21).
// Запуск: node tests/objfight.js
require('child_process').execFileSync(process.execPath,[require('path').join(__dirname,'..','build.js')],{stdio:'inherit'});
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html')+'#test';
let fails=0;const ok=(c,name,extra)=>{console.log((c?'  ok  ':'  FAIL ')+name+(c||!extra?'':' → '+extra));if(!c)fails++};
const KEY={1:'ArrowRight','-1':'ArrowLeft'};
(async()=>{const b=await chromium.launch();
  const fresh=async()=>{const p=await b.newPage({viewport:{width:390,height:780}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
    await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(300);
    await p.evaluate(()=>{newRun();const S=__ash.S();S.home.mf=1;document.getElementById('title').hidden=true;window.__noAuto=1;startRaid()});return p};
  const done=async(p,name)=>{ok(!p.errs.length,name+': без ошибок JS',p.errs.join(' | '));await p.close()};
  // герой — в клетке рядом с целью (слева/справа), враг — сверху или снизу от героя; fight=1 — враг в погоне
  const setup=(p,o)=>p.evaluate(o=>{for(let tr=0;tr<20;tr++){const S=__ash.S(),[W]=__ash.WH();S.dun='crypt';enterFloor(o.f||3);S.obj.forEach((x,i)=>{if(x&&x.k==='mon'&&!x.m.boss)S.obj[i]=null});S.chasers=[];
    const free=i=>i>=0&&i<S.t.length&&!S.t[i]&&!S.obj[i]&&i!==S.ey*W+S.ex&&i!==S.oy*W+S.ox;let T=-1,h=-1,m=-1;
    const tryT=c=>{for(const d of[-1,1]){const q=c+d,q2=c+2*d,q3=c+3*d;if(!free(q)||!free(q2)||!free(q3))continue;for(const mm of[q-W,q+W])if(free(mm)){T=c;h=q;m=mm;return true}}return false};
    if(o.kind==='stairs'){tryT(S.ey*W+S.ex)}else if(o.kind==='exit'){tryT(S.oy*W+S.ox)}
    else{for(let c=W*2;c<S.t.length-W*2&&T<0;c++){if(!free(c)||!free(c-W)||!free(c+W))continue;if(tryT(c))S.obj[T]=o.kind==='lchest'?{k:'lchest',tier:1}:o.kind==='altar'?{k:'altar'}:o.kind==='mimic'?{k:'chest',mimic:true}:o.kind==='brazier'?{k:'brazier'}:{k:'chest'}}}
    if(T<0)continue;
    S.px=h%W;S.py=(h/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;for(const c of[T,h,m,h+(h-T),h+2*(h-T)]){S.seen[c]=2}reveal(S.px,S.py);S.seen[T]=2;
    if(o.fight){const e=mkMon(__ash.MON().find(x=>x.id==='skel'),1);e.min=e.max=1;S.obj[m]={k:'mon',m:e};S.seen[m]=2;mfAggro(m)}
    S.hero.hp=__ash.maxHp();return{T,h,m,dir:T-h}}return{err:'нет места'}},o);
  const st=p=>p.evaluate(()=>{const S=__ash.S(),[W]=__ash.WH();return{pos:S.py*W+S.px,dlg:document.getElementById('dlg').hidden?null:document.getElementById('dT').textContent,
    txt:__ash.FX().filter(f=>f.k==='txt').map(f=>f.t),ch:S.chasers.length,cmb:__ash.cmb()}});
  const push=async(p,dir,ms=900)=>{const k=KEY[dir];await p.keyboard.down(k);await p.waitForTimeout(ms);await p.keyboard.up(k)};
  const tap=async(p,n,hold=60)=>{await p.waitForTimeout(350);const[x,y]=await p.evaluate(n=>__ash.cellXY(n),n);await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(hold);await p.mouse.up()};
  const closeDlg=p=>p.evaluate(()=>{const b=[...document.querySelectorAll('#dK button')].pop();if(b)b.click();else document.getElementById('dlg').hidden=true});

  // 1. Лестница вниз в бою (2026-12-21: лестница — пол): прошёл по ней — окна нет, подсказка; нажатие на лестницу — окно спуска
  {const p=await fresh();const s=await setup(p,{kind:'stairs',fight:1});
    /* враг стоит на месте, ловушек нет: иначе он встаёт между героем и лестницей, и герой идёт в обход или не идёт вовсе (сбой 2026-12-24, был и на 24f) */
    if(!s.err)await p.evaluate(m=>{const S=__ash.S();S.obj.forEach((o,i)=>{if(o&&o.k==='trap')S.obj[i]=null});clearInterval(window.__hold);window.__hold=setInterval(()=>{for(const c of[...(S.chasers||[]),...(S.ret||[])])c.w=1e3},8)},s.m);
    if(s.err)ok(0,'лестница: '+s.err);else{await push(p,s.dir);const a=await st(p);
      ok(!a.dlg&&a.pos!==s.h,'бой у лестницы: ходьба не открывает окна, по лестнице можно пройти',JSON.stringify(a));
      ok(a.txt.includes('Нажми, чтобы спуститься'),'бой у лестницы: подсказка «Нажми, чтобы спуститься»',JSON.stringify(a.txt));
      await push(p,-s.dir,250);await push(p,s.dir,600);const a2=await st(p);ok(a2.txt.filter(t=>t==='Нажми, чтобы спуститься').length===1,'подсказка не чаще раза в 8 с',JSON.stringify(a2.txt));
      await tap(p,s.T);await p.waitForTimeout(900);const c=await st(p);ok(c.dlg&&/Спуск/.test(c.dlg)&&c.pos===s.T,'бой: нажатие на лестницу — герой на ней, окно спуска',JSON.stringify(c));
      await closeDlg(p);await p.waitForTimeout(200);await tap(p,s.T);await p.waitForTimeout(300);const d=await st(p);ok(d.dlg&&/Спуск/.test(d.dlg),'стоишь на лестнице: нажатие на неё — снова окно',JSON.stringify(d))}
    await done(p,'лестница в бою')}
  // 1б. Враг стоит в единственном проходе: надпись честная — «Враг загораживает путь», а не «путь не разведан» (владелец 2026-12-24)
  for(const foe of[1,0]){const p=await fresh();const s=await setup(p,{kind:'chest'});
    if(s.err)ok(0,'проход: '+s.err);else{const n=await p.evaluate(([s,foe])=>{const S=__ash.S(),[W]=__ash.WH(),d=s.h-s.T,L=[s.h,s.h+d,s.h+2*d];
        for(const c of L)for(const y of[-W,0,W])for(const x of[-1,0,1]){const q=c+x+y;if(!L.includes(q)){S.t[q]=1;S.obj[q]=null}S.seen[q]=2}
        S.obj.forEach((o,i)=>{if(o&&(o.k==='trap'||o.k==='mon'))S.obj[i]=null});for(const c of L)S.obj[c]=null;
        if(foe){const e=mkMon(__ash.MON().find(x=>x.id==='skel'),1);e.min=e.max=1;S.obj[s.h+d]={k:'mon',m:e};window.__hold=setInterval(()=>{for(const c of[...(S.chasers||[]),...(S.ret||[])])c.w=1e3},8)}
        document.getElementById('msg').textContent='';return s.h+2*d},[s,foe]);
      await tap(p,n);await p.waitForTimeout(foe?150:900);const m=await p.evaluate(()=>document.getElementById('msg').textContent),a=await st(p);
      ok(foe?/Враг загораживает путь/.test(m)&&a.pos!==n:a.pos===n&&!/загораживает/.test(m),foe?'враг в единственном проходе: надпись «Враг загораживает путь»':'тот же проход без врага: герой дошёл, надписи нет',m+' '+JSON.stringify(a))}
    await done(p,foe?'враг в проходе':'пустой проход')}
  // 2. Долгое удержание пальца на лестнице в бою — не нажатие
  {const p=await fresh();const s=await setup(p,{kind:'stairs',fight:1});
    if(!s.err){await tap(p,s.T,600);await p.waitForTimeout(900);const a=await st(p);ok(!a.dlg,'бой: удержание пальца на лестнице — не действие (окна нет)',JSON.stringify(a))}
    await done(p,'удержание')}
  // 3. Запертый сундук в бою: ходьба — преграда, без окна; нажатие — короткая надпись вместо окна
  {const p=await fresh();const s=await setup(p,{kind:'lchest',fight:1});
    await push(p,s.dir);const a=await st(p);ok(!a.dlg&&a.pos!==s.T,'бой: запертый сундук — преграда, окна нет',JSON.stringify(a));
    await tap(p,s.T);await p.waitForTimeout(900);const c=await st(p);ok(!c.dlg&&c.txt.includes('Сначала оторвись от погони'),'бой: нажатие на запертый сундук — «Сначала оторвись от погони», без окна',JSON.stringify(c));
    await done(p,'запертый сундук в бою')}
  // 4. Алтарь в бою: ходьба — без окна; нажатие — окно алтаря
  {const p=await fresh();const s=await setup(p,{kind:'altar',fight:1});
    await push(p,s.dir);const a=await st(p);ok(!a.dlg&&a.pos!==s.T,'бой: алтарь — преграда, окна нет',JSON.stringify(a));
    await tap(p,s.T);await p.waitForTimeout(900);const c=await st(p);ok(c.dlg&&/алтарь/i.test(c.dlg),'бой: нажатие на алтарь — окно алтаря',JSON.stringify(c));
    await done(p,'алтарь в бою')}
  // 5. Сундук в бою (владелец 2026-12-22): окна нет — ходьба открывает его, мимик просыпается
  for(const kind of['mimic','chest']){const p=await fresh();const s=await setup(p,{kind,fight:1});
    const before=await p.evaluate(T=>JSON.stringify(__ash.S().obj[T]),s.T);await push(p,s.dir);
    const r=await p.evaluate(T=>JSON.stringify(__ash.S().obj[T]),s.T),a=await st(p);
    const ro=JSON.parse(r||'null');ok(!a.dlg&&r!==before&&(kind==='mimic'?ro&&ro.k==='mon':!ro||ro.k!=='chest'),`бой: обычный сундук без окна — ходьба открывает его (${kind==='mimic'?'мимик просыпается':'сундук открыт'}), окна нет`,r+' '+JSON.stringify(a));
    await done(p,kind)}
  // 5б. Жаровня в бою: окна нет — ходьба зажигает факел (владелец 2026-12-22)
  {const p=await fresh();const s=await setup(p,{kind:'brazier',fight:1});await p.evaluate(()=>{__ash.S().torch=20});await push(p,s.dir);
    const r=await p.evaluate(T=>({o:__ash.S().obj[T],t:__ash.S().torch}),s.T),a=await st(p);
    ok(!a.dlg&&r.t>=50&&!(r.o&&r.o.k==='brazier'&&!r.o.used),'бой: жаровня — ходьба зажигает факел, окна нет',JSON.stringify(r)+' '+JSON.stringify(a));
    await done(p,'жаровня в бою')}
  // 6. «Хвост» боя: враг отстал — 3 с окна под ногами всё равно нет; потом — как обычно
  {const p=await fresh();const s=await setup(p,{kind:'lchest',fight:1});await push(p,s.dir,300);
    await p.evaluate(m=>{const S=__ash.S();S.obj[m]=null;S.chasers=[]},s.m);await push(p,s.dir,500);const a=await st(p);
    ok(a.dlg==='Запертый сундук'&&!a.cmb,'бой кончился, рядом врагов нет: окно сундука сразу, без 3 с',JSON.stringify(a));
    await done(p,'хвост боя')}
  // 6б. Хвост боя остаётся, если рядом виден другой враг
  {const p=await fresh();const s=await setup(p,{kind:'lchest',fight:1});await push(p,s.dir,300);
    const far=await p.evaluate(m=>{const S=__ash.S(),[W]=__ash.wh(),o=S.obj[m];let f=-1;for(let d=-4;d<=4&&f<0;d++)for(let e=-4;e<=4&&f<0;e++){const X=S.px+d,Y=S.py+e,n=Y*W+X;if(Math.max(Math.abs(d),Math.abs(e))>=3&&!S.t[n]&&!S.obj[n]){f=n}}if(f>=0){S.obj[f]=o;S.seen[f]=2}S.obj[m]=null;S.chasers=[];return f},s.m);
    await push(p,s.dir,500);const a=await st(p);
    ok(far>=0&&!a.dlg&&a.cmb,'бой кончился, но рядом виден враг: окно не открывается (хвост 3 с)',JSON.stringify(a)+' far='+far);
    await p.waitForTimeout(3200);await push(p,s.dir,600);const c=await st(p);ok(c.dlg==='Запертый сундук'&&!c.cmb,'через 3 с — окно как обычно',JSON.stringify(c));
    await done(p,'хвост боя рядом с врагом')}
  // 7. Вне боя: окно не повторяется, пока не отошёл на 2 клетки
  {const p=await fresh();const s=await setup(p,{kind:'lchest'});await p.waitForTimeout(3200);await push(p,s.dir,600);const a=await st(p);ok(a.dlg==='Запертый сундук','вне боя: запертый сундук — окно, как раньше',JSON.stringify(a));
    await closeDlg(p);await push(p,-s.dir,350);await push(p,s.dir,500);const c=await st(p);ok(!c.dlg,'вне боя: сошёл на клетку и вернулся — окно не повторяется',JSON.stringify(c));
    await push(p,-s.dir,1200);await push(p,s.dir,1400);const d=await st(p);ok(d.dlg==='Запертый сундук','вне боя: отошёл на 2 клетки и вернулся — окно снова',JSON.stringify(d));
    await done(p,'без повтора окна')}
  // 8. Круг Стража: в бою край — стена, окна нет; нажатие внутрь — окно; вне боя «Назад» не повторяется; погоня у круга не сбрасывается
  {const p=await fresh();const s=await p.evaluate(()=>{const S=__ash.S(),[W]=__ash.WH();const arIn=__ash.arIn;let out={err:'нет края'};
    for(let k=0;k<12&&out.err;k++){S.dun='crypt';enterFloor(5);S.obj.forEach((x,i)=>{if(x&&x.k==='mon'&&!x.m.boss)S.obj[i]=null});S.chasers=[];
      for(let c=0;c<S.t.length&&out.err;c++){if(S.t[c]||S.obj[c]||arIn(c))continue;for(const d of[-1,1]){const T=c-d;if(arIn(T)&&!S.obj[T]&&!S.t[c+d]&&!S.obj[c+d]&&!arIn(c+d)&&!S.t[c+2*d]&&!arIn(c+2*d)&&!S.t[c+3*d]&&!arIn(c+3*d)&&[c,c+d,c+2*d,c+3*d].every(q=>!S.obj[q]&&q!==S.ey*W+S.ex&&q!==S.oy*W+S.ox)){
        const mm=[c-W,c+W].find(q=>!S.t[q]&&!S.obj[q]&&!arIn(q));if(mm===undefined)continue;S.px=c%W;S.py=(c/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);for(const q of[T,c,mm,c+d,c+2*d,c+3*d])S.seen[q]=2;out={T,h:c,m:mm,dir:-d};break}}}}
    return out});
    if(s.err)ok(0,'круг: '+s.err);else{
      await p.waitForTimeout(3200);await push(p,s.dir,600);let a=await st(p);ok(a.dlg==='Круг пепла','вне боя: шаг в круг — вопрос, как раньше',JSON.stringify(a));
      await closeDlg(p);await push(p,s.dir,700);a=await st(p);ok(!a.dlg&&a.pos===s.h,'вне боя: после «Назад» край — стена, окно не повторяется',JSON.stringify(a));
      await push(p,-s.dir,1400);await push(p,s.dir,1600);a=await st(p);ok(a.dlg==='Круг пепла','отошёл от круга на 2 клетки — вопрос снова',JSON.stringify(a));await closeDlg(p);
      await p.evaluate(s=>{const S=__ash.S(),[W]=__ash.WH();S.px=s.h%W;S.py=(s.h/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;const e=mkMon(__ash.MON().find(x=>x.id==='skel'),1);e.min=e.max=1;S.obj[s.m]={k:'mon',m:e};S.seen[s.m]=2;mfAggro(s.m)},s);
      await p.waitForTimeout(3300);await push(p,s.dir,700);a=await st(p);ok(!a.dlg&&a.pos===s.h,'бой у круга: край — стена, окна нет',JSON.stringify(a));
      await tap(p,s.T);await p.waitForTimeout(900);a=await st(p);ok(a.dlg==='Круг пепла','бой у круга: нажатие внутрь круга — вопрос «Войти?»',JSON.stringify(a));
      // вошёл в круг — враг снаружи ждёт у стены, погоня не сбрасывается
      const r=await p.evaluate(()=>{const b=[...document.querySelectorAll('#dK button')].find(x=>x.textContent==='Войти');b.click();const S=__ash.S();for(let i=0;i<60;i++)chaseTick();return{arena:S.arena,ch:S.chasers.filter(c=>!S.obj[c.n].m.boss).length}});
      ok(r.arena&&r.ch===1,'в круге: чужой враг ждёт у стены, погоня не сброшена',JSON.stringify(r))}
    await done(p,'круг Стража')}
  // 9. Генерация: у круга Стража (до 3 шагов) — ни предметов, ни врагов; карманы у края — замер
  {const p=await fresh();const r=await p.evaluate(()=>{const S=__ash.S(),[W,HH]=__ash.WH();const arIn=__ash.arIn,N=W*HH;let bad=[],floors=0,pockets=0,edge=0,cut=0,all=0;
    for(let k=0;k<200;k++){S.dun=['crypt','forge','mire'][k%3];try{enterFloor(5*(1+k%8))}catch(e){continue}if(!arBoss())continue;floors++;
      const D=new Int16Array(N).fill(-1),q=[];for(let i=0;i<N;i++)if(arIn(i)){D[i]=0;q.push(i)}
      for(let j=0;j<q.length;j++){const c=q[j];if(D[c]>=3)continue;for(const d of[-1,1,-W,W]){const m=c+d;if(m<0||m>=N||S.t[m]||D[m]>=0)continue;D[m]=D[c]+1;q.push(m)}}
      for(let i=0;i<N;i++){const o=S.obj[i];if(o&&D[i]>0&&!(o.k==='mon'&&o.m.boss))bad.push(S.floor+':'+o.k)}
      for(let i=0;i<N;i++)if(D[i]===1){edge++;const open=[-1,1,-W,W].filter(d=>!S.t[i+d]&&!arIn(i+d)).length;if(open<=1)pockets++}}
    // лестница и выход наверх — тоже преграда в бою: режут ли они рубеж
    for(let k=0;k<120;k++){S.dun=['crypt','forge','mire'][k%3];enterFloor(1+k%24);all++;const P=S.py*W+S.px,g=S.t.map((v,i)=>v||i===S.ey*W+S.ex||i===S.oy*W+S.ox||(S.obj[i]&&{chest:1,lchest:1,altar:1,brazier:1,trap:1}[S.obj[i].k])?1:0);
      const d=bfs(g,P);let n=0,m=0;for(let i=0;i<N;i++)if(!g[i]){m++;if(d[i]>=0)n++}if(n<m)cut++}
    return{floors,bad:bad.slice(0,8),nbad:bad.length,edge,pockets,cut,all}});
    ok(r.floors>100&&r.nbad===0,`у круга Стража (до 3 шагов) пусто: ${r.floors} рубежей`,JSON.stringify(r));
    console.log(`  замер: тупиков у края круга ${r.pockets} из ${r.edge} клеток края; рубежей, где лестница/мебель режет проход, ${r.cut} из ${r.all}`);
    await done(p,'генерация у круга')}
  await b.close();console.log(fails?`\nПРОВАЛОВ: ${fails}`:'\nВсе проверки пройдены');process.exit(fails?1:0)})();
