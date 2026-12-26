// ---------- пиксельные предметы на карте (сетка 25×25, как у плиток) ----------
// функция рисует предмет; может вернуть {out:false} — без обводки, sh:[cx,cy,rx,ry] — тень, post(g) — свет поверх обводки (огонь)
function pxObj(c,id,v){const g=pxGrid(25,25),o=PXO[id](g,v||0)||{};if(o.out!==false)pxOut(g);if(o.post)o.post(g);
  if(o.sh){const s=pxGrid(25,25);s.e(o.sh[0],o.sh[1],o.sh[2],o.sh[3],'rgba(0,0,0,.35)');g.a.forEach((x,i)=>{if(x)s.a[i]=x});return pxBlit(c,s)}pxBlit(c,g)}
// язычок пламени: ширины строк снизу вверх, f — кадр мерцания
function pxSign(g,d){const W='#6a4a2a',L='#8a6a42',D='#3e2a16';g.r(11,9,3,14,W);g.r(11,9,1,14,L);g.r(13,9,1,14,D);
  g.r(5,4,15,6,W);g.r(5,4,15,1,L);g.r(5,9,15,1,D);g.r(4,5,1,4,D);g.r(20,5,1,4,D);
  const ay=d<0?5:8;for(let i=0;i<3;i++)g.r(11-i,ay+(d<0?i:-i),3+i*2,1,'#e9d9b0');g.r(12,d<0?7:5,1,2,'#e9d9b0');
  return{sh:[12.5,22.5,5,1.2]}}
function pxFlame(g,cx,y,W,f,C=['#e2483f','#ff9a3a','#ffd36a','#fff6d0']){W.forEach((w,i)=>{const sx=(f===1&&i>1?1:f===2&&i>1?-1:0)*(i>2?1:0),x0=Math.round(cx-w/2)+sx,yy=y-i;
  g.r(x0,yy,w,1,C[0]);if(w>2)g.r(x0+1,yy,w-2,1,C[1]);if(w>4)g.r(x0+2,yy,w-4,1,C[2]);if(w>=5&&i<2)g.p(Math.round(cx)+sx,yy,C[3])})}
