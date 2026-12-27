// ядро: дальность удара героя по стоящей и движущейся цели — тот же порядок действий, что в замере п21 (t3_audit_invariance_walls_moving.js, режим mv)
const {C3,rig}=require('./run_core.js');
function trial(hx,hy,ex,ey,dr,o){const w=C3.create(Object.assign({rig,enemies:[{x:ex,y:ey}]},o||{})),H=w.hero,E=w.en[0];let t=0;H.x=H.lx=H.plx=hx;H.y=H.ly=H.ply=hy;
 const fz=()=>{E.x=ex+(dr?dr[0]*t:0);E.y=ey+(dr?dr[1]*t:0);E.st='guard';E.t=0;E.pause=9e9;E.lc=9e15;E.la=E.a=E.da=Math.atan2(H.y-E.y,H.x-E.x)+(o&&o.turn||0);E.kb=null;E.hp=100};
 for(let i=0;i<40;i++){fz();C3.advance(w,33)}w.ev.length=0;const r=C3.press(w);for(let i=0;i<16;i++){t+=.016;fz();C3.advance(w,16)}
 const h=w.ev.find(e=>e.k==='hit'),m=w.ev.find(e=>e.k==='miss');return{r,hit:!!h,e:h?Math.round(h.e):null,gap:m?m.gap:h?h.m:null,why:m&&m.why}}
module.exports={trial};
if(require.main===module){const V=1.8,out=[];
 for(const[zn,zone]of[['столб (заход А, п21)','post'],['кости (заход Б)','bones']]){out.push('== зона врага: '+zn);
  for(const[nm,dr]of[['стоит',null],['уходит 1,8 м/с',[0,V]],['идёт навстречу 1,8 м/с',[0,-V]],['идёт вбок 1,8 м/с',[V,0]]]){const row=[];for(const[pl,hx,hy]of[['центр',10.5,12.2],['у стены',6.45,12.2]]){let far=0,first=null,g0=null;for(let d=1.5;d<=2.85;d+=.05){const q=trial(hx,hy,hx,hy+d,dr,{cfg:{zone}});if(q.hit)far=d;else if(first==null){first=d;g0=q.gap}}row.push(`${pl}: попадает до ${far.toFixed(2)} м, мимо с ${first==null?'—':first.toFixed(2)+' м'}`)}out.push('  '+nm+' — '+row.join('; '))}
  for(const[tn,turn]of[['лицом к герою',0],['боком (левым)',Math.PI/2],['боком (правым)',-Math.PI/2],['спиной',Math.PI]]){let far=0;for(let d=1.5;d<=2.85;d+=.05){if(trial(10.5,13.5,10.5,13.5-d,null,{cfg:{zone},turn}).hit)far=d}out.push('  стоит '+tn+': до '+far.toFixed(2)+' м')}
  {const g=[];for(let k=0;k<8;k++){const a=k*Math.PI/4;let far=0;for(let d=1.5;d<=2.85;d+=.05)if(trial(10.5,11.5,10.5+Math.cos(a)*d,11.5+Math.sin(a)*d,null,{cfg:{zone}}).hit)far=d;g.push(far.toFixed(2))}out.push('  8 сторон комнаты (враг лицом к герою): '+g.join(' '))}}
 console.log(out.join('\n'))}
