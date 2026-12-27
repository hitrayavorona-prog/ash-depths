/* ===== 3D-дуэль: проба графики реального времени (заказ владельца 2026-12-26). =====
   Этот файл входит ТОЛЬКО в страницу 3d.html. Пиксельная игра (index.html) собирается без него и не меняется.
   Логика боя — та же, что в «Пробе боя»: шаг героя (moveHero), удар по паспорту FP_ATK, Истлевший (fpDuTick). Здесь только показ:
   трёхмерная комната 9×11 клеток (1 клетка = 1 метр), модели, движения по состояниям логики, полосы здоровья и числа урона.
   Выключатель — строка «View: 3D / 2D pixel» в настройках комнаты: «2D pixel» возвращает обычный пиксельный показ той же дуэли. */
const G3_EL={a:45,b:55,c:65},G3_W={n:7,m:8.4,f:10.4},G3_K=1.12; /* углы камеры к полу (владелец 2026-12-26: «примерно 55–60°», выбираем из 45/55/65); ширина кадра в метрах; рост моделей (как в пробах 6–8) */
const G3_LIFT=.22,G3_FIRE=48; /* сила огня жаровен */
const G3_SP={walk:1.0,back:1.07,strafe:1.35,ewalk:1.2};
const G3_EW={1:['walk',1.2],2:['walk2',.9],3:['walk3',.82]}; /* походки Истлевшего из библиотеки: 1 вразвалку, 2 шаткая, 3 расслабленная — движение и его скорость шага, м/с */ /* скорость шага в самих движениях, м/с (замер в Blender) — по ней стопа не скользит */
const g3={ok:typeof THREE!=='undefined'&&typeof GLTFLoader!=='undefined',rdy:0,err:'',n:0,fps:0,fn:0,ft:0,cx:10.5,cz:11.5,q:'',sp:[]};
FP_SET.v3='1';FP_SET.zm='m';FP_SET.cm='b';FP_SET.q3='m';FP_SET.ew='2'; /* ew — походка Истлевшего: владелец 2026-12-27 попросил показать вторую; основной кандидат по его же словам — первая, выбор за ним */
FP_ROWS_UI.unshift(['View','v3',[['1','3D'],['0','2D pixel']]],['3D zoom','zm',[['n','Near'],['m','Mid'],['f','Far']]],['3D camera','cm',[['a','45°'],['b','55°'],['c','65°']]],['3D quality','q3',[['l','Low'],['m','Mid'],['h','High']]],['Enemy walk','ew',[['1','1 Swagger'],['2','2 Unsteady'],['3','3 Casual']]]);
const g3Wrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
function g3Note(){let e=$('#g3n');if(!e){e=document.createElement('div');e.id='g3n';e.style.cssText='position:absolute;left:8px;bottom:6px;z-index:5;font:600 11px/1.2 system-ui,sans-serif;color:#cfd6e6;text-shadow:0 1px 2px #000;pointer-events:none;opacity:.85';view.append(e)}
  e.textContent=g3.err?'3D: '+g3.err+' — showing 2D':!g3.rdy?'Loading 3D… '+g3.n+'/4':FP_SET.v3!=='1'?'2D pixel view':'3D · '+g3.fps+' fps · '+({l:'Low',m:'Mid',h:'High'}[FP_SET.q3])+' · '+g3.R.domElement.width+'×'+g3.R.domElement.height+' · calls '+g3.R.info.render.calls+' · tris '+Math.round(g3.R.info.render.triangles/1000)+'k'}

/* движения: оставляем повороты костей и положение таза; у таза убираем уход по полу — место персонажа задаёт логика игры */
function g3Clip(c,mode){c.tracks=c.tracks.filter(t=>/\.quaternion$/.test(t.name)||/Hips\.position$/.test(t.name));
  const t=c.tracks.find(t=>/Hips\.position$/.test(t.name));
  if(t){const v=t.values,T=t.times,n=T.length,x0=v[0],z0=v[2],dx=v[3*n-3]-x0,dz=v[3*n-1]-z0,T0=T[0],TT=(T[n-1]-T0)||1;for(let i=0;i<n;i++){const k=mode==='keep'?0:(T[i]-T0)/TT;v[3*i]-=x0+dx*k;v[3*i+2]-=z0+dz*k}}
  return c}
