// окно уклонения: Истлевший начинает замах, герой через «задержку» уходит (вбок влево/вправо или назад, 2 м/с). Какая наибольшая задержка ещё спасает — при зоне «столб» и при зонах по костям
const {C3,rig}=require('./run_core.js');
function trial(zone,kind,d0,dir,delay){const zz=zone.split('+'),w=C3.create({rig,cfg:Object.assign({zone:zz[0],zoneHero:zz[1]||''},process.env.LHOLD?{en:{lhold:+process.env.LHOLD}}:{}),enemies:[{x:10.5,y:13.5-d0,a:Math.PI/2}]}),H=w.hero,E=w.en[0];
  for(let i=0;i<30;i++){E.st='guard';E.t=0;E.pause=9e9;E.x=10.5;E.y=13.5-d0;C3.advance(w,1000/120)} /* герой встал в стойку лицом к врагу */
  E.st='wind';E.t=0;E.k=kind;E.lk=0;E.hold=0;E.hitd=0;E.bm=9;E.sf=-1;E.le=null;E.a=E.da=E.la=Math.PI/2;w.ev.length=0;let hit=0;
  for(let t=0;t<1600;t+=1000/120){const on=t>=delay;w.in.mx=on?dir[0]:0;w.in.my=on?dir[1]:0;C3.advance(w,1000/120);if(w.ev.some(e=>e.k==='hhit')){hit=1;break}if(E.st==='guard'||E.st==='idle'||E.st==='walk')break}
  return{hit,bm:E.bm}}
const best=(zone,kind,d0,dir)=>{let b=-1;for(let dl=0;dl<=700;dl+=10){if(!trial(zone,kind,d0,dir,dl).hit)b=dl;else break}return b};
if(require.main===module){const DIR={'влево':[-1,0],'вправо':[1,0],'назад':[0,1]},Z=[['столб','post'],['корпус+голова','bones+core'],['всё тело','bones']];
 console.log('Наибольшая задержка реакции героя (мс), при которой уход ещё спасает. Замах 460 мс (выпад — плюс удержание позы, по умолчанию 300). «—»: не спасает даже мгновенная реакция. Зона героя: '+Z.map(z=>z[0]).join(' / '));
 for(const[kn,kind,ds]of[['широкий удар','',[1.0,1.2,1.4,1.6]],['выпад','t',[1.6,2.0,2.3]]])for(const d0 of ds){const row=[];for(const dn in DIR)row.push(dn+' '+Z.map(z=>{const a=best(z[1],kind,d0,DIR[dn]);return a<0?'—':a}).join(' / '));
   console.log((kn+' с '+d0.toFixed(1)+' м').padEnd(22)+'| стоит: '+Z.map(z=>{const q=trial(z[1],kind,d0,[0,0],9e9);return q.hit?'попал':'мимо'}).join(' / ')+' | '+row.join(' | '))}}
module.exports={trial,best};
