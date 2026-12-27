// удары Истлевшего по герою, причина каждого промаха из журнала игры (g3.elog). node ek.js still|back|circle|hitrun|jitter|twitch|dodge [k=v…]
const {chromium}=require('playwright');const MODE=process.argv[2]||'still',KV=process.argv.slice(3),N=+(process.env.N||900);
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await(await b.newContext({viewport:{width:260,height:520},hasTouch:true})).newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d.html#test');await p.waitForFunction(()=>window.__ash&&__ash.g3&&__ash.g3.rdy,null,{timeout:90000});await p.waitForTimeout(300);
 await p.evaluate(L=>{for(const q of L){const[k,v]=q.split('=');const e=document.querySelector(`#fpB [data-k=${k}][data-v="${v}"]`);if(!e)throw new Error('no '+q);e.click()}},['q3=l','m=c','ih=1','ie=1','mr=0',...KV]);
 {const q=process.argv.slice(2).find(a=>/^v=/.test(a));if(q)await p.evaluate(v=>{window.__hv=v},+q.slice(2))}
 await p.evaluate(()=>{fpDuStart();const S=__ash.S();S.hx=10.5;S.hy=12.2;S.px=10;S.py=12;__ash.g3.snap=1;__ash.g3.elog=[];__ash.g3.log=[];window.__sd=1;window.__ph=0;window.__hold=0});
 let all=[],hl=[],minD=9;
 for(let i=0;i<N;i+=15){const r=await p.evaluate(([i0,MODE,RE])=>{const g=__ash.g3,S=__ash.S();let mn=9;
   for(let j=0;j<15;j++){const i=i0+j,d=fpDuDbg(),dx=d.x-S.hx,dy=d.y-S.hy,l=Math.hypot(dx,dy)||1,v=(window.__hv||1.8)*.033,now=performance.now(),atk=['ent','otv','wind'].includes(d.st);
    const go=(mx,my)=>{const x=S.hx+mx,y=S.hy+my;if(fpDuFree(x,y,.3)&&x>7.4&&x<13.6&&y>7.4&&y<13.6){S.hx=x;S.hy=y;S.px=Math.floor(x);S.py=Math.floor(y);return 1}return 0},side=k=>go(-dy/l*v*k,dx/l*v*k),away=()=>go(-dx/l*v,-dy/l*v)||side(__sd),to=s=>go(dx/l*s,dy/l*s);
    if(now<__hold){} /* герой в своём замахе стоит 0,15 с */
    else if(MODE==='back'){if(l<2)away()}
    else if(MODE==='circle'){if(l<2.4){if(!side(__sd))__sd=-__sd}}
    else if(MODE==='jitter'){if(l<2.4)side((Math.floor(i/6)%2?1:-1))} /* «мансит»: 0,2 с влево, 0,2 с вправо — ±0,36 м */
    else if(MODE==='twitch'){if(l<2.4)side((Math.floor(i/3)%2?1:-1))} /* мелкая дрожь: 0,1 с влево, 0,1 с вправо — ±0,18 м */
    else if(MODE==='dodge'){if(d.st==='wind'&&d.lk)side(1)} /* осознанный уклон: шаг вбок, когда меч врага наверху и замер */
    else if(MODE==='lret'){if(l<2.6)away()} /* отходит без остановки на открытом полу */
    else if(MODE==='lstand'){if(!(atk&&g.eRef.g3k==='t')&&l<2.6)away()} /* отходил, на выпаде встал */
    else if(MODE==='lside'){if(atk&&g.eRef.g3k==='t'){if(!window.__a0)window.__a0=now;if(now-__a0>=RE)side(1);else away()}else{window.__a0=0;if(l<2.6)away()}} /* отходил, увидел выпад — через RE мс шаг вбок */
    else if(MODE==='react'){if(atk){if(!window.__a0)window.__a0=now;if(now-__a0>=RE)away()}else window.__a0=0} /* осознанный отход: увидел начало атаки, через RE мс пошёл назад */
    else if(MODE==='reactside'){if(atk){if(!window.__a0)window.__a0=now;if(now-__a0>=RE)side(1)}else window.__a0=0}
    else if(MODE==='hitrun'){if(__ph===0){if(l>1.35)to(Math.min(l-1.3,v));else{try{if(fpSwing(now)){__hold=now+150;__ph=1;window.__t1=now+150+500}}catch(e){}}}else{if(now<__t1)away();else __ph=0}}
    g.step(33);
    if(MODE.startsWith('react')||MODE[0]==='l'){const E=g.eRef,n=g.elog.length,L=MODE[0]==='l';if(n>(window.__n||0)&&E&&E.st==='guard'){window.__n=n;E.x=10.5;E.y=L?8.2:9.6;S.hx=10.5;S.hy=L?9.9:11.4;S.px=10;S.py=Math.floor(S.hy);window.__a0=0;if(L){E.g3lc=0;E.pause=0;E.a=Math.PI/2}}} /* после каждого удара — снова с середины комнаты: стены не мешают замеру */
    const d2=fpDuDbg();mn=Math.min(mn,Math.hypot(d2.x-S.hx,d2.y-S.hy))}
   return{e:g.elog.slice(),h:(g.log||[]).slice(),mn}},[i,MODE,+(process.env.RE||250)]);
  for(const q of r.e){const k=all.findIndex(a=>a.t===q.t);if(k<0)all.push(q);else all[k]=q}for(const q of r.h)if(!hl.some(a=>a.t===q.t))hl.push(q);minD=Math.min(minD,r.mn)}
 const n=all.length,hit=all.filter(q=>q.hit),ms=all.filter(q=>!q.hit),c=w=>ms.filter(q=>q.why===w).length,cut=ms.filter(q=>q.bm!=null&&q.bm<=.3).length,air=hit.filter(q=>q.lm!=null?q.lm>.34:q.bm!=null&&q.bm>.45).length,hh=hl.filter(q=>q.why==='').length;
 console.log((MODE+(MODE.startsWith('react')||MODE==='lside'?(process.env.RE||250):'')+' '+KV.join(' ')).padEnd(34),'| enemy strikes',String(n).padStart(2),'| HIT',String(hit.length).padStart(2),'| miss: far',c('far'),'side',c('arc'),'wall',c('wall'),'| slash',all.filter(q=>q.k!=='t'&&q.hit).length+'/'+all.filter(q=>q.k!=='t').length,'lunge',all.filter(q=>q.k==='t'&&q.hit).length+'/'+all.filter(q=>q.k==='t').length,'| shield',hit.filter(q=>q.bk==='s').length+'/'+hit.length,'| cut-no-dmg',cut,'| air',air,'| hero landed',hh,'| closest',minD.toFixed(2),'|',errs[0]||'ok');
 if(process.env.ROWS)for(const q of all)console.log('   ',q.hit?'HIT ':'miss',q.why.padEnd(4),'d',q.d.toFixed(2),'a',q.a+'°','blade',q.bm,q.lm!=null?'table '+q.lm:'',q.bk||'');
 await b.close()})();
