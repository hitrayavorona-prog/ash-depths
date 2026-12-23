// проверка части 4г-2: черты кинжала, лука и посоха в настоящем бою на карте
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();let bad=0;const ok=(c,n,x)=>{console.log((c?'ok  ':'FAIL ')+n+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 const p=await(await b.newContext({viewport:{width:402,height:800}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
 p.on("console",m=>{if(process.env.DBG)console.log("  >",m.text().slice(0,300))});const r=await p.evaluate(async()=>{const A=__ash,G=A.sm4g,out={},zz=t=>new Promise(f=>setTimeout(f,t));newRun();const S=A.S(),h=S.hero,o=S.home,[W,H]=A.WH();o.mf=1;o.trTip={};['kro','tih','zas','tvr','pch','isk'].forEach(k=>o.trTip[k]=1);o.surpTip=o.arwTip=o.tripTip=1;window.__noAuto=1;
  const arm=(v,tr)=>{const it=A.makeItem('w',3,2,v,3);delete it.tr;delete it.trI;if(tr)G.set(it,tr,1);h.weapon=it;h.shield=null;h.mx={}};
  arm(5);h.lvl=30;startRaid();S.dun='crypt';A.enterFloor(1);const hide=()=>['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);hide();
  const room=()=>{for(let i=0;i<W*H;i++){S.t[i]=(i%W===0||i%W===W-1||i<W||i>=W*(H-1))?1:0;S.obj[i]=null;S.seen[i]=2}S.px=8;S.py=8;S.hx=8.5;S.hy=8.5;S.torch=100;S.chasers=[];S.ret=[];S.tcd={};S.ex=S.ey=S.ox=S.oy=-5;h.hp=A.maxHp();S.arrows=30;h.chg=3};
  const mon=(n,x)=>{S.obj[n]={k:'mon',m:Object.assign({id:'skel',name:'x',f:1,vs:1,hp:99999,max:99999,min:0,mx:0,def:0,xp:1,gold:1},x||{})};return S.obj[n]};
  const hit=async e=>{const h0=e.m.hp;let n=0;while(!mfHit(e,false)&&n++<30)await zz(50);if(n>=30)console.log("нет удара",[...document.querySelectorAll('body>*')].filter(x=>x.id&&!x.hidden&&getComputedStyle(x).display!=='none').map(x=>x.id).join(','),(document.querySelector('#dlg')||{}).textContent.slice(0,80),JSON.stringify([h.weapon.v,S.arrows,h.chg,S.torch,A.mfn()-performance.now()]));return h0-e.m.hp};
  // пока удар не попал (враги уворачиваются) — новый враг на том же месте
  const rdy=async()=>{while(performance.now()<A.mfn()+20)await zz(30)},tryHit=async(n,x,pre)=>{for(let i=0;i<12;i++){await rdy();room();if(pre)pre();const e=mon(n,x);const d=await hit(e);if(d>0)return e}return null};
  const near=8*W+9,far=8*W+12,mid3=8*W+11,now=()=>performance.now();
  // «Кровопускание»: удар «врасплох» пускает кровь; обычный удар и кинжал без черты — нет
  console.log("kro");arm(5,"kro");{const a=await tryHit(near,{}),b2=await tryHit(near,{agg:1,spotted:1});arm(5);const c=await tryHit(near,{});out.kro=[!!(a&&a.m.bl),!!(b2&&b2.m.bl),!!(c&&c.m.bl),a&&a.m.bl&&a.m.bl.left]}
  // «Тихая смерть»: убил одним ударом «врасплох» — сосед, уже почуявший героя, забыл о нём на 3 с; элита — нет; без черты — нет
  const tih=async(tr,x)=>{arm(5,tr);let w=null;for(let i=0;i<12&&!w;i++){await rdy();room();const e=mon(near,Object.assign({hp:1,max:1},x)),B=mon(9*W+8,{});B.m.sus=now()-200;await hit(e);hide();if(e.m.hp<=0)w=B}
    if(!w)return null;const s0=w.m.sus;await zz(1600);hide();const mid=[!!w.m.spotted,!!w.m.sus];await zz(3600);hide();return[s0,mid,!!(w.m.spotted||w.m.sus)]};
  console.log("tih",JSON.stringify(out));out.tih=await tih('tih',{});out.tihEl=await tih('tih',{elite:1});out.tihNo=await tih(null,{});
  // «Засада»: первый выстрел по не заметившему врагу пригвождает на 2 с; по заметившему — нет; без черты — нет
  console.log("zas",JSON.stringify(out));arm(3,"zas");{const a=await tryHit(far,{}),ta=a?a.m.pinT-now():0,b2=await tryHit(far,{agg:1,spotted:1});arm(3);const c=await tryHit(far,{});out.zas=[Math.round(ta),!!(b2&&b2.m.pinT>now()),!!(c&&c.m.pinT>now())]}
  // «Твёрдая рука»: пауза после выстрелов с места ×0,9 → ×0,8 → ×0,7 → ×0,7; шагнул — снова ×0,9
  console.log("tvr",JSON.stringify(out));{arm(3);room();const e0=mon(far,{dummy:1});await zz(30);await hit(e0);const base=A.mfn()-now();arm(3,'tvr');room();const e=mon(far,{dummy:1});await zz(900);const L=[];for(let i=0;i<4;i++){await hit(e);L.push((A.mfn()-now())/base)}
   S.px=9;S.hx=9.5;await zz(900);await hit(e);L.push((A.mfn()-now())/base);out.tvr=L.map(x=>Math.round(x*100)/100)}
  // «Полная чаша»: выстрел при полных зарядах поджигает на 3 с; при неполных — нет; без черты — нет
  console.log("pch",JSON.stringify(out));arm(4,"pch");{const mx=6,full=()=>{h.chg=99},a=await tryHit(mid3,{agg:1,spotted:1},full),la=a&&a.m.brn?a.m.brn.left:0,b2=await tryHit(mid3,{agg:1,spotted:1},()=>{h.chg=3.5});arm(4);const c=await tryHit(mid3,{agg:1,spotted:1},full);out.pch=[la,!!(b2&&b2.m.brn),!!(c&&c.m.brn)]}
  // «Последняя искра»: выстрел последним зарядом замедляет на 3 с; не последним — нет; без черты — нет
  console.log("isk",JSON.stringify(out));arm(4,"isk");{const last=()=>{h.chg=1.4},a=await tryHit(mid3,{agg:1,spotted:1},last),ta=a?a.m.slowT-now():0,b2=await tryHit(mid3,{agg:1,spotted:1},()=>{h.chg=3.5});arm(4);const c=await tryHit(mid3,{agg:1,spotted:1},last);out.isk=[Math.round(ta),!!(b2&&b2.m.slowT>now()),!!(c&&c.m.slowT>now())]}
  // найденные эпические кинжал, лук, посох получают черту своего вида
  out.born=[5,3,4].map(v=>{const it=A.makeItem('w',3,2,v,3);return G.of(it)});
  return out});
 console.log(JSON.stringify(r));
 ok(r.kro[0]&&!r.kro[1]&&!r.kro[2]&&r.kro[3]===3,'Кровопускание: кровь только от удара врасплох',r.kro);
 ok(r.tih&&r.tih[0]===0&&!r.tih[1][0]&&!r.tih[1][1]&&r.tih[2],'Тихая смерть: сосед забыл на 3 с, потом снова чует',r.tih);
 ok(r.tihEl&&(r.tihEl[1][0]||r.tihEl[1][1]),'Тихая смерть: на элиту не действует',r.tihEl);
 ok(r.tihNo&&(r.tihNo[1][0]||r.tihNo[1][1]),'без черты сосед замечает',r.tihNo);
 ok(r.zas[0]>1500&&r.zas[0]<=2000&&!r.zas[1]&&!r.zas[2],'Засада: 2 с только по не заметившему',r.zas);
 ok(Math.abs(r.tvr[0]-.9)<.03&&Math.abs(r.tvr[1]-.8)<.03&&Math.abs(r.tvr[2]-.7)<.03&&Math.abs(r.tvr[3]-.7)<.03&&Math.abs(r.tvr[4]-.9)<.03,'Твёрдая рука: 0,9 → 0,8 → 0,7 → 0,7; шагнул — 0,9',r.tvr);
 ok(r.pch[0]>=3&&!r.pch[1]&&!r.pch[2],'Полная чаша: поджог только при полных зарядах',r.pch);
 ok(r.isk[0]>2500&&r.isk[0]<=3000&&!r.isk[1]&&!r.isk[2],'Последняя искра: замедление только последним зарядом',r.isk);
 ok(['kro','tih'].includes(r.born[0])&&['zas','tvr'].includes(r.born[1])&&['pch','isk'].includes(r.born[2]),'найденные эпические получают черту своего вида',r.born);
 ok(errs.length===0,'без ошибок JS',errs);await b.close();console.log(bad?'ЕСТЬ ОШИБКИ: '+bad:'часть 4г-2: всё ok');process.exit(bad?1:0)})();