const BONE=['#efe4cc','#c4b89e','#7a705e','#3a3028'];
const PXO={
  bones(g,v){const[b,s,d,k]=BONE;
    if(v!==1){g.l(5,19,13,15,b,2);g.r(4,18,2,2,b);g.r(13,14,2,2,b);g.l(6,20,13,17,s)}
    if(v===1){[[6,13],[6,16],[6,19]].forEach(([x,y])=>{g.l(x,y,x+7,y-1,b);g.p(x+8,y,b);g.l(x,y+1,x+7,y,s)});g.l(5,12,5,21,b,2)}
    if(v===2){g.l(14,12,20,20,b,2);g.l(6,14,10,21,s,2)}
    const sx=v===1?17:18,sy=v===2?16:17;g.e(sx,sy,3,2.5,b);g.r(sx-2,sy+2,5,1,s);g.r(sx-2,sy+3,4,1,b);g.p(sx-1,sy,k);g.p(sx+1,sy,k);g.p(sx,sy+1,d);g.p(sx-2,sy-2,b);return{sh:[12.5,20.5,9,1.5]}},
  candle(g,v){const W='#efe2c4',S='#c8b898';g.e(12.5,21,8,1.5,'#d8c8a8');const C=[[7,15,6],[12,11,10],[17,16,5]];
    C.forEach(([x,t,h])=>{g.r(x,t,2,h,W);g.p(x+1,t+1,S);g.r(x+1,t+2,1,h-2,S);g.p(x-1,t+h-2,W);g.p(x+2,t+3,W)});
    return{out:true,post:g=>C.forEach(([x,t],i)=>{g.p(x,t-1,'#3a2a1a');const f=(v+i)%3;pxFlame(g,x+.5,t-2,[2,2,1,f===0?1:0],f,['#ff8a2a','#ffcf6a','#fff6d0','#fff6d0'])})}},
  urn(g,v){const T=['#5a3018','#8a4a26','#b06a3a','#d89a62'];
    if(v===2){g.e(12,19,5,2.5,T[1]);g.e(11,18.5,3,1.5,T[0]);g.r(16,19,3,2,T[2]);g.p(6,20,T[1]);g.p(18,17,T[1]);return{sh:[12.5,21,7,1.5]}}
    g.e(12.5,16,5,5,T[1]);g.e(11.5,15,3.5,4,T[2]);g.r(10,9,5,2,T[1]);g.r(9,8,7,1,T[2]);g.r(8,14,9,1,T[0]);g.r(8,16,9,1,T[0]);g.p(10,12,T[3]);g.p(10,13,T[3]);g.r(10,21,5,1,T[0]);
    for(let x=9;x<17;x+=2)g.p(x,15,T[3]);if(v===1){g.l(14,10,13,14,T[0]);g.l(13,14,15,18,T[0])}return{sh:[12.5,21.5,6,1.5]}},
  puddle(g,v){g.e(12,15+v,9,4,'#0e3038');g.e(12,15+v,8,3,'#1a4e58');g.r(7,13+v,4,1,'#7fd8e0');g.r(14,16+v,3,1,'#4aa8b4');g.p(17,14+v,'#4aa8b4');return{out:false}},
  crystal(g,v){const S=[[8,21,9,2.5],[13,21,14,3],[18,21,7,2]].map(([x,y,h,w],i)=>[x+(v===1&&i===2?-1:0),y,h-(v===2?2:0),w]);
    S.forEach(([x,y,h,w])=>{g.poly([[x,y-h],[x+w+.5,y],[x-w-.5,y]],'#1c7a88');g.poly([[x,y-h],[x+w+.5,y],[x,y]],'#3ec0cc');g.l(x,y-h+1,x,y-1,'#a8f4f8');g.p(x,y-h,'#ffffff')});return{sh:[12.5,21.5,8,1.5]}},
  stal(g,v){const P=pxPal(),a=P.br[0],b=P.cap2,c=P.rim,x=12+(v-1);g.poly([[x,3+v],[x+5,21],[x-5,21]],b);g.poly([[x,3+v],[x+1,21],[x-5,21]],a);g.l(x-1,6+v,x-3,20,c);
    g.r(x-4,16,8,1,pxMix(b,'#000000',.2));g.poly([[x+5,10],[x+7,21],[x+3,21]],a);return{sh:[12.5,21.5,8,1.5]}},
  shroom(g,v){const C=v===1?['#3a8a4a','#7ad86a','#d8ffc8']:['#7a3aa8','#c46cff','#f0d0ff'];[[8,17,4],[14,14,5],[19,19,3]].forEach(([x,y,r])=>{g.r(x,y,2,21-y,'#efe6d6');g.p(x+1,y+1,'#c4b8a4');
    g.e(x+.5,y,r,r*.55,C[0]);g.e(x+.5,y-.5,r-.7,r*.4,C[1]);g.p(x-1,y-1,C[2]);g.r(x-r+1,y+1,2*r,1,C[0])});return{sh:[12.5,21.5,9,1.5]}},
  reeds(g,v){const S=['#5a7a2a','#8aa64a','#6a8a34'];[[8,6,-1],[11,3,0],[14,7,1],[17,5,2]].forEach(([x,t,d],i)=>{g.l(x,22,x+d,t,S[i%3]);if(i%2===0){g.r(x+d,t,1,4,'#6a4a24');g.p(x+d,t-1,S[1])}});
    g.l(6,22,4,14,S[0]);g.l(19,22,21,15,S[2]);g.r(5,21,15,1,'#2a3a14');return{out:false}},
  moss(g,v){const r=tRnd(v+3);for(let i=0;i<46;i++){const a=r()*6.28,d=r()*7,x=12+Math.cos(a)*d*1.3,y=14+Math.sin(a)*d*.8;g.p(x,y,r()<.6?'#4e6a22':'#7a9a3a')}g.p(10,12,'#a8c860');g.p(15,15,'#a8c860');return{out:false}},
  lava(g,v){g.e(12.5,15,10,5,'#2a0d06');g.e(12.5,15,9,4,'#7a1e0a');g.e(12.5,15,8,3,'#d8461a');g.e(12,14.5,6,2,'#ff8a2a');g.r(9,14,4,1,'#ffd36a');
    const b=[[8,16],[16,14],[14,17]][v%3];g.p(b[0],b[1],'#ffe8a0');g.p(b[0]+1,b[1],'#ffd36a');g.e(4,19,1.5,1,'#3a2a24');g.e(21,12,1.5,1,'#3a2a24');return{out:false}},
  ember(g,v){const r=tRnd(v+9);for(let i=0;i<10;i++)g.p(4+r()*17,8+r()*13,'#4a3a36');[[8,15],[15,11],[13,18],[18,16],[6,10]].forEach(([x,y],i)=>{g.p(x,y,i%2?'#ffb347':'#ff6a2a');if(i%2===0)g.p(x+1,y,'#a8301a')});return{out:false}},
  rock(g,v){const P=pxPal(),a=P.br[0],b=P.cap2,c=P.rim;const Q=v===2?[[5,21],[7,16],[12,14],[16,17],[17,21]]:[[6,21],[8,14],[13,11],[18,14],[19,21]];g.poly(Q,b);g.poly(Q.map(([x,y])=>[x,y]).slice(0,4).concat([[12,21]]),a);g.l(Q[1][0],Q[1][1],Q[2][0],Q[2][1],c);
    if(v===1){g.e(19,20,2.5,1.5,a);g.p(18,19,c)}return{sh:[12.5,21.5,8,1.5]}},
  tuft(g,v){const C=['#3a6a22','#5a9038','#7ab84a','#9ad060'];[[8,-2,10],[10,-1,13],[12,0,15],[14,1,12],[16,2,9],[11,-2,8],[13,1,9]].forEach(([x,d,h],i)=>g.l(x+(v-1),21,x+d+(v-1),21-h,C[i%4]));g.r(8,21,10,1,'#2a4a1a');return{out:false}},
  flowers(g,v){const F=[['#f4f0e8','#ffd84a'],['#ffd84a','#c87a20'],['#d87ad0','#fff0a0']];[[6,8],[15,6],[10,15],[19,14],[5,19]].forEach(([x,y],i)=>{const[p,c]=F[(i+v)%3];g.l(x,y+1,x,y+4,'#3a6a22');g.p(x-1,y,p);g.p(x+1,y,p);g.p(x,y-1,p);g.p(x,y+1,p);g.p(x,y,c)});return{out:false}},
  bush(g,v){g.e(12.5,15,8,5.5,'#1e4a1a');g.e(12,14,7,4.5,'#2e6626');g.e(10.5,12.5,4,2.5,'#45863a');g.p(9,11,'#6ab050');g.p(15,12,'#45863a');
    if(v===1)[[9,15],[14,13],[16,16],[11,17]].forEach(([x,y])=>{g.p(x,y,'#d83a2a');g.p(x,y-1,'#ff8a7a')});return{sh:[12.5,21,9,1.5]}},
  // прогоревшая жаровня — зола на полу: опрокинутая чаша, ножки, угли; проходима для всех
  brzash(g,v){const I='#3a3036';g.l(4,22,9,20,I);g.l(16,20,21,22,I);g.e(12.5,20,8,2.5,'#4a4044');g.e(12.5,19.5,6,1.8,'#6e6468');g.e(12,19,3.5,1,'#8e8488');
    g.r(7,21,11,1,'#2a2226');g.p(9,19,'#2a1e1c');g.p(15,20,'#2a1e1c');g.p(13,18,'#3a2a26');g.p(11,20,'#7a2a18');g.p(16,19,'#8a3418');return{sh:[12.5,21.5,8,1.5]}},
  brazier(g,v){const I='#3a3036',M='#6a5c62',L='#9a8c92';g.l(8,21,10,15,I);g.l(17,21,15,15,I);g.l(12,21,12,15,I);g.r(6,13,13,2,M);g.r(6,13,13,1,L);g.r(7,15,11,1,I);
    if(v===1){g.r(7,12,11,1,'#2a1e1c');g.p(10,12,'#7a2a18');g.p(14,12,'#5a3a30');return{sh:[12.5,21.5,7,1.5]}}
    const f=v===0?0:v-1;g.r(7,12,11,1,'#5a1a0a');return{sh:[12.5,21.5,7,1.5],post:g=>{pxFlame(g,12.5,11,[11,9,9,7,5,4,3,2,1,f===1?1:0],f);g.p(9+f*3,5-f,'#ffb347')}}},
  chest(g,v){const W=['#5a3416','#7a4a22','#9a6430','#b87a3e'],G=['#8a6420','#d1a54c','#f0d080'];
    g.r(4,13,17,8,W[1]);g.r(4,17,17,1,W[0]);g.r(4,20,17,1,W[0]);g.r(4,9,17,4,W[2]);g.r(5,8,15,1,W[3]);g.r(4,12,17,1,W[1]);g.r(4,13,17,1,'#2a1608');
    [7,16].forEach(x=>{g.r(x,8,2,13,G[1]);g.r(x+1,9,1,12,G[0]);g.p(x,8,G[2])});g.r(11,11,3,4,G[1]);g.p(11,11,G[2]);g.p(12,13,'#2a1a0d');g.p(12,14,'#2a1a0d');
    if(v===1){g.p(5,14,'#efe6d6');g.p(10,14,'#efe6d6');g.p(15,14,'#efe6d6');g.p(19,14,'#efe6d6')}return{sh:[12.5,21.5,10,1.5]}},
  lchest(g,v){const W=['#2c221c','#4a3a30','#5e4c3e'],I=['#5a6068','#8d949c','#c5ccd4'],K=[['#8a9098','#d0d6dc'],['#a87a20','#f0c860'],['#7a3aa8','#d8a0ff']][(v||0)%3];
    g.r(4,13,17,8,W[1]);g.r(4,9,17,4,W[2]);g.r(5,8,15,1,W[2]);g.r(4,13,17,1,W[0]);[10,15,19].forEach(y=>{g.r(4,y,17,1,I[1])});g.r(4,10,17,1,I[1]);
    [[5,11],[19,11],[5,16],[19,16],[5,20],[19,20]].forEach(([x,y])=>g.p(x,y,I[2]));g.r(10,10,5,6,K[0]);g.r(11,9,3,1,K[0]);g.p(11,8,K[0]);g.p(13,8,K[0]);g.r(10,10,5,1,K[1]);g.p(12,12,'#1a1410');g.p(12,13,'#1a1410');return{sh:[12.5,21.5,10,1.5]}},
  trap(g,v){const R='#ff5a4f';g.r(4,5,17,17,'rgba(0,0,0,.28)');[[4,5,1,1],[20,5,-1,1],[4,21,1,-1],[20,21,-1,-1]].forEach(([x,y,dx,dy])=>{g.r(dx>0?x:x-2,y,3,1,R);g.r(x,dy>0?y:y-2,1,3,R)});
    if(v===0){const M='#8a8e96',D='#4e525a',L='#d9dde4'; // капкан: две дуги с зубьями, пружина в середине, цепь
      for(let x=8;x<=16;x++){g.p(x,7,M);g.p(x,18,M)}g.p(7,8,M);g.p(17,8,M);g.p(7,17,M);g.p(17,17,M);for(let y=9;y<=16;y++){g.p(6,y,D);g.p(18,y,D)}
      for(let x=8;x<=16;x+=2){g.p(x,8,L);g.p(x,9,L);g.p(x,17,L);g.p(x,16,L)}g.r(10,11,5,4,'#4a3a2c');g.r(11,12,3,2,'#c09050');g.p(19,12,D);g.p(20,13,M);g.p(21,12,D)}
    else if(v===1){g.r(6,11,13,5,'#5d626c');g.r(6,11,13,1,'#8a8e96');for(let i=0;i<4;i++)g.p(8+i*3,13,'#1a1416');g.r(6,16,13,1,'#2a2a30')}
    else{[[9,13,3],[15,12,3.5],[12,17,2.5],[17,17,2]].forEach(([x,y,r])=>{g.e(x,y,r,r*.8,'#5a5258');g.e(x-.5,y-.5,r-1,r*.6,'#8a8288')})}return{out:false}},
  altar(g,v){const S=['#2c2830','#4a4450','#6a6470','#8a8490'];g.poly([[7,22],[8,13],[17,13],[18,22]],S[1]);g.poly([[7,22],[8,13],[11,13],[10,22]],S[2]);g.r(5,11,15,2,S[3]);g.r(5,13,15,1,S[0]);
    const Rn=v?'#4a3a58':'#e0b0ff';g.l(10,15,12,18,Rn);g.l(12,18,14,15,Rn);g.l(12,15,12,20,Rn);
    return{sh:[12.5,22,8,1.5],post:v?null:g=>{pxFlame(g,12.5,10,[5,5,4,3,2,1,1],0,['#7a3aa8','#c46cff','#f0d0ff','#ffffff']);g.p(10,16,'#f0d0ff')}}},
  exit(g){const F=['#1a161d','#28232c','#3a333f','#4e4655','#6a6070'];g.r(2,2,21,21,'#7fc4d6');g.r(3,3,19,19,F[1]);g.r(4,4,17,17,'#08070a');
    for(let i=0;i<4;i++){const w=15-i*3,y=5+i*4;g.r(12.5-w/2,y,w,3,F[4-i]);g.r(12.5-w/2,y,w,1,pxMix(F[4-i],'#ffffff',.12))}g.p(2,2,F[0]);g.p(22,2,F[0]);g.p(2,22,F[0]);g.p(22,22,F[0]);return{out:false}},
  out(g){g.r(2,2,21,21,'#e3b14c');g.r(3,3,19,19,'#08070a');['#d8a060','#a8703a','#7a4a26','#4a2c16','#2a1a0e'].forEach((c,i)=>g.r(3,3+i*2,19,2,c));
    g.r(8,3,2,19,'#8a6a42');g.r(15,3,2,19,'#8a6a42');for(let y=5;y<22;y+=4)g.r(8,y,9,1,'#b08a5a');g.p(2,2,'#8a6420');g.p(22,2,'#8a6420');g.p(2,22,'#8a6420');g.p(22,22,'#8a6420');return{out:false}},
  den(g,v){const seal=v>=4;v%=4;
    if(v===0){g.r(4,10,17,12,'#8a847a');g.r(4,10,17,1,'#a8a294');g.poly([[2,10],[12.5,2],[23,10]],'#a8a090');g.poly([[2,10],[12.5,2],[12.5,10]],'#c0b8a6');g.r(5,10,2,12,'#6a645a');g.r(18,10,2,12,'#6a645a');
      g.r(9,14,7,8,'#120a06');g.r(10,13,5,1,'#120a06');g.r(10,20,5,1,'#a8602a');g.r(11,19,3,1,'#d88a3a')}
    else if(v===1){g.e(12.5,15,11,8,'#4a5656');g.e(11.5,13,9,6,'#6a7a7a');g.e(9,10,4,2,'#8a9a9a');g.e(12.5,18,5,5,'#03080a');g.r(7,18,11,5,'#03080a');[[6,15],[19,17],[16,9]].forEach(([x,y])=>{g.p(x,y,'#6fe0d8');g.p(x,y-1,'#e8fffc');g.p(x,y+1,'#2fb8c8')})}
    else if(v===2){g.e(12.5,17,10,4.5,'#3a3a1c');g.e(12.5,17,8,3,'#0c1206');g.r(8,15,9,1,'#4a6a1e');g.r(9,16,6,1,'#7a9a3a');[[3,20,1,9],[5,19,2,12],[21,20,-1,10],[19,19,-2,8]].forEach(([x,y,d,h])=>{g.l(x,y,x+d,y-h,'#6a7a30');g.r(x+d,y-h,1,3,'#6a4a24')})}
    else{g.poly([[3,22],[5,12],[20,12],[22,22]],'#4a3430');g.r(5,12,15,1,'#6a4a40');g.r(9,15,7,7,'#0a0302');g.r(8,14,2,8,'#6b4a2e');g.r(15,14,2,8,'#6b4a2e');g.r(7,13,11,2,'#8a6a42');
      g.r(17,4,4,8,'#3a2a24');g.r(17,3,4,1,'#ff8a3d');g.r(11,20,3,1,'#ff8a3d')}
    if(seal){g.a=g.a.map(c=>c&&pxMix(c,'#6e7278',.6));const r=tRnd(v+41);for(let i=0;i<40;i++){const x=7+r()*11,y=13+r()*9;g.p(x,y,r()<.5?'#a8acb2':'#c8ccd2')}}
    return{sh:[12.5,22.5,11,1.5],post:v===3&&!seal?g=>{g.e(19,1,2,1,'#8a7e74');g.p(21,0,'#6a5e54')}:null}},
  // дорога сборов — схематичные НПС (графика будет отдельным шагом): ряса своего цвета и предмет ремесла. v: 0 склад, 1 торговец, 2 кузница, 3 интендант, 4 распорядитель
  npc(g,v){const C=[['#5a3e26','#7a5a3a'],['#2e5a34','#4a7a46'],['#3e3e46','#5e5e6a'],['#7a5a30','#a07a48'],['#7a1a16','#a82a24'],['#4a4a36','#68684c']][v%6],SK='#e2b48a';
    g.poly([[7,22],[9,11],[16,11],[18,22]],C[0]);g.poly([[9,22],[10,11],[12.5,11],[12.5,22]],C[1]);g.r(9,15,7,1,v===4?'#d9b050':'#2a1c12');
    g.e(12.5,8,3.6,3.8,C[0]);g.e(12.5,8.6,2.3,2.5,SK);g.p(11.5,8.5,'#2a1a10');g.p(13.5,8.5,'#2a1a10');g.r(9,5,7,1,C[1]);
    if(v===0){g.r(15,15,7,6,'#8a5a32');g.r(15,15,7,1,'#b07a42');g.l(15,18,21,18,'#5a3a1e');g.l(18,15,18,20,'#5a3a1e')}
    else if(v===1){g.e(18.5,18,3.2,3,'#b8946a');g.r(17,14,3,2,'#8a6a42');g.p(18,18,'#ffd36a');g.p(19,18,'#ffd36a')}
    else if(v===2){g.r(9,12,7,8,'#4a3020');g.l(18,21,20,12,'#7a5a3a');g.r(18,9,6,3,'#a8acb4');g.r(18,9,6,1,'#d0d4da')}
    else if(v===3){g.e(18.5,18,3.2,2.2,'#b8743a');g.e(18.5,17.4,2.4,1.2,'#e0a060');g.p(17,17,'#fff0c0')}
    else if(v===4){g.l(20,22,20,3,'#5a3a1e');g.poly([[20,3],[24,4],[24,10],[20,11]],'#c0302a');g.r(21,6,2,2,'#ffd36a')}
    else{g.r(10.5,9.8,4,2.2,'#c8c4b8');g.r(11,11.6,3,1.2,'#a8a498');g.r(13,8,1.6,1.2,'#141010');g.l(11,7,14.6,8,'#141010');g.r(9,12,2,2,'#b89a4a'); // ветеран: седая борода, повязка на глазу, нашивка Ордена
      g.l(20,22,19,8,'#6a4a2a');g.r(17.5,8,3.5,1,'#6a4a2a');g.r(17,19,6,3,'#5a5a64');g.r(17,19,6,1,'#9aa0ac');g.p(19,20,'#7fb4ff')} // костыль, ящик с металлом
    return{sh:[12.5,22.5,6.5,1.5]}},
  fgate(g){const A='#5a5450',L='#7a746c',D='#34302e';g.r(2,6,5,17,A);g.r(18,6,5,17,A);g.r(2,6,1,17,L);g.r(18,6,1,17,L);
    g.r(1,3,23,4,L);g.r(1,3,23,1,'#9a948a');g.r(1,6,23,1,D);g.r(7,7,11,16,'#0a0606');
    g.r(8,7,2,7,'#a3262a');g.r(15,7,2,7,'#a3262a');g.p(8,14,'#a3262a');g.p(16,14,'#a3262a');g.p(9,9,'#ffd36a');g.p(15,9,'#ffd36a');
    g.r(10,20,5,1,'#6a1e12');g.r(11,19,3,1,'#c8401e');g.p(12,18,'#ff8a3a');
    return{sh:[12.5,23,11,1.5]}},
  camp(g,v){g.l(6,21,19,18,'#5a3a1e',2);g.l(6,18,19,21,'#6e4a2a',2);[[3,21],[21,21],[6,22],[17,22],[12,22]].forEach(([x,y])=>g.r(x,y,2,1,'#6a6460'));
    return{sh:[12.5,22,9.5,1.6],post:g=>pxFlame(g,12.5,18,[7,6,5,4,3,2,1],v%3)}},
  // указатели: на дороге — «в долину» (стрелка вверх), в долине — «к дороге» (стрелка вниз)
  vgo(g){return pxSign(g,-1)},vexit(g){return pxSign(g,1)},
  rpath(g,v){const r=tRnd(v+17);g.r(0,0,25,25,'#6a5236');for(let i=0;i<46;i++)g.p(r()*25,r()*25,r()<.5?'#5a4430':'#7e6444');for(let i=0;i<5;i++)g.p(r()*25,r()*25,'#8a8478');return{out:false}},
  potion(g,v){const PC=[['#ff5a4f','#a01e18'],['#6ad0ff','#1a4f8f'],['#ffb347','#a3400c']][(v||0)%3];
    g.r(11,5,3,2,'#8a5a32');g.r(11,7,3,3,'#a8bcc8');g.e(12.5,15,5.5,5.5,'#a8bcc8');g.e(12.5,15.5,4.5,4.5,PC[1]);g.e(12,15,3.5,3.5,PC[0]);g.r(8,13,9,1,PC[0]);g.p(10,12,'#ffffff');g.p(10,13,'#ffffff');g.p(15,18,PC[1]);return{sh:[12.5,21.5,6,1.5]}},
  pick(g){g.l(5,17,9,14,'#8a5a32',2);g.l(10,13,19,7,'#c9ced6');g.l(10,14,19,8,'#8a8e96');g.p(20,6,'#c9ced6');g.p(20,5,'#c9ced6');g.l(7,19,11,15,'#c9ced6');g.p(12,15,'#c9ced6');g.p(12,14,'#c9ced6');return{sh:[12.5,21,7,1.5]}},
  gold(g,v){const D='#6a4410',E='#a87420',S='#d8a640',F='#f0c458',L='#fff4c0';
    const flat=(x,y)=>{g.r(x-2,y+1,5,1,D);g.r(x-3,y,7,1,E);g.r(x-2,y-1,5,1,F);g.r(x-2,y,5,1,S);g.p(x,y-1,L);g.p(x-1,y-1,L)};
    const stack=(x,y,n)=>{for(let i=0;i<n;i++){const yy=y-i*2;g.r(x-3,yy,7,1,D);g.r(x-3,yy-1,7,1,i%2?S:E);g.p(x-3,yy-1,F)}const t=y-n*2;g.r(x-3,t,7,1,S);g.r(x-2,t-1,5,1,F);g.r(x-3,t,1,1,E);g.r(x+3,t,1,1,E);g.p(x-1,t-1,L);g.p(x,t-1,L);g.p(x,t,F)};
    if(v===0){flat(7,19);flat(16,20);flat(13,14)}
    else if(v===1){stack(10,20,4);flat(18,20);flat(17,15)}
    else{stack(8,20,6);stack(16,21,4);flat(21,15);flat(4,21);flat(12,23)}
    return{sh:[12.5,21.5,9,1.5]}},
  food(g){g.e(11,15,8,4.5,'#8a5524');g.e(10.5,14,7,3.5,'#c8904a');g.e(9,12.5,4,1.5,'#e0b070');[8,11,14].forEach(x=>{g.p(x,13,'#f0d098');g.p(x+1,14,'#f0d098')});g.poly([[15,20],[22,17],[21,21]],'#e8c25a');g.p(19,19,'#b8902e');g.r(15,20,7,1,'#b8902e');return{sh:[12.5,21.5,9,1.5]}},
  oil(g){g.r(10,5,5,2,'#3a2a1a');g.r(11,7,3,3,'#6a4a2a');g.e(12.5,15,5,6,'#b0601a');g.e(12,14.5,4,5,'#e89a3a');g.e(11,13,2,2.5,'#ffcf6a');g.p(10,12,'#fff0c0');g.r(8,16,9,1,'#8a4a14');return{sh:[12.5,21.5,6,1.5]}}
};
for(const id in PXO)ART[id]=(c,v)=>pxObj(c,id,v);
const ov=o=>o.k==='npc'?o.v:o.k==='den'?Math.max(0,ORDER.indexOf(o.b))+(o.sealed?4:0):o.k==='relic'?Math.max(0,RID(o.id)):o.k==='lchest'?o.tier:o.k==='brazier'||o.k==='altar'?(o.used?1:0):o.k==='chest'?(o.mimic?1:0):o.k==='gold'?(o.v<GF(S.floor||1)*20?0:o.v<GF(S.floor||1)*26?1:2):o.k==='trap'?['spikes','darts','rocks'].indexOf(o.kind):0;
// пиксельный штамп по строкам: символ → цвет из pal, '.' — пусто; u — размер пикселя на экране
function pxStamp(c,rows,pal,x,y,u){for(let j=0;j<rows.length;j++){const r=rows[j];for(let i=0;i<r.length;i++){const k=pal[r[i]];if(k){c.fillStyle=k;c.fillRect(Math.round(x+i*u),Math.round(y+j*u),u,u)}}}}
const PXU=()=>Math.max(2,Math.round(CS/18));
const mkBarH=()=>Math.max(5,Math.min(6,Math.round(CS/8.6))); // высота полоски здоровья врага: 5 pt (бой, шаг 4; 6в — 4→5 pt)
/* полоска над головой (владелец 2026-12-18): от верхней видимой границы фигуры, а не от клетки — прозрачные поля спрайта не в счёт.
   Отступ 5 pt, ширина 32 pt по центру фигуры. Верх фигуры считается один раз на спрайт и запоминается. */
