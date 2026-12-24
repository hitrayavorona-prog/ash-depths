// Макет «Карта фронта»: позиции-битвы вместо рубежей. Игру не меняет: рисуется поверх окна только для снимка.
const {chromium}=require('playwright');(async()=>{const out=process.argv[2],mode=process.argv[3]||'cmd'; /* cmd — командир; before — мост выбран; after — мост взят */const b=await chromium.launch();const p=await b.newPage({viewport:{width:402,height:860},deviceScaleFactor:2});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/index.html#test');await p.waitForTimeout(500);
await p.evaluate(async mode=>{const A=__ash,zz=t=>new Promise(f=>setTimeout(f,t));newRun();['#load','#dlg','#title'].forEach(s=>document.querySelector(s).hidden=true);warMenu();await zz(200);
 const it=A.makeItem('s',3,2,0,3);it.name='Щит мёртвой стражи';
 const wr=document.querySelector('#dB .wr');
 wr.innerHTML=`<style>
 .fm{position:relative;width:366px;height:432px;margin:0 auto;border:2px solid #6a4a2a;overflow:hidden}.fm>canvas.bg{position:absolute;inset:0;width:366px;height:432px;image-rendering:pixelated}
 .nd{position:absolute;transform:translate(-50%,-50%);text-align:center;font:600 12.5px/1.15 var(--fb);color:#e8dcc4;text-shadow:0 1px 2px #000,0 0 4px #000;width:120px}.nd canvas{display:block;margin:0 auto 1px}
 .nd.sel .ring{border-color:#ffd25a;box-shadow:0 0 14px rgba(255,200,80,.55)}.ring{width:62px;height:62px;margin:0 auto 3px;border:2px solid #6a5640;border-radius:50%;background:rgba(14,10,10,.72);display:grid;place-items:center}.ring canvas{margin:0}
 .nd small{display:block;font:500 12px var(--fb);color:#bfae8e}.nd.sel b{color:#ffd25a}
 .fp{margin-top:8px;border:2px solid #c9a24a;background:#17110f;padding:9px}.fp h3{margin:0 0 6px;font:700 17px var(--fh);color:#ffd25a}.fr{display:flex;gap:10px;align-items:center;font:500 14px/1.35 var(--fb);color:#d8ccb4}.fr b{color:#f3e6c8}
 .fw{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0;font:500 13px/1.3 var(--fb);color:#d8ccb4}.fw div{border:1px solid #4a3a2c;padding:5px 7px}.fw b{display:block}
 </style><h2 style="margin:2px 0 8px;text-align:center;font:700 21px var(--fh);color:#e3b86a">Пепельный тракт</h2>
 <div class="fm"><canvas class="bg"></canvas>
 <div class="nd" style="left:183px;top:64px"><div class="ring" style="border-color:#8a2a22"><canvas data-m="boss" width="92" height="92" style="width:46px;height:46px;filter:brightness(.18)"></canvas></div><b>Страж тракта</b><small>путь закрыт</small></div>
 <div class="nd sel" style="left:86px;top:178px"><div class="ring"><canvas data-m="dknight" data-v="1.0.-1.1.0" width="92" height="92" style="width:46px;height:46px"></canvas></div><b>Лагерь воеводы</b><small>командир</small></div>
 <div class="nd" style="left:284px;top:206px"><div class="ring"><canvas data-m="skel" width="92" height="92" style="width:46px;height:46px"></canvas></div><b>Разбитый мост</b><small>отряд</small></div>
 <div class="nd" style="left:150px;top:300px"><div class="ring"><canvas data-m="ghoul" width="92" height="92" style="width:46px;height:46px"></canvas></div><b>Сгоревший обоз</b><small>отряд</small></div>
 <div class="nd" style="left:262px;top:383px"><b style="color:#9cc2f0">Застава Ордена</b><small>отбита</small></div></div>
 <div class="fp"><h3>Лагерь воеводы</h3><div class="fr"><div style="flex:1"><b>Костяной воевода</b><br>С ним: 3 скелета, 2 упыря<br>Носит: <span style="color:#c58bff;font-weight:700">Щит мёртвой стражи</span></div><canvas class="it" width="112" height="112" style="width:54px;height:54px;flex:none;border:2px solid #a060e0;background:#17101c"></canvas></div>
 <div class="fw"><div><b style="color:#8ee08a">Победа</b>щит и сундук</div><div><b style="color:#ff8a70">Поражение</b>вещи надломятся</div></div><button class="main" style="width:100%;height:46px">В бой</button></div>`;
 const cv=wr.querySelector('.bg'),W=122,H=144;cv.width=W;cv.height=H;const g=cv.getContext('2d'),R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const n=Math.sin(x*.13+y*.05)+Math.sin(y*.17-x*.06),k=rnd();R(x,y,1,1,n>.9?(k>.5?'#2e2723':'#2a2420'):n<-.9?(k>.5?'#1d1a1b':'#211d1d'):(k>.92?'#352c26':'#26211f'))}
 // дорога: ломаная из полос
 const road=(P,c,w)=>{for(let i=0;i<P.length-1;i++){const[a,b]=P[i],[d,e]=P[i+1],n=Math.max(Math.abs(d-a),Math.abs(e-b));for(let k=0;k<=n;k++){const x=a+(d-a)*k/n+Math.sin(k*.35+i)*1.1,y=b+(e-b)*k/n;R(x-w/2,y-1,w,2,c)}}};
 const R1=[[87,143],[84,122],[52,100],[29,66],[60,28],[61,16]],R2=[[84,122],[94,70],[60,28]];[R1,R2].forEach(P=>road(P,'#151110',8));[R1,R2].forEach(P=>road(P,'#5a4a3c',5));[R1,R2].forEach(P=>road(P,'#6b5948',2));
 // горелые деревья, камни, угли
 const tree=(x,y)=>{R(x,y-9,1,10,'#0f0c0c');R(x-2,y-7,2,1,'#0f0c0c');R(x+1,y-6,3,1,'#0f0c0c');R(x-3,y-8,1,1,'#0f0c0c');R(x+3,y-7,1,1,'#0f0c0c')};[[9,40],[17,33],[108,38],[100,30],[113,108],[8,112],[16,122],[112,96],[70,58],[62,70],[10,92],[34,130],[24,137],[110,52]].forEach(t=>tree(...t));
 for(let i=0;i<34;i++){const x=rnd()*W,y=rnd()*H;R(x,y,2,1,'#423830');R(x,y+1,2,1,'#171312')}for(let i=0;i<16;i++)R(rnd()*W,rnd()*H,1,1,i%3?'#c85a24':'#ff9a40');
 // крепость Стража
 R(38,10,46,20,'#17100f');R(40,8,8,22,'#3a2a26');R(74,8,8,22,'#3a2a26');R(48,14,26,16,'#2c201d');for(let i=0;i<4;i++){R(40+i*2+(i>1?0:0),6,1,2,'#3a2a26');R(74+i*2,6,1,2,'#3a2a26')}R(42,14,2,3,'#ff7a3a');R(78,14,2,3,'#ff7a3a');
 // палатки воеводы и знамя
 [[10,54],[42,52]].forEach(([x,y])=>{for(let i=0;i<7;i++)R(x+6-i,y+i,1+i*2,1,i%2?'#4a2420':'#5a2c26')});R(47,40,1,13,'#2a1c14');R(48,40,6,7,'#8a1c18');R(50,42,2,2,'#e3b14c');
 // мост: вода
 for(let x=78;x<W;x++){const y=86+Math.round(Math.sin(x*.2)*2);R(x,y,1,7,'#16303a');R(x,y+2,1,1,'#2a5560')}R(88,84,8,11,'#5a4230');R(88,87,8,1,'#2a1c14');R(88,91,8,1,'#2a1c14');
 // обоз
 R(30,112,13,5,'#3a2a1e');R(31,109,11,3,'#4a3626');R(31,117,3,3,'#1a1210');R(39,117,3,3,'#1a1210');R(35,107,2,2,'#ff8a3a');
 // застава Ордена
 R(74,112,26,10,'#6a5a4c');for(let i=0;i<5;i++)R(74+i*6,109,3,3,'#7a6a5a');R(84,115,6,7,'#1a1210');R(86,97,1,13,'#4a3020');R(87,97,8,7,'#2a4a9a');R(90,99,2,3,'#e3b14c');
 wr.querySelectorAll('canvas[data-m]').forEach(c=>{const q=c.getContext('2d');q.scale(.92,.92);pxMon(q,c.dataset.m,c.dataset.v||'1.0.-1.0.0')});itemIcon(wr.querySelector('.it'),it);
 if(mode!=='cmd'){const N=[...wr.querySelectorAll('.nd')],br=N[2],fp=wr.querySelector('.fp');N[1].classList.remove('sel');
  if(mode==='before'){br.classList.add('sel');fp.innerHTML=`<h3>Разбитый мост</h3><div class="fr"><div style="flex:1"><b>Рыцарь держит мост</b><br>За ним: 2 скелета, 2 упыря<br>Поле: узкий проход над водой</div></div><div class="fw"><div><b style="color:#8ee08a">Победа</b>сундук, мост наш</div><div><b style="color:#ff8a70">Поражение</b>вещи надломятся</div></div><button class="main" style="width:100%;height:46px">В бой</button>`}
  else{br.innerHTML='<b style="color:#9cc2f0">Разбитый мост</b><small>отбит</small>';br.style.top='232px';R(96,55,1,16,'#4a3020');R(97,55,9,8,'#2a4a9a');R(100,57,3,3,'#e3b14c');
   N[0].querySelector('small').textContent='путь открыт';N[0].querySelector('small').style.color='#ffd25a';N[0].querySelector('canvas').style.filter='none';N[0].querySelector('.ring').style.borderColor='#ffd25a';
   fp.innerHTML=`<h3>Мост отбит</h3><div class="fr"><div style="flex:1"><b>Сундук:</b> 2 вещи, 140 золота<br>Дорога к Стражу тракта открыта.</div></div><div class="fw" style="grid-template-columns:1fr"><div><b>Куда теперь?</b>Выбери место на карте или вернись в лагерь.</div></div><button class="main" style="width:100%;height:46px">В лагерь</button>`}}
 await zz(200)},mode);
await p.screenshot({path:out});await b.close()})()
