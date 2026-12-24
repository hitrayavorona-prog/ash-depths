// Управление и факел (владелец 2026-12-21): скольжение по углу, сундуки/алтари без зажатия, автоатака не мешает ходьбе,
// факел и лечение по времени игры (вне боя, только пока лечишься или во тьме), трус у стены нападает.
// Запуск: node tests/ctlfix.js
require('child_process').execFileSync(process.execPath,[require('path').join(__dirname,'..','build.js')],{stdio:'inherit'});
const {chromium}=require('playwright');const path=require('path');
const URL='file://'+path.resolve(__dirname,'..','index.html')+'#test';
let fails=0;const ok=(c,name,extra)=>{console.log((c?'  ok  ':'  FAIL ')+name+(c||!extra?'':' → '+extra));if(!c)fails++};
const AK={'1,0':'ArrowRight','-1,0':'ArrowLeft','0,1':'ArrowDown','0,-1':'ArrowUp'};
(async()=>{const b=await chromium.launch();
  const fresh=async(noAuto=1)=>{const p=await b.newPage({viewport:{width:390,height:780}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
    await p.goto(URL);await p.evaluate(()=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1,"potcoach":1,"tktip":1,"ctlpick":1}')});await p.reload();await p.waitForTimeout(300);
    await p.evaluate(na=>{newRun();const S=__ash.S();S.home.mf=1;document.getElementById('title').hidden=true;window.__noAuto=na;startRaid()},noAuto);return p};
  const done=async(p,name)=>{ok(!p.errs.length,name+': без ошибок JS',p.errs.join(' | '));await p.close()};
  const hold=async(p,keys,ms)=>{for(const k of keys)await p.keyboard.down(k);await p.waitForTimeout(ms);for(const k of keys)await p.keyboard.up(k)};

  // 1. Угол: преграда по диагонали (стена, сундук, алтарь), соседние клетки свободны; жмём по диагонали — герой не застревает на углу
  {const p=await fresh();
    for(const kind of['wall','chest','altar'])for(const fight of[0,1])for(const[dx,dy]of[[1,1],[-1,1],[1,-1],[-1,-1]])for(let rep=0,go=1;go;){go=0;
      const r=await p.evaluate(([kind,fight,dx,dy])=>{for(let tr=0;tr<40;tr++){const S=__ash.S(),[W]=__ash.WH();S.dun='crypt';enterFloor(4);S.obj.forEach((x,i)=>{if(x&&x.k==='mon')S.obj[i]=null});S.chasers=[];
        const E=S.ey*W+S.ex,X=S.ox>=0?S.oy*W+S.ox:-1,fr=i=>i>W&&i<S.t.length-W&&!S.t[i]&&!S.obj[i]&&i!==E&&i!==X;let h=-1;
        for(let c=W*3+3;c<S.t.length-W*3-3;c++){const D=c+dx+dy*W;const ne=i=>!S.obj[i]&&i!==E&&i!==X; /* рядом с дорожкой нет чужих предметов и лестниц: их окно — не ошибка угла */
          if([c,c+dx,c+2*dx,c+dy*W,c+2*dy*W,c-dx,c-dy*W,D].every(fr)&&[c+3*dx,c+3*dy*W,c+2*dx+dy*W,c+dx+2*dy*W].every(ne)){h=c;break}}if(h<0)continue;
        const D=h+dx+dy*W;if(kind==='wall')S.t[D]=1;else S.obj[D]=kind==='altar'?{k:'altar'}:{k:'chest'};
        S.px=h%W;S.py=(h/W)|0;S.hx=S.px+.5+.12*dx;S.hy=S.py+.5+.12*dy;reveal(S.px,S.py);S.seen[D]=2;
        if(fight){let m=-1;for(const k of[2,3,4])for(const q of[h-k*dx,h-k*dy*W,h-k*dx-k*dy*W])if(m<0&&fr(q))m=q;if(m<0)continue;const e=mkMon(__ash.MON().find(x=>x.id==='skel'),4);e.hp=e.maxHp=99999;e.min=e.max=0;S.obj[m]={k:'mon',m:e};S.seen[m]=2;mfAggro(m);if(!__ash.cmb())continue}
        S.hero.hp=__ash.maxHp();window.__p0=[S.hx,S.hy];return 1}return 0},[kind,fight,dx,dy]);
      if(!r){ok(0,`угол ${kind}: нет места`);continue}
      await hold(p,[AK[dx+',0'],AK['0,'+dy]],700);
      const a=await p.evaluate(()=>{const S=__ash.S();const d=Math.hypot(S.hx-__p0[0],S.hy-__p0[1]);const dl=document.getElementById('dlg').hidden?null:document.getElementById('dT').textContent;document.getElementById('dlg').hidden=true;return{d:+d.toFixed(2),dl,cmb:__ash.cmb()}});
      if(fight&&!a.cmb&&++rep<6){go=1;continue} /* враг ушёл в темноту, бой кончился — это уже не «угол в бою»: ставим сцену заново */
      const ent=!fight&&kind!=='wall'&&a.dl;ok(a.d>=.9&&!a.dl||ent,`угол ${kind}${fight?' в бою':''} (${dx},${dy}): ${fight||kind==='wall'?'герой скользит дальше, окна нет':'скользит дальше или заходит на предмет (окно — обычное действие вне боя)'}`,JSON.stringify(a))}
    await done(p,'углы')}

  // 2. Сундук/алтарь прямо по пути, жмём наискось — герой обходит вдоль, а не прилипает
  {const p=await fresh();
    for(const kind of['chest','altar']){const r=await p.evaluate(kind=>{for(let tr=0;tr<40;tr++){const S=__ash.S(),[W]=__ash.WH();S.dun='crypt';enterFloor(4);S.obj.forEach((x,i)=>{if(x&&x.k==='mon')S.obj[i]=null});S.chasers=[];
        const E=S.ey*W+S.ex,fr=i=>!S.t[i]&&!S.obj[i]&&i!==E;let h=-1;for(let c=W*3+3;c<S.t.length-W*3;c++)if([c,c+W,c+1,c+2,c+W+1,c+W+2].every(fr)){h=c;break}if(h<0)continue;
        S.obj[h+W]=kind==='altar'?{k:'altar'}:{k:'chest'};S.seen[h+W]=2;S.px=h%W;S.py=(h/W)|0;S.hx=S.px+.5;S.hy=S.py+.7;reveal(S.px,S.py);window.__p0=[S.hx,S.hy];return 1}return 0},kind);
      if(!r){ok(0,kind+': нет места');continue}
      await hold(p,['ArrowDown','ArrowRight'],700);
      const a=await p.evaluate(()=>{const S=__ash.S();return{dx:+(S.hx-__p0[0]).toFixed(2),dl:document.getElementById('dlg').hidden?null:document.getElementById('dT').textContent}});
      ok(a.dx>=.9||a.dl,`${kind} под ногами, жмём вниз-вправо: герой уходит вправо вдоль него (или вне боя заходит на предмет — окно)`,JSON.stringify(a));await p.evaluate(()=>{document.getElementById('dlg').hidden=true})}
    await done(p,'сундук и алтарь')}

  // 3. Автоатака включена, враг вплотную: держим кнопку от врага и вбок — герой идёт, удары не держат на месте
  {const p=await fresh(0);
    for(const[dx,dy]of[[1,0],[0,1]]){const r=await p.evaluate(([dx,dy])=>{for(let tr=0;tr<40;tr++){const S=__ash.S(),[W]=__ash.WH();S.dun='crypt';enterFloor(3);S.obj.forEach((x,i)=>{if(x&&x.k==='mon')S.obj[i]=null});S.chasers=[];
        const E=S.ey*W+S.ex,fr=i=>!S.t[i]&&!S.obj[i]&&i!==E;let h=-1;for(let c=W*3+3;c<S.t.length-W*3-3;c++)if([c,c-1,c+dx+dy*W,c+2*(dx+dy*W),c+3*(dx+dy*W)].every(fr)){h=c;break}if(h<0)continue;
        const e=mkMon(__ash.MON().find(x=>x.id==='skel'),3);e.hp=e.maxHp=99999;e.min=e.max=0;S.obj[h-1]={k:'mon',m:e};S.seen[h-1]=2;mfAggro(h-1);
        S.px=h%W;S.py=(h/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);S.hero.hp=__ash.maxHp();window.__p0=[S.hx,S.hy];return 1}return 0},[dx,dy]);
      if(!r){ok(0,'автоатака: нет места');continue}
      await p.waitForTimeout(600);await hold(p,[AK[dx+','+dy]],1000);
      const a=await p.evaluate(()=>{const S=__ash.S();return{d:+Math.hypot(S.hx-__p0[0],S.hy-__p0[1]).toFixed(2),cmb:__ash.cmb()}});
      ok(a.d>=1.2,`автоатака, враг вплотную, держим ${dx?'вправо (от врага)':'вниз (вбок)'}: герой идёт`,JSON.stringify(a))}
    await done(p,'автоатака')}

  // 4. Факел и лечение по времени игры
  {const p=await fresh();
    const r=await p.evaluate(()=>{const S=__ash.S();S.dun='crypt';__ash.enterFloor(2);S.obj.forEach((x,i)=>{if(x&&x.k==='mon')S.obj[i]=null});S.chasers=[];
      const h=S.hero,mh=__ash.maxHp(),out={};const run=(sec,fps)=>{for(let i=0;i<sec*fps;i++)vitalTick(1000/fps)};
      for(const fps of[60,20]){S.torch=60;S.idl=0;h.hp=Math.round(mh/2);const h0=h.hp;run(60,fps);out['fps'+fps]=[60-S.torch,h.hp-h0]}
      S.torch=60;S.idl=0;h.hp=mh;run(60,30);out.full=60-S.torch;
      document.getElementById('dlg').hidden=false;S.torch=60;h.hp=Math.round(mh/2);const hp1=h.hp;run(30,30);out.paused=[60-S.torch,h.hp-hp1];document.getElementById('dlg').hidden=true;
      S.torch=0;S.idl=0;S.hzN=0;S.hzGap=0;h.hp=mh;run(120,30);out.dark=S.chasers.length;
      S.obj.forEach((x,i)=>{if(x&&x.k==='mon')S.obj[i]=null});S.chasers=[];
      const[W]=__ash.WH();let c=-1;for(let i=W*2;i<S.t.length;i++)if(!S.t[i]&&!S.obj[i]&&!S.t[i+1]&&!S.obj[i+1]){c=i;break}
      const e=mkMon(__ash.MON().find(x=>x.id==='skel'),2);e.hp=e.maxHp=99999;S.obj[c+W*3]=S.t[c+W*3]?null:{k:'mon',m:e};S.chasers=[{n:c+W*3}];
      S.torch=60;S.idl=0;h.hp=Math.round(mh/2);const hp2=h.hp;run(30,30);out.fight=[60-S.torch,h.hp-hp2];S.chasers=[];S.obj[c+W*3]=null;
      // «шаг — стоп — шаг»: 40 раз шаг в новую клетку и секунда стоя; лечение идёт
      S.px=c%W;S.py=(c/W)|0;S.torch=100;S.idl=0;h.hp=Math.round(mh/3);let st=0;const t0=S.torch;
      for(let k=0;k<40;k++){const x0=S.px;go(S.px+(k%2?-1:1),S.py);if(S.px!==x0)st++;run(1,30)}
      out.alt=[t0-S.torch,st];
      return out});
    ok(r.fps60[0]>=14&&r.fps60[0]<=15&&r.fps60[0]===r.fps20[0],'стоя и лечась 60 с: −14…15 огня (раз в 4 с) — одинаково на 60 и 20 кадрах',JSON.stringify(r));
    ok(r.fps60[1]===r.fps20[1]&&r.fps60[1]>0,'лечение за 60 с одинаково на 60 и 20 кадрах',JSON.stringify(r));
    ok(r.full===0,'полное здоровье при свете: стоять и думать — факел не горит',JSON.stringify(r));
    ok(r.paused[0]===0&&r.paused[1]===0,'окно открыто (пауза): ни огня, ни лечения',JSON.stringify(r));
    ok(r.dark>=1,'во тьме стоя 120 с: из темноты приходят твари',JSON.stringify(r));
    ok(r.fight[0]===0&&r.fight[1]===0,'в бою стоя: факел не горит, лечения нет (как раньше)',JSON.stringify(r));
    ok(r.alt[0]>=Math.ceil(r.alt[1]/4)+4,'«шаг — стоп — шаг» с лечением (туда-обратно по знакомой дороге, ¼ огня за шаг): время стоя всё равно тратит факел',JSON.stringify(r));
    // упираться в стену и водить внутри клетки, лечась: факел горит
    const w=await p.evaluate(()=>{const S=__ash.S(),[W]=__ash.WH();let c=-1;for(let i=W*2;i<S.t.length;i++)if(!S.t[i]&&!S.obj[i]&&S.t[i+1]){c=i;break}
      S.px=c%W;S.py=(c/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;S.torch=60;S.idl=0;S.hero.hp=Math.round(__ash.maxHp()/2);return c});
    await hold(p,['ArrowRight'],4500);
    const w2=await p.evaluate(c=>{const S=__ash.S(),[W]=__ash.WH();return{t:S.torch,pos:S.py*W+S.px===c}},w);
    ok(w2.pos&&w2.t<=59,'упираться в стену, лечась, 4,5 с: факел горит',JSON.stringify(w2));
    await done(p,'факел')}

  // 5. Трус, загнанный вплотную, нападает (временная правка до шага 6)
  {const p=await fresh();
    const r=await p.evaluate(()=>{for(let tr=0;tr<40;tr++){const S=__ash.S(),[W]=__ash.WH();S.dun='crypt';enterFloor(3);S.obj.forEach((x,i)=>{if(x&&x.k==='mon')S.obj[i]=null});S.chasers=[];
      const fr=i=>!S.t[i]&&!S.obj[i];let h=-1;for(let c=W*3+3;c<S.t.length-W*3;c++)if(fr(c)&&fr(c+1)){h=c;break}if(h<0)continue;
      const e=mkMon(__ash.MON().find(x=>x.id==='bat'),3);e.coward=true;e.spotted=1;e.hp=e.maxHp=99999;S.obj[h+1]={k:'mon',m:e};S.seen[h+1]=2;
      S.px=h%W;S.py=(h/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);return h+1}return -1});
    await p.waitForTimeout(2500);
    const a=await p.evaluate(n=>({ch:__ash.S().chasers.some(c=>c.n===n||c.m),cw:__ash.S().obj[n]&&__ash.S().obj[n].m.coward}),r);
    ok(r>=0&&a.ch&&a.cw===false,'трус вплотную: «загнан в угол и бросается на тебя»',JSON.stringify(a));
    await done(p,'трус')}

  // 6. «Качание» у дальнего края своей клетки (тестер 2026-12-21): враг подшагивает внутри своей клетки — уйти из досягаемости, не сменив клетку, нельзя
  {const p=await fresh();
    for(const id of['skel','golem']){let r;for(let k=0;k<3&&!(r&&r.tk>0);k++)/* герой мог честно уклониться от всех ударов подряд */r=await p.evaluate(id=>new Promise(res=>{const S=__ash.S(),[W]=__ash.WH();S.dun='crypt';enterFloor(7);S.obj.forEach((x,i)=>{if(x&&x.k==='mon')S.obj[i]=null});S.chasers=[];
      const fr=i=>!S.t[i]&&!S.obj[i];let h=-1;for(let c=W*3+3;c<S.t.length-W*3;c++)if(fr(c)&&fr(c-1)&&fr(c+1)){h=c;break}
      const e=mkMon(__ash.MON().find(x=>x.id===id),7);e.hp=e.maxHp=99999;e.coward=false;S.obj[h-1]={k:'mon',m:e};S.seen[h-1]=2;
      S.px=h%W;S.py=(h/W)|0;S.hx=S.px+.5;S.hy=S.py+.5;reveal(S.px,S.py);mfAggro(h-1);const H=S.hero;H.hp=__ash.maxHp();let tk=0,last=H.hp,t0=performance.now(),dmax=0;
      const iv=setInterval(()=>{const now=performance.now();if(H.hp<last)tk+=last-H.hp;if(H.hp<__ash.maxHp()*.5)H.hp=__ash.maxHp();last=H.hp;const n=S.obj.findIndex(o=>o&&o.m===e);if(n<0)return;
        const[x,y]=monPos(n);S.hx=Math.min(S.px+.99,x+1.49);S.hy=S.py+.5;if(now-t0>1500)dmax=Math.max(dmax,Math.hypot(x-S.hx,y-S.hy));
        if(now-t0>6000){clearInterval(iv);res({tk:Math.round(tk),d:+dmax.toFixed(2),pos:S.py*W+S.px===h})}},20)}),id);
      ok(r.pos&&r.tk>0&&r.d<=1.45,`«качание» у края клетки (${id}): враг подшагнул, герой в досягаемости, урон по герою идёт`,JSON.stringify(r))}
    await done(p,'качание')}

  await b.close();console.log(fails?`\nПРОВАЛОВ: ${fails}`:'\nВсё ok');process.exit(fails?1:0)})();
