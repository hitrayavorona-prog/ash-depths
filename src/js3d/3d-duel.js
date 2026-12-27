/* ===== 3D-дуэль: проба графики реального времени (заказ владельца 2026-12-26). =====
   Этот файл входит ТОЛЬКО в страницу 3d.html. Пиксельная игра (index.html) собирается без него и не меняется.
   Логика боя — та же, что в «Пробе боя»: шаг героя (moveHero), удар по паспорту FP_ATK, Истлевший (fpDuTick). Здесь только показ:
   трёхмерная комната 9×11 клеток (1 клетка = 1 метр), модели, движения по состояниям логики, полосы здоровья и числа урона.
   Выключатель — строка «View: 3D / 2D pixel» в настройках комнаты: «2D pixel» возвращает обычный пиксельный показ той же дуэли. */
const G3_EL={a:45,b:55,c:65,d:70,e:75,f:80,g:85,p:60,q:70},G3_PF={p:30,q:30},G3_W={n:7,m:8.4,f:10.4},G3_K=1.12; /* углы камеры к полу (владелец 2026-12-26: «примерно 55–60°», выбираем из 45/55/65); ширина кадра в метрах; рост моделей (как в пробах 6–8) */
const G3_LIFT=.22,G3_FIRE=48,G3_HL=15,G3_KEY=.85,G3_ENV=.9; /* собственная подсветка фигур; сила огня жаровен; факел героя; мягкий свет на фигуре героя; сила отражений на металле доспеха */
/* ОПЫТЫ УДАРА (заказ владельца 2026-12-27: «добиться убедительного ощущения одного обычного удара мечом»). Всё ниже — только 3D-страница и только проба, не утверждённый баланс */
const G3_ST={417:[150,417],550:[200,550],650:[235,650]}; /* длительность удара героя, мс: [контакт, всего]. 417 — паспорт удара; 550 и 650 — сравнительная проба, доля замаха та же */
const G3_HS={0:[0,0],55:[55,90],70:[70,105],90:[90,135]}; /* стоп-кадр, мс: [герой попал, попали по герою]. 55/90 — как в логике пробы */
const G3_POISE=2500,G3_CF=13.12,G3_TRL=.07,G3_TRN=64; /* сколько мс Истлевшего нельзя сбить повторно; кадр нового удара, на котором клинок проходит тело цели (замер в Blender); жизнь следа клинка, с; длина ленты следа */
const G3_SP={walk:1.0,back:1.07,strafe:1.35,ewalk:1.2};
const G3_EW={1:['walk',1.2],2:['walk2',.9],3:['walk3',.82]}; /* походки Истлевшего из библиотеки: 1 вразвалку, 2 шаткая, 3 расслабленная — движение и его скорость шага, м/с */ /* скорость шага в самих движениях, м/с (замер в Blender) — по ней стопа не скользит */
const g3={ok:typeof THREE!=='undefined'&&typeof GLTFLoader!=='undefined',rdy:0,err:'',n:0,fps:0,fn:0,ft:0,cx:10.5,cz:11.5,q:'',sp:[],ch:[],tr:{p:[],cont:0},sr:null};
FP_SET.v3='1';FP_SET.zm='m';FP_SET.cm='b';FP_SET.q3='m';FP_SET.ew='2';FP_SET.sl='n';FP_SET.st3='417';FP_SET.hs='70';FP_SET.sg='p';FP_SET.fx3='1';FP_SET.hl='1';FP_SET.rl='a';FP_SET.hp3='c';FP_SET.dbg='0'; /* ew — походка Истлевшего: владелец 2026-12-27 попросил показать вторую; основной кандидат по его же словам — первая, выбор за ним */
FP_ROWS_UI.unshift(['Strike motion','sl',[['n','New'],['o','Old']]],['Strike time','st3',[['417','417 ms'],['550','550'],['650','650']]],['Hitstop','hs',[['0','Off'],['55','55 ms'],['70','70'],['90','90']]],['Stagger','sg',[['a','Every hit'],['p','Once / 2.5 s'],['v','Never']]],
  ['Strike FX','fx3',[['1','Trail + impact'],['0','Off']]],['Room look','rl',[['a','Soft (adventure)'],['d','Dark (before)']]],['Hero light','hl',[['1','On'],['0','Off']]],['Hero on screen','hp3',[['c','Clear of buttons'],['l','Lower']]],['Columns','col',[['t','See-through'],['s','Solid (before)']]],['Miss reason','mr',[['1','Show'],['0','Hide']]],['Enemy behaviour','ep',[['e','Slash + lunge'],['d','One attack (all together)'],['0','Before'],['a','Closer + lunge'],['b','Closer + blade zone'],['c','All three']]],['Enemy attacks from','eg',[['1.45','1.45 m (before)'],['1.2','1.20'],['1.05','1.05']]],['Enemy lunge','el',[['0','Off (before)'],['0.15','0.15 m'],['0.3','0.30 m'],['0.5','0.50 m']]],['Controls','ui',[['c','Current'],['k','Compact (trial)']]],['Body gap','bg',[['0.6','0.60 (before)'],['0.9','0.90'],['1','1.00']]],['Enemy aim lock','al',[['350','0.35 s (before)'],['200','0.20 s'],['120','0.12 s']]],['Hit debug','dbg',[['0','Off'],['1','On']]],
  ['View','v3',[['1','3D'],['0','2D pixel']]],['3D zoom','zm',[['n','Near'],['m','Mid'],['f','Far']]],['3D camera','cm',[['a','45°'],['b','55°'],['c','65°'],['d','70°'],['e','75°'],['f','80°'],['g','85°'],['p','Persp 60°'],['q','Persp 70°']]],['Figures','fg',[['n','As is'],['s','Stocky']]],['3D quality','q3',[['l','Low'],['m','Mid'],['h','High']]],['Enemy walk','ew',[['1','1 Swagger'],['2','2 Unsteady'],['3','3 Casual']]]);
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
  const B=n=>root.getObjectByName('mixamorig'+n);
  return{root,mx,A,mats,bl,ang:Math.PI/2,face:Math.PI/2,lx:0,ly:0,vx:0,vy:0,fl:0,ft:0,hp:-1,lift:G3_LIFT,sp:[B('Spine'),B('Spine1'),B('Spine2')].filter(Boolean),hd:B('Head'),rh:B('RightHand'),la:B('LeftArm'),lf:B('LeftForeArm'),ra:B('RightArm'),rf:B('RightForeArm'),xb:[B('LeftArm'),B('LeftForeArm'),B('RightArm'),B('RightForeArm'),B('RightHand')].filter(Boolean)}}
/* меч героя: самый длинный предмет в правой кисти. Запоминаем начало клинка (от гарды) и остриё в осях меча — по ним замер, след и точка контакта */
function g3Sword(C,ms){if(!C.rh)return;C.root.updateMatrixWorld(true);const G=new Map();C.rh.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh){o.geometry.computeBoundingBox();const n=o.parent&&o.parent.isGroup&&o.parent!==C.rh&&!o.parent.isBone?o.parent:o,bx=G.get(n)||new THREE.Box3();bx.union(o.geometry.boundingBox);G.set(n,bx);(n.g3m=n.g3m||[]).push(o)}});
  let n=null,bx=null,L=0;for(const[k,b]of G){const s=b.getSize(new THREE.Vector3()),l=Math.max(s.x,s.y,s.z);if(l>L){L=l;n=k;bx=b}}if(!n)return;
  const s=bx.getSize(new THREE.Vector3()),ax=s.x>=s.y&&s.x>=s.z?'x':s.y>=s.z?'y':'z',c=bx.getCenter(new THREE.Vector3()),p0=c.clone(),p1=c.clone();p0[ax]=bx.min[ax];p1[ax]=bx.max[ax];
  const hl=n.worldToLocal(new THREE.Vector3().setFromMatrixPosition(C.rh.matrixWorld)),pm=Math.abs(hl[ax]-p0[ax])<Math.abs(hl[ax]-p1[ax])?p0:p1,tip=pm===p0?p1:p0;
  C.sw={n,base:pm.clone().lerp(tip,.3),tip:tip.clone()};if(!ms)for(const o of n.g3m){const m=o.material;m.userData.lx=.1}} /* ms — только замер: вид оружия не трогаем */
/* читаемость героя (владелец 2026-12-27: не белая обводка, а «мягкий дополнительный свет на персонаже, читаемые металлические поверхности доспехов»).
   В шейдере материалов героя: 1) мягкий свет со стороны камеры — только на фигуре, комнату не освещает; 2) серые (стальные) участки рисунка доспеха ведут себя как металл и отражают окружение, кожа и ткань остаются матовыми
   (у модели есть только цветной рисунок, без карты металла, поэтому металл определяем по цвету: чем серее точка, тем она «стальнее») */
function g3Look(C){const k=C.key={value:new THREE.Vector4(1,.94,.84,0)},mt=C.met={value:0};for(const m of C.mats){if(!m.map)continue;m.envMap=g3.env;m.envMapIntensity=0;
    m.onBeforeCompile=sh=>{sh.uniforms.g3k=k;sh.uniforms.g3m=mt;sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform vec4 g3k;uniform float g3m;\nvoid main() {')
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n\tfloat g3s=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b))-min(diffuseColor.r,min(diffuseColor.g,diffuseColor.b));float g3q=g3m*(1.0-smoothstep(0.05,0.17,g3s));metalnessFactor=max(metalnessFactor,g3q*0.6);roughnessFactor=mix(roughnessFactor,0.52,g3q);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\tfloat g3w=dot(normal,normalize(vec3(-0.3,0.55,0.78)))*0.5+0.5;totalEmissiveRadiance+=diffuseColor.rgb*g3k.rgb*g3k.a*g3w*g3w;')};m.needsUpdate=true}}
/* одно движение — цель, остальные плавно уходят; веса всегда в сумме 1 */
function g3Mix(C,name,fade,dt){let s=0;for(const k in C.A){const q=C.A[k],st=fade>0?dt/fade:1;q.w+=Math.max(-st,Math.min(st,(k===name?1:0)-q.w));s+=q.w}
  if(!(s>0)){C.A[name].w=s=1}for(const k in C.A){const q=C.A[k];q.a.setEffectiveWeight(q.w/s)}}
function g3Loop(C,name,rate,dt){const q=C.A[name];if(!q)return;q.t=((q.t+dt*rate)%q.d+q.d)%q.d;q.a.time=q.t}
function g3Turn(C,to,rate,dt){const d=g3Wrap(to-C.ang),m=rate*Math.PI/180*dt;C.ang=g3Wrap(C.ang+Math.max(-m,Math.min(m,d)))}
function g3Place(C,x,y){C.root.position.set(x,0,y);C.root.rotation.y=Math.PI/2-C.ang;C.bl.position.x=x;C.bl.position.z=y}
function g3Flash(C,dt){if(C.fl>0){C.fl=Math.max(0,C.fl-dt/.16)}for(const m of C.mats){if(!m.emissive)continue;m.emissive.setRGB(1,1-.2*C.fl,1-.36*C.fl);m.emissiveIntensity=C.lift+(m.userData.lx||0)+C.fl*1.1}}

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
  g3.blobT=g3Tex(64,x=>{const g=x.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.4,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  for(const[bx,bz]of[[6.3,6.3],[14.7,6.3],[6.3,16.7],[14.7,16.7]]){const L=new THREE.PointLight(0xffa25a,G3_FIRE,8.5,2);L.position.set(bx+(bx<10?.25:-.25),1.55,bz+(bz<10?.25:-.25)); /* жаровни по углам: тёплые пятна света, середина комнаты — холодная */
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(bx,1.32,bz);s.scale.set(.6,.75,1);s.material.opacity=.7;sc.add(L,s);g3.fire.push({L,s,ph:Math.random()*9})}
  g3.spT=glow;g3.dotT=g3Tex(32,x=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32)});
  g3.chM=new THREE.SpriteMaterial({map:g3.dotT,color:0xd6cfba,transparent:true,depthWrite:false});g3.v1=new THREE.Vector3();g3.v2=new THREE.Vector3();g3.q1=new THREE.Quaternion();g3.q2=new THREE.Quaternion();g3.q3=new THREE.Quaternion();g3.q4=new THREE.Quaternion();
  g3.hl=new THREE.PointLight(0xffa45c,0,5,2);sc.add(g3.hl); /* факел героя: тёплый круг света, дальше 5 м не достаёт */
  {const ec=document.createElement('canvas');ec.width=256;ec.height=128;const x=ec.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#59647a');g.addColorStop(.42,'#3c3836');g.addColorStop(.56,'#2a2422');g.addColorStop(1,'#080707');x.fillStyle=g;x.fillRect(0,0,256,128);
    const blob=(cx,cy,r,c)=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(cx-r,cy-r,2*r,2*r)};for(const cx of[30,94,158,222])blob(cx,60,22,'rgba(255,190,135,.4)');blob(70,20,34,'rgba(225,232,255,.95)');blob(190,26,28,'rgba(215,224,245,.7)');blob(128,8,40,'rgba(200,210,230,.6)');
    const et=new THREE.CanvasTexture(ec);et.mapping=THREE.EquirectangularReflectionMapping;et.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.PMREMGenerator(R);g3.env=pm.fromEquirectangular(et).texture;pm.dispose();et.dispose()} /* что отражает металл доспеха: тёмный свод, холодный свет сверху, тёплые огни жаровен по кругу */
  {const N=G3_TRN,geo=new THREE.BufferGeometry(),pa=new Float32Array(N*6),ca=new Float32Array(N*6),ix=[];for(let i=0;i<N-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
    geo.setAttribute('position',new THREE.BufferAttribute(pa,3));geo.setAttribute('color',new THREE.BufferAttribute(ca,3));geo.setIndex(ix);
    const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));m.frustumCulled=false;m.visible=false;m.renderOrder=3;sc.add(m);Object.assign(g3.tr,{m,pa,ca})} /* лента следа клинка */
  const under=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({color:0x050406}));under.rotation.x=-Math.PI/2;under.position.set(10.5,-.03,11.5);sc.add(under);
  /* вокруг комнаты — каменный массив подземелья вместо чёрной пустоты: с севера и с боков вровень со стенами, с юга — низкий порог, чтобы не закрывать пол */
  {const rt=g3Tex(256,x=>{x.fillStyle='#4a4642';x.fillRect(0,0,256,256);let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
      for(let i=0;i<260;i++){const v=40+rnd()*60|0;x.fillStyle='rgba('+v+','+(v-4)+','+(v-8)+',.22)';x.beginPath();x.ellipse(rnd()*256,rnd()*256,6+rnd()*26,5+rnd()*18,rnd()*3,0,7);x.fill()}
      x.strokeStyle='rgba(12,10,10,.6)';for(let i=0;i<26;i++){x.lineWidth=1+rnd()*1.6;x.beginPath();let px=rnd()*256,py=rnd()*256;x.moveTo(px,py);for(let k=0;k<5;k++){px+=(rnd()-.5)*70;py+=(rnd()-.5)*70;x.lineTo(px,py)}x.stroke()}});
    const box=(x0,x1,z0,z1,hh,col)=>{const t=rt.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set((x1-x0)/3.2,(z1-z0)/3.2);t.needsUpdate=true;
      const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,hh,z1-z0),new THREE.MeshStandardMaterial({map:t,roughness:1,metalness:0,color:col||0xb4aea8}));m.position.set((x0+x1)/2,hh/2-.02,(z0+z1)/2);sc.add(m)};
    box(-14,35,-18,5.32,2.8);box(-14,5.32,5.32,17.7,2.8);box(15.68,35,5.32,17.7,2.8);box(-14,35,17.7,44,.5,0x6c6864);box(5.32,15.68,17,17.7,.5,0x7c7874)}
  const L=new GLTFLoader(),get=n=>new Promise((ok,no)=>L.load('3d/'+n+'.glb?v=1227e',g=>{g3.n++;g3Note();ok(g)},undefined,no));
  Promise.all(['room','dummy','hero','enemy'].map(get)).then(([room,dummy,hero,enemy])=>{
    /* комната: в Blender x — поперёк, y — вглубь от южного края; здесь x = клетки игры, z = «вниз по карте» */
    room.scene.position.set(10.5,0,17);room.scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;if(/^floor/.test(o.name)){o.material.roughness=.8;if(o.material.normalScale)o.material.normalScale.multiplyScalar(1.7)}o.castShadow=!/^floor/.test(o.name)&&!/^brazier/.test(o.name);const m=o.material;if(/^brazier/.test(o.name)&&m.map){m.emissiveMap=m.map;m.emissive.setRGB(1,.75,.5);m.emissiveIntensity=.85}}}); /* угли жаровен светятся сами */sc.add(room.scene);
    room.scene.updateMatrixWorld(true);g3.cols=[];g3.ray=new THREE.Ray();room.scene.traverse(o=>{if(o.isMesh&&/^column/.test(o.name)){o.material=o.material.clone();g3.cols.push({m:o.material,box:new THREE.Box3().setFromObject(o).expandByScalar(.06),o:1})}});
    g3.d={root:dummy.scene,hp:-1,wb:0};dummy.scene.scale.setScalar(.92);dummy.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});sc.add(dummy.scene);
    g3.h=g3Char(hero,{fall:'keep',slash2:'keep'});for(const m of g3.h.mats)m.color.multiplyScalar(1.4);g3Sword(g3.h);g3Look(g3.h); /* тёмный доспех героя: поднимаем яркость, чтобы детали читались */g3.e=g3Char(enemy,{fall:'keep'});try{g3Sword(g3.e,1)}catch(e){console.error(e)}g3.rdy=1;g3Q();g3Note()}).catch(e=>{g3.err='models failed to load';console.error(e);g3Note()});
  g3Note()}
