/* «Живой новичок»: решения (часть 1 из 5). Владелец 2026-12-20.
   Решения получают только «вид» — то, что видит живой игрок (часть 3, зрение), и отвечают намерением («иди туда», «пей», «купи»).
   Исполняют намерения «руки» (часть 4), считает статистику «счётчик» (часть 5) — их здесь нет.
   Файл грузится в страницу отдельным скриптом: до состояния игры (S, монстры, карта) он не дотягивается — подсмотреть нельзя.
   Потом те же решения и профили можно подключить к настоящему герою на карте (арена, наёмник, показ в обучении) — со своими зрением и руками.

   Вид рубежа v: {f, best, hpF, potions, potMax, torch, bagFree, sealed,
     stairs:{n,d}|null, exit:{n,d,far}|null       — только если игрок их уже видел (d — по известной дороге, null — дороги ещё нет; far — по прямой);
     nextNoExit                                    — у лестницы сказано, что ниже выхода нет (если игра это показывает);
     things:[{n,d,k,label,boss}]                  — видимые предметы и враги (label — метка опасности 0–4: ничтожный…смертельный);
     frontier:[{n,d,unk}]}                        — край разведанного: куда можно шагнуть в туман (unk — сколько тьмы рядом).
   Вид лагеря c: {raid, gold, potions, potMax, food, oil, cracked:[{slot}]}.
   Итог вылазки r (то, что игрок видит на экране итогов): {fail, dead, f, best, dark, potions, boss, cracked}. */
