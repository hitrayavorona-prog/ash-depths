// ядро без браузера: тот же сценарий → лента событий. Кадр «руки игрока» — 1/60 с, логика — 120 шагов в секунду
const C3=require(process.env.CORE||__dirname+'/../../../../../../src/js3dc/core.js'),POL=require('./pol.js'),rig=JSON.parse(require('fs').readFileSync(process.env.RIG||__dirname+'/rig.json','utf8'));
function run(NAME,SECS,o){o=o||{};if(NAME==='walls')o.cfg=Object.assign({immortalHero:true},o.cfg);const w=C3.create(Object.assign({rig},o)),pol=POL[NAME],m={},ev=[],tr=[];if(o.tk)w.tk=o.tk;let hpH=w.hero.hp,st='';const E=w.en[0];let hpE=E.hp;const fr=o.frame||1000/60;
 for(let i=0;i<SECS*1000/fr;i++){const a=pol({hx:w.hero.x,hy:w.hero.y,ex:E.x,ey:E.y,t:w.rt},i,m);w.in.mx=a.mx;w.in.my=a.my;if(a.press)C3.press(w);C3.advance(w,fr);const t=Math.round(w.rt);if(i%30===29)tr.push([+w.hero.x.toFixed(2),+w.hero.y.toFixed(2),+E.x.toFixed(2),+E.y.toFixed(2)]);
  if(E.st!==st){if(E.st==='wind'||E.st==='otv'&&st!=='ent')ev.push([t,'E:'+E.st+(E.k==='t'&&E.st==='otv'?'':'' )]);st=E.st}
  if(w.hero.hp<hpH){ev.push([t,'E>H',hpH-w.hero.hp]);hpH=w.hero.hp}if(E.hp<hpE){ev.push([t,'H>E',hpE-E.hp]);hpE=E.hp}if(w.over){ev.push([t,'over:'+w.over]);break}}
 return{tr,ev,hpH,hpE,c:{eh:E.c.hit,em:E.c.miss,hh:w.hero.c.hit},pos:[+w.hero.x.toFixed(2),+w.hero.y.toFixed(2)],w}}
module.exports={run,C3,rig};
if(require.main===module){const r=run(process.argv[2],+process.argv[3]);delete r.w;console.log(JSON.stringify(r))}