function g3Char(g,modes){const root=g.scene,mats=[];root.scale.setScalar(G3_K);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.material=o.material.clone();const m=o.material;if(m.emissive&&m.map){m.emissiveMap=m.map;m.emissive.setRGB(1,1,1);m.emissiveIntensity=G3_LIFT}mats.push(m)}}); /* лёгкая собственная подсветка: фигуры читаются и в тени */
  const mx=new THREE.AnimationMixer(root),A={};
  for(const c of g.animations){g3Clip(c,modes[c.name]||'loop');const a=mx.clipAction(c);a.play();a.paused=true;a.setEffectiveWeight(0);A[c.name]={a,w:0,t:0,d:c.duration}}
  const bl=new THREE.Mesh(new THREE.CircleGeometry(.42,20),new THREE.MeshBasicMaterial({map:g3.blobT,transparent:true,depthWrite:false,opacity:.55}));bl.rotation.x=-Math.PI/2;bl.position.y=.02;bl.renderOrder=1;g3.sc.add(root,bl);
  return{root,mx,A,mats,bl,ang:Math.PI/2,face:Math.PI/2,lx:0,ly:0,vx:0,vy:0,fl:0,ft:0,hp:-1}}
/* одно движение — цель, остальные плавно уходят; веса всегда в сумме 1 */
function g3Mix(C,name,fade,dt){let s=0;for(const k in C.A){const q=C.A[k],st=fade>0?dt/fade:1;q.w+=Math.max(-st,Math.min(st,(k===name?1:0)-q.w));s+=q.w}
  if(!(s>0)){C.A[name].w=s=1}for(const k in C.A){const q=C.A[k];q.a.setEffectiveWeight(q.w/s)}}
function g3Loop(C,name,rate,dt){const q=C.A[name];if(!q)return;q.t=((q.t+dt*rate)%q.d+q.d)%q.d;q.a.time=q.t}
function g3Turn(C,to,rate,dt){const d=g3Wrap(to-C.ang),m=rate*Math.PI/180*dt;C.ang=g3Wrap(C.ang+Math.max(-m,Math.min(m,d)))}
function g3Place(C,x,y){C.root.position.set(x,0,y);C.root.rotation.y=Math.PI/2-C.ang;C.bl.position.x=x;C.bl.position.z=y}
function g3Flash(C,dt){if(C.fl>0){C.fl=Math.max(0,C.fl-dt/.16)}for(const m of C.mats){if(!m.emissive)continue;m.emissive.setRGB(1,1-.2*C.fl,1-.36*C.fl);m.emissiveIntensity=G3_LIFT+C.fl*1.1}}

