// два противника: как они ведут себя вместе. Бессмертный герой, 30 с — поведение; обычный бой — исход.
const C3=require('../../../../../../src/js3dc/core.js'),POL=require('./pol.js'),rig=JSON.parse(require('fs').readFileSync(__dirname+'/rig.json','utf8'));
const hyp=Math.hypot;
function run(pol,enemies,o){o=o||{};const w=C3.create({rig,enemies,cfg:Object.assign({immortalHero:!!o.imm},o.cfg)}),H=w.hero,m={},fr=1000/60,S={minEE:9,minHE:9,push:0,pushMax:0,tgSw:0,flip:0,turnMax:0,hits:[],both:0,dbl:0,nan:0,over:'',t:0,atk:{},got:{},rev:0},pv={};
 if(o.hero){H.x=H.lx=H.plx=o.hero[0];H.y=H.ly=H.ply=o.hero[1]}let tg=0,tgT=-1e9,pa=H.ang,lastHit=-1e9,hp=H.hp;const st={};
 for(let i=0;i<(o.secs||30)*60;i++){const N=C3.target(w)||w.en[0],a=POL[pol]({hx:H.x,hy:H.y,ex:N.x,ey:N.y,t:w.rt},i,m);w.in.mx=a.mx;w.in.my=a.my;if(a.press)C3.press(w);const x0=H.x,y0=H.y;C3.advance(w,fr);
  const L=C3.alive(w);for(const E of L){const d=hyp(E.x-H.x,E.y-H.y);if(d<S.minHE)S.minHE=d;if(!isFinite(E.x+E.y+E.a))S.nan++;if(E.st==='wind'&&st[E.id]!=='wind')S.atk[E.id]=(S.atk[E.id]||0)+1;st[E.id]=E.st}
  if(L.length>1){const d=hyp(L[0].x-L[1].x,L[0].y-L[1].y);if(d<S.minEE)S.minEE=d}
  if(!isFinite(H.x+H.y+H.ang))S.nan++;
  const n=C3.target(w);if(n&&n.id!==tg){if(tg&&L.length>1){S.tgSw++;if(w.rt-tgT<400)S.flip++}tg=n.id;tgT=w.rt}
  {const d=Math.abs(C3.wrap(H.ang-pa))*60*180/Math.PI;pa=H.ang;if(d>S.turnMax)S.turnMax=d}
  for(const e of w.ev.splice(0)){if(e.k==='hhit'){S.hits.push([Math.round(w.rt),e.id,e.v]);S.got[e.id]=(S.got[e.id]||0)+1;if(w.rt-lastHit<=150)S.both++;lastHit=w.rt}if(e.k==='swing')S.sw=(S.sw||0)+1;if(e.k==='hit')S.hh=(S.hh||0)+1;if(e.k==='over')S.over=e.r}
  if(!a.mx&&!a.my&&!H.sw&&w.rt-lastHit>300){const d=hyp(H.x-x0,H.y-y0);S.push+=d;if(d*60>S.pushMax)S.pushMax=d*60} /* героя двигают, хотя игрок стоит (отброс от удара не считаем) */
  for(const E of L){const q=pv[E.id]||(pv[E.id]={x:E.x,y:E.y,vx:0,vy:0}),vx=(E.x-q.x)*60,vy=(E.y-q.y)*60;if(vx*q.vx+vy*q.vy<0&&hyp(vx,vy)>.3&&hyp(q.vx,q.vy)>.3)S.rev++;q.x=E.x;q.y=E.y;q.vx=vx;q.vy=vy}
  if(H.sw&&H.sw.hit.length>1&&!H.sw.cnt){H.sw.cnt=1;S.dbl++}
  if(w.over){S.t=w.rt;break}}
 S.hp=H.hp;S.ehp=w.en.map(E=>E.hp);S.t=S.t||w.rt;return S}
module.exports={run};
if(require.main===module){const f=v=>v.toFixed(2);
 const SP={'с двух сторон':[{x:9.2,y:8.5},{x:11.8,y:8.5}],'гуськом':[{x:10.5,y:9},{x:10.5,y:7.8}],'в одной клетке':[{x:10.3,y:8.5},{x:10.7,y:8.5}],'в одной точке':[{x:10.5,y:8.5},{x:10.5,y:8.5}],'герой между ними':[{x:10.5,y:9.5},{x:10.5,y:16.6}]};
 console.log('== поведение (герой бессмертен, 30 с): мин. расстояние враг—враг / герой—враг; героя сдвинули (м, наиб. м/с); смена ближайшего (из них туда-обратно <0,4 с); замахов по врагам; ударов по герою по врагам; два удара за 0,15 с');
 for(const pol of['stand','spam','circle','hitrun'])for(const sp in SP){const s=run(pol,SP[sp],{imm:1,cfg:{immortalEnemy:true}});
  console.log(pol.padEnd(7),sp.padEnd(17),f(s.minEE),'/',f(s.minHE),'| сдвиг',f(s.push),'м, до',f(s.pushMax),'м/с | смен',s.tgSw,'('+s.flip+')','| поворот до',Math.round(s.turnMax),'°/с | замахи',JSON.stringify(s.atk),'| попали',JSON.stringify(s.got),'| разом',s.both,'| рывков врагов туда-сюда',s.rev,'| взмахов героя',s.sw||0,'попаданий',s.hh||0,'по двоим',s.dbl,s.nan?'!!! NaN '+s.nan:'')}
 for(const[nm,hero]of[['угол',[6.4,16.6]],['у стены',[6.4,12]]]){const s=run('stand',SP['с двух сторон'],{imm:1,hero});console.log('stand  ','герой: '+nm.padEnd(10),f(s.minEE),'/',f(s.minHE),'| сдвиг',f(s.push),'м, до',f(s.pushMax),'м/с | смен',s.tgSw,'('+s.flip+') | замахи',JSON.stringify(s.atk),'| попали',JSON.stringify(s.got),'| разом',s.both)}
 console.log('== обычный бой (исход)');
 for(const pol of['stand','spam','hitrun','circle','away'])for(const sp of['с двух сторон','гуськом']){const s=run(pol,SP[sp],{secs:60});console.log(pol.padEnd(7),sp.padEnd(15),s.over==='won'?'победа':s.over==='lost'?'поражение':'не кончен',f(s.t/1000)+' с','герой',s.hp,'враги',s.ehp.join('/'),'| ударов по герою',s.hits.length,'разом',s.both,'| по двоим за взмах',s.dbl)}}