function g3Tex(n,f){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
/* качество: точек на точку экрана и тени */
function g3Q(){const q=FP_SET.q3,w=view.clientWidth,h=view.clientHeight,sig=q+w+'x'+h;if(g3.q===sig||!w)return;g3.q=sig;const R=g3.R;
  R.setPixelRatio(Math.min(devicePixelRatio||1,q==='l'?1:q==='m'?1.5:2));R.setSize(w,h,false);
  const sh=q!=='l',ms=q==='h'?2048:1024;if(R.shadowMap.enabled!==sh||g3.moon.shadow.mapSize.x!==ms){R.shadowMap.enabled=sh;g3.moon.castShadow=sh;g3.moon.shadow.mapSize.set(ms,ms);if(g3.moon.shadow.map){g3.moon.shadow.map.dispose();g3.moon.shadow.map=null}g3.sc.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}

/* герой: место и удар — из логики; здесь — куда смотрит и какое движение показываем. da — время для движений: во время стоп-кадра стоит */
/* вид комнаты (владелец 2026-12-27: «мрачное фэнтези не обязательно должно быть тёмным в буквальном смысле… мягкое освещение и естественные цвета»).
   Soft — рассеянный свет сильнее и нейтральнее по цвету (без сине-фиолетового налёта на полу), края кадра темнеют слабее; тёплые жаровни и тени остаются. Dark — как было */
const G3_LK={a:{hs:0xc9ccd2,hg:0x40382f,hi:.78,mc:0xf0e9dc,mi:1.2,fi:.6,ri:.42,ex:1.06,vg:.36},d:{hs:0xa6b4cc,hg:0x1c1a1c,hi:.34,mc:0xd0daf0,mi:.85,fi:.45,ri:.5,ex:.92,vg:.62}};
function g3Mood(){const k=FP_SET.rl==='d'?'d':'a';if(g3.lk===k)return;g3.lk=k;const m=G3_LK[k];g3.hemi.color.setHex(m.hs);g3.hemi.groundColor.setHex(m.hg);g3.hemi.intensity=m.hi;g3.moon.color.setHex(m.mc);g3.moon.intensity=m.mi;g3.fill.intensity=m.fi;g3.rim.intensity=m.ri;g3.R.toneMappingExposure=m.ex;
  g3.vg.style.background='radial-gradient(ellipse 75% 62% at 50% 50%,rgba(4,3,6,0) 55%,rgba(4,3,6,'+m.vg+') 100%)'}
function g3SwF(e,c,T){const ls=50,ft=85,w=c-ls; /* новый удар: кадр движения по времени. Срыв и проводка одной скорости при любой длительности; вес дают замах и возврат */
  if(e<w){const u=e/w;return 3+8.6*(1-Math.pow(1-u,2.2))} /* замах: быстро отвёл меч, к концу — короткая задержка */
  if(e<c){const u=(e-w)/ls;return 11.6+(G3_CF-11.6)*Math.pow(u,1.25)} /* срыв: последние 50 мс до контакта */
  if(e<c+ft){const u=(e-c)/ft;return G3_CF+(15.6-G3_CF)*(1-Math.pow(1-u,1.6))} /* проводка: 85 мс после контакта — клинок виден выходящим из тела */
  const u=Math.min(1,(e-c-ft)/Math.max(1,T-c-ft)),end=15.6+(T-c-ft)/41.7*1.5;return 15.6+(end-15.6)*u*u*(3-2*u)} /* возврат */
function g3Hero(dt,now,da){const C=g3.h,E=fpDuOn()?fpDu:null,A=C.A;
  let dx=S.hx-C.lx,dy=S.hy-C.ly;C.lx=S.hx;C.ly=S.hy;if(Math.hypot(dx,dy)>.6)dx=dy=0; /* героя перенесли — это не шаг */
  if(dt>0){const k=Math.min(1,dt*14);C.vx+=(dx/dt-C.vx)*k;C.vy+=(dy/dt-C.vy)*k}
  const v=Math.hypot(C.vx,C.vy),mov=v>.25,ma=Math.atan2(C.vy,C.vx);
  let tg=null;if(E){if(E.st!=='dead')tg=[E.x,E.y]}else{const o=S.obj[10*W+10];if(o&&o.m&&o.m.dummy){const q=kbOff(o.m);tg=[10.5+q[0],10.5+q[1]]}}
  const td=tg?Math.hypot(tg[0]-S.hx,tg[1]-S.hy):99;C.cmb=!!tg&&td<(C.cmb?3.7:3.1)&&!(E&&E.over); /* рядом противник — боевой режим: лицом к нему */
  let sw=null;for(const f of FX)if(f.k==='hsw'&&now>=f.t0&&!f.g3x&&(!sw||f.t0>sw.t0))sw=f;
  const ST=G3_ST[FP_SET.st3]||G3_ST[417],c=ST[0],T=ST[1],SL=FP_SET.sl==='n'&&A.slash2?'slash2':'slash';
  let st='idle',fade=.16,face=C.face,turn=720,e=0;
  if(sw){e=now-sw.t0;if(sw.h&&e>=sw.h[0]){const cc=sw.g3c?Math.max(c,sw.h[0]):c;e=Math.max(cc,e-sw.h[1]-(sw.h[0]-cc))} /* стоп-кадр попадания: движение стоит ровно на кадре контакта (попадание логика замечает с опозданием до одного кадра экрана — возвращаем позу к контакту) */
    if(e>=T||(mov&&e>c+67)){sw.g3x=1;sw=null}} /* после контакта шаг обрывает возврат — как в пиксельной пробе */
  const hh=FX.find(f=>f.k==='hhit'&&now>=f.t0&&now-f.t0<330);
  if(hh&&!hh.g3f){hh.g3f=1;const a=E?E.la!==undefined?E.la:E.a:0;C.fz={t:0,k:hh.blk?.3:.8,dx:Math.cos(a),dy:Math.sin(a),s:1};C.fl=Math.max(C.fl,.7)}
  C.sw3=null;
  if(E&&E.over==='lost'){st='fall';C.ft=Math.min(A.fall.d-.03,C.ft+da*1.2);A.fall.a.time=C.ft;fade=.1}
  else{C.ft=0;
    if(sw){st=SL;fade=A.walk.w+A.back.w+A.strafe.w>.3?.09:.05;turn=1800; /* удар с шага: вход чуть мягче — иначе рука со щитом за три кадра перескакивает из позы шага в позу замаха */face=Math.atan2(sw.dy,sw.dx);let on;
      if(SL==='slash2'){const f=g3SwF(e,c,T);A.slash2.a.time=Math.min(A.slash2.d-.01,f/12);on=f>11.9&&f<15.3} /* новое движение записано с шагом в полкадра: кадр f лежит на f/12 с */
      else{const f=e<c?5+8*Math.pow(e/c,1.15):13+11*Math.pow((e-c)/(T-c),.8);A.slash.a.time=f/24;on=f>12&&f<15.6} /* прежнее: замах → контакт (кадр 13) → возврат */
      C.sw3={t0:sw.t0,e,c,on}}
    else if(hh&&!hh.blk){st='hit';fade=.05;A.hit.a.time=(1+10*(now-hh.t0)/330)/24;if(C.cmb)face=Math.atan2(tg[1]-S.hy,tg[0]-S.hx)}
    else if(C.cmb&&g3B.flee&&mov){st='walk';face=ma} /* долгий отход: развернулся и бежит */
    else if(C.cmb){face=Math.atan2(tg[1]-S.hy,tg[0]-S.hx);
      if(!mov)st='stance';else{const r=g3Wrap(ma-face),ar=Math.abs(r),was=C.st,f0=was==='walk'?.36:.28,b0=was==='back'?.64:.72;st=ar<Math.PI*f0?'walk':ar>Math.PI*b0?'back':'strafe';C.sd=r<0?1:-1}} /* вбок: влево — движение как есть, вправо — оно же в обратную сторону (без зеркала) */
    else if(mov){st='walk';face=ma}else st='idle'}
  C.st=st;C.face=face;g3Turn(C,face,turn,da);
  const K=G3_K;g3Loop(C,'idle',1,da);g3Loop(C,'stance',1,da);
  if(st==='walk'||A.walk.w>0)g3Loop(C,'walk',st==='walk'?Math.max(.5,v/(G3_SP.walk*K)):1,da);
  if(st==='back'||A.back.w>0)g3Loop(C,'back',st==='back'?Math.max(.4,v/(G3_SP.back*K)):1,da);
  if(st==='strafe'||A.strafe.w>0)g3Loop(C,'strafe',(C.sd||1)*(st==='strafe'?Math.max(.4,v/(G3_SP.strafe*K)):1),da);
  if(C.wsl&&!sw)C.out=.14;C.wsl=!!sw;if(C.out>0){fade=Math.max(fade,.14);C.out-=da}
  {const hl=FP_SET.hl==='1',fk=.9+.07*Math.sin(now*.013)+.05*Math.sin(now*.031+1),sx=Math.sin(C.ang),cx=Math.cos(C.ang); /* свет героя: мягкий свет на фигуре, металл доспеха, тёплый факел у левого плеча (круг около 5 м — дальше комната остаётся тёмной), тень под ногами плотнее */
    C.lift=hl?.13:G3_LIFT;if(C.key){C.key.value.w=hl?G3_KEY:0;C.met.value=hl?1:0}for(const m of C.mats)if(m.envMap)m.envMapIntensity=hl?G3_ENV:0;C.bl.material.opacity=hl?.82:.55;C.bl.scale.setScalar(hl?1.15:1);
    g3.hl.intensity=hl?G3_HL*fk:0;g3.hl.position.set(S.hx+sx*.35+cx*.25,1.9,S.hy-cx*.35+sx*.25)}
  {const bs=g3BkSt(now),bu=(now-g3B.bash)/260,bash=bu>=0&&bu<1,to=bs.up||bash?1:0;C.bw=Math.max(0,Math.min(1,(C.bw||0)+Math.max(-da/.16,Math.min(da/.09,to-(C.bw||0)))));C.pz=C.bw>.01?g3BkPose:null; /* щит: поднимается за 0,09 с, опускается за 0,16 с */
   g3Mix(C,st,fade,da);g3Flash(C,da);g3Place(C,S.hx,S.hy);if(bash){const k=.22*Math.sin(Math.PI*bu);C.root.position.x+=Math.cos(C.ang)*k;C.root.position.z+=Math.sin(C.ang)*k}C.mx.update(0);g3Flinch(C,da);
   if(g3.bkFx&&!g3.bkFx.d){g3.bkFx.d=1;if(C.lf){C.root.updateMatrixWorld(true);const p=C.lf.getWorldPosition(new THREE.Vector3());p.x+=Math.cos(C.ang)*.22;p.z+=Math.sin(C.ang)*.22;g3Impact(p,C.ang)}}}}

/* реакция на попадание поверх любого движения: фигура подаётся от удара, корпус прогибается назад и доворачивается по ходу клинка, голова запаздывает.
   Это только показ: на состояние и сроки атаки не влияет. На время стоп-кадра (da=0) поза держится и чуть дрожит */
/* ошибка до 2026-12-27: пока движение стоит (стоп-кадр попадания), three.js не переписывает кости заново, и поворот реакции прибавлялся каждый кадр — за стоп-кадр фигура проворачивалась
   на 100–180° (щит героя «летал», Истлевший ломался) и потом рывком возвращалась. Теперь перед реакцией кости возвращаются к позе движения: реакция одна и та же при любой частоте кадров */
function g3Flinch(C,da){const FB=C.fb||(C.fb=[...(C.sp||[]),C.hd,...(C.xb||[])].filter(Boolean));for(const b of FB){if(b.g3a&&b.g3on&&b.quaternion.equals(b.g3a))b.quaternion.copy(b.g3b);b.g3on=0}
  let f=C.fz,a=0;if(f){f.t+=da;a=Math.exp(-f.t/(f.d||.11))*f.k;if(a<.012)C.fz=f=null}
  if(!f&&!C.pz)return; /* pz — слой позы поверх движения (замах Истлевшего, блок щитом): кладётся на те же «чистые» кости, что и реакция, и так же снимается перед следующим кадром */
  for(const b of FB)(b.g3b||(b.g3b=new THREE.Quaternion())).copy(b.quaternion);
  if(C.pz)C.pz(C);
  if(f){const j=da===0?.022:0;C.root.position.x+=f.dx*.11*a+(Math.random()-.5)*j;C.root.position.z+=f.dy*.11*a+(Math.random()-.5)*j;
    const ax=g3.v1.set(f.dy,0,-f.dx),q=g3.q1.setFromAxisAngle(ax,.17*a).multiply(g3.q2.setFromAxisAngle(g3.v2.set(0,1,0),-.14*a*f.s));
    for(const b of C.sp){b.parent.getWorldQuaternion(g3.q3);b.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(q).multiply(g3.q3))}
    if(C.hd){const ah=(f.t<.04?f.t/.04:Math.exp(-(f.t-.04)/.13))*f.k;C.hd.parent.getWorldQuaternion(g3.q3);C.hd.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(g3.q1.setFromAxisAngle(ax,.2*ah)).multiply(g3.q3))}}
  for(const b of FB){(b.g3a||(b.g3a=new THREE.Quaternion())).copy(b.quaternion);b.g3on=1}}

