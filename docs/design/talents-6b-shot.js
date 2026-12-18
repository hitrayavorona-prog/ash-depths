const {chromium}=require('playwright');const path=require('path');
const URL='file:///home/user/ash-depths/index.html#test',O=process.argv[2]||'/tmp/claude-0/s/447826742143/scratchpad/t6b';
(async()=>{const b=await chromium.launch();
for(const [nm,w,h,th] of [['i15',393,852],['se',375,667],['th',393,852,1]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:2});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(URL);await p.evaluate(th=>{localStorage.clear();localStorage.setItem('ashdelve_tut','{"qte":1,"lock":1}');if(th)localStorage.setItem('ashdepths_lang','th')},th);await p.reload();await p.waitForTimeout(500);
 const show=async(perks,offer,file,sel,rr)=>{await p.evaluate(([perks,offer,sel,rr])=>{const S=__ash.S();if(!S.hero)newRun();document.getElementById('title').hidden=true;
   const h=S.hero;h.lvl=30;h.perks=perks;h.perkPts=8-perks.length>0?2:1;h.offer=offer;h.rr=rr;delete h.perkBack;perkDialog(sel)},[perks,offer,sel,rr]);
  await p.waitForTimeout(1500);await p.screenshot({path:`${O}/${file}_${nm}.png`})};
 await show(['f_seal','f_coal','v_seal','t_stand'],['f_fan','t_anvil','v_reap'],'pick');
 await show(['f_seal','f_coal','f_fan','t_stand','s_dag'],['f_leg','s_seal','t_tough'],'leg',undefined,0);
 console.log(nm,errs.join(' | ')||'ok');await p.close()}
await b.close()})();