function g3Start(){if(g3.R||g3.err)return;if(!g3.ok){g3.err='library not loaded';return g3Note()}
  let R;try{R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){g3.err='WebGL is not available';return g3Note()}
  g3.R=R;R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.shadowMap.enabled=true;R.shadowMap.type=THREE.VSMShadowMap; /* тени мягкие (размытая карта теней) */R.setClearColor(0x060507,1);
  const c=R.domElement;c.id='g3cv';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;display:none';cv.before(c);
  {const v=g3.vg=document.createElement('div');v.style.cssText='position:absolute;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse 75% 62% at 50% 50%,rgba(4,3,6,0) 55%,rgba(4,3,6,.62) 100%)';cv.before(v)} /* края кадра уходят в темноту — глубина помещения; неподвижный слой, каждый кадр не перерисовывается */
  const sc=g3.sc=new THREE.Scene();g3.cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);g3.v=new THREE.Vector3();
  /* свет: холодный рассеянный + «луна» с тенями + тёплые жаровни на стенах + слабая подсветка со стороны камеры */
  g3.hemi=new THREE.HemisphereLight(0xa6b4cc,0x1c1a1c,.34);sc.add(g3.hemi);
  const moon=g3.moon=new THREE.DirectionalLight(0xd0daf0,.85);moon.position.set(10.5-3.5,16,11.5+4.5);moon.target.position.set(10.5,0,11.5);moon.castShadow=true;
  Object.assign(moon.shadow.camera,{left:-7,right:7,top:8,bottom:-8,near:1,far:34});moon.shadow.bias=-.0004;moon.shadow.normalBias=.03;moon.shadow.radius=5;moon.shadow.blurSamples=10;sc.add(moon,moon.target);
  const fill=new THREE.DirectionalLight(0xfff0e2,.45);fill.position.set(10.5+3,6,11.5+12);fill.target.position.set(10.5,1,11.5);sc.add(fill,fill.target);g3.fill=fill;
  const rim=new THREE.DirectionalLight(0xc4d4ff,.5);rim.position.set(10.5-2,7,11.5-12);rim.target.position.set(10.5,1,11.5);sc.add(rim,rim.target);g3.rim=rim; /* контровой: силуэты отделяются от пола */
  g3.fire=[];const glow=g3Tex(64,(x,r)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,225,160,1)');g.addColorStop(.3,'rgba(255,150,50,.75)');g.addColorStop(1,'rgba(255,90,20,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  g3.blobT=g3Tex(64,x=>{const g=x.createRadialGradient(32,32,4,32,32,32);g.addColorStop(0,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  for(const[bx,bz]of[[6.3,6.3],[14.7,6.3],[6.3,16.7],[14.7,16.7]]){const L=new THREE.PointLight(0xffa25a,G3_FIRE,8.5,2);L.position.set(bx+(bx<10?.25:-.25),1.55,bz+(bz<10?.25:-.25)); /* жаровни по углам: тёплые пятна света, середина комнаты — холодная */
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(bx,1.32,bz);s.scale.set(.6,.75,1);s.material.opacity=.7;sc.add(L,s);g3.fire.push({L,s,ph:Math.random()*9})}
  g3.spT=glow;
  const under=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({color:0x050406}));under.rotation.x=-Math.PI/2;under.position.set(10.5,-.03,11.5);sc.add(under);
  /* вокруг комнаты — каменный массив подземелья вместо чёрной пустоты: с севера и с боков вровень со стенами, с юга — низкий порог, чтобы не закрывать пол */
  {const rt=g3Tex(256,x=>{x.fillStyle='#4a4642';x.fillRect(0,0,256,256);let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
      for(let i=0;i<260;i++){const v=40+rnd()*60|0;x.fillStyle='rgba('+v+','+(v-4)+','+(v-8)+',.22)';x.beginPath();x.ellipse(rnd()*256,rnd()*256,6+rnd()*26,5+rnd()*18,rnd()*3,0,7);x.fill()}
      x.strokeStyle='rgba(12,10,10,.6)';for(let i=0;i<26;i++){x.lineWidth=1+rnd()*1.6;x.beginPath();let px=rnd()*256,py=rnd()*256;x.moveTo(px,py);for(let k=0;k<5;k++){px+=(rnd()-.5)*70;py+=(rnd()-.5)*70;x.lineTo(px,py)}x.stroke()}});
    const box=(x0,x1,z0,z1,hh,col)=>{const t=rt.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set((x1-x0)/3.2,(z1-z0)/3.2);t.needsUpdate=true;
      const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,hh,z1-z0),new THREE.MeshStandardMaterial({map:t,roughness:1,metalness:0,color:col||0xb4aea8}));m.position.set((x0+x1)/2,hh/2-.02,(z0+z1)/2);sc.add(m)};
    box(-14,35,-18,5.32,2.8);box(-14,5.32,5.32,17.7,2.8);box(15.68,35,5.32,17.7,2.8);box(-14,35,17.7,44,.5,0x6c6864);box(5.32,15.68,17,17.7,.5,0x7c7874)}
  const L=new GLTFLoader(),get=n=>new Promise((ok,no)=>L.load('3d/'+n+'.glb',g=>{g3.n++;g3Note();ok(g)},undefined,no));
  Promise.all(['room','dummy','hero','enemy'].map(get)).then(([room,dummy,hero,enemy])=>{
    /* комната: в Blender x — поперёк, y — вглубь от южного края; здесь x = клетки игры, z = «вниз по карте» */
    room.scene.position.set(10.5,0,17);room.scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;if(/^floor/.test(o.name)){o.material.roughness=.8;if(o.material.normalScale)o.material.normalScale.multiplyScalar(1.7)}o.castShadow=!/^floor/.test(o.name)&&!/^brazier/.test(o.name);const m=o.material;if(/^brazier/.test(o.name)&&m.map){m.emissiveMap=m.map;m.emissive.setRGB(1,.75,.5);m.emissiveIntensity=.85}}}); /* угли жаровен светятся сами */sc.add(room.scene);
    g3.d={root:dummy.scene,hp:-1,wb:0};dummy.scene.scale.setScalar(.92);dummy.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});sc.add(dummy.scene);
    g3.h=g3Char(hero,{fall:'keep'});for(const m of g3.h.mats)m.color.multiplyScalar(1.4); /* тёмный доспех героя: поднимаем яркость, чтобы детали читались */g3.e=g3Char(enemy,{fall:'keep'});g3.rdy=1;g3Q();g3Note()}).catch(e=>{g3.err='models failed to load';console.error(e);g3Note()});
  g3Note()}
