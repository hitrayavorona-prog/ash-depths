const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{newRun();const S=__ash.S();document.getElementById('title').hidden=true;startRaid();const out={};
  for(const F of[5,10,15,25,45,80]){S.floor=F;const N=40000,c=[0,0,0,0];let es=0,ew=0;for(let i=0;i<N;i++){const it=rollItem();c[it.r||0]++;if((it.r||0)>=2&&it.type==='w'){ew++;if((it.v||0)===0)es++}}
   out[F]={rar:c.map(x=>+(100*x/N).toFixed(1)),epicWeaponPct:+(100*ew/N).toFixed(2),epicSwordPct:+(100*es/N).toFixed(2),raidsPerEpicSword:Math.round(N/es/4)}}
  return out});
 console.log(JSON.stringify(r));await b.close()})();
