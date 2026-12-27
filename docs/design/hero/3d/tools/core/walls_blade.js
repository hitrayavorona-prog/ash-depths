// правило преград: где оно отменяет попадание героя. Герой у стен, в углах и у колонн, враг в 16 направлениях на 1,0–2,2 м.
const C3=require('../../../../../../src/js3dc/core.js'),{trial}=require('./reach.js');const w0={rects:C3.ROOM};
const spots=[['центр',10.5,11.5],['у левой стены',6.32,11.5],['у правой стены',14.68,11.5],['у верхней стены',10.5,6.32],['у нижней стены',10.5,16.68],['в углу',6.32,6.32],['в углу 2',14.68,16.68],['под колонной',8.5,12.32],['слева от колонны',7.68,11.5],['у угла колонны',9.25,12.25]];
let tot=0,same=0;const diff=[];
for(const[nm,hx,hy]of spots)for(let k=0;k<16;k++){const a=k*Math.PI/8;for(let d=1.0;d<=2.21;d+=.2){const ex=hx+Math.cos(a)*d,ey=hy+Math.sin(a)*d;if(!C3.free(w0,ex,ey,.3))continue;
  const p=trial(hx,hy,ex,ey,null,{cfg:{block:'p21'}}),b=trial(hx,hy,ex,ey,null,{cfg:{block:'blade'}});tot++;if(p.hit===b.hit)same++;else diff.push(`${nm}: враг на ${Math.round(a*180/Math.PI)}° ${d.toFixed(1)} м — было ${p.hit?'попал':'мимо'}, стало ${b.hit?'попал':'мимо'}; прямая между центрами ${C3.los(w0,hx,hy,ex,ey)?'свободна':'перекрыта'}`)}}
console.log('положений',tot,'исход тот же',same,'изменился',diff.length);console.log(diff.join('\n'));
