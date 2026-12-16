// «Фермер долины»: потолок добычи за заход в Тихую долину — карта настоящая (genVale), добыча настоящая (beastDrop),
// звери перебиты ВСЕ (живой игрок оленей упускает — это верхняя граница). Сравнение с вылазкой бота: node tools/food-report.js
// Запуск: NODE_PATH=$(npm root -g) node tools/vale-farm.js [заходов]
const {chromium}=require('playwright'),path=require('path');(async()=>{const N=+(process.argv[2]||500);const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+path.resolve(__dirname,'../index.html')+'#test');await p.waitForTimeout(400);
const r=await p.evaluate(N=>{newRun();document.getElementById('title').hidden=true;const S=__ash.S(),o=S.home,out={};
  for(const best of[1,5,10,20,30]){o.best=best;let deer=0,boar=0,oil=0,scale=0,food=0,xp=0,hp=0;
    for(let i=0;i<N;i++){valeEnter();S.bag={gold:0,food:0,items:[]};for(const q of S.obj){if(!q||q.k!=='mon')continue;q.m.id==='deer'?deer++:boar++;xp+=q.m.xp;hp+=q.m.max;beastDrop(q.m)}
      oil+=S.bag.oil||0;scale+=(S.bag.mat||{}).scale||0;food+=S.bag.food;valeLeave();o.oil=0;o.food=0;if(o.mat)o.mat.scale=0}
    out['рекорд '+best]={оленей:(deer/N).toFixed(1),кабанов:(boar/N).toFixed(1),окалина:(scale/N).toFixed(2),масло:(oil/N).toFixed(2),пайки:(food/N).toFixed(2),опыт:(xp/N).toFixed(0),'здоровья зверей':(hp/N).toFixed(0)}}
  return out},N);console.table(r);await b.close()})();