function g3Tex(n,f){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
/* качество: точек на точку экрана и тени */
function g3Q(){const q=FP_SET.q3,w=view.clientWidth,h=view.clientHeight,sig=q+w+'x'+h;if(g3.q===sig||!w)return;g3.q=sig;const R=g3.R;
  R.setPixelRatio(Math.min(devicePixelRatio||1,q==='l'?1:q==='m'?1.5:2));R.setSize(w,h,false);
  const sh=q!=='l',ms=q==='h'?2048:1024;if(R.shadowMap.enabled!==sh||g3.moon.shadow.mapSize.x!==ms){R.shadowMap.enabled=sh;g3.moon.castShadow=sh;g3.moon.shadow.mapSize.set(ms,ms);if(g3.moon.shadow.map){g3.moon.shadow.map.dispose();g3.moon.shadow.map=null}g3.sc.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}

/* герой: место и удар — из логики; здесь — куда смотрит и какое движение показываем */
function g3Hero(dt,now){const C=g3.h,E=fpDuOn()?fpDu:null,A=C.A;
  let dx=S.hx-C.lx,dy=S.hy-C.ly;C.lx=S.hx;C.ly=S.hy;if(Math.hypot(dx,dy)>.6)dx=dy=0; /* героя перенесли — это не шаг */
  if(dt>0){const k=Math.min(1,dt*14);C.vx+=(dx/dt-C.vx)*k;C.vy+=(dy/dt-C.vy)*k}
  const v=Math.hypot(C.vx,C.vy),mov=v>.25,ma=Math.atan2(C.vy,C.vx);
  let tg=null;if(E){if(E.st!=='dead')tg=[E.x,E.y]}else{const o=S.obj[10*W+10];if(o&&o.m&&o.m.dummy){const q=kbOff(o.m);tg=[10.5+q[0],10.5+q[1]]}}
  const td=tg?Math.hypot(tg[0]-S.hx,tg[1]-S.hy):99;C.cmb=!!tg&&td<(C.cmb?3.7:3.1)&&!(E&&E.over); /* рядом противник — боевой режим: лицом к нему */
  let sw=null;for(const f of FX)if(f.k==='hsw'&&now>=f.t0&&!f.g3x&&(!sw||f.t0>sw.t0))sw=f;
  let st='idle',fade=.16,face=C.face,turn=720,e=0;
  if(sw){e=now-sw.t0;if(sw.h&&e>sw.h[0])e=Math.max(sw.h[0],e-sw.h[1]); /* пауза попадания: движение стоит на контакте */
    if(e>=417||(mov&&e>217)){sw.g3x=1;sw=null}} /* паспорт удара: 417 мс; после контакта шаг обрывает возврат — как в пиксельной пробе */
  const hh=FX.find(f=>f.k==='hhit'&&now>=f.t0&&now-f.t0<330);
  if(E&&E.over==='lost'){st='fall';C.ft=Math.min(A.fall.d-.03,C.ft+dt*1.2);A.fall.a.time=C.ft;fade=.1}
  else{C.ft=0;
    if(sw){st='slash';fade=.05;turn=1800;face=Math.atan2(sw.dy,sw.dx);A.slash.a.time=(e<150?5+8*Math.pow(e/150,1.15):13+11*Math.pow((e-150)/267,.8))/24} /* замах 150 мс → контакт (кадр 13) → возврат 267 мс */
    else if(hh){st='hit';fade=.05;A.hit.a.time=(1+10*(now-hh.t0)/330)/24;if(C.cmb)face=Math.atan2(tg[1]-S.hy,tg[0]-S.hx)}
    else if(C.cmb){face=Math.atan2(tg[1]-S.hy,tg[0]-S.hx);
      if(!mov)st='stance';else{const r=g3Wrap(ma-face),ar=Math.abs(r),was=C.st,f0=was==='walk'?.36:.28,b0=was==='back'?.64:.72;st=ar<Math.PI*f0?'walk':ar>Math.PI*b0?'back':'strafe';C.sd=r<0?1:-1}} /* вбок: влево — движение как есть, вправо — оно же в обратную сторону (без зеркала) */
    else if(mov){st='walk';face=ma}else st='idle'}
  C.st=st;C.face=face;g3Turn(C,face,turn,dt);
  const K=G3_K;g3Loop(C,'idle',1,dt);g3Loop(C,'stance',1,dt);
  if(st==='walk'||A.walk.w>0)g3Loop(C,'walk',st==='walk'?Math.max(.5,v/(G3_SP.walk*K)):1,dt);
  if(st==='back'||A.back.w>0)g3Loop(C,'back',st==='back'?Math.max(.4,v/(G3_SP.back*K)):1,dt);
  if(st==='strafe'||A.strafe.w>0)g3Loop(C,'strafe',(C.sd||1)*(st==='strafe'?Math.max(.4,v/(G3_SP.strafe*K)):1),dt);
  if(C.was==='slash'&&st!=='slash')C.out=.14;C.was=st;if(C.out>0){fade=Math.max(fade,.14);C.out-=dt}
  g3Mix(C,st,fade,dt);if(hh&&now-hh.t0<40)C.fl=Math.max(C.fl,.7);g3Flash(C,dt);g3Place(C,S.hx,S.hy);C.mx.update(0)}

/* Истлевший: состояние и время состояния — из fpDuTick; движение «удар» растянуто по тем же отрезкам, что и рисованные кадры */
function g3Enemy(dt,now){const C=g3.e,E=fpDuOn()?fpDu:null;C.root.visible=C.bl.visible=!!E;if(!E)return;
  if(g3.eRef!==E){g3.eRef=E;C.ft=0;C.hp=E.m.hp;C.ang=E.a;for(const k in C.A)C.A[k].w=0;C.A.stance.w=1}
  const T=DU_T,t=E.t,A=C.A,sl=f=>{A.slash.a.time=Math.min(A.slash.d-.01,f/24)},EW=G3_EW[FP_SET.ew]||G3_EW[1],wn=A[EW[0]]?EW[0]:'walk';let st='stance',fade=.16,ang=E.a;
  switch(E.st){
    case'walk':st=wn;break;
    case'start':st=t>160?wn:'stance';fade=.26;break;
    case'go':st=wn;fade=.2;break;
    case'ent':{const D=(E.ent[2]-1)*T.ent+T.otv;st='slash';sl(3*Math.min(1,t/D));fade=.2;break}
    case'otv':st='slash';sl(3*Math.min(1,t/T.otv));fade=.09;break;
    case'wind':{const[a,b,c]=T.wind;st='slash';sl(t<a?3+4*t/a:t<a+b?7+4*(t-a)/b:11+1.5*Math.min(1,(t-a-b)/c));if(E.lk)ang=E.la;fade=.08;break} /* замах: подъём 110 мс, удержание 300 мс, срыв 50 мс */
    case'k':st='slash';sl(12.5+2*Math.min(1,t/T.k));ang=E.la;fade=.03;break; /* контакт — кадр 14 движения */
    case'hit':st='slash';sl(14.5+4.5*Math.min(1,t/200));ang=E.la;fade=.03;break;
    case'miss':st='slash';sl(t<190?14.5+3*t/190:17.5+8.5*Math.min(1,(t-190)/540));ang=E.la;fade=.03;break; /* промах: клинок уходит дальше, возврат долгий — окно для ответа */
    case'hurt':st='hit';A.hit.a.time=(1+12*Math.min(1,t/350))/24;fade=.05;break;
    case'dead':st='fall';C.ft=Math.min(A.fall.d-.03,C.ft+dt*1.35);A.fall.a.time=C.ft;fade=.08;break}
  if(ang===undefined)ang=E.a;g3Turn(C,ang,1100,dt);
  g3Loop(C,'stance',1,dt);for(const k in G3_EW){const[n,sp]=G3_EW[k];if(A[n]&&(st===n||A[n].w>0))g3Loop(C,n,Math.max(.35,+FP_SET.ev/(sp*G3_K)),dt)}
  g3Mix(C,st,fade,dt);if(E.m.hp<C.hp)C.fl=1;C.hp=E.m.hp;g3Flash(C,dt);g3Place(C,E.x,E.y);C.bl.material.opacity=E.st==='dead'?Math.max(0,.55-C.ft*.4):.55;C.mx.update(0)}
function g3Dummy(dt){const D=g3.d,o=S.obj[10*W+10],on=!!(o&&o.m&&o.m.dummy);D.root.visible=on;if(!on){D.hp=-1;return}
  const q=kbOff(o.m);if(D.hp>=0&&o.m.hp<D.hp)D.wb=1;D.hp=o.m.hp;D.wb=Math.max(0,D.wb-dt*2.6);
  const a=Math.atan2(10.5+q[1]-S.hy,10.5+q[0]-S.hx),k=Math.sin(D.wb*D.wb*14)*D.wb*.16;D.root.position.set(10.5+q[0],0,10.5+q[1]);D.root.rotation.set(Math.sin(a)*k,0,-Math.cos(a)*k)}

function g3Cam(w,h,dt,shake){const cam=g3.cam,vw=G3_W[FP_SET.zm]||8.4,vh=vw*h/w,el=(G3_EL[FP_SET.cm]||55)*Math.PI/180,se=Math.sin(el),ce=Math.cos(el);
  /* герой — чуть ниже середины экрана (внизу кнопки); по бокам камера не выезжает за стены */
  const x0=6-.9+vw/2,x1=15+.9-vw/2,tx=x0<x1?Math.max(x0,Math.min(x1,S.hx)):10.5;
  /* по высоте: герой ниже середины (впереди больше места); кадр не уходит выше верха северной стены и ниже южного порога — экран занят комнатой, а не пустотой */
  const za=5.3+(vh/2-1.25-2.8*ce)/se,zb=17.7-(vh/2-1.5)/se,tz=Math.max(Math.min(za,zb),Math.min(Math.max(za,zb),S.hy-(.9*ce+vh*.12)/se));
  const k=g3.snap?1:Math.min(1,dt*7);g3.snap=0;g3.cx+=(tx-g3.cx)*k;g3.cz+=(tz-g3.cz)*k;
  cam.left=-vw/2;cam.right=vw/2;cam.top=vh/2;cam.bottom=-vh/2;cam.updateProjectionMatrix();
  const sx=shake?(Math.random()-.5)*shake*.14:0,sy=shake?(Math.random()-.5)*shake*.14:0;
  cam.position.set(g3.cx+sx,se*60+sy,g3.cz+ce*60);cam.lookAt(g3.cx+sx,sy,g3.cz);cam.updateMatrixWorld()}
/* точка экрана → точка пола (для нажатий) и обратно (для подписей) */
function g3Ground(px,py,w,h){const cam=g3.cam,o=new THREE.Vector3(px/w*2-1,-(py/h*2-1),-1).unproject(cam),d=new THREE.Vector3();cam.getWorldDirection(d);const t=-o.y/d.y;return[o.x+d.x*t,o.z+d.z*t]}
function g3P(x,y,hh,w,h){g3.v.set(x,hh,y).project(g3.cam);return[(g3.v.x*.5+.5)*w,(-g3.v.y*.5+.5)*h]}

/* подписи поверх сцены — на прежнем холсте игры (он же принимает нажатия): полосы здоровья, числа урона, красная кромка при ранении */
function g3Hud(w,h,now){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const E=fpDuOn()?fpDu:null;
  const bar=(x,y,k,nm)=>{const bw=58,bh=6;ctx.fillStyle='rgba(8,6,10,.78)';ctx.fillRect(x-bw/2-1.5,y-1.5,bw+3,bh+3);ctx.fillStyle='#3a1414';ctx.fillRect(x-bw/2,y,bw,bh);ctx.fillStyle=k>.5?'#d8483a':k>.25?'#e0762c':'#f0b030';ctx.fillRect(x-bw/2,y,bw*Math.max(0,Math.min(1,k)),bh);
    if(nm){ctx.font='600 11px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(nm,x,y-5);ctx.fillStyle='#e8e2d6';ctx.fillText(nm,x,y-5)}};
  const txt=(t,X,Y,p,sz,col)=>{ctx.save();ctx.globalAlpha=p>.65?Math.max(0,(1-p)/.35):1;ctx.font='800 '+sz+'px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(t,X,Y);ctx.fillStyle=col||'#fff';ctx.fillText(t,X,Y);ctx.restore()};
  if(E&&E.st!=='dead'){const[x,y]=g3P(E.x,E.y,2.28,w,h);bar(x,y,E.m.hp/E.m.max,E.m.name)}
  else if(!E&&g3.d.root.visible){const o=S.obj[10*W+10],p=g3.d.root.position,[x,y]=g3P(p.x,p.z,2.2,w,h);bar(x,y,o.m.hp/o.m.max,'')}
  for(const f of FX){const p=(now-f.t0)/1000;if(p<0||p>=1)continue;
    if(f.k==='mtxt'){const m=f.o&&f.o.m,pos=m&&m.duel&&fpDu?[fpDu.x,fpDu.y]:m&&m.dummy?[g3.d.root.position.x,g3.d.root.position.z]:f.pos;if(!pos)continue;f.pos=pos;const[x,y]=g3P(pos[0],pos[1],1.75,w,h);txt(f.t,x,y-(f.up||0)*26-p*36,p,f.big?24:19,f.col);
      if(!f.g3s){f.g3s=1;g3Spark(pos[0],pos[1])}}
    if(f.k==='htxt'){const[x,y]=g3P(S.hx,S.hy,2.05,w,h);txt(f.t,x+(f.dx||.3)*52,y-p*34,p,18,f.col)}
    if(f.k==='edge'&&p<.4&&!RM){const a=.5*(1-p/.4),g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.72);g.addColorStop(0,'rgba(200,20,10,0)');g.addColorStop(1,'rgba(200,20,10,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}}}
/* вспышка в точке попадания */
function g3Spark(x,y){const dx=x-S.hx,dy=y-S.hy,l=Math.hypot(dx,dy)||1,s=new THREE.Sprite(new THREE.SpriteMaterial({map:g3.spT,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true}));
  s.position.set(x-dx/l*.3,1.25,y-dy/l*.3);g3.sc.add(s);g3.sp.push({s,t:0})}
function g3Fx(dt,now){for(const f of g3.fire){const k=.86+.1*Math.sin(now*.011+f.ph)+.06*Math.sin(now*.027+f.ph*2);f.L.intensity=(g3.fk||G3_FIRE)*k;f.s.scale.set(.6*k,.8*k,1)}
  for(const q of g3.sp){q.t+=dt;const p=q.t/.13;q.s.scale.setScalar(.35+p*.9);q.s.material.opacity=Math.max(0,1-p)}
  g3.sp=g3.sp.filter(q=>{if(q.t<.13)return true;g3.sc.remove(q.s);q.s.material.dispose();return false})}

function g3Show(on){const c=g3.R&&g3.R.domElement;if(!c||g3.vis===on)return;g3.vis=on;c.style.display=on?'block':'none';if(g3.vg)g3.vg.style.display=on?'block':'none';g3.snap=1;g3Note();if(!on){snap=true}}
/* кадр: логика — те же вызовы, что в общем кадре игры (15-render.js), показ — трёхмерный. Не в комнате пробы или при «2D pixel» работает прежний кадр без изменений */
const g3Frame2d=frame;
frame=function(ts){
  if(!(g3.rdy&&fpOn&&FP_SET.v3==='1'&&onMap()&&S&&S.t&&view.clientWidth)){g3Show(0);return g3Frame2d(ts)}
  g3Show(1);if(fpClk)ts=performance.now();
  const raw=ts-last,dt=Math.min(.05,raw/1000||0);last=ts;gapTick();rstTick(dt,raw);vitalTick(raw);
  if(!$('#dlg').hidden)document.querySelectorAll('#dB canvas.retcv').forEach(cv=>drawRet(cv,ts));
  const w=view.clientWidth,h=view.clientHeight;
  fpContact(performance.now());
  if(!(performance.now()<mfStop)){moveHero(dt);fpDuTick(dt);chaseMove(dt);retMove(dt);mapFightTick();if(!busy())susTick(performance.now())}trTick(dt);fxBar();chgTick();dangerUi();ctlDimTick(performance.now());if(admNoCdOn&&inRaid()){H_().chg=maxChg();if((S.arrows||0)<20)S.arrows=20}if(admGodOn&&inRaid()&&H_().hp<maxHp())H_().hp=maxHp();ax=S.hx-.5;ay=S.hy-.5;
  const now=performance.now();fpAtUi(now);mfAtkUi(now);techUi();
  FX=FX.filter(f=>now-f.t0<(f.k==='txt'?1900:f.k==='death'?4200:f.k==='wind'?2100:1100));let shake=0;
  for(const f of FX){const p=(now-f.t0)/1000;if(p<0)continue;if(f.k==='shk'&&p<.16)shake=Math.max(shake,f.a*(1-p/.16))}FXs=RM?0:shake;
  try{g3Q();g3Hero(dt,now);g3Enemy(dt,now);g3Dummy(dt);g3Fx(dt,now);g3Cam(w,h,dt,FXs);g3.R.render(g3.sc,g3.cam);g3Hud(w,h,now)}catch(e){console.error(e);g3.err='render error: '+(e&&e.message||e);g3.rdy=0;g3Show(0);g3Note()} /* сбой показа не останавливает игру: дальше идёт обычный пиксельный кадр */
  {const t=fpClk?fpClk.real():performance.now();g3.fn++;if(t-g3.ft>=1000){g3.fps=Math.round(g3.fn*1000/(t-g3.ft));g3.fn=0;g3.ft=t;g3Note()}}
  requestAnimationFrame(frame)};
/* нажатие на экран: игра переводит точку экрана в клетку по своей плоской камере. В 3D подставляем ей такую камеру, при которой получится точка пола под пальцем (или сам противник, если нажали на его фигуру) */
view.addEventListener('pointerup',e=>{if(!g3.vis)return;const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,w=r.width,h=r.height;let[wx,wy]=g3Ground(px,py,w,h);
  const T=fpDuOn()&&fpDu.st!=='dead'?[fpDu.x,fpDu.y]:g3.d&&g3.d.root.visible?[g3.d.root.position.x,g3.d.root.position.z]:null;
  if(T){const a=g3P(T[0],T[1],0,w,h),b=g3P(T[0],T[1],2.1,w,h),hw=(g3P(T[0]+.5,T[1],0,w,h)[0]-a[0]);if(Math.abs(px-a[0])<hw&&py<a[1]+hw*.5&&py>b[1]){wx=T[0];wy=T[1]}}
  camX=wx*CS-px;camY=wy*CS-py},true);
/* вход: страница 3d.html сразу открывает комнату пробы с Истлевшим. «Exit» ведёт в обычную игру */
fpExit=function(){location.href='./'};
setTimeout(()=>{try{if(!S)return;fpStart();const b=$('#fpB [data-k=op][data-v=i]');if(b)b.click();g3Start();if(typeof __ash==='object'){__ash.g3=g3;g3.stop=v=>{fpDuTime(v?.0004:+FP_SET.ts)};g3.fx=()=>FX}}catch(e){console.error(e)}},0);