/* бой, шаг 5 «Масштаб» (владелец 2026-12-18): фигуры крупнее внутри клетки, клетка та же (обзор, факел, дальность не меняются).
   Обычный враг ×1,2 (≈49–52 pt на iPhone SE/15), элита, Страж и легенда ×1,35 (≈55–58 pt).
   Герой ×1,35: его фигура занимает 88% картинки (скелет — 100%), так он ростом с обычного врага, не мельче. Ноги стоят на месте: масштаб от нижней точки фигуры. */
const FIG_K=1.2,FIG_KE=1.35,FIG_KH=1.35,figK=m=>m&&(m.elite||m.boss||m.legend)?FIG_KE:FIG_K;
const SPR_BOT=new WeakMap();
function sprBot(sp){let t=SPR_BOT.get(sp);if(t!==undefined)return t;t=1;try{const w=sp.width,h=sp.height,d=sp.getContext('2d').getImageData(0,0,w,h).data;
  out:for(let y=h-1;y>=0;y--)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){t=(y+1)/h;break out}}catch(e){t=1}SPR_BOT.set(sp,t);return t}
// прямоугольник фигуры: [x, y, размер]; нижняя точка фигуры остаётся там же, где была при размере в клетку
function figBox(id,v,X,Y,k){const b=sprBot(sprite(id,v)),S2=CS*k;return[X+CS/2-S2/2,Y+b*CS-b*S2,S2]}
function drawFig(id,v,X,Y,k){const[x,y,s]=figBox(id,v,X,Y,k);ctx.drawImage(sprite(id,v,Math.round(s)),x,y,s,s)}
const monFig=(m,X,Y)=>m.duel?fpDuSprite(X,Y):drawFig(skOf(m),monV(m),X,Y,figK(m));
const SPR_TOP=new WeakMap();
function sprTop(sp){let t=SPR_TOP.get(sp);if(t!==undefined)return t;t=0;try{const w=sp.width,h=sp.height,d=sp.getContext('2d').getImageData(0,0,w,h).data;
  out:for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>40){t=y/h;break out}}catch(e){t=0}SPR_TOP.set(sp,t);return t}
