// С 2026-12-20 прогноз выхода, предел «1 подряд» и ¼ света по знакомой дороге — в самой игре; варианты dist/glow остались настройками бота.
// Пробы света (блок «Выход наверх и свет», 2026-12-20): варианты × три профиля новичка, игра не меняется — правки только в копии игры у бота (PATCH).
// Запуск: node tools/bot/light-probe.js [игр] [вылазок] [папка]; затем отчёт по файлам — tools/bot/report.js.
const {execFile}=require('child_process'),path=require('path'),os=require('os');
const G=process.argv[2]||'20',R=process.argv[3]||'30',DIR=process.argv[4]||os.tmpdir(),PAR=+(process.env.PAR||4);
const EXIT=["needOut||f<=3||f%5===0||Math.random()<.55","needOut||f<=3||f%5===0||(window.__exitRoll?window.__exitRoll(f):Math.random()<.55)"];
const OIL3=["const fl=Math.min(2,o.oil||0)","const fl=Math.min(3,o.oil||0)"],T80=["torch=60+fl*20","torch=80+fl*20"];
const V=[['0 как сейчас','',[]],['1 решает по расстоянию','dist',[]],['2 +отблеск выхода','dist,glow',[]],['3 +знакомые ½','dist,glow,vis=.5',[]],['4 +знакомые ¼','dist,glow,vis=.25',[]],
  ['5 +масло 3','dist,glow,vis=.5,oil=3',[OIL3]],['6 +«ниже выхода нет», 1 подряд','dist,glow,vis=.5,fore,lim=1',[]],['7 +«ниже выхода нет», 2 подряд','dist,glow,vis=.5,fore,lim=2',[]],
  ['8 +факел 80','dist,glow,vis=.5,fore,lim=1',[T80]]].filter(v=>!process.env.ONLY||process.env.ONLY.split(',').includes(v[0][0]));
const jobs=[];for(const[name,nl,pt]of V)for(const P of['careful','normal','curious'])jobs.push({name,P,nl,pt,out:path.join(DIR,`lp_${name[0]}_${P}.json`)});
let i=0,run=0;const next=()=>{while(run<PAR&&i<jobs.length){const j=jobs[i++];run++;
  const env=Object.assign({},process.env,{NOV:j.P,NL:j.nl,PATCH:JSON.stringify([...j.pt]),WPN:'sword',PACE:'calm',KITE:'1',CROWD:'1',FAST:'1',SEED:'7',OUT:j.out});
  execFile('node',[path.join(__dirname,'..','sim.js'),G,R,'nov'],{env,maxBuffer:1e8},e=>{run--;console.log((e?'ОШИБКА ':'готово ')+j.name+' · '+j.P);next()})}};
next();
