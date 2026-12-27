// три поединка подряд без восстановления здоровья, настоящий урон. node fight.js spam|kite|skill|block|auto [k=v…]
const {chromium}=require('playwright');const MODE=process.argv[2]||'spam',KV=process.argv.slice(3),DUELS=+(process.env.DUELS||3);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','m='+(MODE==='auto'?'a':'c'),'ih=0','ie=0','mr=0',...KV]);
 {const q=process.argv.slice(2).find(a=>/^v=/.test(a));if(q)await p.evaluate(v=>{window.__hv=v},+q.slice(2))}
 let hp=220;const rows=[];const tot={};
 for(let k=0;k<DUELS&&hp>0;k++){
  await p.evaluate(hp=>{fpDuStart();const S=__ash.S(),g=__ash.g3;S.hx=10.5;S.hy=12.4;S.px=10;S.py=12;S.hero.hp=hp;g.snap=1;g.elog=[];g.log=[];window.__ph=0;window.__hold=0;window.__a0=0;window.__sd=1;window.__st={};window.__n=0;window.__tp=0},hp);
  let res=null,steps=0;
  while(!res&&steps<2700){res=await p.evaluate(MODE=>{const g=__ash.g3,S=__ash.S();
    const tap=()=>document.querySelector('#fpGh').children[1].dispatchEvent(new MouseEvent('mousedown',{bubbles:true,cancelable:true}));
    for(let j=0;j<30;j++){const d=fpDuDbg();if(d.over)return{over:d.over,hp:S.hero.hp,st:__st,eh:d.c.eh,em:d.c.em,hh:d.c.hh,np:g.elog.filter(e=>e.bk==='p').length,nb:g.elog.filter(e=>e.bk==='n').length};
     const E=g.eRef,dx=d.x-S.hx,dy=d.y-S.hy,l=Math.hypot(dx,dy)||1,v=(window.__hv||1.8)*.033,now=performance.now(),atk=['ent','otv','wind'].includes(d.st);__st[d.st]=(__st[d.st]||0)+1;
     const go=(mx,my)=>{const x=S.hx+mx,y=S.hy+my;if(fpDuFree(x,y,.3)&&x>7.4&&x<13.6&&y>7.4&&y<13.6){S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);return 1}return 0},side=k=>go(-dy/l*v*k,dx/l*v*k),away=()=>go(-dx/l*v,-dy/l*v)||side(__sd)||(__sd=-__sd,0),to=s=>go(dx/l*s,dy/l*s),sw=()=>{try{if(fpSwing(now)){__hold=now+150;return 1}}catch(e){}return 0};
     let left=null;if(E){if(E.st==='wind')left=520-E.t;else if(E.st==='otv')left=520+90-E.t;else if(E.st==='ent')left=520+((E.ent[2]-1)*78+90)-E.t}
     if(now<__hold){}
     else if(MODE==='spam'||MODE==='auto'){if(l>1.35)to(Math.min(l-1.3,v));else if(MODE==='spam')sw()}
     else if(MODE==='kite'){if(__ph===0){if(l>1.35)to(Math.min(l-1.3,v));else if(sw()){__ph=1;window.__t1=now+150+500}}else{if(now<__t1)away();else __ph=0}}
     else if(MODE==='read'){if(atk){if(!__a0)__a0=now;if(now-__a0>=250){if(E.g3k==='t')side(__sd)||side(-__sd);else away()}}else{__a0=0;if(l>1.35)to(Math.min(l-1.3,v));else sw()}} /* читает атаку: от широкого удара — назад, от выпада — вбок */
     else if(MODE==='skill'){if(atk){if(!__a0)__a0=now;if(now-__a0>=250)away()}else{__a0=0;if(l>1.35)to(Math.min(l-1.3,v));else sw()}} /* увидел замах — через 0,25 с шаг назад; враг открыт — подошёл и ударил */
     else if(MODE==='block'){if(left!==null&&left<=280&&left>0&&now>__tp){__tp=now+900;tap()}if(l>1.35)to(Math.min(l-1.3,v));else if(!atk||left>400)sw()} /* тап по щиту за ≈0,28 с до касания клинка; в остальное время бьёт */
     g.step(33)}return null},MODE);steps+=30}
  if(!res){res=await p.evaluate(()=>{const d=fpDuDbg(),S=__ash.S(),g=__ash.g3;return{over:'time',hp:S.hero.hp,st:__st,eh:d.c.eh,em:d.c.em,hh:d.c.hh,np:0,nb:0}})}
  const all=Object.values(res.st).reduce((a,b)=>a+b,0)||1,sh=k=>Math.round(100*(res.st[k]||0)/all);
  rows.push(`  duel ${k+1}: ${res.over.padEnd(5)} hero HP ${String(hp).padStart(3)}→${String(Math.max(0,Math.round(res.hp))).padStart(3)} | ${(steps*.033).toFixed(0).padStart(3)} s | enemy hit ${res.eh} missed ${res.em} | hero landed ${res.hh} | blocks ${res.nb} perfect ${res.np} | enemy time: stagger ${sh('hurt')}% attack ${sh('ent')+sh('otv')+sh('wind')+sh('k')+sh('hit')+sh('miss')}% walk ${sh('walk')+sh('go')+sh('start')}% guard ${sh('guard')}%`);
  hp=Math.round(res.hp);if(res.over!=='won')break}
 console.log((MODE+' '+KV.join(' ')).padEnd(22)+'| '+(errs[0]||'ok')+'\n'+rows.join('\n'));await b.close()})();