/* Истлевший: состояние и время состояния — из fpDuTick; движение «удар» растянуто по тем же отрезкам, что и рисованные кадры */
function g3Enemy(dt,now,da){const C=g3.e,E=fpDuOn()?fpDu:null;C.root.visible=C.bl.visible=!!E;if(!E)return;
  if(g3.eRef!==E){g3.eRef=E;C.ft=0;C.hp=E.m.hp;C.ang=E.a;C.fz=null;for(const k in C.A)C.A[k].w=0;C.A.stance.w=1}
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
    case'hurt':{st='hit';const u=Math.min(1,t/350);A.hit.a.time=(1+12*(1-(1-u)*(1-u)))/24;fade=C.pst==='hurt'?.05:0;break} /* прерванный: поза удара сразу, без плавного входа */
    case'dead':st='fall';C.ft=Math.min(A.fall.d-.03,C.ft+da*1.35);A.fall.a.time=C.ft;fade=.08;break}
  const lu=E.g3k==='t'&&['ent','otv','wind','k','hit','miss'].includes(E.st);const lu2=lu&&(E.st==='k'||E.st==='hit'||E.st==='miss'&&t<400||E.st==='wind'&&t>=T.wind[0]+T.wind[1]+T.wind[2]-G3_LW),ls=lu?g3LStride(C):null;if(lu){st=lu2?ls.n:'stance';fade=lu2?.06:.1} /* выпад: до рывка основа — стойка, в рывке и ударе — кадр широкого шага; руку с мечом и корпус ведёт слой позы g3LPose */
  C.pst=E.st;if(ang===undefined)ang=E.a;g3Turn(C,ang,1100,da);
  g3Loop(C,'stance',1,da);if(lu)A.stance.a.time=0;for(const k in G3_EW){const[n,sp]=G3_EW[k];if(A[n]&&(st===n||A[n].w>0))g3Loop(C,n,Math.max(.35,+FP_SET.ev/(sp*G3_K)),da)}if(lu&&(lu2||A[ls.n].w>0)){A[ls.n].a.time=ls.t;A[ls.n].t=ls.t}
  /* реакция корпусом зависит от того, что противник делает (владелец 2026-12-27: «ломалась анимация скелета именно когда он бьёт после того, как я по нему попал»):
     в замахе и ударе, который попадание не прервало, — только короткий толчок, движение удара остаётся читаемым; в сбитом состоянии работает само движение «получил удар», добавка небольшая; идёт или стоит — заметный наклон и разворот */
  const atk=['ent','otv','wind','k'].includes(E.st),rc=E.st==='miss'?1.2:E.st==='hit'?.7:0;if(C.fz&&atk&&C.fz.k>.4){C.fz.k=.4;C.fz.d=.07} /* atk — замах и сам удар: реакция малая, удар читается. rc — он уже отбил своё: после промаха открыт (реакция полная), после попадания возвращает клинок (средняя) */
  if(E.m.hp<C.hp){C.fl=.6;const l=Math.hypot(E.x-S.hx,E.y-S.hy)||1;C.fz={t:0,k:E.m.hp<=0?.7:atk?.4:rc?rc:E.st==='hurt'?.8:1.4,d:atk?.07:rc?(rc>1?.16:.11):E.st==='hurt'?.14:.17,dx:(E.x-S.hx)/l,dy:(E.y-S.hy)/l,s:1};g3.hitNow={x:E.x,y:E.y}}C.hp=E.m.hp;
  {let cz=0,fz=0;if(+FP_SET.er){const[a,b,c]=T.wind;switch(E.st){case'ent':cz=.45*Math.min(1,t/((E.ent[2]-1)*T.ent+T.otv));break;case'otv':cz=.45*Math.min(1,t/T.otv);break;
      case'wind':if(t<a)cz=.45+.55*t/a;else if(t<a+b)cz=1;else{const u=Math.min(1,(t-a-b)/c);cz=1-u;fz=.6*u}break;case'k':fz=.6+.4*Math.min(1,t/T.k);break;case'hit':fz=Math.max(0,1-t/260);break;case'miss':fz=Math.max(0,1-t/420);break}}
    C.pv={cz,fz};C.pz=cz||fz?g3EPose:null}
  if(lu){const[a,b,c]=T.wind;let pv=null;switch(E.st){case'ent':case'otv':{const D=E.st==='ent'?(E.ent[2]-1)*T.ent+T.otv:T.otv,w=Math.min(1,t/D);pv={k:'t',cz:.5*w,fz:0,a:.6*w,u:0};break}
      case'wind':pv=t<a?{k:'t',cz:.5+.5*t/a,fz:0,a:.6+.4*t/a,u:0}:t<a+b+c-G3_LW?g3LPv(10):g3LPv(11+1.5*Math.min(1,(t-(a+b+c-G3_LW))/G3_LW));break;
      case'k':pv=g3LPv(12.5+2*Math.min(1,t/T.k));break;
      case'hit':{const w=Math.max(0,1-Math.max(0,t-200)/300);pv={k:'t',cz:0,fz:w,a:w,u:1};break}
      case'miss':{const w=Math.max(0,1-Math.max(0,t-190)/540);pv={k:'t',cz:0,fz:w,a:w,u:1};break}}
    C.pv=pv;C.pz=pv?g3LPose:null}
  g3Mix(C,st,fade,da);g3Flash(C,da);g3Place(C,E.x,E.y);C.bl.material.opacity=E.st==='dead'?Math.max(0,.55-C.ft*.4):.55;C.mx.update(0);g3Flinch(C,da);
  /* сигнал «сейчас»: короткий блик на клинке ровно в миг, когда открывается окно идеального блока: за bw мс до касания клинка (касание — в среднем через 60 мс после конца замаха, кадр 14,4). Не единственный признак — к этому мигу тело уже взведено */
  {const z=T.wind[0]+T.wind[1]+T.wind[2]+60-(+FP_SET.bw);if(E.st!=='wind')C.gl=0;else if(!C.gl&&t>=z&&FP_SET.gl==='1'&&C.sw){C.gl=1;C.root.updateMatrixWorld(true);const s=new THREE.Sprite(new THREE.SpriteMaterial({map:g3.dotT,color:0xfff6dc,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true}));s.position.copy(C.sw.tip).lerp(C.sw.base,.25).applyMatrix4(C.sw.n.matrixWorld);g3.sc.add(s);g3.sp.push({s,t:0,l:.2,z:1.6})}}
  /* замер клинка Истлевшего: срыв замаха, контакт и первые 0,22 с после — как близко клинок прошёл от оси тела героя (между кадрами дуга достраивается) */
  {const sn=E.st,act=C.sw&&(sn==='wind'&&t>=T.wind[0]+T.wind[1]||sn==='k'||(sn==='hit'||sn==='miss')&&t<220);
   if(act){C.root.updateMatrixWorld(true);const b=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),P=g3.ebp,h0=new THREE.Vector3(S.hx,.45,S.hy),h1=new THREE.Vector3(S.hx,1.65,S.hy);let m=g3.ebm===undefined?9:g3.ebm;
     for(let i=1;i<=6;i++){const k=P?i/6:1,b1=P?P[0].clone().lerp(b,k):b,q1=P?P[1].clone().lerp(q,k):q;m=Math.min(m,g3Seg(b1,q1,h0,h1).d);if(!P)break}g3.ebm=m;g3.ebp=[b,q]}
   else if(g3.ebm!==undefined){const L=g3.elog;if(L&&L.length&&L[L.length-1].bm==null)L[L.length-1].bm=+g3.ebm.toFixed(2);g3.ebm=undefined;g3.ebp=null}}}
function g3Dummy(dt){const D=g3.d,o=S.obj[10*W+10],on=!!(o&&o.m&&o.m.dummy);D.root.visible=on;if(!on){D.hp=-1;return}
  const q=kbOff(o.m);if(D.hp>=0&&o.m.hp<D.hp){D.wb=1;g3.hitNow={x:10.5+q[0],y:10.5+q[1]}}D.hp=o.m.hp;D.wb=Math.max(0,D.wb-dt*2.6);
  const a=Math.atan2(10.5+q[1]-S.hy,10.5+q[0]-S.hx),k=Math.sin(D.wb*D.wb*14)*D.wb*.16;D.root.position.set(10.5+q[0],0,10.5+q[1]);D.root.rotation.set(Math.sin(a)*k,0,-Math.cos(a)*k)}

/* клинок героя в мире: замер «клинок — тело цели», точка контакта, след */
function g3Seg(p1,q1,p2,q2){const d1=q1.clone().sub(p1),d2=q2.clone().sub(p2),r=p1.clone().sub(p2),a=d1.dot(d1),e=d2.dot(d2),f=d2.dot(r),c=d1.dot(r),b=d1.dot(d2),den=a*e-b*b;
  let s=den>1e-9?Math.max(0,Math.min(1,(b*f-c*e)/den)):0,t=(b*s+f)/e;if(t<0){t=0;s=Math.max(0,Math.min(1,-c/a))}else if(t>1){t=1;s=Math.max(0,Math.min(1,(b-c)/a))}
  const c1=p1.clone().addScaledVector(d1,s),c2=p2.clone().addScaledVector(d2,t);return{d:c1.distanceTo(c2),c1,c2}}
function g3Blade(da,now){const C=g3.h,s=C.sw,tr=g3.tr;if(!s)return;C.root.updateMatrixWorld(true);
  const b=s.base.clone().applyMatrix4(s.n.matrixWorld),t=s.tip.clone().applyMatrix4(s.n.matrixWorld),sw=C.sw3;g3.bl=[b,t];
  const E=fpDuOn()&&fpDu.st!=='dead'?fpDu:null,T=E?[E.x,E.y]:g3.d.root.visible?[g3.d.root.position.x,g3.d.root.position.z]:null,axis=(x,z)=>g3Seg(b,t,new THREE.Vector3(x,.45,z),new THREE.Vector3(x,1.65,z));
  if(sw&&T){if(!g3.sr||g3.sr.t0!==sw.t0)g3.sr={t0:sw.t0,c:sw.c,min:9,at:0,h:0,dmg:null,td:Math.hypot(T[0]-S.hx,T[1]-S.hy)};const m=axis(T[0],T[1]),R=g3.sr;if(m.d<R.min){R.min=m.d;R.at=sw.e;R.h=m.c1.y}}
  if(g3.hitNow){const h=g3.hitNow,q=axis(h.x,h.y),R=g3.sr;g3.hitNow=null;if(R&&sw&&R.t0===sw.t0){R.dmg=q.d;R.dh=q.c1.y;R.td=Math.hypot(h.x-S.hx,h.y-S.hy);R.de=sw.e}
    if(FP_SET.fx3==='1'){const n=q.c1.clone().sub(q.c2),l=n.length()||1;g3Impact(q.c2.clone().addScaledVector(n,Math.min(l,.22)/l),C.ang)}} /* эффект — в настоящей точке, где клинок ближе всего к телу, а не «где-то у противника» */
  /* след: лента по настоящим положениям клинка за последние 0,1 с; между кадрами дуга достраивается вокруг героя */
  const P=tr.p;for(const q of P)q.a+=da;while(P.length&&(P[0].a>G3_TRL||P.length>60))P.shift();
  if(FP_SET.fx3==='1'&&sw&&sw.on){const ox=S.hx,oz=S.hy,cyl=v=>[Math.hypot(v.x-ox,v.z-oz),Math.atan2(v.z-oz,v.x-ox),v.y],tb=b.clone().lerp(t,.68),cb=cyl(tb),ct=cyl(t),L=tr.last; /* след — только от дальней трети клинка, узкий и полупрозрачный (владелец: «сейчас он выглядит почти как магическая атака») */
    if(da>0||!tr.cont){if(L&&tr.cont){const n=Math.min(12,Math.ceil(Math.abs(g3Wrap(ct[1]-L.ct[1]))/.1));
        for(let i=1;i<n;i++){const u=i/n,f=(A,B)=>{const r=A[0]+(B[0]-A[0])*u,th=A[1]+g3Wrap(B[1]-A[1])*u;return new THREE.Vector3(ox+Math.cos(th)*r,A[2]+(B[2]-A[2])*u,oz+Math.sin(th)*r)};P.push({b:f(L.cb,cb),t:f(L.ct,ct),a:da*(1-u)})}}
      P.push({b:tb.clone(),t:t.clone(),a:0});tr.last={cb,ct};tr.cont=1}}else tr.cont=0;
  const n=Math.min(P.length,G3_TRN),m=tr.m;m.visible=n>1;if(n>1){const pa=tr.pa,ca=tr.ca;for(let i=0;i<n;i++){const q=P[P.length-n+i],k=Math.pow(Math.max(0,1-q.a/G3_TRL),1.6)*.15,o=i*6;
      pa[o]=q.b.x;pa[o+1]=q.b.y;pa[o+2]=q.b.z;pa[o+3]=q.t.x;pa[o+4]=q.t.y;pa[o+5]=q.t.z;ca[o]=.8*k*.12;ca[o+1]=.88*k*.12;ca[o+2]=k*.12;ca[o+3]=.8*k;ca[o+4]=.88*k;ca[o+5]=k}
    m.geometry.attributes.position.needsUpdate=true;m.geometry.attributes.color.needsUpdate=true;m.geometry.setDrawRange(0,(n-1)*6)}}
/* контакт: короткая вспышка в точке и костяная крошка по ходу клинка */
function g3Impact(p,ang){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:g3.dotT,color:0xfff0d8,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false,transparent:true}));s.position.copy(p);s.scale.setScalar(.14);g3.sc.add(s);g3.sp.push({s,t:0});
  const lx=Math.sin(ang),lz=-Math.cos(ang),fx=Math.cos(ang),fz=Math.sin(ang);
  for(let i=0;i<7;i++){const c=new THREE.Sprite(g3.chM),r=()=>Math.random()-.5,k=1.1+Math.random()*1.7;c.position.copy(p);g3.sc.add(c);g3.ch.push({s:c,t:0,l:.26+Math.random()*.14,z:.05+Math.random()*.04,vx:lx*k+fx*(.3+Math.random()*.8)+r()*.8,vy:.5+Math.random()*1.8,vz:lz*k+fz*(.3+Math.random()*.8)+r()*.8})}}
function g3Fx(dt,now,da){for(const f of g3.fire){const k=.86+.1*Math.sin(now*.011+f.ph)+.06*Math.sin(now*.027+f.ph*2);f.L.intensity=(g3.fk||G3_FIRE)*k;f.s.scale.set(.6*k,.8*k,1)}
  for(const q of g3.sp){q.t+=da;const p=q.t/(q.l||.11);q.s.scale.setScalar((q.z||1)*(.2+p*.5));q.s.material.opacity=Math.max(0,1-p*p)}
  g3.sp=g3.sp.filter(q=>{if(q.t<(q.l||.11))return true;g3.sc.remove(q.s);q.s.material.dispose();return false});
  for(const q of g3.ch){q.t+=da;q.vy-=9.8*da;q.s.position.x+=q.vx*da;q.s.position.y=Math.max(.03,q.s.position.y+q.vy*da);q.s.position.z+=q.vz*da;q.s.scale.setScalar(q.z*Math.max(.15,1-q.t/q.l))}
  g3.ch=g3.ch.filter(q=>{if(q.t<q.l)return true;g3.sc.remove(q.s);return false})}

/* верх кнопок управления (доля высоты экрана) — чтобы бой шёл над ними */
function g3Ctl(h){const n=Date.now();if(g3.ct&&n-g3.ctT<800)return g3.ct;g3.ctT=n;const r0=view.getBoundingClientRect();let top=h*.74;
  for(const q of['#atkB','#qpot','#view > i','#mfB i','#mfB button'].concat(FP_SET.ui==='k'?['#fpGh i']:[]))document.querySelectorAll(q).forEach(e=>{const r=e.getBoundingClientRect();if(r.width>12&&r.height>12&&r.height<h*.3&&r.top-r0.top>h*.5)top=Math.min(top,r.top-r0.top)});
  return g3.ct=top/h}
function g3Cam(w,h,dt,shake){if(!g3.camO){g3.camO=g3.cam;g3.camP=new THREE.PerspectiveCamera(30,1,1,300)}const pf=G3_PF[FP_SET.cm],cam=g3.cam=pf?g3.camP:g3.camO,vw=G3_W[FP_SET.zm]||8.4,vh=vw*h/w,el=(G3_EL[FP_SET.cm]||55)*Math.PI/180,se=Math.sin(el),ce=Math.cos(el);
  /* по бокам камера не выезжает за стены */
  const x0=6-.9+vw/2,x1=15+.9-vw/2,tx=x0<x1?Math.max(x0,Math.min(x1,S.hx)):10.5;
  /* по высоте. «Lower» — прежнее: герой на 12% ниже середины. «Clear of buttons»: герой стоит так, чтобы противник на дистанции боя (до 1,75 м к югу) оставался выше кнопок;
     у южной стены камера может опуститься ниже порога — под кнопками тогда камень, а не бой. Кадр не уходит выше верха северной стены */
  const clr=FP_SET.hp3==='c',ct=clr?g3Ctl(h):0,za=5.3+(vh/2-1.25-2.8*ce)/se,zb=17.7-(vh/2-1.5)/se,lo=Math.min(za,zb);let hi=Math.max(za,zb),want=S.hy-(.9*ce+vh*.12)/se;
  if(clr){const yh=Math.max(.42,Math.min(.62,ct-1.75*se/vh-.02));want=S.hy-(yh-.5)*vh/se;hi=Math.max(hi,17.7-(ct-.53)*vh/se)}
  const tz=Math.max(lo,Math.min(hi,want));
  const k=g3.snap?1:Math.min(1,dt*7);g3.snap=0;g3.cx+=(tx-g3.cx)*k;g3.cz+=(tz-g3.cz)*k;
  const D=pf?vh/2/Math.tan(pf*Math.PI/360):60; /* Проба 21, исследование камеры: перспективная камера с малым углом обзора (30° по высоте экрана) стоит на таком расстоянии, чтобы у героя масштаб пола был тот же, что у ортографической */
  if(pf){cam.fov=pf;cam.aspect=w/h}else{cam.left=-vw/2;cam.right=vw/2;cam.top=vh/2;cam.bottom=-vh/2}cam.updateProjectionMatrix();
  const sx=shake?(Math.random()-.5)*shake*.14:0,sy=shake?(Math.random()-.5)*shake*.14:0;
  cam.position.set(g3.cx+sx,se*D+sy,g3.cz+ce*D);cam.lookAt(g3.cx+sx,sy,g3.cz);cam.updateMatrixWorld()}
/* точка экрана → точка пола (для нажатий) и обратно (для подписей) */
function g3Ground(px,py,w,h){const cam=g3.cam,o=new THREE.Vector3(px/w*2-1,-(py/h*2-1),-1).unproject(cam),d=new THREE.Vector3();if(cam.isPerspectiveCamera)d.copy(o).sub(cam.position).normalize();else cam.getWorldDirection(d);const t=-o.y/d.y;return[o.x+d.x*t,o.z+d.z*t]}
function g3P(x,y,hh,w,h){g3.v.set(x,hh,y).project(g3.cam);return[(g3.v.x*.5+.5)*w,(-g3.v.y*.5+.5)*h]}