function novBrain(P,rnd,O){
  rnd=rnd||Math.random;O=O||{}; // O.dist — решать «пора наверх» по расстоянию до выхода (если игрок его видит); O.oilMax — сколько фляг масла можно взять
  const exD=v=>v.exit?(v.exit.d!=null?v.exit.d:Math.round(v.exit.far*1.6)):null; // сколько идти до выхода: по известной дороге или на глаз
  const reserve=v=>{const d=O.dist?exD(v):null;return d==null?P.torchLeave+M.torch:d+6+P.torchLeave+M.torch}; // свет, ниже которого — домой
  const M={torch:0,pot:0,drink:0,bossPot:0,bossHp:0,greed:0,repair:0,oil:0,shy:0,lessons:[]}; // память: усвоенные уроки
  const gauss=()=>(rnd()+rnd()+rnd()-1.5)/.5;  // примерно нормальный разброс, ±1
  let thr=P.drink,forgot=false,fl=null;          // порог зелья в этом бою; «забыл» в этом бою; память рубежа
  const label=(key,see)=>{if(!(key in fl.lab))fl.lab[key]=rnd()<see;return fl.lab[key]}; // прочёл ли метку этого врага (решается один раз)
  const B={mem:M,profile:P,
    // ---- рубеж ----
    floorStart(f){fl={f,lab:{},late:rnd()<P.late,explore:rnd()<P.explore}},
    // следующий шаг на рубеже: {go:n} — к предмету/врагу; {explore:n} — в туман; {up:1} — пора наверх; {done:1} — рубеж закончен
    pick(v){
      if(v.hpF<P.leaveHp&&v.potions<=0&&!fl.late)return {up:1};
      if(v.torch<reserve(v))return {done:1};
      const ok=v.things.filter(t=>{
        if(t.boss||t.d>(fl.explore?99:P.reach))return false; // далёкое берёт, только если обходит рубеж
        if(t.k==='mon')return !(label(t.n,P.see)&&t.label>=P.avoid);
        if(t.k==='potion')return v.potions<v.potMax;
        if(t.k==='brazier')return v.torch<65;
        return true});
      const near=L=>L.reduce((a,b)=>!a||b.d<a.d?b:a,null),any=L=>L[Math.floor(rnd()*L.length)];
      const fr=!v.stairs||fl.explore&&v.torch>reserve(v)+25?v.frontier:[]; // в туман — пока не нашёл лестницу; обходит рубеж, только пока света с запасом
      if(fr.length&&rnd()<P.wander)return {explore:any(fr).n}; // отвлёкся — пошёл смотреть туда, где ещё не был
      const t=near(ok);if(t)return {go:t.n};
      const e=fr.reduce((a,b)=>!a||b.unk/(b.d+3)>a.unk/(a.d+3)?b:a,null);if(e)return {explore:e.n}; // туда, где темно и недалеко
      return {done:1}},
    // рубеж закончен: 'down' — вниз, 'up' — наверх, 'boss' — бой со Стражем
    next(v){
      const deeper=v.f<v.best+1+Math.max(0,P.greed+M.greed-(M.shy>0?2:0));
      // вниз — как раньше; если у лестницы сказано «ниже выхода нет» — нужен запас света (около рубежа) и сил
      const need=Math.max(P.torchLeave+M.torch,O.dist&&v.exit?reserve(v):0)+(v.nextNoExit?50:0); // видит выход и света едва хватает дойти — не спускается
      let fine=v.hpF>=P.leaveHp+.1+(v.nextNoExit?.2:0)&&(v.potions>=P.needPot+(v.nextNoExit?1:0)||v.hpF>=.8&&!v.nextNoExit)&&v.torch>=need;
      if(!fine&&fl.late)fine=v.hpF>=P.leaveHp*.6; // «ещё один рубеж» — решение уйти откладывает
      if(!deeper||!fine)return 'up';
      // первая вылазка, п.2 (допущение): совет «Крайне опасный рубеж» слушают — осторожный всегда, обычный в 70%, любопытный в 40%
      if(O.coach&&v.risk==='fbad'&&!v.sealed&&rnd()<(P.heed!=null?P.heed:({'осторожный':1,'обычный':.7,'любопытный':.4}[P.name]??.7))){M.heeded=(M.heeded||0)+1;return 'up'}
      if(!v.sealed)return 'down';
      const g=v.things.find(t=>t.boss),scary=g&&rnd()<P.bossSee&&g.label>=P.avoid;
      return v.hpF>=P.bossHp+M.bossHp&&v.potions>=P.bossPot+M.bossPot&&!scary?'boss':'up'},
    // ---- бой ----
    fightStart(){thr=Math.min(.8,Math.max(.1,P.drink+M.drink+gauss()*P.drinkSd));forgot=rnd()<P.forget*(M.coached?.5:1)},
    // первая вылазка, п.1 (допущение): обучение зелью — в первый раз «мало здоровья» (30%) пьёт точно; дальше забывает вдвое реже
    drink(hpF,pots){if(O.coach&&!M.coached&&hpF<=.3&&pots>0){M.coached=1;return true}return hpF<(forgot?thr/2:thr)},
    tech(){return rnd()<P.tech},
    // ---- лагерь: список желаний по порядку; руки покупают, пока хватает золота ----
    camp(c){
      const want=[],rep=M.repair||rnd()<P.repairP;
      if(rep)for(const x of c.cracked)want.push(['fix',x.slot]);
      want.push(['potion',Math.max(0,Math.min(c.potMax,P.potWant+M.pot)-c.potions)]);
      if(c.food<1&&rnd()<P.foodP)want.push(['food',1]);
      const oil=Math.max(M.oil,rnd()<P.oilP?1:0);if(oil>c.oil)want.push(['oil',oil-c.oil]); // масло: до 2 на вылазку
      return {wear:rnd()<P.wearP,sell:rnd()<P.sellP,want,loan:rnd()<P.loan,forge:c.raid>=P.forgeFrom}},
    // с каких Врат начать: gates — те, на которые хватает еды (после покупок); 1 — с первого рубежа
    gate(gates,best){const gs=gates.filter(g=>M.shy<=0||g<=best-3).sort((a,b)=>b-a),i=Math.min(gs.length-1,Math.max(0,-P.gate));return gs.length?gs[i]:1},
    // ---- уроки после вылазки ----
    learn(r,raid){
      if(M.shy>0)M.shy--;
      const L=(k,f)=>{if(rnd()<P.learn){f();M.lessons.push([raid,k])}};
      if(r.dark&&M.oil<(O.oilMax||2))L('свет',()=>{M.torch=Math.min(10,M.torch+5);M.oil++}); // погасший факел заметен и без поражения
      if(!r.fail)return;M.shy=2;
      if(r.potions<=0)L('зелья',()=>{M.pot=Math.min(3,M.pot+1);M.drink=Math.min(.15,M.drink+.05)});
      if(r.boss)L('Страж',()=>{M.bossPot=Math.min(3,M.bossPot+1);M.bossHp=Math.min(.2,M.bossHp+.1)});
      if(r.f>r.best+1)L('глубина',()=>{M.greed=Math.max(-P.greed,M.greed-1)});
      if(r.cracked)L('починка',()=>{M.repair=1})}};
  return B}
