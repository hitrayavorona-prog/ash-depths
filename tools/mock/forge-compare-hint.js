const {chromium}=require('playwright');
const lang=process.argv[2]||'ru',W=+(process.argv[3]||402),hint=process.argv[4]!=='0';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:W,height:800},deviceScaleFactor:2});
 await p.addInitScript(l=>localStorage.setItem('ashdepths_lang',l),lang);
 await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(500);
 const info=await p.evaluate((HINT)=>{newRun();const A=__ash,S=A.S(),o=S.home,h=S.hero;document.getElementById('title').hidden=true;
  let s=1;const R0=Math.random;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648};
  const mk=(r,p,f,u)=>{const it=A.makeItem('w',Math.min(6,p),r,0,p);delete it.nw;it.org={s:'raid',f,d:'crypt',t:Date.now(),n:3};if(u){it.b0={atk:it.atk};it.up=u;A.applyUp(it)}return it};
  const worn=mk(2,4,9,4),found=mk(2,6,13,0);Math.random=R0;
  h.weapon=worn;h.shield=null;o.stash=[found];o.gold=640;o.bd={crypt:13};renderHome();
  // расчёт «после кузницы»: та же заточка, что у надетой (в пределах редкости)
  const t=Object.assign({},found);t.b0={atk:found.atk};t.up=Math.min(worn.up,4);A.applyUp(t);
  o.stash=[t];itemCard('s:0');const aft=document.querySelector('#isheet table.cmp tr:nth-child(2) .cb').textContent;const cost=[1,2,3,4].reduce((q,u)=>q+[0,20,40,80,150][u],0);
  o.stash=[found];document.getElementById('isheet').remove();itemCard('s:0');
  if(HINT){const th=LANG==='th';const d=document.createElement('button');d.className='kpot';d.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4l6 6-3 3-6-6z"/><path d="M11 7L4 14l3 3 7-7"/><path d="M4 20l3-3"/></svg><span><b>'+(th?'ช่างตีเหล็กทำให้แกร่งขึ้นได้':'Кузнец сделает сильнее')+'</b><small>'+(th?'เสริมพลัง +4: ความเสียหาย '+aft+' · '+cost+' ทอง':'Заточка +4: урон '+aft+' · '+cost+' золота')+'</small></span><i>›</i>';
   const st=document.createElement('style');st.textContent='.kpot{display:flex;align-items:center;gap:10px;width:100%;margin:8px 0 2px;padding:9px 12px;background:#2a2114;border:1px solid #6b5326;border-radius:6px;color:#e8c46a;text-align:left;font:inherit}.kpot span{flex:1;display:flex;flex-direction:column;gap:2px}.kpot b{font-size:14px;color:#f0cf7a}.kpot small{font-size:12.5px;color:#d9cfbd}.kpot i{font-style:normal;font-size:20px;color:#a08a55}';document.head.appendChild(st);
   document.querySelector('#isheet table.cmp').after(d)}
  return{aft,worn:worn.atk,found:found.atk,after:t.atk,html:document.getElementById('isheet').innerHTML.replace(/<canvas[^>]*>/g,'').slice(0,200)}},hint);
 console.log(JSON.stringify(info).slice(0,3000));
 await p.waitForTimeout(500);await p.screenshot({path:`${hint?'hint':'now'}-${lang}-${W}.png`});await b.close()})();