function mkBar(m,X,Y){const bw=32,id=skOf(m),v=monV(m),[,fy,s]=figBox(id,v,X,Y,figK(m)),top=m.duel?Y-CS*.6:fy+sprTop(sprite(id,v))*s; /* противник дуэли пробы выше обычной фигуры: полоска над шлемом */return[Math.round(X+CS/2-bw/2),Math.round(top-5-mkBarH()),bw]}
const STA_BUB=['.kkkkk.','kwwwwwk','kwwrwwk','kwwrwwk','kwwrwwk','kwwwwwk','kwwrwwk','kwwwwwk','.kkkkk.','..kk...','..k....'],
  STA_Q=['.kkkkk.','kwwwwwk','kwyyywk','kwwwywk','kwwyywk','kwwywwk','kwwwwwk','kwwywwk','.kkkkk.','..kk...','..k....'],
  STA_DISC=['..kkkkk..','.kccccck.','kchccccck','kccccccck','kccccccck','kccccccck','kccccccck','.kccccck.','..kkkkk..'],
  STA_DISC7=['.kkkkk.','kchccck','kccccck','kccccck','kccccck','kccccck','.kkkkk.'],
  STA_SKULL7=['.kkkkk.','kcwwwck','kwdwdwk','kwwwwwk','kcwwwck','kcwcwck','.kkkkk.'],
  STA_SKULL=['..kkkkk..','.kccccck.','kccwwwcck','kcwdwdwck','kcwwwwwck','kccwdwcck','kccwcwcck','.kccccck.','..kkkkk..'];
