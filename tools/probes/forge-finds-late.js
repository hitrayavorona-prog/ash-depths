const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto('file:///home/user/ash-depths/index.html#test');await p.waitForTimeout(400);
 const r=await p.evaluate(()=>{newRun();const A=__ash,S=A.S(),o=S.home,B=A.sm4b;document.getElementById('title').hidden=true;startRaid();const out={};
  const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,rd=x=>Math.round(x*10)/10;
  const sharp=(it,u)=>{it.b0=it.b0||{atk:it.atk,arm:it.arm,hp:it.hp,blk:it.blk,flee:it.flee};Object.keys(it.b0).forEach(k=>{if(it.b0[k]==null)delete it.b0[k]});it.up=u;A.applyUp(it);return it};
  const mk=(ty,r,F,u)=>{const p0=Math.floor((F-1)/2)+((Math.random()*2)|0);let it=A.makeItem(ty,Math.min(6,p0),r,0,p0);delete it.nw;it.org={s:'raid',f:F,d:'crypt',t:1,n:1};if(u)sharp(it,u);return it};
  const UPC=[0,20,40,80,150,300,600];
  // Таблица А: меч. Любимый эпический с 9-го, +4
  out.A=[];for(const F of[13,17,21,25]){const N=300,row={F};
    const fav=[],boost=[],cost=[],rare0=[],rare4=[],epic0=[],epic4=[],grey3=[];
    for(let i=0;i<N;i++){const f=mk('w',2,9,4);fav.push(f.atk);const src=mk('w',0,F,0);if(A.sm4b.F(src)>9&&((src.p??src.t)>(f.p??f.t))){const a=B.out(f,src);boost.push(a.atk);cost.push(B.cost(f,src).g)}
      rare0.push(mk('w',1,F,0).atk);rare4.push(mk('w',1,F,4).atk);epic0.push(mk('w',2,F,0).atk);epic4.push(mk('w',2,F,4).atk);grey3.push(mk('w',0,F,3).atk)}
    Object.assign(row,{fav:rd(avg(fav)),boosted:rd(avg(boost)),cost:Math.round(avg(cost)),grey3:rd(avg(grey3)),rare0:rd(avg(rare0)),rare4:rd(avg(rare4)),epic0:rd(avg(epic0)),epic4:rd(avg(epic4))});out.A.push(row)}
  // Таблица Б: путь 9 → 25, 2 вылазки на рубеж, 4 находки за вылазку
  const kind=it=>it.type==='w'?'w'+(it.v||0):it.type,sc=it=>(it.atk||0)*3+(it.arm||0)*2+(it.hp||0)/2+(it.blk||0)/2+(it.flee||0)/3;
  const CAP=[3,4,4,4]; // +5/+6 требуют руды — до 25-го её нет
  const journey=(boostOn,favR,minFuel,reset,F0,F1,lowSharp)=>{F0=F0||10;F1=F1||25;const capOf=r=>lowSharp?2:CAP[r];const st={soulGot:0,soulUse:0,moonUse:0,epicFinds:0,epicSameKindOther:0,wBoost:0,lagW:0,lagA:0,boost:0,fuelLost:0,gold:0,finds:0,equip:0,fuel:0,junk:0,rarUp:0,score:0,sameKindBetter:0};
    const worn={};for(const ty of['w','a','h','s','b']){worn[kind({type:ty,v:0})]=mk(ty,favR,F0-1,CAP[favR])}
    for(let F=F0;F<=F1;F++)for(let k=0;k<2;k++){S.floor=F;o.bd={crypt:F};
      for(let i=0;i<4;i++){const it=rollItem();delete it.nw;st.finds++;const w=worn[kind(it)];if((it.r||0)===2)st.epicFinds++;if(!w){st.junk++;if((it.r||0)===2)st.soulGot+=(salvOut(it).soul||0);continue}
        const fresh=Object.assign({},it);const cap=capOf(it.r||0);
        const better=sc(it)>sc(w); // сравнение «как есть», как показывает игра
        const betterSharp=sc(sharp(Object.assign({},it),cap))>sc(w);
        const canFuel=boostOn&&(w.r||0)>=1&&B.F(it)>B.F(w)&&(it.p??it.t)>(w.p??w.t)&&(it.r||0)>=(minFuel===9?(w.r||0):minFuel||0);
        if(boostOn){
          if((it.r||0)>(w.r||0)&&betterSharp){let g=0;for(let u=1;u<=cap;u++)g+=UPC[u];st.gold+=g;worn[kind(it)]=sharp(it,cap);st.equip++;st.rarUp++}
          else if(canFuel){const cm=B.cost(w,it).m;st.soulUse+=cm.soul||0;st.moonUse+=cm.moon||0;if((it.r||0)===2)st.soulGot+=0;st.gold+=B.cost(w,it).g;let n=B.out(w,it);if(reset){let g=0;for(let u=1;u<=n.up;u++)g+=UPC[u];st.gold+=g}worn[kind(it)]=n;st.boost++;st.fuel++;if(kind(it)==='w0')st.wBoost++}
          else {st.junk++;if(better)st.sameKindBetter++;if((it.r||0)===2)st.soulGot+=(salvOut(it).soul||0)}
        }else{
          if(betterSharp){let g=0;for(let u=1;u<=cap;u++)g+=UPC[u];st.gold+=g;if((it.r||0)>(w.r||0))st.rarUp++;worn[kind(it)]=sharp(it,cap);st.equip++}
          else{st.junk++;if((it.r||0)===2)st.soulGot+=(salvOut(it).soul||0)}}
      }
      st.lagW+=(F-B.F(worn.w0))/((F1-F0+1)*2);st.lagA+=(F-B.F(worn.a))/((F1-F0+1)*2)}
    st.score=Math.round(Object.values(worn).reduce((s,x)=>s+sc(x),0));st.atk=worn.w0.atk;st.rar=Object.values(worn).map(x=>x.r||0).join('');return st};
  const run=(bo,fr,mf,rs,a,b2,ls)=>{const T=120,acc={};for(let t=0;t<T;t++){const s=journey(bo,fr,mf,rs,a,b2,ls);for(const k in s)if(typeof s[k]==='number')acc[k]=(acc[k]||0)+s[k]/T}for(const k in acc)acc[k]=rd(acc[k]);return acc};
  out.B={late_noBoost:run(false,2,0,0,26,45),late_noBoost_sharp2:run(false,2,0,0,26,45,1),late_boost:run(true,2,0,0,26,45),mid_noBoost_sharp2:run(false,2,0,0,10,25,1),mid_boost:run(true,2,0,0,10,25)};
  // редкости находок на 15-м
  S.floor=15;const rc=[0,0,0,0];for(let i=0;i<20000;i++)rc[rollItem().r||0]++;out.rar=rc.map(x=>rd(100*x/20000));
  return out});
 console.log(JSON.stringify(r,null,1));await b.close()})();