/* подписи поверх сцены — на прежнем холсте игры (он же принимает нажатия): полосы здоровья, числа урона, красная кромка при ранении */
function g3Hud(w,h,now){ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const E=fpDuOn()?fpDu:null;
  const bar=(x,y,k,nm)=>{const bw=58,bh=6;ctx.fillStyle='rgba(8,6,10,.78)';ctx.fillRect(x-bw/2-1.5,y-1.5,bw+3,bh+3);ctx.fillStyle='#3a1414';ctx.fillRect(x-bw/2,y,bw,bh);ctx.fillStyle=k>.5?'#d8483a':k>.25?'#e0762c':'#f0b030';ctx.fillRect(x-bw/2,y,bw*Math.max(0,Math.min(1,k)),bh);
    if(nm){ctx.font='600 11px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(nm,x,y-5);ctx.fillStyle='#e8e2d6';ctx.fillText(nm,x,y-5)}};
  const txt=(t,X,Y,p,sz,col)=>{ctx.save();ctx.globalAlpha=p>.65?Math.max(0,(1-p)/.35):1;ctx.font='800 '+sz+'px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(t,X,Y);ctx.fillStyle=col||'#fff';ctx.fillText(t,X,Y);ctx.restore()};
  if(FP_SET.dbg==='1')g3Dbg(w,h,E);
  if(E&&E.st!=='dead'){const[x,y]=g3P(E.x,E.y,2.28*g3FgK(),w,h);bar(x,y,E.m.hp/E.m.max,E.m.name)}
  else if(!E&&g3.d.root.visible){const o=S.obj[10*W+10],p=g3.d.root.position,[x,y]=g3P(p.x,p.z,2.2,w,h);bar(x,y,o.m.hp/o.m.max,'')}
  for(const f of FX){const p=(now-f.t0)/1000;if(p<0||p>=1)continue;
    if(f.k==='mtxt'){const m=f.o&&f.o.m,pos=m&&m.duel&&fpDu?[fpDu.x,fpDu.y]:m&&m.dummy?[g3.d.root.position.x,g3.d.root.position.z]:f.pos;if(!pos)continue;f.pos=pos;const[x,y]=g3P(pos[0],pos[1],1.75,w,h);txt(f.t,x,y-(f.up||0)*26-p*36,p,f.big?24:19,f.col)}
    if(f.k==='g3reach'&&p<.55){const A=f.w||G3_ARC*Math.PI/180;ctx.save();ctx.globalAlpha=p>.3?(.55-p)/.25:1;ctx.beginPath();for(let i=0;i<=24;i++){const a=f.a-A+i/24*2*A,q=g3P(f.x+Math.cos(a)*f.r,f.y+Math.sin(a)*f.r,.02,w,h);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])}ctx.lineWidth=2.5;ctx.strokeStyle='rgba(191,224,255,.95)';ctx.stroke();ctx.restore()} /* кружок у ног врага (Проба 20) убран: владелец 2026-12-27 — «не компенсировать недостатки камеры… кругами и дополнительными подсказками» */
    if(f.k==='htxt'){const[x,y]=g3P(S.hx,S.hy,2.05*g3FgK(),w,h);txt(f.t,x+(f.dx||.3)*52,y-p*34,p,18,f.col)}
    if(f.k==='edge'&&p<.4&&!RM){const a=.5*(1-p/.4),g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.72);g.addColorStop(0,'rgba(200,20,10,0)');g.addColorStop(1,'rgba(200,20,10,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}}}
/* «Hit debug»: круги тел из логики (0,3 м), дальность удара, линия клинка и замер последнего удара */
function g3Dbg(w,h,E){const ring=(x,z,r,col,dash)=>{ctx.beginPath();for(let i=0;i<=36;i++){const a=i/36*Math.PI*2,p=g3P(x+Math.cos(a)*r,z+Math.sin(a)*r,.02,w,h);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.setLineDash(dash||[]);ctx.lineWidth=1.5;ctx.strokeStyle=col;ctx.stroke();ctx.setLineDash([])};
  ring(S.hx,S.hy,HR,'#6cf');ring(S.hx,S.hy,fpReach(),'rgba(255,220,90,.9)',[5,4]);const T=E&&E.st!=='dead'?[E.x,E.y]:g3.d.root.visible?[g3.d.root.position.x,g3.d.root.position.z]:null;if(T)ring(T[0],T[1],DU_R,'#f66');
  if(g3.bl){const[b,t]=g3.bl,pr=v=>{g3.v.copy(v).project(g3.cam);return[(g3.v.x*.5+.5)*w,(-g3.v.y*.5+.5)*h]},p=pr(b),q=pr(t);ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.lineWidth=2;ctx.strokeStyle='#7f7';ctx.stroke()}
  const R=g3.sr,L=['blue: hero body · red: enemy body · yellow: hit reach '+fpReach()+' m'];if(T)L.push('distance now '+Math.hypot(T[0]-S.hx,T[1]-S.hy).toFixed(2)+' m');
  if(R){L.push('last strike: target at '+R.td.toFixed(2)+' m');L.push(R.dmg===null?'no damage (miss)':'at damage: blade to body axis '+R.dmg.toFixed(2)+' m, height '+R.dh.toFixed(2)+' m');L.push('closest '+R.min.toFixed(2)+' m, '+(R.at-R.c>=0?'+':'')+Math.round(R.at-R.c)+' ms from contact')}
  ctx.font='600 11px system-ui,sans-serif';ctx.textAlign='left';L.forEach((s,i)=>{ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(s,10,150+i*15);ctx.fillStyle='#e8f0ff';ctx.fillText(s,10,150+i*15)})}

/* колонна закрывает бойца от камеры — становится полупрозрачной, пока он за ней (рецензия 2026-12-27: «колонны периодически закрывают противника»). Только показ: стена для движения и ударов остаётся */
function g3Cols(dt){const L=g3.cols;if(!L)return;const on=FP_SET.col==='t',d=g3.cam.getWorldDirection(g3.v1).negate(),E=fpDuOn()&&fpDu.st!=='dead'?fpDu:null,P=[[S.hx,S.hy]];if(E)P.push([E.x,E.y]);else if(g3.d.root.visible)P.push([g3.d.root.position.x,g3.d.root.position.z]);
  for(const c of L){let hid=0;if(on)for(const[x,z]of P){for(const h of[.3,.95,1.6]){g3.ray.origin.set(x,h,z);g3.ray.direction.copy(d);if(g3.ray.intersectsBox(c.box)){hid=1;break}}if(hid)break}
    c.o+=((hid?.28:1)-c.o)*Math.min(1,dt*11);const tr=c.o<.985;if(tr!==c.m.transparent){c.m.transparent=tr;c.m.needsUpdate=true}c.m.opacity=tr?c.o:1}}
function g3Show(on){const c=g3.R&&g3.R.domElement;if(!c||g3.vis===on)return;g3.vis=on;c.style.display=on?'block':'none';if(g3.vg)g3.vg.style.display=on?'block':'none';g3.snap=1;g3Note();if(!on){snap=true}}
/* опыты удара живут только в 3D-показе. Длительность: логике сообщаем свой срок контакта (вместо срока рисованных кадров). «2D pixel» и обычная игра получают прежнее */
const g3On=()=>!!(g3.rdy&&fpOn&&FP_SET.v3==='1');
const g3Strike0=fpStrike;
fpStrike=function(dx,dy,shot,tk){const v=g3Strike0(dx,dy,shot,tk);return v&&g3On()?(G3_ST[FP_SET.st3]||G3_ST[417])[0]:v};
/* прерывание атаки Истлевшего отделено от показа реакции. «Every hit» — прежнее правило логики. «Once / 2.5 s» — после прерывания следующие 2,5 с удары его не сбивают.
   «Never» — не сбивают совсем. Урон, счётчики и гибель идут прежним кодом: на время его вызова состояние подменяется на непрерываемое */
/* честная регистрация попадания (проба, НЕ утверждённый баланс). Было: урон, если между центрами не больше 1,39 м — а клинок нового удара виден входящим в тело до 1,6 м, поэтому на 1,39–1,6 м меч проходил сквозь цель без урона
   (запись владельца с манекеном 2026-12-27: герой стоял на ≈1,4 м). Теперь дальность 1,60 м — по длине видимого клинка, и цель должна быть в секторе удара (не дальше G3_ARC от его направления).
   Это по-прежнему проверка «расстояние между центрами + сектор», а не пересечение клинка с телом: настоящий путь клинка измеряется только для разбора и эффектов.
   Дальность одна на всё (замечание рецензента 2026-12-27: автоатака начинала удар по прежним 1,39 м, а попадание считалось по 1,60 м): и начало автоатаки, и попадание читают одну настройку «Strike reach» */
const G3_ARC=80;FP_SET.rg='1.73'; /* владелец 2026-12-27: «Предварительно принимаем дальность героя 1,73 м» */{const r=FP_ROWS_UI.find(r=>r[1]==='rg');if(r){r[0]='Strike reach';r[2]=[['1.6','1.60 m'],['1.73','1.73 blade touches body'],['1.45','1.45'],['1.39','1.39 (before)']]}}
/* владелец 2026-12-27: «начиная от скорости 2.0, это комфортно»; рецензент предложил сравнить героя 2,0 / 2,2 / 2,4 и Истлевшего 1,0 / 1,25 / 1,45 — добавлены недостающие кнопки, значения по умолчанию прежние */
{const a=FP_ROWS_UI.find(r=>r[1]==='v'),b=FP_ROWS_UI.find(r=>r[1]==='ev');if(a&&!a[2].some(o=>o[0]==='2.2'))a[2].splice(a[2].findIndex(o=>o[0]==='2.4'),0,['2.2','2.2']);if(b&&!b[2].some(o=>o[0]==='1.25'))b[2].splice(b[2].findIndex(o=>o[0]==='1.45'),0,['1.25','1.25'])}
const g3Land0=fpLand;
/* причина каждого промаха (владелец 2026-12-27: «Для каждого промаха фиксировать конкретную причину»). Журнал g3.log — последние 40 ударов; при «Miss reason: Show» причина всплывает над героем */
function g3Why(why,d,a,now,gap){const L=g3.log||(g3.log=[]),R=fpReach();L.push({t:Math.round(now),why,d:+d.toFixed(3),a:Math.round(a*180/Math.PI),reach:R,m:FP_SET.m,gap:gap==null?null:+gap.toFixed(3)});if(L.length>40)L.shift();if(!why||FP_SET.mr!=='1')return;
  const n=v=>g3.ru?v.toFixed(2).replace('.',','):v.toFixed(2),T=g3.ru?{far:gap!=null?'клинок не достал: '+n(Math.max(.01,gap))+' м':'далеко: '+n(d)+' м, достаю '+n(R),arc:'цель сбоку: '+Math.round(a*180/Math.PI)+'°',gone:'цели нет',busy:'занят',move:'на ходу удара нет',early:'оружие не готово',ref:'удар не начат'}
    :{far:gap!=null?'blade fell short: '+n(Math.max(.01,gap))+' m':'too far: '+n(d)+' m, reach '+n(R),arc:'target off to the side: '+Math.round(a*180/Math.PI)+'°',gone:'no target',busy:'busy',move:'no strike while moving',early:'weapon not ready',ref:'strike refused'};
  FX=FX.filter(f=>!f.g3w); /* одна подпись причины за раз: при частых касаниях «оружие не готово» ложились друг на друга и закрывали бойцов (запись владельца 2026-12-27) */
  FX.push({k:'htxt',t:T[why]||why,t0:now,col:'#bfe0ff',dx:.01,g3w:1});
  if(why==='far'||why==='arc'){const h=FX.filter(q=>q.k==='hsw').pop(),L=g3HTab();if(L)FX.push({k:'g3reach',t0:now,x:S.hx,y:S.hy,a:g3.h.ang+L.ac,r:L.rm,w:L.aw});else if(h)FX.push({k:'g3reach',t0:now,x:S.hx,y:S.hy,a:Math.atan2(h.dy,h.dx),r:R})}} /* дуга на полу: докуда достало остриё клинка (настоящий путь острия по таблице движения, а не «дальность до центра врага» — та дуга проходила сквозь врага, по которому удар не достал). Камера смотрит сверху под углом, клинок идёт на высоте груди и на экране ложится на цель, даже когда не дотянулся */
/* ===== Проба 21: исследование камеры (владелец 2026-12-27: «Исследовать возможность адаптации пропорций, силуэтов и постановки 3D-персонажей под выбранный ракурс без рассинхронизации визуала и зон поражения»).
   Пробные «коренастые» фигуры на тех же моделях: ноги ×0,66, корпус ×0,85, голова ×1,25, руки и оружие — прежнего размера (дальность клинка не меняется). Рост около 1,55 м вместо 1,9.
   Таблицы клинков снимаются с модели заново, поэтому зоны поражения идут за тем, что на экране. Это прикидка направления, а не готовый вид: настоящие пропорции потребуют новых моделей ===== */
FP_SET.fg='n';const G3_FG={s:{s:.66,u:.85,hd:1.25}};
function g3FgK(){return G3_FG[FP_SET.fg]?.82:1}
function g3Fig(C){if(!C||!C.root||C.fgv===FP_SET.fg)return;C.fgv=FP_SET.fg;const F=G3_FG[FP_SET.fg],k=F?F.s:1,u=F?F.u:1,hd=F?F.hd:1,set=(n,v)=>{const q=C.root.getObjectByName('mixamorig'+n);if(q)q.scale.setScalar(v)};
  C.root.scale.setScalar(G3_K*k);set('Spine',u/k);set('LeftShoulder',1/u);set('RightShoulder',1/u);set('Neck',hd/u);if(C.cs){if(C.cs.h00==null)C.cs.h00=C.cs.h0;C.cs.h0=C.cs.h00*k}g3.ht=null;g3.et=null;C.root.updateMatrixWorld(true)}
/* ===== Проба 20: короткий шаг в удар. Владелец 2026-12-27: «Отдельным экспериментом проверить естественный короткий шаг при ударе — 0,2–0,3 м, с переносом веса тела.
   Исключить автоматическое преследование цели и принудительное сближение против направления движения игрока.» Герой за время замаха (с 40 мс до контакта) подаётся на 0,25 м в сторону удара.
   Это один шаг, а не погоня: длина не зависит от того, достанет ли удар; вплотную (ближе 1,2 м до цели) шаг короче или его нет; игрок тянет джойстик от цели — шага нет; стена — шага нет.
   Дальность самого оружия не менялась — клинок по-прежнему достаёт только туда, где прошёл ===== */
const G3_BUILD='п21',G3_HSL=.25,G3_HSM=1.2,G3_HS0=40;
function g3HStep(now){if(!g3On()||!fpDuOn()||!g3.h)return;const C=g3.h,E=fpDu;let sw=null;for(const f of FX)if(f.k==='hsw'&&now>=f.t0&&!f.g3x&&(!sw||f.t0>sw.t0))sw=f;if(!sw)return;
  const c=(G3_ST[FP_SET.st3]||G3_ST[417])[0],e=now-sw.t0;
  if(!sw.g3s){let dx=sw.dx,dy=sw.dy,L=G3_HSL;if(E&&E.st!=='dead'&&!E.over){dx=E.x-S.hx;dy=E.y-S.hy;L=Math.min(G3_HSL,Math.max(0,Math.hypot(dx,dy)-G3_HSM))}const n=Math.hypot(dx,dy)||1;sw.g3s={dx:dx/n,dy:dy/n,L,p:0,m:0}}
  const s=sw.g3s;if(s.end||sw.h)return;const u=Math.max(0,Math.min(1,(e-G3_HS0)/(c-G3_HS0))),p=u*u*(3-2*u),k=(p-s.p)*s.L;s.p=p;if(k<=0)return;
  if((mv.x||mv.y)&&mv.x*s.dx+mv.y*s.dy<0){s.end=1;return}
  const nx=S.hx+s.dx*k,ny=S.hy+s.dy*k;if(!fpDuFree(nx,ny,HR)){s.end=1;return}
  fpDuHeroTo(nx,ny);s.m+=k;C.lx+=s.dx*k;C.ly+=s.dy*k} /* шаг не считается ходьбой: иначе «движение после контакта» обрывало бы проводку удара */
/* страница сама проверяет, не вышла ли сборка новее (телефон держит старую страницу в памяти до 10 минут и дольше): маленький файл 3d.ver, при расхождении — перезагрузка мимо памяти */
setTimeout(()=>{try{if(/[?&]b=/.test(location.search)&&sessionStorage.getItem('g3rl')===location.search)return;fetch('3d.ver?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{t=t.trim();if(t&&t.length<12&&t!==G3_BUILD){const q='?b='+encodeURIComponent(t);sessionStorage.setItem('g3rl',q);location.replace(location.pathname+q+location.hash)}}).catch(()=>{})}catch(e){}},50);
/* ===== Проба 19: попадание героя — по настоящей траектории клинка. Владелец 2026-12-27: «Проверить регистрацию попадания героя по фактической траектории клинка, аналогично Истлевшему»;
   запись того же дня: «Круг удара… аж за врагом. Ну, как я по нему не попадаю?» Было: один миг (150 мс после касания экрана) и правило «центр врага не дальше 1,73 м» — враг, влетевший выпадом через 0,05 с,
   проходил сквозь видимый клинок без урона. Стало: от срыва замаха (за 50 мс до контакта) до конца проводки (67 мс после) каждый кадр проверяется путь клинка между прошлым и нынешним положением;
   урон — в тот миг, когда клинок подошёл к оси тела цели ближе радиуса тела. Радиус 0,30 м: неподвижная цель достаётся с тех же 1,73 м, что и раньше, — дальность оружия не менялась ===== */
const G3_HBR=.3,G3_HW0=50,G3_HW1=67,G3_HDT=2.5;
/* таблица клинка героя: начало и остриё в осях героя (он в нуле, смотрит вдоль +x) по времени удара через 2,5 мс — снято с той же модели и того же движения, что на экране */
function g3HTab(){const C=g3.h;if(!C||!C.sw||!C.A||!C.A.slash)return null;const SL=FP_SET.sl==='n'&&C.A.slash2?'slash2':'slash',ST=G3_ST[FP_SET.st3]||G3_ST[417],c=ST[0],T=ST[1],key=SL+c+'_'+T,K=g3.ht||(g3.ht={});if(K[key])return K[key];
  const sv={};for(const n in C.A){sv[n]=C.A[n].a.time;C.A[n].a.setEffectiveWeight(n===SL?1:0)}
  const p0=C.root.position.clone(),r0=C.root.rotation.y,pz0=C.pz,fz0=C.fz,L=[];C.fz=null;C.pz=null;C.root.position.set(0,0,0);C.root.rotation.y=Math.PI/2;L.e0=c-G3_HW0;L.e1=c+G3_HW1;L.rm=0;let a0=9,a1=-9;
  for(let e=L.e0;e<=L.e1+.01;e+=G3_HDT){if(SL==='slash2')C.A.slash2.a.time=Math.min(C.A.slash2.d-.01,g3SwF(e,c,T)/12);else C.A.slash.a.time=(e<c?5+8*Math.pow(e/c,1.15):13+11*Math.pow((e-c)/(T-c),.8))/24;
    C.mx.update(0);g3Flinch(C,0);C.root.updateMatrixWorld(true);const b=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld);L.push([b.x,b.y,b.z,q.x,q.y,q.z]);
    const r=Math.hypot(q.x,q.z),a=Math.atan2(q.z,q.x);if(r>L.rm)L.rm=r;if(r>.7){a0=Math.min(a0,a);a1=Math.max(a1,a)}}
  L.ac=a0<a1?(a0+a1)/2:0;L.aw=a0<a1?(a1-a0)/2:G3_ARC*Math.PI/180;
  for(const n in C.A){C.A[n].a.time=sv[n];C.A[n].a.setEffectiveWeight(C.A[n].w)}C.root.position.copy(p0);C.root.rotation.y=r0;C.pz=pz0;C.fz=fz0;C.mx.update(0);for(const b of C.fb||[])b.g3on=0;C.root.updateMatrixWorld(true);
  return K[key]=L}
/* клинок героя между прошлым и нынешним кадром: ближайшее расстояние до оси тела цели */
function g3HSweep(L,e0,e1,tx,ty){const C=g3.h,c=Math.cos(C.ang),s=Math.sin(C.ang),n=Math.max(1,Math.ceil((e1-e0)/G3_HDT)),h0=g3.v3a||(g3.v3a=new THREE.Vector3()),h1=g3.v3b||(g3.v3b=new THREE.Vector3()),b=g3.v3c||(g3.v3c=new THREE.Vector3()),q=g3.v3d||(g3.v3d=new THREE.Vector3());h0.set(tx,.45,ty);h1.set(tx,1.65,ty);let m=9;
  for(let i=0;i<=n;i++){const e=e0+(e1-e0)*i/n,x=(Math.min(L.e1,Math.max(L.e0,e))-L.e0)/G3_HDT,i0=Math.min(L.length-2,Math.floor(x)),u=x-i0,A=L[i0],B=L[i0+1],v=j=>A[j]+(B[j]-A[j])*u;
    b.set(S.hx+v(0)*c-v(2)*s,v(1),S.hy+v(0)*s+v(2)*c);q.set(S.hx+v(3)*c-v(5)*s,v(4),S.hy+v(3)*s+v(5)*c);m=Math.min(m,g3Seg(b,q,h0,h1).d)}
  return m}
function g3HEnd(P,hit,why,d,a,now){g3.hp=null;g3Why(why,d,a,now,hit||why!=='far'?null:P.min-G3_HBR);{const q=g3.log[g3.log.length-1],w=g3.h.sw3;if(q){q.e=w?Math.round(w.e):null;q.bm=+P.min.toFixed(3)}}const r0=FP_SET.rg;FP_SET.rg=hit?'99':'0';try{g3Land0(P.f,now)}finally{FP_SET.rg=r0}}
/* каждый кадр, после позы героя: ведёт начатый удар до касания или до конца окна */
function g3HGeo(now){const L=g3HTab(),P=g3.hp;if(!P)return;const C=g3.h,sw=C.sw3,f=P.f,n=mfCell(f.o);if(n<0||busy()){g3.hp=null;g3Why(n<0?'gone':'busy',0,0,now);return}
  const[x,y]=monPos(n),r=fpRailOff(f.o.m,now),tx=x+r[0],ty=y+r[1],d=Math.hypot(tx-S.hx,ty-S.hy),a=Math.abs(g3Wrap(Math.atan2(ty-S.hy,tx-S.hx)-C.ang)),live=!!(L&&sw&&sw.t0===f.a);
  if(!L){const far=d>fpReach();return g3HEnd(P,!far,far?'far':'',d,a,now)} /* таблицы нет (модель не готова) — прежнее правило */
  if(live){const e1=Math.min(L.e1,sw.e),e0=P.e0==null?L.e0:P.e0;if(e1>=e0){P.min=Math.min(P.min,g3HSweep(L,e0,e1,tx,ty));P.e0=e1}}
  if(P.min<=G3_HBR){const h=FX.find(q=>q.k==='hsw'&&q.t0===f.a);if(h)h.g3c=1;return g3HEnd(P,1,'',d,a,now)}
  if(!live||sw.e>=L.e1)g3HEnd(P,0,d<=L.rm+G3_HBR&&a>L.aw?'arc':'far',d,a,now)}
fpLand=function(f,now){if(!g3On())return g3Land0(f,now);const n=mfCell(f.o);if(n<0||busy()){g3Why(n<0?'gone':'busy',0,0,now);return g3Land0(f,now)}
  g3.hp={f,min:9,e0:null};g3HGeo(now)};
const g3Press0=fpPress;fpPress=function(){const c0=fpC.ref,e0=fpC.early,mvg=!!(mv.x||mv.y||tpath),r=g3Press0();if(g3On()){const now=performance.now();if(fpC.ref>c0)g3Why(mvg?'move':'ref',0,0,now);else if(fpC.early>e0)g3Why('early',0,0,now)}return r};
FP_SET.mr='1';
/* дистанция между бойцами (проба, НЕ утверждено; владелец 2026-12-27: «особенно сосредоточился бы на дистанции между бойцами»). В логике тела — круги 0,3 + 0,3 м, бойцы сходятся до 0,6 м, а фигуры шире (≈0,5 м с руками) и входят друг в друга.
   «Body gap» держит между центрами 0,90 или 1,00 м. Круги для стен и колонн не меняются (0,3 м) — проходы остаются прежними. Противник сам ближе не подходит (его шаг к герою гасится, шаг вбок остаётся);
   героя, который идёт в противника, выталкивает по линии между ними; если за спиной героя стена — отодвигается противник */
FP_SET.bg='0.9';FP_SET.ui='c';FP_SET.col='t';FP_SET.al='350';FP_SET.eg='1.2';FP_SET.el='0';FP_SET.ep='e';FP_SET.za='m';FP_SET.e2='2';FP_SET.ld='1.8'; /* владелец 2026-12-27: «Выпад да, делаем» — вторая атака, шаг 0,30 м из широкого удара убран; прежний стандарт остался набором «One attack» */ /* владелец 2026-12-27: «Предварительно принимаем набор „Всё вместе“ как рабочий стандарт 3D-пробы… Остальные варианты сохраняем для сравнения»; зона — по геометрии клинка («согласовать зону поражения с фактической траекторией клинка») */
/* причина каждого промаха Истлевшего (владелец 2026-12-27: «Для каждого промаха Истлевшего определить причину: дистанция, угол, препятствие или несовпадение анимации с логикой»).
   Журнал g3.elog; bm — как близко его клинок прошёл от оси тела героя за удар (дописывает g3Enemy): так видно «клинок прошёл через тело, урона нет» и «урон без касания» */
{const r=FP_ROWS_UI.find(r=>r[1]==='za');if(r&&!r[2].some(q=>q[0]==='b'))r[2].push(['b','Blade arc'],['m','Blade geometry'])}
FP_ROWS_UI.unshift(['Shield','bk',[['s','Passive: -25% from front'],['a','Tap raises shield'],['b','Auto stance + tap'],['0','Off']]],['Perfect block window','bw',[['250','0.25 s'],['350','0.35 s']]],['Speed with shield up','bs',[['1.8','No change'],['1.2','1.2'],['0.9','0.9']]],['Attack signal','gl',[['1','Glint on blade'],['0','Off']]]);
{const i=FP_ROWS_UI.findIndex(r=>r[1]==='ep');FP_ROWS_UI.splice(i+1,0,['Enemy windup','er',[['0','As before'],['1','Expressive'],['1.5','Strong']]],['Enemy attacks','e2',[['1','Slash only'],['2','Slash + lunge']]],['Lunge dash','ld',[['1.2','1.2 m'],['1.8','1.8 m'],['2.4','2.4 m']]],['Anti-kiting set','kp',[['0','Off'],['1','On']]],['Retreat speed','rs',[['1.8','No change'],['1.2','1.2']]],['Long retreat','fl',[['0','Keeps backing'],['1','Turns and runs']]],['Swing at retreating hero','nc',[['0','Yes (before)'],['1','No']]])}
FP_SET.bk='s'; /* владелец 2026-12-27: «щит просто дает бонус к защите. Пока возьмем 25% урона спереди поглощает» */FP_SET.v='2'; /* владелец 2026-12-27: «Скорость да, делай 2.0» */FP_SET.bw='350';FP_SET.bs='1.8';FP_SET.gl='1';FP_SET.er='1';FP_SET.kp='0';FP_SET.rs='1.8';FP_SET.fl='0';FP_SET.nc='0';
/* ===== Проба 16 (владелец 2026-12-27): зона удара Истлевшего по геометрии клинка, читаемость замаха, активная защита щитом, скорости против кайтинга. Всё — только 3D-проба, переключателями ===== */
const g3L=(ru,en)=>g3.ru!==false?ru:en;
/* слой позы Истлевшего: замах читается телом. cz — «взвод» (корпус отклонён назад и довёрнут к мечу, рука с мечом выше), fz — «выброс» (корпус падает вперёд за клинком). Сроки атаки не меняются */
const G3_EP={lb:-.3,lf:.34,tw:-.42,tf:.3,arm:0};
function g3EPv(f){if(f<11)return{cz:1,fz:0};if(f<12.5){const u=(f-11)/1.5;return{cz:1-u,fz:.6*u}}if(f<14.5)return{cz:0,fz:.6+.4*(f-12.5)/2};return{cz:0,fz:1}} /* та же поза как функция кадра удара — по ней строится таблица клинка для правила попадания */
function g3EPose(C){const p=C.pv;if(!p)return;const k=+FP_SET.er||0,fx=Math.cos(C.ang),fy=Math.sin(C.ang),P=G3_EP,ln=(P.lb*p.cz+P.lf*p.fz)*k/3,tw=(P.tw*p.cz+P.tf*p.fz)*k/3;
  const q=g3.q1.setFromAxisAngle(g3.v1.set(fy,0,-fx),ln).multiply(g3.q2.setFromAxisAngle(g3.v2.set(0,1,0),tw));
  for(const b of C.sp){b.parent.getWorldQuaternion(g3.q3);b.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(q).multiply(g3.q3))}
  if(C.ra&&p.cz>0){C.ra.parent.getWorldQuaternion(g3.q3);C.ra.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(g3.q1.setFromAxisAngle(g3.v1.set(fy,0,-fx),P.arm*p.cz*k)).multiply(g3.q3))}}
/* ===== вторая атака Истлевшего — выпад (владелец 2026-12-27: «Выпад да, делаем»; грубый прототип из имеющейся модели, без новых движений).
   Силуэт другой: меч не поднят, а отведён к бедру остриём на цель; корпус взведён; затем рывок вперёд по закреплённой прямой и выброс руки.
   G3_LQ — положения плеча, предплечья и кисти в двух позах (подобраны поиском, t3_lunge_pose_search.js): b — меч отведён, f — рука выброшена. Поза корпуса — g3LSpine */
const G3_LQ={b:[[-.5164,-.6826,-.1294,.5006],[.7188,-.1755,-.3946,.5448],[-.1207,-.0294,.0864,.9885]],f:[[-.4007,-.2466,.8298,.3],[.1036,-.6957,-.6599,.264],[-.4507,-.1799,.2723,.8309]]},G3_LP={lb:-.12,lf:.16,tw:-.22,tf:0};
const G3_LW=200; /* рывок и выброс руки — последние 0,2 с замаха */
/* ноги в выпаде: кадр походки с самым широким шагом (нога со стороны меча впереди) — вместо скольжения в стойке */
function g3LStride(C){if(C.ls)return C.ls;const n=C.A.walk?'walk':Object.keys(C.A)[0],q=C.A[n],lf=C.root.getObjectByName('mixamorigLeftFoot'),rf=C.root.getObjectByName('mixamorigRightFoot');if(!lf||!rf)return C.ls={n,t:0};
  const sv={};for(const k in C.A){sv[k]=C.A[k].a.time;C.A[k].a.setEffectiveWeight(k===n?1:0)}const fx=Math.cos(C.ang),fy=Math.sin(C.ang),a=new THREE.Vector3(),b=new THREE.Vector3();let bt=0,bv=-9;
  for(let i=0;i<32;i++){const t=q.d*i/32;q.a.time=t;C.mx.update(0);C.root.updateMatrixWorld(true);rf.getWorldPosition(a);lf.getWorldPosition(b);const v=(a.x-b.x)*fx+(a.z-b.z)*fy;if(v>bv){bv=v;bt=t}}
  for(const k in C.A){C.A[k].a.time=sv[k];C.A[k].a.setEffectiveWeight(C.A[k].w)}C.mx.update(0);return C.ls={n,t:bt,v:bv}}
function g3LSpine(C,cz,fz){const fx=Math.cos(C.ang),fy=Math.sin(C.ang),P=G3_LP,ln=(P.lb*cz+P.lf*fz)/3,tw=(P.tw*cz+P.tf*fz)/3,q=g3.q1.setFromAxisAngle(g3.v1.set(fy,0,-fx),ln).multiply(g3.q2.setFromAxisAngle(g3.v2.set(0,1,0),tw));
  for(const b of C.sp){b.parent.getWorldQuaternion(g3.q3);b.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(q).multiply(g3.q3))}}
function g3LPv(f){if(f<11)return{k:'t',cz:1,fz:0,a:1,u:0};if(f<12.5){const w=(f-11)/1.5;return{k:'t',cz:1-w,fz:.7*w,a:1,u:.7*w}}if(f<14.5){const u=.7+.3*(f-12.5)/2;return{k:'t',cz:0,fz:u,a:1,u}}return{k:'t',cz:0,fz:1,a:1,u:1}}
function g3LPose(C){const p=C.pv;if(!p)return;g3LSpine(C,p.cz,p.fz);const bs=[C.ra,C.rf,C.rh];for(let i=0;i<3;i++){if(!bs[i])continue;g3.q1.fromArray(G3_LQ.b[i]).slerp(g3.q2.fromArray(G3_LQ.f[i]),p.u);bs[i].quaternion.slerp(g3.q1,p.a)}}
/* таблица клинка Истлевшего: начало и остриё клинка в осях противника (он в нуле, смотрит вдоль +x) по кадрам удара 11…17 через 1/8 кадра — снято с той же модели и того же движения, что на экране */
function g3ETab(kd){const C=g3.e,lg=kd==='t',key=lg?'L':'t'+FP_SET.er;if(!C||!C.sw||!C.A.slash)return null;const K=g3.et||(g3.et={});if(K[key])return K[key];
  const ls=lg?g3LStride(C):null,sv={};for(const n in C.A){sv[n]=C.A[n].a.time;C.A[n].a.setEffectiveWeight(n===(lg?ls.n:'slash')?1:0)}
  const p0=C.root.position.clone(),r0=C.root.rotation.y,a0=C.ang,pv0=C.pv,pz0=C.pz,fz0=C.fz,L=[];C.fz=null;C.root.position.set(0,0,0);C.ang=0;C.root.rotation.y=Math.PI/2;
  for(let i=0;i<=48;i++){const f=11+i/8;if(lg){C.A[ls.n].a.time=ls.t;C.mx.update(0);C.pv=g3LPv(f);C.pz=g3LPose}else{C.A.slash.a.time=f/24;C.mx.update(0);C.pv=g3EPv(f);C.pz=+FP_SET.er?g3EPose:null}g3Flinch(C,0);C.root.updateMatrixWorld(true);
    const b=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld);L.push([b.x,b.y,b.z,q.x,q.y,q.z])}
  for(const n in C.A){C.A[n].a.time=sv[n];C.A[n].a.setEffectiveWeight(C.A[n].w)}C.root.position.copy(p0);C.root.rotation.y=r0;C.ang=a0;C.pv=pv0;C.pz=pz0;C.fz=fz0;C.mx.update(0);for(const b of C.fb||[])b.g3on=0;C.root.updateMatrixWorld(true);
  return K[key]=L}
/* кадр движения удара по состоянию логики — та же раскладка, что в показе (g3Enemy) */
function g3EFr(E){const T=DU_T.wind,t=E.t;switch(E.st){case'wind':{const c=E.g3k==='t'?G3_LW:T[2],z=T[0]+T[1]+T[2]-c;return t>=z?11+1.5*Math.min(1,(t-z)/c):-1} /* выпад: рука идёт вперёд вместе с рывком — последние 0,2 с замаха */case'k':return 12.5+2*Math.min(1,t/DU_T.k);case'hit':return t<200?14.5+4.5*t/200:-1;case'miss':return t<190?14.5+3*t/190:-1}return-1}
/* клинок между прошлым и нынешним кадром логики: ближайшее расстояние до оси тела героя */
function g3ESweep(E,f1){const L=g3ETab(E.g3k);if(!L)return 9;const f0=E.sf>=0&&E.sf<=f1?E.sf:f1;E.sf=f1;const c=Math.cos(E.la),s=Math.sin(E.la),n=Math.max(1,Math.ceil((f1-f0)/.1)),h0=g3.v3a||(g3.v3a=new THREE.Vector3()),h1=g3.v3b||(g3.v3b=new THREE.Vector3()),b=g3.v3c||(g3.v3c=new THREE.Vector3()),q=g3.v3d||(g3.v3d=new THREE.Vector3());h0.set(S.hx,.45,S.hy);h1.set(S.hx,1.65,S.hy);let m=9;
  for(let i=0;i<=n;i++){const f=f0+(f1-f0)*i/n,x=(Math.min(17,Math.max(11,f))-11)*8,i0=Math.min(L.length-2,Math.floor(x)),u=x-i0,A=L[i0],B=L[i0+1],v=j=>A[j]+(B[j]-A[j])*u;
    b.set(E.x+v(0)*c-v(2)*s,v(1),E.y+v(0)*s+v(2)*c);q.set(E.x+v(3)*c-v(5)*s,v(4),E.y+v(3)*s+v(5)*c);m=Math.min(m,g3Seg(b,q,h0,h1).d)}
  return m}
function g3EMissTxt(E,why,d,deg,now){if(FP_SET.mr!=='1')return;const T=g3L({far:'мимо: далеко '+d.toFixed(2).replace('.',',')+' м',arc:'мимо: сбоку '+deg+'°',wall:'мимо: преграда',dodge:'мимо: уклон'},{far:'miss: too far '+d.toFixed(2)+' m',arc:'miss: off to the side '+deg+'°',wall:'miss: blocked',dodge:'miss: dodged'});if(T[why])FX.push({k:'mtxt',o:E.o,t:T[why],col:'#ffd9a0',t0:now,up:.5})}
/* зона «по геометрии клинка»: урон в тот миг, когда клинок (по таблице) подошёл к оси тела героя ближе радиуса тела. Окно — от срыва замаха до кадра 16,5 */
function g3EGeo(E){const f=g3EFr(E),now=performance.now();
  if(f<0||f>16.5){if(E.sf>=0){E.sf=-1;const e=E.g3le;if(e&&!e.hit&&!e.sh){e.sh=1;e.lm=+E.g3bm.toFixed(2);if(e.why==='far'||e.why==='arc')g3EMissTxt(E,e.why,e.d,e.a,now)}}return}
  const m=g3ESweep(E,f);if(m<E.g3bm)E.g3bm=m;if(E.g3hit||E.over||m>HR+.02||!fpDuLos(E.x,E.y,S.hx,S.hy))return;
  E.g3hit=1;const s=E.st,t=E.t;g3.fh=1;try{fpDuStrike(E)}finally{g3.fh=0}
  if(s!=='wind'){E.c.em--;if(fpDuOn()&&E.st==='k'){if(s==='k'){E.st='k';E.t=t}else if(s==='miss'){E.st=E.res==='hit'?'hit':'miss';E.t=t}}fpStat()}}

/* ---- активная защита щитом (проба, две схемы): bk='a' — тап по кнопке щита поднимает щит на 0,8 с; bk='b' — щит поднят сам, пока герой не бьёт и не идёт на врага, тап — попытка идеального блока.
   Идеальный блок: щит поднят (тап) не раньше чем за bw мс до касания клинка — урона нет, враг открыт. Обычный блок: урон ×0,3 (как «Оборона» в игре: −70%). Обязательного пробития нет (владелец: «не вводить пока») ---- */
const g3B={t0:-1e9,until:0,lock:0,pf:-1e9,open:0,bash:-1e9,rt:0,el:0,lx:0,ly:0,va:0,auto:0,flee:0,np:0,nb:0,nc:0};
const G3_BQ={u:[.2446,.4538,-.5602,.6484],f:[.7903,-.1613,-.2338,.5429]}; /* поза блока: повороты плеча и предплечья (щит закреплён на предплечье и сам не вращается) — подобраны так, чтобы щит стоял перед корпусом лицом вперёд */
function g3ShSnd(){const a=fpAc;if(!a||a.state!=='running')return;try{const t=a.currentTime,g=a.createGain();g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);g.connect(a.destination);const o=a.createOscillator();o.type='triangle';o.frequency.setValueAtTime(640,t);o.frequency.exponentialRampToValueAtTime(380,t+.1);o.connect(g);o.start(t);o.stop(t+.14);
  const b=a.createBuffer(1,a.sampleRate*.04|0,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);const n=a.createBufferSource(),f=a.createBiquadFilter();n.buffer=b;f.type='bandpass';f.frequency.value=2400;n.connect(f);f.connect(g);n.start(t)}catch(e){}}
function g3BkAct(){return FP_SET.bk==='a'||FP_SET.bk==='b'} /* активные схемы; 's' — щит просто снимает четверть урона спереди, без кнопки и без позы (владелец 2026-12-27) */
function g3BkOn(){return g3On()&&fpDuOn()&&!fpDu.over&&fpDu.st!=='dead'&&g3BkAct()}
function g3BkSt(now){const B=g3B;if(!g3BkOn())return{up:0,pf:0};const T=(G3_ST[FP_SET.st3]||G3_ST[417])[1];
  for(const f of FX)if(f.k==='hsw'&&!f.g3x&&now>=f.t0&&now-f.t0<T){B.until=0;return{up:0,pf:0,sw:1}} /* бьёшь — открыт */
  if(B.flee)return{up:0,pf:0};const W=+FP_SET.bw;
  if(FP_SET.bk==='a'){const up=now<B.until;return{up,pf:up&&now-B.t0<=W}}
  const pf=now-B.pf<=W,dn=!pf&&now-B.pf<W+600;return{up:pf||(!dn&&B.auto),pf,dn}}
function g3BkAt(now,E){const fa=Math.abs(g3Wrap(g3.h.ang-Math.atan2(E.y-S.hy,E.x-S.hx))),fr=fa<=80*Math.PI/180;if(FP_SET.bk==='s')return g3On()&&fr?'s':'';if(!g3BkOn())return'';const s=g3BkSt(now);if(!s.up)return'';return!fr?'':s.pf?'p':'n'} /* щит прикрывает только спереди */
function g3BkTap(){const now=performance.now(),B=g3B;if(!g3BkOn())return;const E=fpDu,d=Math.hypot(E.x-S.hx,E.y-S.hy)||1;
  if(now<B.open&&d<=1.7){B.open=0;B.bash=now;B.until=now+320;B.lock=now+700;const ux=(E.x-S.hx)/d,uy=(E.y-S.hy)/d;E.kb={dx:ux*.9,dy:uy*.9,left:180};fpDuGo(E,'hurt');E.g3p=now+G3_POISE; /* толчок щитом: только по открытому после идеального блока врагу — отбрасывает на 0,9 м, урона нет */
    FX.push({k:'mtxt',o:E.o,t:g3L('толчок','shove'),col:'#ffe9a8',t0:now,up:.5},{k:'shk',a:.35,t0:now});if(g3.e){g3.e.fz={t:0,k:1.4,d:.17,dx:ux,dy:uy,s:1};g3.e.fl=.5}g3.bkFx={t:now};return}
  if(now<B.lock)return;const W=+FP_SET.bw;if(FP_SET.bk==='a'){B.t0=now;B.until=now+800;B.lock=now+1300}else{B.pf=now;B.lock=now+W+600}}
function g3BkPose(C){const w=C.bw*C.bw*(3-2*C.bw),Q=G3_BQ;if(!C.la||!C.lf)return;C.la.quaternion.slerp(g3.q1.fromArray(Q.u),w);C.lf.quaternion.slerp(g3.q1.fromArray(Q.f),w)}
function g3BkUi(now){const e=$('#fpGh')&&$('#fpGh').children[1];if(!e)return;
  if(!e.g3l){e.g3l=1;let tt=0;const tap=ev=>{if(!g3BkAct()||!g3On())return;ev.preventDefault();ev.stopPropagation();if(ev.type==='mousedown'&&performance.now()-tt<600)return;if(ev.type==='touchstart')tt=performance.now();g3BkTap()};e.addEventListener('touchstart',tap,{passive:false});e.addEventListener('mousedown',tap);e.addEventListener('pointerdown',ev=>{if(g3BkAct()&&g3On())ev.stopPropagation()});e.addEventListener('pointerup',ev=>{if(g3BkAct()&&g3On())ev.stopPropagation()})}
  const on=g3BkOn(),s=on?g3BkSt(now):null,B=g3B,bash=on&&now<B.open,k=!on?'0':bash?'b':s.pf?'p':s.up?'u':(now<B.lock&&FP_SET.bk==='a')||s.dn?'l':'r';if(e.g3k===k+g3.ru)return;e.g3k=k+g3.ru;
  e.textContent=k==='0'?(!g3BkAct()?'1':g3L('щит','shield')):bash?g3L('толчок','shove'):g3L('щит','shield');
  e.style.cssText+=';box-shadow:'+({b:'inset 0 0 0 3px #ffd27a,0 0 14px #ffb84a',p:'inset 0 0 0 3px #fff,0 0 12px #fff',u:'inset 0 0 0 3px #ffe29a'}[k]||'inset 0 0 0 2px rgba(201,164,106,'+(k==='r'?.85:.4)+')')+';color:'+({b:'#ffe29a',p:'#fff',u:'#ffe29a',r:'rgba(240,220,176,.95)'}[k]||'rgba(240,220,176,.45)')+';background:'+(k==='u'||k==='p'?'rgba(70,52,26,.6)':'rgba(18,12,9,.3)')+';opacity:'+(k==='l'?.45:1)}
/* скорость героя в бою (проба против кайтинга; обычная скорость 1,8 не меняется): отход лицом к врагу — rs, с поднятым щитом — bs. Долгий отход (0,8 с подряд) при fl=1 — герой разворачивается и бежит с обычной скоростью, но спиной к врагу и без щита */
function g3Pre(E,dt){const B=g3B,ms=dt*1000;let mx=S.hx-B.lx,my=S.hy-B.ly;const l=Math.hypot(mx,my),dx=E.x-S.hx,dy=E.y-S.hy,d=Math.hypot(dx,dy)||1,cmb=d<3.4&&!E.over,step=l>1e-4&&l<.2,away=step?-(mx*dx+my*dy)/(l*d):0,ret=cmb&&step&&away>.5;
  B.rt=ret?B.rt+ms:0;B.flee=FP_SET.fl==='1'&&B.rt>800?1:0;
  const adv=step&&dt>0&&away<-.3&&l/dt>.5,el=cmb&&!adv&&!B.flee;B.el=el?B.el+ms:0;B.auto=B.el>=200?1:0;
  const cap=q=>q==='1.8'?9:+q; /* «1.8» в этих двух настройках значит «без изменения»: при скорости героя 2,0–2,4 отход и ход под щитом не должны тайно срезаться до 1,8 (найдено 2026-12-27) */
  let v=+FP_SET.v;if(ret&&!B.flee)v=Math.min(v,cap(FP_SET.rs));if(step&&!B.flee&&g3BkSt(performance.now()).up)v=Math.min(v,cap(FP_SET.bs));
  const k=v/+FP_SET.v;if(step&&k<.999){const nx=B.lx+mx*k,ny=B.ly+my*k;if(fpDuFree(nx,ny,HR)){fpDuHeroTo(nx,ny);mx*=k;my*=k}}
  if(dt>0){const va=step?-(mx*dx+my*dy)/d/dt:0;B.va+=(va-B.va)*Math.min(1,dt*8)}}
function g3TickMid(E,st0,t0,dist0,ms){const B=g3B;
  if(FP_SET.nc==='1'){const T=DU_T,tw=T.wind[0]+T.wind[1]+T.wind[2];let tc=0;if(st0==='walk'&&E.st==='ent')tc=(E.ent[2]-1)*T.ent+T.otv+tw;else if(st0==='guard'&&E.st==='otv')tc=T.otv+tw;
    if(tc&&B.va>.5&&dist0-(st0==='walk'?E.ent[3]:0)+B.va*tc/1000-(+FP_SET.el)>DU_ZR+.1){if(st0==='walk'){E.st='walk';E.t=t0+ms}else fpDuGo(E,'go');B.nc++}} /* не бить вдогонку: к мигу контакта отходящий герой заведомо вне досягаемости — замах не начинается, враг продолжает идти */
  if(E.st==='wind'&&st0!=='wind'){E.g3hit=0;E.g3bm=9;E.sf=-1;E.g3le=null}
  if(FP_SET.za==='m'||E.g3k==='t')g3EGeo(E)}
const g3EStrike0=fpDuStrike;
fpDuStrike=function(E){if(!g3On())return g3EStrike0(E);
  const dx=S.hx-E.x,dy=S.hy-E.y,d=Math.hypot(dx,dy),da=Math.abs(fpDuWrap(Math.atan2(dy,dx)-E.la)),los=fpDuLos(E.x,E.y,S.hx,S.hy),zs=FP_SET.za,zm=zs==='m'||E.g3k==='t',zb=zs==='b',dg=da*180/Math.PI,rb=dg<=25?DU_ZR:dg<=65?1.25:dg<=90?1.25-.35*(dg-65)/25:0,za=zm||zb?90:+zs,ov=!!E.over,now=performance.now();
  /* зоны: 12°/25° — прежний клин; «дуга» (b) — клин ±25° до 1,60 м плюс ближняя дуга до 1,25 м (к 90° — 0,90 м); «по клинку» (m) — урон решает само касание клинка (g3EGeo), этот вызов тогда либо принудительное попадание, либо предварительный промах */
  const would=!ov&&los&&(zm?!!g3.fh:zb?d<=rb:d<=DU_ZR&&da<=za*Math.PI/180),bk=would?g3BkAt(now,E):'',hitF=would&&bk!=='p';
  const z0=FP_SET.za,e0=FP_SET.ed,x0=E.x,y0=E.y,n0=FX.length;FP_SET.za=hitF?'360':'-1';if(bk==='n')FP_SET.ed=String(Math.round(+e0*.3));else if(bk==='s')FP_SET.ed=String(Math.round(+e0*.75));if(hitF&&d>DU_ZR-.05){const k=(DU_ZR-.05)/d;E.x=S.hx-dx*k;E.y=S.hy-dy*k}
  try{g3EStrike0(E)}finally{FP_SET.za=z0;FP_SET.ed=e0;E.x=x0;E.y=y0}
  const hit=E.res==='hit',B=g3B;
  if(bk==='p'){const l=d||1,ux=-dx/l,uy=-dy/l;B.open=now+1400;B.pf=-1e9;B.until=now+220;B.lock=now+250;B.np++;FX.push({k:'htxt',dx:.01,t:g3L('идеальный блок','perfect block'),col:'#ffe9a8',t0:now},{k:'shk',a:.3,t0:now});mfStop=Math.max(mfStop,now+80);
    if(g3.e){g3.e.fz={t:0,k:1.5,d:.2,dx:ux,dy:uy,s:-1};g3.e.fl=.5}g3.bkFx={t:now};try{navigator.vibrate&&navigator.vibrate(25)}catch(e){}}
  else if(hit&&bk==='n'){B.nb++;for(let i=n0;i<FX.length;i++){const f=FX[i];if(f.k==='hhit')f.blk=1;else if(f.k==='htxt'){f.t=g3L('блок ','block ')+f.t;f.col='#cfe0ff'}else if(f.k==='shk')f.a=.25}g3.bkFx={t:now}}
  else if(hit&&bk==='s'){B.nb++;for(let i=n0;i<FX.length;i++){const f=FX[i];if(f.k==='htxt')f.t+=g3L(' щит',' shield')}g3.bkFx={t:now};g3ShSnd()} /* отклик щита: искра у щита и короткий лязг; движение героя не меняется */
  const why=hit?'':bk==='p'?'perfect':would?'dodge':ov?'over':!los?'wall':zm?(dg>55?'arc':'far'):d>(zb?Math.max(rb,.9):DU_ZR)?'far':da>za*Math.PI/180?'arc':'dodge',L=g3.elog||(g3.elog=[]),deg=Math.round(dg);
  let e=zm&&g3.fh?E.g3le:null;if(e){e.hit=hit;e.why=why;e.bk=bk;e.d=+d.toFixed(3);e.a=deg}else{e={t:Math.round(now),hit,why,bk,k:E.g3k||'w',d:+d.toFixed(3),a:deg,za:zs,bm:null,al:+FP_SET.al,eg:+FP_SET.eg,el:+FP_SET.el};L.push(e);if(L.length>60)L.shift()}
  if(zm&&g3.fh){e.lm=+E.g3bm.toFixed(2);E.g3le=e} /* выпад может коснуться ещё в рывке, до конца замаха — предварительной записи тогда нет */
  if(zm){if(!g3.fh)E.g3le=e;return} /* «по клинку»: причина промаха пишется, когда окно удара закрылось без касания */
  if(why&&why!=='over'&&why!=='perfect')g3EMissTxt(E,why,d,deg,now)};
const g3Tick0=fpDuTick;
function g3TickIn(dt){const E=fpDu,D=+FP_SET.bg;
  const ex=E.x,ey=E.y,st0=E.st,t0=E.t,dist0=Math.hypot(S.hx-ex,S.hy-ey),ms=dt*1000,GO=+FP_SET.eg,LG=+FP_SET.el;
  /* прототип (владелец 2026-12-27: «более близкий подход врага перед атакой и, при необходимости, небольшой шаг вперёд непосредственно в движении удара»; прежний вариант — переключателями).
     Шаг в ударе: последние 0,12 с замаха противник сдвигается вперёд по УЖЕ закреплённому направлению — за героем не доворачивает; стены и тело героя не пускают */
  /* выпад держит замах на 0,12 с дольше удара (после закрепления прицела): иначе шаг вбок спасал только при реакции 0,15 с (замер 2026-12-27: 0,30 с — 16 попаданий из 17) */
  if(E.g3k==='t'&&st0==='wind'&&E.lk&&t0<DU_T.wind[0]+DU_T.wind[1]-60&&(E.g3x||0)<120){const d=Math.min(ms,120-(E.g3x||0));E.g3x=(E.g3x||0)+d;E.t-=d}
  {const lu=E.g3k==='t',LS=lu?+FP_SET.ld:LG,W=lu?G3_LW:120;if(LS&&st0==='wind'&&E.lk){const T=DU_T.wind,z=T[0]+T[1]+T[2]-W,a=Math.max(0,t0-z),b=Math.min(W,t0+ms-z);if(b>a){const k=(b-a)/W*LS;fpDuMove(E,Math.cos(E.la)*k,Math.sin(E.la)*k)}}}
  /* выбор атаки (проба): выпад — ответ на отход. Герой уходит от него быстрее 0,5 м/с на расстоянии 1,3–2,3 м, путь свободен, с прошлого выпада прошло 2,5 с — Истлевший сразу начинает выпад.
     Второй повод: от прошлого широкого удара герой ушёл назад («мимо: далеко») — следующей атакой будет выпад (с 0,9 до 2,3 м).
     Вблизи (до «Enemy attacks from») по-прежнему широкий удар, теперь без шага. После промаха выпадом он открыт на 0,4 с дольше */
  if(FP_SET.e2==='2'&&!E.over&&(st0==='walk'||st0==='go'||st0==='guard'&&t0+ms>=(E.pause||0))&&dist0<=2.3&&(g3B.va>.5&&dist0>=1.3||E.g3fl&&dist0>=.9)&&fpDuLos(ex,ey,S.hx,S.hy)){const now=performance.now();if(!(now<E.g3lc)){E.g3lc=now+2500;E.g3k='t';E.g3fl=0;E.g3x=0;fpDuGo(E,'otv')}}
  const st1=E.st;g3Tick0(dt);if(E.st==='dead')return;
  if((E.st==='ent'||E.st==='otv')&&st1!=='ent'&&st1!=='otv'&&!(st0!=='otv'&&st1==='otv'))E.g3k=''; /* новая атака, начатая обычной логикой, — широкий удар */
  if(E.g3k==='t'&&st1==='miss'&&E.st==='guard')E.pause+=400;
  if(E.g3k!=='t'&&(st1==='miss'||st1==='hit')&&E.st==='guard'){const e=E.g3le;E.g3fl=st1==='miss'&&e&&!e.hit&&e.why==='far'?1:0} /* от широкого удара ушли назад — он это запомнил: следующая атака будет выпадом, даже если герой уже стоит */
  g3TickMid(E,st0,t0,dist0,ms);
  /* ближе подход: атака начинается не с 1,45 м, а с GO — пока дальше, он продолжает идти */
  if(GO<DU_GO-.01){if(st0==='walk'&&E.st==='ent'&&dist0-E.ent[3]>GO){E.st='walk';E.t=t0+ms}else if(st0==='guard'&&E.st==='otv'&&dist0>GO&&E.g3k!=='t')fpDuGo(E,'go')}
  /* прицел Истлевшего (проба, по умолчанию как было): направление удара закрепляется за 0,35 с до контакта, и идущий герой за это время выходит из зоны ±25° — замер 2026-12-27: по стоящему 16 из 16, по идущему по кругу 1 из 12.
     «Enemy aim lock» позволяет закрепить позже: до этого мига он продолжает доворачиваться за героем с прежней скоростью */
  if(E.st==='wind'&&E.lk&&FP_SET.sn==='f'&&+FP_SET.al<350){const T=DU_T.wind;if(T[0]+T[1]+T[2]-E.t>+FP_SET.al){fpDuTurn(E,Math.atan2(S.hy-E.y,S.hx-E.x),DU_TRK,dt);E.la=E.a}}
  if(!(D>DU_R+HR+.01))return;let dx=E.x-S.hx,dy=E.y-S.hy,d=Math.hypot(dx,dy);if(d>=D||d<1e-4)return;
  const d0=Math.hypot(ex-S.hx,ey-S.hy);if(d0>d){const k=Math.min(D,d0)/d,nx=S.hx+dx*k,ny=S.hy+dy*k;if(fpDuFree(nx,ny,DU_R)){E.x=nx;E.y=ny}}
  dx=E.x-S.hx;dy=E.y-S.hy;d=Math.hypot(dx,dy);if(d>=D-1e-6||d<1e-4){fpDuCell();return}
  const hx=E.x-dx/d*D,hy=E.y-dy/d*D;if(fpDuFree(hx,hy,HR))fpDuHeroTo(hx,hy);else{const nx=S.hx+dx/d*D,ny=S.hy+dy/d*D;if(fpDuFree(nx,ny,DU_R)){E.x=nx;E.y=ny}}fpDuCell()};
fpDuTick=function(dt){const E=fpDu;if(!E||!fpDuOn()||!g3On()||E.st==='dead')return g3Tick0(dt);g3Pre(E,dt);g3TickIn(dt);g3B.lx=S.hx;g3B.ly=S.hy};
const g3Hurt0=fpDuHurt;
fpDuHurt=function(ux,uy){const E=fpDu,m=g3On()?FP_SET.sg:'a';if(!E||m==='a'||E.st==='dead')return g3Hurt0(ux,uy);
  const now=performance.now();if(m==='p'&&!(now<E.g3p)){g3Hurt0(ux,uy);if(E.st==='hurt')E.g3p=now+G3_POISE;return}
  const s=E.st;E.st='k';try{g3Hurt0(ux,uy)}finally{if(E.st==='k')E.st=s}};
/* кадр: логика — те же вызовы, что в общем кадре игры (15-render.js), показ — трёхмерный. Не в комнате пробы или при «2D pixel» работает прежний кадр без изменений */
/* настройки комнаты: разделы вместо длинного списка и два языка (владелец 2026-12-27: «оптимизируй настройки в этой комнате, плюс сделай перевод… чтобы можно было переключать… просто списком — очень неудобно»).
   Только на 3D-странице: прежняя панель строится как была, здесь её строки раскладываются по разделам и подписываются на выбранном языке; сами настройки и их действие не меняются */
const G3_TABS=[['Strike','Удар',['sl','st3','hs','sg','fx3','rg','mr','dbg']],['Fight','Бой',['m','op','bg','ts','ih','ie','v','lk','ad']],['Shield','Щит',['bk','bw','bs','gl']],['Enemy','Враг',['ep','e2','ld','kp','er','eg','el','al','za','rs','fl','nc','sn','ev','eh','ed','hd','ew','cl','r','ct']],['View','Вид',['v3','zm','cm','q3','ui','hp3','col','rl','hl','dz','ds','dc']],['2D','2D',[]]];
const G3_RU={'Strike motion':'Движение удара','Strike time':'Длительность удара','Hitstop':'Стоп-кадр','Stagger':'Сбивание врага','Strike FX':'Эффекты удара','Room look':'Вид комнаты','Hero light':'Свет героя','Hero on screen':'Герой на экране','Strike reach':'Дальность удара','Body gap':'Дистанция между бойцами','Columns':'Колонны','Controls':'Кнопки','Current':'Как сейчас','Compact (trial)':'Компактно (проба)','See-through':'Просвечивают','Solid (before)':'Сплошные (как было)','Enemy aim lock':'Прицел врага закрепляется за','Enemy behaviour':'Поведение врага (набор)','Standard':'Стандарт','Slash + lunge':'Удар + выпад','One attack (all together)':'Один удар (всё вместе)','Enemy attacks':'Атаки врага','Slash only':'Только удар','Lunge dash':'Рывок в выпаде','1.2 m':'1,2 м','1.8 m':'1,8 м','2.4 m':'2,4 м','Passive: -25% from front':'Просто защита: −25 % спереди','Blade geometry':'По геометрии клинка','Shield':'Щит','Tap raises shield':'Тап поднимает щит','Auto stance + tap':'Стойка сама + тап','Perfect block window':'Окно идеального блока','0.25 s':'0,25 с','0.35 s':'0,35 с','Speed with shield up':'Скорость с поднятым щитом','No change':'Без изменения','Attack signal':'Сигнал атаки','Glint on blade':'Блик на клинке','Enemy windup':'Замах врага','As before':'Как было','Expressive':'Выразительный','Strong':'Сильный','Anti-kiting set':'Против кайтинга (набор)','On':'Вкл','Retreat speed':'Скорость отхода в стойке','Long retreat':'Долгий отход','Keeps backing':'Пятится','Turns and runs':'Разворот и бег','Swing at retreating hero':'Бьёт вдогонку','Yes (before)':'Да (как было)','No':'Нет','Before':'Как было','Closer + lunge':'Ближе + шаг','Closer + blade zone':'Ближе + зона по клинку','All three':'Всё вместе','Blade arc':'По клинку','Enemy attacks from':'Враг начинает атаку с','1.45 m (before)':'1,45 м (как было)','1.20':'1,20','1.05':'1,05','Enemy lunge':'Шаг врага в ударе','Off (before)':'Нет (как было)','0.15 m':'0,15 м','0.30 m':'0,30 м','0.50 m':'0,50 м','0.35 s (before)':'0,35 с (как было)','0.20 s':'0,20 с','0.12 s':'0,12 с','Hit debug':'Разбор удара',
  'View':'Картинка','3D zoom':'Приближение','3D camera':'Угол камеры','3D quality':'Качество','Enemy walk':'Походка врага','Preset':'Набор','Stance (right, left)':'Стойка (вправо, влево)','Shield (right, left)':'Щит (вправо, влево)','Control':'Управление','Windup':'Замах','Auto-attack':'Автоатака',
  'Hit':'Попадание 2D','Dummy':'Манекен','Damage':'Урон','Speed':'Скорость героя','Gait':'Шаг','Camera':'Камера 2D','Hero':'Герой 2D','Left sword':'Меч влево','Weapon (right, left)':'Оружие (вправо, влево)','Show':'Показать','Opponent':'Противник',
  'Enemy speed':'Скорость врага','Enemy HP':'Здоровье врага','Enemy damage':'Урон врага','Hero damage':'Урон героя','Hit zone':'Зона удара врага','Enemy aim':'Прицел врага','Clean rules':'Чистые правила','Show zones':'Показать зоны','Show states':'Показать состояния','Show bodies':'Показать тела',
  'Hero immortal':'Герой бессмертен','Foe immortal':'Враг бессмертен','Time':'Время','New':'Новое','Old':'Старое','417 ms':'417 мс','Off':'Выкл','On':'Вкл','55 ms':'55 мс','Every hit':'Каждый удар','Once / 2.5 s':'Раз в 2,5 с','Never':'Никогда','Trail + impact':'След и вспышка',
  'Soft (adventure)':'Мягкий','Dark (before)':'Тёмный (как было)','Clear of buttons':'Выше кнопок','Lower':'Ниже','1.60 m':'1,60 м','1.73 blade touches body':'1,73 — клинок задевает тело','Miss reason':'Причина промаха','Show':'Показывать','Hide':'Скрыть','1.39 (before)':'1,39 (как было)','0.60 (before)':'0,60 (как было)','2D pixel':'2D пиксели','Near':'Близко','Mid':'Средне','Far':'Далеко','Low':'Низкое','High':'Высокое',
  '1 Swagger':'1 Вразвалку','2 Unsteady':'2 Шаткая','3 Casual':'3 Обычная','Auto':'Авто','Button':'Кнопка','Tap':'Касание','Free':'Свободный','Locks 0.15 s':'Держит 0,15 с','Delay 0.2 s':'Пауза 0,2 с','No delay':'Без паузы','Through':'Насквозь','Stops':'Останавливает','Still':'Стоит','Rail':'Салазки','Walks':'Ходит',
  'Instant':'Сразу','On contact':'При контакте','Walk':'Шаг','Wide':'Широкий','Run':'Бег','Fixed':'Неподвижная','Follow':'За героем','Hybrid':'Гибрид','Right hand':'Правая рука','Near hand':'Ближняя рука','Sword':'Меч','Axe':'Топор','Sword 2':'Меч 2','Stance':'Стойка','Hurt':'Ранен','Death':'Гибель',
  'None':'Нет','Order':'Орденский','Round':'Круглый','Withered':'Истлевший','Narrow 12°':'Узкая 12°','Wide 25°':'Широкая 25°','Exact':'Точный','8 sides':'8 сторон','Standard 1.2':'Стандарт 1.2','Reset count':'Сбросить счёт','Exit':'Выход','Close settings':'Закрыть настройки','Settings':'Настройки','Figures':'Фигуры','As is':'Как есть','Stocky':'Коренастые','Persp 60°':'Персп. 60°','Persp 70°':'Персп. 70°'};
/* ===== Проба 18: контактные тени под ногами. Владелец 2026-12-27: «Улучшить контактные тени под ногами героя и противников. Игрок должен лучше понимать их фактическое положение на полу.
   Тени естественные, без светящихся кругов и индикаторов дальности». Прежнее круглое пятно стояло под корнем модели и почти целиком пряталось за фигурой.
   Теперь: плотная тень под каждой ступнёй (идёт за костью стопы, светлеет и расплывается, когда нога поднята) и мягкое пятно под тазом. Прежний вид — переключателем ===== */
FP_SET.cs='l';FP_SET.m='c'; /* владелец 2026-12-27: «Удар по касанию оставь как по умолчанию» */
/* владелец 2026-12-27: «И перестань уже все добавлять в админ панель. Если что-то понадобится добавить я скажу» — строки в настройках нет; FP_SET.cs: 'l' под ступнями + длинная вбок, 'n' только под ступнями, 'o' как было */
const G3_CSD=[.966,.259]; /* куда лежит длинная тень: вправо и чуть к камере */
function g3CsInit(C){const B=n=>C.root.getObjectByName('mixamorig'+n),T=g3.csT||(g3.csT=g3Tex(64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.6,'rgba(0,0,0,.9)');g.addColorStop(.84,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
  const cs=C.cs={f:[[B('LeftFoot'),B('LeftToeBase')],[B('RightFoot'),B('RightToeBase')]].filter(q=>q[0]),hip:B('Hips'),m:[],h0:null,a:new THREE.Vector3(),b:new THREE.Vector3()};
  for(let i=0;i<cs.f.length;i++){const m=new THREE.Mesh(g3.csG||(g3.csG=new THREE.PlaneGeometry(1,1)),new THREE.MeshBasicMaterial({map:T,transparent:true,depthWrite:false,opacity:.7}));m.rotation.x=-Math.PI/2;m.position.y=.024;m.renderOrder=1;m.visible=false;g3.sc.add(m);cs.m.push(m)}
  /* длинная тень вбок (вариант): мягкая полоса от ног вправо и чуть к камере — не прячется ни за самой фигурой, ни за соседом, поэтому по двум таким теням видно, кто ближе, кто дальше */
  const L=cs.L=new THREE.Mesh(g3.csG,new THREE.MeshBasicMaterial({map:T,transparent:true,depthWrite:false,opacity:.5}));L.rotation.x=-Math.PI/2;L.rotation.z=Math.atan2(-G3_CSD[1],G3_CSD[0]);L.position.y=.022;L.renderOrder=1;L.visible=false;g3.sc.add(L)}
function g3Cs(C){if(!C||!C.root)return;if(!C.cs)g3CsInit(C);const cs=C.cs,on=FP_SET.cs!=='o'&&C.root.visible&&C.bl.visible!==false;for(const m of cs.m)m.visible=on;cs.L.visible=on&&FP_SET.cs==='l';if(!on||!cs.f.length)return;
  const k=Math.min(1,C.bl.material.opacity/.55),P=[];let lo=9;C.root.updateMatrixWorld(true);
  for(const[a,t]of cs.f){a.getWorldPosition(cs.a);let tx=cs.a.x,tz=cs.a.z;if(t){t.getWorldPosition(cs.b);tx=cs.b.x;tz=cs.b.z}P.push([cs.a.x,cs.a.y,cs.a.z,tx,tz]);lo=Math.min(lo,cs.a.y)}
  if(cs.h0==null||lo<cs.h0)cs.h0=Math.max(.05,lo);
  for(let i=0;i<P.length;i++){const[ax,ay,az,tx,tz]=P[i],m=cs.m[i],f=Math.max(0,Math.min(1,1-(ay-cs.h0)/.3)),dx=tx-ax,dz=tz-az,s=1+.6*(1-f);
    m.position.set(ax+dx*.45,.024,az+dz*.45);if(Math.hypot(dx,dz)>.02)m.rotation.z=Math.atan2(-dz,dx);m.scale.set(.62*s,.4*s,1);m.material.opacity=k*(.3+.6*f)}
  if(cs.hip){cs.hip.getWorldPosition(cs.a);C.bl.position.x=cs.a.x;C.bl.position.z=cs.a.z}C.bl.material.opacity=k*.8;C.bl.scale.setScalar(1.1);
  if(cs.L.visible){let mx=0,mz=0;for(const q of P){mx+=q[0];mz+=q[2]}mx/=P.length;mz/=P.length;cs.L.position.x=mx+G3_CSD[0]*.5;cs.L.position.z=mz+G3_CSD[1]*.5;cs.L.scale.set(1.35,.52,1);cs.L.material.opacity=k*.8}}
function g3Panel(){const b=$('#fpB');if(!b)return;const sec=b.querySelector('section');if(!sec)return;
  if(!b.g3){b.g3=1;try{g3.ru=localStorage.getItem('g3lang')!=='en'}catch(e){g3.ru=true}g3.tab=0;
    const st=document.createElement('style');st.textContent='#fpB.op section{grid-template-columns:1fr 1fr;gap:6px 8px}#fpB section>nav,#fpB section>p,#fpB section>div.w,#fpB section>div.e{grid-column:1/-1}'
      +'#fpB nav{display:flex;gap:4px;position:sticky;top:0;z-index:1;background:rgba(18,12,9,.96);padding:2px 0 4px}#fpB nav a{flex:1;min-height:38px;display:flex;align-items:center;justify-content:center;border-radius:7px;box-shadow:inset 0 0 0 1px #6b5636;color:#cdbb94;font-size:14px}'
      +'#fpB nav a.on{box-shadow:inset 0 0 0 2px #ffd36a;color:#ffd36a}#fpB nav a.lg{flex:0 0 44px;color:#9fc0ff;box-shadow:inset 0 0 0 1px #46597c}'
      +'#fpB section>div[data-t]{flex-wrap:wrap;gap:3px 4px;align-items:stretch}#fpB section>div[data-t]>b{width:100%;font-size:12px;color:#cdbb94;white-space:normal;line-height:1.2}#fpB section>div[data-t]>button{min-height:36px;min-width:0;padding:0 4px;font-size:14px;white-space:normal;line-height:1.1}#fpB section>div[hidden]{display:none}';document.head.append(st);
    const nav=document.createElement('nav');nav.innerHTML=G3_TABS.map((t,i)=>'<a data-t="'+i+'"></a>').join('')+'<a class="lg"></a>';sec.prepend(nav);
    nav.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;if(a.dataset.t)g3.tab=+a.dataset.t;else{g3.ru=!g3.ru;try{localStorage.setItem('g3lang',g3.ru?'ru':'en')}catch(e){}}fpUi()});
    for(const d of sec.querySelectorAll(':scope>div')){const q=d.querySelector('[data-k]');if(!q){d.classList.add('e');continue}let t=G3_TABS.findIndex(T=>T[2].includes(q.dataset.k));if(t<0)t=G3_TABS.length-1;d.dataset.t=t;
      const bs=[...d.querySelectorAll('button')];if(bs.length>2||bs.reduce((n,x)=>n+x.textContent.length,0)>12)d.classList.add('w')}
    for(const e of sec.querySelectorAll('b,button'))e.dataset.en=e.textContent}
  const T=s=>g3.ru&&G3_RU[s]||s;sec.querySelectorAll('nav a[data-t]').forEach((a,i)=>{a.textContent=G3_TABS[i][g3.ru?1:0];a.classList.toggle('on',i===g3.tab)});sec.querySelector('nav a.lg').textContent=g3.ru?'EN':'RU';
  for(const d of sec.querySelectorAll(':scope>div[data-t]'))d.hidden=+d.dataset.t!==g3.tab;for(const e of sec.querySelectorAll('[data-en]'))e.textContent=T(e.dataset.en);
  b.firstChild.textContent=fpOpen?T('Close settings'):T('Settings')+' · '+T({a:'Auto',b:'Button',c:'Tap'}[FP_SET.m])+' · '+G3_BUILD}
/* компактное управление одной рукой — экспериментальный вариант (владелец 2026-12-27: «предложи компактное управление одной рукой в качестве экспериментального варианта»).
   Раскладка та же, что в игре («одной рукой»: поле ходьбы, вокруг него зелье и четыре приёма), но поле стоит ниже и ближе к углу: 150 pt от угла под 36° вместо 190 pt под 48° —
   верх кнопок опускается примерно на 50 pt. В этом варианте камера считает занятыми и места приёмов: бойцы под кнопки не попадают. Настройки раскладки игры не сохраняются и не меняются */
const G3_ONE=[ONE.f[0],ONE.f[1]];
function g3Ctls(){const k=FP_SET.ui==='k',f=k?[150,36]:G3_ONE;if(ONE.f[0]===f[0]&&ONE.f[1]===f[1])return;ONE.f[0]=f[0];ONE.f[1]=f[1];g3.ct=null;try{ctlPlace()}catch(e){}}
const g3Ui0=fpUi;fpUi=function(){try{g3Ctls()}catch(e){console.error(e)}
  if(g3.ep0!==undefined&&g3.ep0!==FP_SET.ep){const P={0:['1.45','0','25'],a:['1.2','0.3','25'],b:['1.2','0','b'],c:['1.2','0.3','b'],d:['1.2','0.3','m'],e:['1.2','0','m']}[FP_SET.ep];if(P){FP_SET.eg=P[0];FP_SET.el=P[1];FP_SET.za=P[2];FP_SET.e2=FP_SET.ep==='e'?'2':'1'}}g3.ep0=FP_SET.ep;if(g3.kp0!==undefined&&g3.kp0!==FP_SET.kp){const P=FP_SET.kp==='1'?['1.45','1.2','0.9','1','1']:['1','1.8','1.8','0','0'];FP_SET.ev=P[0];FP_SET.rs=P[1];FP_SET.bs=P[2];FP_SET.fl=P[3];FP_SET.nc=P[4]}g3.kp0=FP_SET.kp; /* набор поведения врага ставит три настройки разом; каждую можно менять и отдельно */
  g3Ui0();{const d=document.querySelector('#fpDuB');if(d)d.style.visibility=fpOpen?'hidden':''} /* окно итога дуэли лежало поверх открытых настроек */try{g3Panel()}catch(e){console.error(e)}};
const g3Frame2d=frame;
frame=function(ts){
  if(!(g3.rdy&&fpOn&&FP_SET.v3==='1'&&onMap()&&S&&S.t&&view.clientWidth)){g3Show(0);return g3Frame2d(ts)}
  g3Show(1);if(fpClk)ts=performance.now();
  const raw=ts-last,dt=Math.min(.05,raw/1000||0);last=ts;gapTick();rstTick(dt,raw);vitalTick(raw);
  if(!$('#dlg').hidden)document.querySelectorAll('#dB canvas.retcv').forEach(cv=>drawRet(cv,ts));
  const w=view.clientWidth,h=view.clientHeight,HS=G3_HS[FP_SET.hs]||G3_HS[55];
  fpContact(performance.now());
  for(const f of FX)if(f.k==='fpc'&&f.on&&!f.g3d){f.g3d=1;const nd=Math.round(HS[0]*(f.d>60?1.6:1));if(nd!==f.d){mfStop=Math.max(performance.now(),mfStop-f.d+nd);const q=FX.find(q=>q.k==='hsw'&&q.t0===f.a);if(q&&q.h)q.h[1]=nd;f.d=nd}} /* стоп-кадр попадания героя: срок из настройки вместо 55 мс логики (крит — в 1,6 раза дольше, как 90 к 55) */
  if(!(performance.now()<mfStop)){moveHero(dt);fpDuTick(dt);chaseMove(dt);retMove(dt);mapFightTick();if(!busy())susTick(performance.now())}trTick(dt);fxBar();chgTick();dangerUi();ctlDimTick(performance.now());if(admNoCdOn&&inRaid()){H_().chg=maxChg();if((S.arrows||0)<20)S.arrows=20}if(admGodOn&&inRaid()&&H_().hp<maxHp())H_().hp=maxHp();ax=S.hx-.5;ay=S.hy-.5;
  for(const f of FX)if(f.k==='hhit'&&!f.g3d){f.g3d=1;if(FP_SET.hs!=='55')mfStop=Math.max(performance.now(),f.t0+HS[1])} /* стоп-кадр удара по герою: в логике 90 мс, здесь — из той же настройки */
  const now=performance.now(),da=now<mfStop?0:dt;fpAtUi(now);mfAtkUi(now);techUi(); /* da — время движений: на стоп-кадре замирают обе фигуры целиком, след и крошка */
  FX=FX.filter(f=>now-f.t0<(f.k==='txt'?1900:f.k==='death'?4200:f.k==='wind'?2100:1100));let shake=0;
  for(const f of FX){const p=(now-f.t0)/1000;if(p<0)continue;if(f.k==='shk'&&p<.16)shake=Math.max(shake,f.a*(1-p/.16))}FXs=RM?0:shake;
  try{g3BkUi(now);g3Q();g3Mood();g3Fig(g3.h);g3Fig(g3.e);g3HStep(now);g3Hero(dt,now,da);g3HGeo(now);g3Enemy(dt,now,da);g3Dummy(dt);g3Cs(g3.h);g3Cs(g3.e);g3Blade(da,now);g3Fx(dt,now,da);g3Cam(w,h,dt,FXs);g3Cols(dt);g3.R.render(g3.sc,g3.cam);g3Hud(w,h,now)}catch(e){console.error(e);g3.err='render error: '+(e&&e.message||e);g3.rdy=0;g3Show(0);g3Note()} /* сбой показа не останавливает игру: дальше идёт обычный пиксельный кадр */
  {const t=fpClk?fpClk.real():performance.now();g3.fn++;if(t-g3.ft>=1000){g3.fps=Math.round(g3.fn*1000/(t-g3.ft));g3.fn=0;g3.ft=t;g3Note()}}
  if(!g3.man)requestAnimationFrame(frame)};
/* нажатие на экран: игра переводит точку экрана в клетку по своей плоской камере. В 3D подставляем ей такую камеру, при которой получится точка пола под пальцем (или сам противник, если нажали на его фигуру) */
view.addEventListener('pointerup',e=>{if(!g3.vis)return;const r=cv.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top,w=r.width,h=r.height;let[wx,wy]=g3Ground(px,py,w,h);
  const T=fpDuOn()&&fpDu.st!=='dead'?[fpDu.x,fpDu.y]:g3.d&&g3.d.root.visible?[g3.d.root.position.x,g3.d.root.position.z]:null;
  if(T){const a=g3P(T[0],T[1],0,w,h),b=g3P(T[0],T[1],2.1,w,h),hw=(g3P(T[0]+.5,T[1],0,w,h)[0]-a[0]);if(Math.abs(px-a[0])<hw&&py<a[1]+hw*.5&&py>b[1]){wx=T[0];wy=T[1]}}
  camX=wx*CS-px;camY=wy*CS-py},true);
/* вход: страница 3d.html сразу открывает комнату пробы с Истлевшим. «Exit» ведёт в обычную игру */
fpExit=function(){location.href='./'};
setTimeout(()=>{try{if(!S)return;fpStart();const b=$('#fpB [data-k=op][data-v=i]');if(b)b.click();g3Start();if(typeof __ash==='object'){__ash.g3=g3;g3.stop=v=>{fpDuTime(v?.0004:+FP_SET.ts)};g3.fx=()=>FX;g3.ms=()=>mfStop;
    g3.hurt=(x,y)=>fpDuHurt(x,y); /* проверка правила оглушения */
    g3.dmg=n=>{const E=fpDu;if(!E)return;E.m.hp-=n;const l=Math.hypot(E.x-S.hx,E.y-S.hy)||1;fpDuHurt((E.x-S.hx)/l,(E.y-S.hy)/l)}; /* попадание по Истлевшему в нужный миг — для контрольных кадров его реакции */
    g3.shd=()=>{const C=g3.h;if(!g3.fa){C.root.traverse(o=>{if(o.isBone&&/LeftForeArm$/.test(o.name))g3.fa=o})}C.root.updateMatrixWorld(true);const q=new THREE.Quaternion(),r=new THREE.Quaternion();g3.fa.getWorldQuaternion(q);C.root.getWorldQuaternion(r);q.premultiply(r.invert());const w={};for(const k in C.A)if(C.A[k].w>.01)w[k]=+C.A[k].w.toFixed(2);return{q:[q.x,q.y,q.z,q.w],w,st:C.st}}; /* щит закреплён на левом предплечье: его поворот в осях героя — для проверки всей анимации и переходов */
    g3.mv=mv;g3.ground=g3Ground;g3.step=ms=>{if(!fpClk)fpDuTime(1);g3.man=1;const v=performance.now();fpClk.b=fpClk.real();fpClk.k=0;fpClk.v=v+ms;frame(0)}}}catch(e){console.error(e)}},0); /* g3.step — для записи видео: кадр ровно через заданное время игры */
