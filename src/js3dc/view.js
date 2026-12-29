/* ===== Показ для чистого ядра 3D-боя (страница 3d-core.html). =====
   Здесь только картинка и управление: модели, движения, свет, камера, полосы здоровья, поле ходьбы. Кто попал и кто куда шагнул, решает core.js.
   Сцена, движения и свет перенесены из контрольной сборки п21 (src/js3d/3d-duel.js), чтобы на экране было то же самое; настроек-переключателей нет — значения п21 по умолчанию собраны в VS.
   Таблицы клинков снимаются с тех же моделей и движений, что на экране, и передаются ядру (W.rig). */
const CORE_BUILD='я34';
/* язык надписей боя: по добавке к адресу &lang=th — тайский (главное меню play.html передаёт её само); без добавки — русский, как было. &menu — в углу вместо перехода в п21 ссылка «Меню» */
const LNG=/[#&]lang=th(?![a-z])/.test(location.hash)?'th':'ru',TR={'Победа':'ชนะ!','Поражение':'พ่ายแพ้','Ещё бой':'สู้อีกครั้ง',' щит':' โล่',' открыт':' เปิดช่อง','Истлевший':'ผู้ผุกร่อน','Двуручный':'นักดาบสองมือ','Меню':'เมนู'},tr=s=>LNG==='th'&&TR[s]||s;
if(LNG==='th'){document.documentElement.lang='th';document.querySelector('#end button').textContent=tr('Ещё бой')}
if(/[#&]menu(?![a-z])/.test(location.hash)){const a=document.querySelector('#top a');a.textContent=tr('Меню');const x=/[#&]x=(0[123]{0,3})(?![0-9])/.exec(location.hash);a.href='play.html'+(x?'#x='+x[1]:'')}
const VS={q3:'m',rl:'a',hl:'1',er:'1',ew:'2',sl:'n',st3:'417',fx3:'1',cs:'l',col:'t',zm:'m',cm:'b',hp3:'c',gl:'1',bw:'350',lw:(/[#&]lw=(\d)/.exec(location.hash)||[0,'3'])[1]}; /* lw — подготовка выпада: 3 — «зверь» (утверждён владельцем 2026-12-28), #lw=0 — прежняя, для сравнения */
const view=document.getElementById('view'),hudC=document.getElementById('hud'),ctx=hudC.getContext('2d'),pad=document.getElementById('pad');let dpr=1,W=null;
const G3_EL={b:55},G3_PF={},G3_W={n:7,m:8.4,f:10.4},G3_K=1.12; /* углы камеры к полу (владелец 2026-12-26: «примерно 55–60°», выбираем из 45/55/65); ширина кадра в метрах; рост моделей (как в пробах 6–8) */
const G3_LIFT=.22,G3_FIRE=48,G3_HL=15,G3_KEY=.85,G3_ENV=.9; /* собственная подсветка фигур; сила огня жаровен; факел героя; мягкий свет на фигуре героя; сила отражений на металле доспеха */
const G3_ST={417:[150,417],550:[200,550],650:[235,650]}; /* длительность удара героя, мс: [контакт, всего]. 417 — паспорт удара; 550 и 650 — сравнительная проба, доля замаха та же */
const G3_HS={0:[0,0],55:[55,90],70:[70,105],90:[90,135]}; /* стоп-кадр, мс: [герой попал, попали по герою]. 55/90 — как в логике пробы */
const G3_POISE=2500,G3_CF=13.12,G3_TRL=.07,G3_TRN=64,G3_ETL=.09,G3_ETV=5,G3_HTC=[.82,.85,.9],G3_ETC=[.8,.71,.6]; /* сколько мс Истлевшего нельзя сбить повторно; кадр нового удара, на котором клинок проходит тело цели (замер в Blender); жизнь следа клинка, с; длина ленты следа */
const G3_SP={walk:1.0,back:1.07,strafe:1.35,ewalk:1.2};
const G3_EW={1:['walk',1.2],2:['walk2',.9],3:['walk3',.82]}; /* походки Истлевшего из библиотеки: 1 вразвалку, 2 шаткая, 3 расслабленная — движение и его скорость шага, м/с */ /* скорость шага в самих движениях, м/с (замер в Blender) — по ней стопа не скользит */
const g3={ok:typeof THREE!=='undefined'&&typeof GLTFLoader!=='undefined',rdy:0,err:'',n:0,fps:0,fn:0,ft:0,cx:10.5,cz:11.5,q:'',sp:[],ch:[],tr:{p:[],cont:0},es:[]};
const G3_HBR=.3,G3_HW0=50,G3_HW1=67,G3_HDT=2.5,G3_ARC=80;
const g3Wrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
const G3_EM={fall:'keep',lunge:'lunge',vert:'vert',th_stance:{th:'stance'},th_walk:{th:'walk'},th_cwalk:{th:'cwalk'},th_cwalk3:{th:'cwalk3'},th_gmid:{th:'gmid'},th_ghigh:{th:'ghigh'},th_slash:{th:'slash'},th_lunge:{th:'lunge'},th_smash:{th:'smash'}};
function g3Note(){const e=document.getElementById('note');e.textContent=g3.err?'3D: '+g3.err:!g3.rdy?'Загрузка… '+g3.n+'/3':'ядро '+CORE_BUILD+(g3.zn&&g3.zn!=='всё тело'?' · зоны: '+g3.zn:'')+(g3.solo?' · каждый сам':'')+(g3.dbg?' · отладка':'')+(PF?' · замеры'+(g3.long?', долгий прогон':''):'')+(G3_LWV[VS.lw]?'':' · подготовка выпада прежняя')+(g3.lpa?' · подготовка 0,47 с':'')+(g3.tf!==2?' · знаки ударов: '+['как в «я33»','сдержанные','','усиленные'][g3.tf]:'')+(g3.only?' · показ: только '+({s:'широкий удар',t:'выпад',v:'удар сверху'})[g3.only]:'')+(g3.xp?' · прежние правила боя'+(g3.xp.length>1?' + '+g3.xp.slice(1).split('').join('+'):''):'')+(g3.vp?' · вертикальный удар':'')+(g3.pk?' · проба: '+g3.pk.map(k=>k?'двуручный':'обычный').join(' + '):'')+(g3.lws?' · показ':'')+(g3.slw?' · замедленно':'')+' · '+g3.fps+' к/с'}
/* движения: оставляем повороты костей и положение таза; у таза убираем уход по полу — место персонажа задаёт логика игры */
function g3Clip(c,mode){c.tracks=c.tracks.filter(t=>/\.quaternion$/.test(t.name)||/Hips\.position$/.test(t.name));
  const t=c.tracks.find(t=>/Hips\.position$/.test(t.name));
  if(mode&&mode.th){ /* движения «Двуручного» (заказаны в Meshy): перемещением управляет ядро — в ударах таз закреплён над точкой бойца; собственный разворот таза ослаблен и довёрнут по таблице G3_TH */
    const P=G3_TH[mode.th],at=!!P.F;
    if(P.cut){const[a,b]=P.cut;for(const k of c.tracks){const T=k.times,n=k.getValueSize(),ix=[];for(let i=0;i<T.length;i++)if(T[i]>=a-1e-4&&T[i]<=b+1e-4)ix.push(i);const T2=new Float32Array(ix.length),V2=new Float32Array(ix.length*n);ix.forEach((i,j)=>{T2[j]=T[i]-T[ix[0]];for(let q=0;q<n;q++)V2[j*n+q]=k.values[i*n+q]});k.times=T2;k.values=V2}c.resetDuration()} /* из купленного движения берётся отрезок, который замыкается в круг */
    if(P.sp)for(const k of c.tracks)if(/(Spine\d?|Neck|Head)\.quaternion$/.test(k.name)){const q=new THREE.Quaternion(),I=new THREE.Quaternion(),u=k.values;for(let i=0;i<k.times.length;i++){q.fromArray(u,4*i).slerp(I,1-P.sp).toArray(u,4*i)}} /* сгиб спины ослаблен: в купленном движении боец согнут сильнее, чем в стойке */
    if(P.hd)for(const k of c.tracks)if(/(Neck|Head)\.quaternion$/.test(k.name)){const q=new THREE.Quaternion(),r=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),P.hd*Math.PI/360),u=k.values;for(let i=0;i<k.times.length;i++)q.fromArray(u,4*i).premultiply(r).toArray(u,4*i)} /* корпус в стойке развёрнут вполоборота, голова смотрит на противника */
    if(t){const v=t.values,T=t.times,n=T.length,x0=v[0],z0=v[2],dx=v[3*n-3]-x0,dz=v[3*n-1]-z0,T0=T[0],TT=(T[n-1]-T0)||1;for(let i=0;i<n;i++){if(at){v[3*i]=0;v[3*i+2]=0}else{const k=/walk/.test(mode.th)?(T[i]-T0)/TT:0;v[3*i]-=x0+dx*k;v[3*i+2]-=z0+dz*k}}}
    const h=c.tracks.find(t=>/Hips\.quaternion$/.test(t.name));if(h){const v=h.values,n=h.times.length,q=new THREE.Quaternion(),r=new THREE.Quaternion(),ax=new THREE.Vector3(0,1,0),f=new THREE.Vector3(),yk=(P.yk==null?1:P.yk)-1;let pv=0;
      for(let i=0;i<n;i++){q.fromArray(v,4*i);f.set(0,0,1).applyQuaternion(q);let y=Math.atan2(f.x,f.z);if(i){while(y-pv>Math.PI)y-=2*Math.PI;while(y-pv<-Math.PI)y+=2*Math.PI}pv=y;r.setFromAxisAngle(ax,yk*y+g3ThK(P.ya,h.times[i])[1]*Math.PI/180);q.premultiply(r).toArray(v,4*i)}}
    return c}
  if(mode==='lunge'){ /* выпад (движение заказано в Meshy): перемещением управляет ядро — таз остаётся над точкой бойца; само движение уводит укол вправо от взгляда, поэтому корпус плавно доворачивается, чтобы укол шёл туда, куда боец смотрит */
    if(t){const v=t.values,n=t.times.length;for(let i=0;i<n;i++){const k=Math.min(1,Math.max(0,(t.times[i]-G3_LY[4])/(G3_LY[5]-G3_LY[4]))),u=k*k*(3-2*k);v[3*i]=0;v[3*i+2]=-G3_LY[3]*u}} /* в самом движении шаг короче рывка ядра — таз отстаёт от точки бойца на эту разницу, и ступни не скользят */
    const h=c.tracks.find(t=>/Hips\.quaternion$/.test(t.name));if(h){const v=h.values,n=h.times.length,q=new THREE.Quaternion(),r=new THREE.Quaternion(),ax=new THREE.Vector3(0,1,0);for(let i=0;i<n;i++){const k=Math.min(1,Math.max(0,(h.times[i]-G3_LY[1])/(G3_LY[2]-G3_LY[1]))),u=k*k*(3-2*k);r.setFromAxisAngle(ax,G3_LY[0]*Math.PI/180*u);q.fromArray(v,4*i).premultiply(r).toArray(v,4*i)}}
    return c}
  if(mode==='vert'){ /* вертикальный удар (движение заказано в Meshy): удар наносится с места — таз закреплён над точкой бойца (в самом движении боец уходит шагом в сторону); корпус довёрнут, чтобы клинок падал туда, куда боец смотрит */
    if(t){const v=t.values,n=t.times.length;for(let i=0;i<n;i++){v[3*i]=0;v[3*i+2]=0}}
    const h=c.tracks.find(t=>/Hips\.quaternion$/.test(t.name));if(h){const v=h.values,n=h.times.length,q=new THREE.Quaternion(),r=new THREE.Quaternion(),ax=new THREE.Vector3(0,1,0),K=G3_VY;for(let i=0;i<n;i++){let j=0;while(j<K.length-2&&h.times[i]>K[j+1][0])j++;const A=K[j],B=K[j+1],u=Math.max(0,Math.min(1,(h.times[i]-A[0])/(B[0]-A[0])));r.setFromAxisAngle(ax,(A[1]+(B[1]-A[1])*u*u*(3-2*u))*Math.PI/180);q.fromArray(v,4*i).premultiply(r).toArray(v,4*i)}}
    return c}
  if(t){const v=t.values,T=t.times,n=T.length,x0=v[0],z0=v[2],dx=v[3*n-3]-x0,dz=v[3*n-1]-z0,T0=T[0],TT=(T[n-1]-T0)||1;for(let i=0;i<n;i++){const k=mode==='keep'?0:(T[i]-T0)/TT;v[3*i]-=x0+dx*k;v[3*i+2]-=z0+dz*k}}
  return c}
function g3Char(g,modes){const root=g.scene,mats=[];root.scale.setScalar(G3_K);
  root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;o.material=o.material.clone();const m=o.material;if(m.emissive&&m.map){m.emissiveMap=m.map;m.emissive.setRGB(1,1,1);m.emissiveIntensity=G3_LIFT}mats.push(m)}}); /* лёгкая собственная подсветка: фигуры читаются и в тени */
  const mx=new THREE.AnimationMixer(root),A={};
  for(const c of g.animations){g3Clip(c,modes[c.name]||'loop');const a=mx.clipAction(c);a.play();a.paused=true;a.setEffectiveWeight(0);A[c.name]={a,w:0,t:0,d:c.duration}}
  const bl=new THREE.Mesh(new THREE.CircleGeometry(.42,20),new THREE.MeshBasicMaterial({map:g3.blobT,transparent:true,depthWrite:false,opacity:.55}));bl.rotation.x=-Math.PI/2;bl.position.y=.02;bl.renderOrder=1;g3.sc.add(root,bl);
  const B=n=>root.getObjectByName('mixamorig'+n);
  return{root,mx,A,mats,bl,ang:Math.PI/2,face:Math.PI/2,lx:0,ly:0,vx:0,vy:0,fl:0,ft:0,hp:-1,lift:G3_LIFT,sp:[B('Spine'),B('Spine1'),B('Spine2')].filter(Boolean),hd:B('Head'),rh:B('RightHand'),la:B('LeftArm'),lf:B('LeftForeArm'),ra:B('RightArm'),rf:B('RightForeArm'),xb:[B('LeftArm'),B('LeftForeArm'),B('RightArm'),B('RightForeArm'),B('RightHand'),B('LeftHand'),B('LeftShoulder')].filter(Boolean)}}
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
/* смешивание движений по степени перехода из ядра (u): ведущее движение набирает вес u, остальные сохраняют долю (1−u) от того, что имели в миг смены */
function g3MixC(C,name,u,n){if(C.mst!==name||C.mn!==n){C.mst=name;C.mn=n;C.w0={};for(const k in C.A)C.w0[k]=C.A[k].w}for(const k in C.A){const q=C.A[k];q.w=(C.w0[k]||0)*(1-u)+(k===name?u:0);q.a.setEffectiveWeight(q.w)}}
function g3Loop(C,name,rate,dt){const q=C.A[name];if(!q)return;q.t=((q.t+dt*rate)%q.d+q.d)%q.d;q.a.time=q.t}
function g3Turn(C,to,rate,dt){const d=g3Wrap(to-C.ang),m=rate*Math.PI/180*dt;C.ang=g3Wrap(C.ang+Math.max(-m,Math.min(m,d)))}
function g3Place(C,x,y){C.root.position.set(x,0,y);C.root.rotation.y=Math.PI/2-C.ang;C.bl.position.x=x;C.bl.position.z=y}
function g3Flash(C,dt){if(C.fl>0){C.fl=Math.max(0,C.fl-dt/.16)}for(const m of C.mats){if(!m.emissive)continue;m.emissive.setRGB(1,1-.2*C.fl,1-.36*C.fl);m.emissiveIntensity=C.lift+(m.userData.lx||0)+C.fl*1.1}}
function g3Start(){if(g3.R||g3.err)return;if(!g3.ok){g3.err='library not loaded';return g3Note()}
  let R;try{R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'})}catch(e){g3.err='WebGL is not available';return g3Note()}
  g3.R=R;R.outputColorSpace=THREE.SRGBColorSpace;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=.92;R.shadowMap.enabled=true;R.shadowMap.type=THREE.VSMShadowMap; /* тени мягкие (размытая карта теней) */R.setClearColor(0x060507,1);
  const c=R.domElement;c.id='g3cv';c.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';view.prepend(c);
  {const v=g3.vg=document.createElement('div');v.style.cssText='position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse 75% 62% at 50% 50%,rgba(4,3,6,0) 55%,rgba(4,3,6,.62) 100%)';c.after(v)} /* края кадра уходят в темноту — глубина помещения; неподвижный слой, каждый кадр не перерисовывается */
  const sc=g3.sc=new THREE.Scene();g3.cam=new THREE.OrthographicCamera(-1,1,1,-1,.1,200);g3.v=new THREE.Vector3();
  /* свет: холодный рассеянный + «луна» с тенями + тёплые жаровни на стенах + слабая подсветка со стороны камеры */
  g3.hemi=new THREE.HemisphereLight(0xa6b4cc,0x1c1a1c,.34);sc.add(g3.hemi);
  const moon=g3.moon=new THREE.DirectionalLight(0xd0daf0,.85);moon.position.set(10.5-3.5,16,G3_RM.cz+4.5);moon.target.position.set(10.5,0,G3_RM.cz);moon.castShadow=true;
  Object.assign(moon.shadow.camera,{left:-(G3_RM.x1-G3_RM.x0)/2-2.5,right:(G3_RM.x1-G3_RM.x0)/2+2.5,top:(G3_RM.y1-G3_RM.y0)/2+2.5,bottom:-(G3_RM.y1-G3_RM.y0)/2-2.5,near:1,far:38});moon.shadow.bias=-.0004;moon.shadow.normalBias=.03;moon.shadow.radius=5;moon.shadow.blurSamples=10;sc.add(moon,moon.target);
  const fill=new THREE.DirectionalLight(0xfff0e2,.45);fill.position.set(10.5+3,6,G3_RM.cz+12);fill.target.position.set(10.5,1,G3_RM.cz);sc.add(fill,fill.target);g3.fill=fill;
  const rim=new THREE.DirectionalLight(0xc4d4ff,.5);rim.position.set(10.5-2,7,G3_RM.cz-12);rim.target.position.set(10.5,1,G3_RM.cz);sc.add(rim,rim.target);g3.rim=rim; /* контровой: силуэты отделяются от пола */
  g3.fire=[];const glow=g3Tex(64,(x,r)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,225,160,1)');g.addColorStop(.3,'rgba(255,150,50,.75)');g.addColorStop(1,'rgba(255,90,20,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  g3.blobT=g3Tex(64,x=>{const g=x.createRadialGradient(32,32,3,32,32,32);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.4,'rgba(0,0,0,.62)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
  for(const[bx,bz]of[[G3_RM.x0+.3,G3_RM.y0+.3],[G3_RM.x1-.3,G3_RM.y0+.3],[G3_RM.x0+.3,G3_RM.y1-.3],[G3_RM.x1-.3,G3_RM.y1-.3]]){const L=new THREE.PointLight(0xffa25a,G3_FIRE,8.5,2);L.position.set(bx+(bx<10?.25:-.25),1.55,bz+(bz<G3_RM.cz?.25:-.25)); /* жаровни по углам: тёплые пятна света, середина комнаты — холодная */
    const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow,blending:THREE.AdditiveBlending,depthWrite:false,transparent:true}));s.position.set(bx,1.32,bz);s.scale.set(.6,.75,1);s.material.opacity=.7;sc.add(L,s);g3.fire.push({L,s,ph:Math.random()*9})}
  g3.spT=glow;g3.dotT=g3Tex(32,x=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.7)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32)});
  g3.chM=new THREE.SpriteMaterial({map:g3.dotT,color:0xd6cfba,transparent:true,depthWrite:false});g3.blM=new THREE.SpriteMaterial({map:g3.dotT,color:0x8a150f,transparent:true,depthWrite:false});g3.stT=g3Tex(64,x=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.1,'rgba(255,255,255,.85)');g.addColorStop(.32,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});g3.v3=new THREE.Vector3();g3.v4=new THREE.Vector3();g3.v1=new THREE.Vector3();g3.v2=new THREE.Vector3();g3.q1=new THREE.Quaternion();g3.q2=new THREE.Quaternion();g3.q3=new THREE.Quaternion();g3.q4=new THREE.Quaternion();
  g3.hl=new THREE.PointLight(0xffa45c,0,5,2);sc.add(g3.hl); /* факел героя: тёплый круг света, дальше 5 м не достаёт */
  {const ec=document.createElement('canvas');ec.width=256;ec.height=128;const x=ec.getContext('2d'),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'#59647a');g.addColorStop(.42,'#3c3836');g.addColorStop(.56,'#2a2422');g.addColorStop(1,'#080707');x.fillStyle=g;x.fillRect(0,0,256,128);
    const blob=(cx,cy,r,c)=>{const q=x.createRadialGradient(cx,cy,0,cx,cy,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(cx-r,cy-r,2*r,2*r)};for(const cx of[30,94,158,222])blob(cx,60,22,'rgba(255,190,135,.4)');blob(70,20,34,'rgba(225,232,255,.95)');blob(190,26,28,'rgba(215,224,245,.7)');blob(128,8,40,'rgba(200,210,230,.6)');
    const et=new THREE.CanvasTexture(ec);et.mapping=THREE.EquirectangularReflectionMapping;et.colorSpace=THREE.SRGBColorSpace;const pm=new THREE.PMREMGenerator(R);g3.env=pm.fromEquirectangular(et).texture;pm.dispose();et.dispose()} /* что отражает металл доспеха: тёмный свод, холодный свет сверху, тёплые огни жаровен по кругу */
  Object.assign(g3.tr,g3TrNew()); /* лента следа клинка героя */
  const under=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshBasicMaterial({color:0x050406}));under.rotation.x=-Math.PI/2;under.position.set(10.5,-.03,11.5);sc.add(under);
  /* вокруг комнаты — каменный массив подземелья вместо чёрной пустоты: с севера и с боков вровень со стенами, с юга — низкий порог, чтобы не закрывать пол */
  {const rt=g3Tex(256,x=>{x.fillStyle='#4a4642';x.fillRect(0,0,256,256);let r=7;const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
      for(let i=0;i<260;i++){const v=40+rnd()*60|0;x.fillStyle='rgba('+v+','+(v-4)+','+(v-8)+',.22)';x.beginPath();x.ellipse(rnd()*256,rnd()*256,6+rnd()*26,5+rnd()*18,rnd()*3,0,7);x.fill()}
      x.strokeStyle='rgba(12,10,10,.6)';for(let i=0;i<26;i++){x.lineWidth=1+rnd()*1.6;x.beginPath();let px=rnd()*256,py=rnd()*256;x.moveTo(px,py);for(let k=0;k<5;k++){px+=(rnd()-.5)*70;py+=(rnd()-.5)*70;x.lineTo(px,py)}x.stroke()}});
    const box=(x0,x1,z0,z1,hh,col)=>{const t=rt.clone();t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set((x1-x0)/3.2,(z1-z0)/3.2);t.needsUpdate=true;
      const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,hh,z1-z0),new THREE.MeshStandardMaterial({map:t,roughness:1,metalness:0,color:col||0xb4aea8}));m.position.set((x0+x1)/2,hh/2-.02,(z0+z1)/2);sc.add(m)};
    const q=G3_RM,a=q.x0-.68,b=q.x1+.68,n=q.y0-.68,s=q.y1+.7;box(-14,35,-18,n,2.8);box(-14,a,n,s,2.8);box(b,35,n,s,2.8);box(-14,35,s,44,.5,0x6c6864);box(a,b,q.y1,s,.5,0x7c7874)}
  const L=new GLTFLoader(),get=n=>new Promise((ok,no)=>L.load('3d/'+n+'.glb?v=1227e',g=>{g3.n++;g3Note();ok(g)},undefined,no));
  const TH=G3_THN;g3.thv=/[#&]thv(?![a-z])/.test(location.hash)||!!(g3.pk&&g3.pk.includes('th'))&&!/[#&]tho(?![a-z])/.test(location.hash); /* движения Двуручного грузятся, когда он есть в составе; #tho — прежний Двуручный (движения обычного), для сравнения; #thv — подгрузить без него, для просмотра */
  Promise.all(['room','hero','enemy','enemy-lunge'].concat(g3.vp?['enemy-vert']:[],g3.thv?TH.map(n=>'enemy-th-'+n).concat(['sword-th'],G3_AM?['armor-th']:[]):[]).map(get)).then(R=>{const[room,hero,enemy,lng]=R,vrt=g3.vp?R[4]:null,thc=R.slice(g3.vp?5:4);if(g3.thv){if(G3_AM){const ag=thc.pop();try{ag.scene.traverse(o=>{if(o.isMesh&&!g3.tha)g3.tha={geo:o.geometry,map:o.material.map}})}catch(e){console.error(e)}}const sg=thc.pop();try{g3.ths=g3ThSword(sg,G3_VR.sl)}catch(e){console.error(e)}}g3.thc=[];thc.forEach((g,i)=>{const c=g.animations[0];if(c){c.name='th_'+(G3_ANM[TH[i]]||TH[i]);g3.thc.push(c);enemy.animations.push(c.clone())}});
    if(vrt){const c=vrt.animations[0];if(c){c.name='vert';g3.vc=c;enemy.animations.push(c.clone())}} /* проба: заказанное движение вертикального удара, грузится только по добавке #v= */
    {const c=lng.animations[0];if(c){c.name='lunge';g3.lc=c;enemy.animations.push(c.clone())}} /* движение выпада Истлевшего лежит отдельным файлом: п21 его не читает */
    if(G3_BIG)try{g3RoomBig(room.scene)}catch(e){console.error(e)}
    room.scene.position.set(10.5,0,17);room.scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;if(/^floor/.test(o.name)){o.material.roughness=.8;if(o.material.normalScale)o.material.normalScale.multiplyScalar(1.7)}o.castShadow=!/^floor/.test(o.name)&&!/^brazier/.test(o.name);const m=o.material;if(/^brazier/.test(o.name)&&m.map){m.emissiveMap=m.map;m.emissive.setRGB(1,.75,.5);m.emissiveIntensity=.85}}});sc.add(room.scene);
    room.scene.updateMatrixWorld(true);g3.cols=[];g3.ray=new THREE.Ray();room.scene.traverse(o=>{if(o.isMesh&&/^column/.test(o.name)){o.material=o.material.clone();g3.cols.push({m:o.material,box:new THREE.Box3().setFromObject(o).expandByScalar(.06),o:1})}});
    g3.h=g3Char(hero,{fall:'keep',slash2:'keep'});for(const m of g3.h.mats)m.color.multiplyScalar(1.4);g3Sword(g3.h);g3Look(g3.h);g3.e=g3Char(enemy,G3_EM);try{g3Sword(g3.e,1);g3BloodSetup(g3.e)}catch(e){console.error(e)}g3.es=[g3.e];
    {const t0=performance.now();g3.rig=g3Rig();g3.rigMs=Math.round(performance.now()-t0)}g3.rdy=1;g3Q();g3Note();if(g3.onReady)g3.onReady()}).catch(e=>{g3.err='модели не загрузились';console.error(e);g3Note()});
  g3Note()}
/* ещё один противник: та же модель загружается ещё раз (своя фигура, свои кости) */
/* ПРОБА двух видов противников (добавка к адресу #p=1, 2, 11, 22, 12; без неё ничего этого нет). «Двуручный» — временно та же модель: меч длиннее (в расчёте длина та же, C3.PROBE.kinds.th.bl) и холодная окраска, чтобы отличать с первого взгляда. */
function g3Kind(C,E){const kd=E.kind||'',K0=kd?E.cf.bl||1:1;if(C.kd===kd)return;C.kd=kd;C.th=kd==='th'&&!!C.A.th_slash?1:0;const VR=C.th?G3_VR:{hs:1,sh:0,sl:0,ar:0},K=K0*(VR.sl&&g3.ths&&G3_GW.sd?(1.286+VR.sl-G3_SWD.L)/1.286:1); /* 1.286 м — от рукояти до острия у меча обычной для него длины */
  C.hsc=VR.hs;C.root.scale.setScalar(G3_K*VR.hs);C.gk=null;for(const b of[C.la,C.ra]){if(!b)continue;if(!b.userData.p0)b.userData.p0=b.position.clone();b.position.copy(b.userData.p0).multiplyScalar(1+VR.sh*.0125)}C.root.updateMatrixWorld(true);g3ThArmor(C,VR.ar);g3ThArmM(C,C.th&&!VR.ar); /* рост — масштаб всей фигуры; плечи — длиннее ключицы (плечевой сустав дальше от шеи) */
  if(C.th){C.gwn=C.A[G3_GW.w]?G3_GW.w:C.A[G3_GW.p]?G3_GW.p:'walk';C.gwp=C.A[G3_GW.p]?G3_GW.p:C.gwn;C.gsn=C.A[G3_GW.s]?G3_GW.s:'stance';C.hpB=C.hpB||C.root.getObjectByName('mixamorigHips');C.du=C.dgT=C.dtp=null}const tn=kd==='th'?[.5,.62,.95]:[1,1,1];
  for(const m of C.mats){const u=m.userData;if(!u.c0){u.c0=m.color.clone();u.e0=m.emissive?m.emissive.clone():null}if(u.nt)continue;m.color.copy(u.c0).multiply(new THREE.Color(tn[0],tn[1],tn[2]));if(u.e0)m.emissive.copy(u.e0).multiply(new THREE.Color(tn[0],tn[1],tn[2]))}
  const sw=C.sw;if(!sw)return;const n=sw.n,u=n.userData;if(!u.p0){u.p0=n.position.clone();u.s0=n.scale.clone();C.root.updateMatrixWorld(true);u.d0=sw.tip.clone().applyMatrix4(n.matrixWorld).distanceTo(sw.base.clone().applyMatrix4(n.matrixWorld))/(C.hsc||1)}C.swK=K;C.swG=K0;C.swD=u.d0*3/7*(K-1); /* swD — на сколько начало клинка дальше от рукояти у длинного меча */
  const d=sw.tip.clone().sub(sw.base),ax=Math.abs(d.x)>=Math.abs(d.y)&&Math.abs(d.x)>=Math.abs(d.z)?'x':Math.abs(d.y)>=Math.abs(d.z)?'y':'z',g=sw.base.clone().addScaledVector(d,-3/7),W=1+(K-1)*.45,k=new THREE.Vector3(W,W,W);k[ax]=K; /* рукоять остаётся в кисти: растём от неё */
  n.scale.copy(u.s0).multiply(k);n.position.copy(u.p0).add(g.clone().multiply(u.s0).sub(g.clone().multiply(n.scale)).applyQuaternion(n.quaternion));n.updateMatrixWorld(true);
  const nw=C.th&&g3.ths&&G3_GW.sd?1:0;if(nw&&!sw.thm){try{sw.thm=g3ThSwordMesh(C)}catch(e){console.error(e)}}if(sw.thm){sw.thm.visible=!!nw;for(const o of n.g3m||[])o.material.visible=!nw}try{g3Fist(C,nw)}catch(e){console.error(e)}C.gl=null} /* прежний меч прячется через материал: он сам — узел, на котором висит новый */
/* оси меча в его собственных координатах: d — от рукояти к острию, e — поперёк, в плоскости клинка (широкая сторона) */
function g3SwAx(sw){const V=THREE.Vector3,d=sw.tip.clone().sub(sw.base).normalize(),bx=new THREE.Box3();for(const m of sw.n.g3m||[]){m.geometry.computeBoundingBox();bx.union(m.geometry.boundingBox)}const sz=bx.getSize(new V()),ax=['x','y','z'].sort((p,q)=>Math.abs(d[q])-Math.abs(d[p])),e=new V();e[sz[ax[1]]>=sz[ax[2]]?ax[1]:ax[2]]=1;e.addScaledVector(d,-e.dot(d)).normalize();return{d,e}}
/* ДВУРУЧНЫЙ МЕЧ воина (владелец 2026-12-28: «создать качественный двуручный меч… тяжёлым, убедительным и пригодным для использования двумя руками. Не делать его чрезмерно массивным»).
   Отдельная модель 3d/sword-th.glb (ось — вдоль Y, остриё вверху). Ставится на место прежнего (растянутого одноручного) так, что ОСТРИЁ, ОСЬ и ПЛОСКОСТЬ КЛИНКА совпадают с прежними:
   расчётная зона клинка (sw.base → sw.tip, 0,90 м) и дальность не меняются. Длина L подобрана так, чтобы гарда встала сразу над правой кистью, а рукоять уходила вниз под левую.
   Части модели (доля длины от навершия): gr — рукоять, gd — гарда; bw/bt — клинок шире/толще исходного (читаемость с игровой камеры), gw/gt — рукоять тоньше (под кисть) */
const G3_SWD={L:1.494,gr:[.06,.28],gd:[.28,.318],bw:1.3,bt:1.6,gw:.74,gt:.9,col:.9,lx:.05};
function g3ThSword(g,sl){let m=null;g.scene.traverse(o=>{if(o.isMesh&&!m)m=o});if(!m)return null;const geo=m.geometry.clone(),P=geo.attributes.position,Q=G3_SWD;geo.computeBoundingBox();const y0=geo.boundingBox.min.y,H=geo.boundingBox.max.y-y0,sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
  for(let i=0;i<P.count;i++){const t=(P.getY(i)-y0)/H,kg=sm(Q.gr[0]-.012,Q.gr[0]+.012,t)*(1-sm(Q.gr[1]-.012,Q.gr[1]+.004,t)),kb=sm(Q.gd[1]-.004,Q.gd[1]+.02,t);
    const yp=t*Q.L,yh=Q.gd[1]*Q.L,L2=sl||Q.L,y2=yp>yh?yh+(yp-yh)*(L2-yh)/(Q.L-yh):yp;P.setXYZ(i,P.getX(i)*(1+(Q.gw-1)*kg+(Q.bw-1)*kb)*Q.L/H,y2-L2,P.getZ(i)*(1+(Q.gt-1)*kg+(Q.bt-1)*kb)*Q.L/H)} /* sl — меч другой длины: растягивается только клинок, рукоять и гарда те же */ /* в метрах; остриё — в нуле, меч уходит по −Y */
  geo.computeVertexNormals();const mat=m.material;mat.color.setScalar(Q.col);mat.roughness=.62;mat.metalness=0;mat.side=THREE.FrontSide;return{geo,mat}}
/* ХВАТ: у модели нет костей пальцев (кисть — один жёсткий кусок с раскрытыми пальцами), поэтому пальцы сгибаются в самой геометрии кисти, один раз при загрузке, — только у двуручного воина.
   Кисть — тонкий «лист»: y — вдоль пальцев, w — поперёк ладони (вдоль рукояти), m — к тыльной стороне. Лист за линией костяшек (yk) наматывается вокруг рукояти: три сгиба b=[место, длина, угол°] (костяшки, средний, дальний сустав),
   собственный провис пальцев убирается (ложатся на одну дугу), веер пальцев сводится к ширине ладони. Большой палец (th) доворачивается поперёк рукояти навстречу пальцам. Все размеры — в метрах. Скелет, веса и анимации не меняются */
const G3_FST={yk:.104,b:[[.006,.026,84],[.062,.024,96],[.122,.022,70]],th:{w:[.052,.08],p:[.045,.062],a:45,d:.011}};
function g3HandFr(C,m,bn){const V=THREE.Vector3,sk=m.skeleton,bi=sk.bones.indexOf(bn),bs=new Set([bi]);bn.traverse(o=>{const i=sk.bones.indexOf(o);if(i>=0)bs.add(i)});const BI=sk.boneInverses[bi],ws=bn.getWorldScale(new V()).x,G=m.geometry,P=G.attributes.position,SI=G.attributes.skinIndex,SW=G.attributes.skinWeight,v=new V(),id=[],L=[];
  for(let i=0;i<P.count;i++){let w=0;for(let j=0;j<4;j++)if(bs.has(SI.getComponent(i,j)))w+=SW.getComponent(i,j);if(w<.5)continue;v.fromBufferAttribute(P,i).applyMatrix4(m.bindMatrix).applyMatrix4(BI).multiplyScalar(ws);id.push(i);L.push(v.x,v.y,v.z)}
  let mx=0,mz=0,k=0,sxx=0,szz=0,sxz=0;for(let i=0;i<id.length;i++){const y=L[3*i+1];if(y>.10&&y<.21){mx+=L[3*i];mz+=L[3*i+2];k++}}if(k<20)return null;mx/=k;mz/=k;for(let i=0;i<id.length;i++){const y=L[3*i+1];if(y>.10&&y<.21){const a=L[3*i]-mx,b=L[3*i+2]-mz;sxx+=a*a;szz+=b*b;sxz+=a*b}}
  const t=.5*Math.atan2(2*sxz,szz-sxx),w=new V(Math.sin(t),0,Math.cos(t)),n=new V(Math.cos(t),0,-Math.sin(t)),R=new THREE.Matrix4().extractRotation(BI.clone().invert()),up=n.clone().applyMatrix4(R).y>0?1:-1; /* в исходной позе (руки в стороны) ладонь смотрит вниз: тыльная сторона — та, что вверх */
  return{bn,BI,ws,id,L,w,m:n.multiplyScalar(up)}}
function g3Fist(C,on){const V=THREE.Vector3,Q=G3_FST;if(C.fst===undefined){C.fst=null;let m=null;C.root.traverse(o=>{if(o.isSkinnedMesh&&!m)m=o});const lh=C.root.getObjectByName('mixamorigLeftHand');if(!m||!C.rh||!lh)return;
    const P=m.geometry.attributes.position,N=m.geometry.attributes.normal,P0=P.array.slice(),N0=N.array.slice(),P1=P0.slice(),N1=N0.slice(),hf={},sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)},RD=Math.PI/180;
    for(const[key,bn]of[['R',C.rh],['L',lh]]){const F=g3HandFr(C,m,bn);if(!F)continue;hf[key]={w:F.w,m:F.m};const n=F.id.length,Y=new Float32Array(n),W=new Float32Array(n),M=new Float32Array(n);for(let i=0;i<n;i++){const x=F.L[3*i],z=F.L[3*i+2];Y[i]=F.L[3*i+1];W[i]=x*F.w.x+z*F.w.z;M[i]=x*F.m.x+z*F.m.z}
      const T=Q.th,isT=i=>W[i]>T.w[0]&&Y[i]<Q.yk+.004,nb=14,nu=8,y0=Q.yk-.02,dy=.012,lo=[],hi=[];for(let b=0;b<nb;b++){let l=9,h=-9;for(let i=0;i<n;i++)if(!isT(i)&&Y[i]>=y0+b*dy-.004&&Y[i]<y0+(b+1)*dy+.004){l=Math.min(l,W[i]);h=Math.max(h,W[i])}lo.push(l);hi.push(h)}
      const c0=(lo[1]+hi[1])/2,h0=(hi[1]-lo[1])/2,bF=Math.round((.20-y0)/dy),cF=(lo[bF]+hi[bF])/2,hF=(hi[bF]-lo[bF])/2,fan=y=>Math.max(0,Math.min(1,(y-Q.yk)/(.20-Q.yk))),uOf=(y,w)=>{const k=fan(y);return(w-(c0+(cF-c0)*k))/(h0+(hF-h0)*k)};
      /* середина листа по высоте — своя для каждого места по длине (y) и поперёк (u): у каждого пальца свой провис, и он убирается отдельно */
      const mn=new Float32Array(nb*nu).fill(9),mxx=new Float32Array(nb*nu).fill(-9),cm=new Float32Array(nb*nu);for(let i=0;i<n;i++){if(isT(i))continue;const b=Math.floor((Y[i]-y0)/dy),q=Math.floor((uOf(Y[i],W[i])+1)/2*nu);if(b<0||b>=nb)continue;const k=b*nu+Math.max(0,Math.min(nu-1,q));mn[k]=Math.min(mn[k],M[i]);mxx[k]=Math.max(mxx[k],M[i])}
      for(let b=0;b<nb;b++){for(let q=0;q<nu;q++){const k=b*nu+q;cm[k]=mn[k]<9?(mn[k]+mxx[k])/2:NaN}for(let q=0;q<nu;q++){const k=b*nu+q;if(cm[k]===cm[k])continue;let best=NaN;for(let d=1;d<nu&&best!==best;d++){if(q-d>=0&&cm[k-d]===cm[k-d]&&mn[k-d]<9)best=cm[k-d];else if(q+d<nu&&mn[k+d]<9)best=(mn[k+d]+mxx[k+d])/2}cm[k]=best===best?best:b?cm[k-nu]:0}}
      const at=(y,w)=>{const fy=Math.max(0,Math.min(nb-1.001,(y-y0)/dy-.5)),iy=Math.floor(fy),ty=fy-iy,fu=Math.max(0,Math.min(nu-1.001,(uOf(y,w)+1)/2*nu-.5)),iu=Math.floor(fu),tu=fu-iu,g=(a,b)=>cm[a*nu+b];return(g(iy,iu)*(1-tu)+g(iy,iu+1)*tu)*(1-ty)+(g(iy+1,iu)*(1-tu)+g(iy+1,iu+1)*tu)*ty};
      let cK=0,nK=0;for(let q=0;q<nu;q++){cK+=cm[2*nu+q];nK++}cK/=nK;
      /* дуга пальца: th(s) — угол, (py,pm) — место на дуге; шаг 0,5 мм */
      const ds=.0005,S0=-.02,ns=Math.ceil((.17-S0)/ds),ang=new Float32Array(ns+1),py=new Float32Array(ns+1),pm=new Float32Array(ns+1),thS=s=>{let a=0;for(const b of Q.b)a+=b[2]*RD*sm((s-(b[0]-b[1]/2))/b[1]);return a};py[0]=Q.yk+S0;pm[0]=cK;
      for(let k2=0;k2<=ns;k2++){ang[k2]=thS(S0+k2*ds);if(k2){const a=(ang[k2]+ang[k2-1])/2;py[k2]=py[k2-1]+Math.cos(a)*ds;pm[k2]=pm[k2-1]-Math.sin(a)*ds}}
      const inv=F.BI.clone().invert(),bmI=m.bindMatrix.clone().invert(),v=new V(),nv=new V(),ax=new V(0,1,0).cross(F.m).normalize(),Rn=new THREE.Matrix4().extractRotation(F.BI.clone().multiply(m.bindMatrix)),RnI=Rn.clone().invert();
      for(let i=0;i<n;i++){const y=Y[i];let ny=y,nm=M[i],nw=W[i],rot=0,rax=ax,pv=null;
        if(isT(i)){const k3=sm((W[i]-T.w[0])/(T.w[1]-T.w[0]));if(k3>0){ /* большой палец: поворот вокруг оси «тыл–ладонь» в сторону пальцев, потом подгиб к ладони */
            const a=T.a*RD*k3,dw=W[i]-T.p[1],dyy=y-T.p[0];nw=T.p[1]+dw*Math.cos(a)-dyy*Math.sin(a);ny=T.p[0]+dw*Math.sin(a)+dyy*Math.cos(a);nm=M[i]-T.d*k3;rot=a;rax=F.m;pv=1}}
        else if(y>Q.yk-.012){const s=y-Q.yk,h=M[i]-at(y,W[i]),u=Math.max(0,Math.min(ns-1.001,(s-S0)/ds)),j=Math.floor(u),fr=u-j,a=ang[j]+(ang[j+1]-ang[j])*fr,f=sm((y-(Q.yk-.012))/.01);
          const ty=py[j]+(py[j+1]-py[j])*fr+h*Math.sin(a),tm=pm[j]+(pm[j+1]-pm[j])*fr+h*Math.cos(a),k4=fan(y),tw=c0+(W[i]-(c0+(cF-c0)*k4))*h0/(h0+(hF-h0)*k4);ny=y+(ty-y)*f;nm=M[i]+(tm-M[i])*f;nw=W[i]+(tw-W[i])*f;rot=a*f}
        if(ny===y&&nm===M[i]&&nw===W[i])continue;const g=F.id[i],o=3*i,rest=new V(F.L[o],F.L[o+1],F.L[o+2]).addScaledVector(F.w,-W[i]).addScaledVector(F.m,-M[i]);rest.y=0; /* то, что вне осей (w,m): ноль, но на случай неортогональности */
        v.copy(rest).addScaledVector(F.w,nw).addScaledVector(F.m,nm);v.y+=ny;v.multiplyScalar(1/F.ws).applyMatrix4(inv).applyMatrix4(bmI);P1[3*g]=v.x;P1[3*g+1]=v.y;P1[3*g+2]=v.z;
        if(rot){nv.set(N0[3*g],N0[3*g+1],N0[3*g+2]).applyMatrix4(Rn).applyAxisAngle(rax,pv?rot:rot).applyMatrix4(RnI).normalize();N1[3*g]=nv.x;N1[3*g+1]=nv.y;N1[3*g+2]=nv.z}}}
    C.fst={P,N,P0,N0,P1,N1,on:0};C.hf=hf}
  const S=C.fst;if(!S||S.on===(on?1:0))return;S.on=on?1:0;S.P.array.set(on?S.P1:S.P0);S.N.array.set(on?S.N1:S.N0);S.P.needsUpdate=S.N.needsUpdate=true}
function g3ThSwordMesh(C){const sw=C.sw,n=sw.n,V=THREE.Vector3,de=g3SwAx(sw),d=de.d,e=de.e,f=e.clone().cross(d);n.updateWorldMatrix(true,false);const ws=n.getWorldScale(new V()).multiplyScalar(1/(C.hsc||1)),w=v=>Math.abs(v.x)*ws.x+Math.abs(v.y)*ws.y+Math.abs(v.z)*ws.z;
  const M=new THREE.Matrix4().makeBasis(e.clone().multiplyScalar(1/w(e)),d.clone().multiplyScalar(1/w(d)),f.clone().multiplyScalar(1/w(f))).setPosition(sw.tip),geo=g3.ths.geo.clone().applyMatrix4(M),mat=g3.ths.mat.clone(),o=new THREE.Mesh(geo,mat);
  o.castShadow=o.receiveShadow=true;o.frustumCulled=false;mat.userData.nt=1;mat.userData.lx=G3_SWD.lx;if(mat.emissive&&mat.map){mat.emissiveMap=mat.map;mat.emissive.setRGB(1,1,1);mat.emissiveIntensity=G3_LIFT}if(C.blS)C.blS(mat);g3TfMat(C,mat);C.mats.push(mat);n.add(o);return o}
function g3AddEnemy(){return new Promise((ok,no)=>new GLTFLoader().load('3d/enemy.glb?v=1227e',g=>{if(g3.lc)g.animations.push(g3.lc.clone());if(g3.vc)g.animations.push(g3.vc.clone());for(const c of g3.thc||[])g.animations.push(c.clone());const C=g3Char(g,G3_EM);try{g3Sword(C,1);g3BloodSetup(C)}catch(e){}g3.es.push(C);ok(C)},undefined,no))}
function g3Tex(n,f){const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
/* качество: точек на точку экрана и тени */
function g3Q(){const q=VS.q3,w=view.clientWidth,h=view.clientHeight,sig=q+w+'x'+h;if(g3.q===sig||!w)return;g3.q=sig;const R=g3.R;
  R.setPixelRatio(Math.min(devicePixelRatio||1,q==='l'?1:q==='m'?1.5:2));R.setSize(w,h,false);
  const sh=q!=='l',ms=q==='h'?2048:1024;if(R.shadowMap.enabled!==sh||g3.moon.shadow.mapSize.x!==ms){R.shadowMap.enabled=sh;g3.moon.castShadow=sh;g3.moon.shadow.mapSize.set(ms,ms);if(g3.moon.shadow.map){g3.moon.shadow.map.dispose();g3.moon.shadow.map=null}g3.sc.traverse(o=>{if(o.material)o.material.needsUpdate=true})}}
/* вид комнаты (владелец 2026-12-27: «мрачное фэнтези не обязательно должно быть тёмным в буквальном смысле… мягкое освещение и естественные цвета»).
   Soft — рассеянный свет сильнее и нейтральнее по цвету (без сине-фиолетового налёта на полу), края кадра темнеют слабее; тёплые жаровни и тени остаются. Dark — как было */
const G3_LK={a:{hs:0xc9ccd2,hg:0x40382f,hi:.78,mc:0xf0e9dc,mi:1.2,fi:.6,ri:.42,ex:1.06,vg:.36},d:{hs:0xa6b4cc,hg:0x1c1a1c,hi:.34,mc:0xd0daf0,mi:.85,fi:.45,ri:.5,ex:.92,vg:.62}};
function g3Mood(){const k=VS.rl==='d'?'d':'a';if(g3.lk===k)return;g3.lk=k;const m=G3_LK[k];g3.hemi.color.setHex(m.hs);g3.hemi.groundColor.setHex(m.hg);g3.hemi.intensity=m.hi;g3.moon.color.setHex(m.mc);g3.moon.intensity=m.mi;g3.fill.intensity=m.fi;g3.rim.intensity=m.ri;g3.R.toneMappingExposure=m.ex;
  g3.vg.style.background='radial-gradient(ellipse 75% 62% at 50% 50%,rgba(4,3,6,0) 55%,rgba(4,3,6,'+m.vg+') 100%)'}
function g3SwF(e,c,T){const ls=50,ft=85,w=c-ls; /* новый удар: кадр движения по времени. Срыв и проводка одной скорости при любой длительности; вес дают замах и возврат */
  if(e<w){const u=e/w;return 3+8.6*(1-Math.pow(1-u,2.2))} /* замах: быстро отвёл меч, к концу — короткая задержка */
  if(e<c){const u=(e-w)/ls;return 11.6+(G3_CF-11.6)*Math.pow(u,1.25)} /* срыв: последние 50 мс до контакта */
  if(e<c+ft){const u=(e-c)/ft;return G3_CF+(15.6-G3_CF)*(1-Math.pow(1-u,1.6))} /* проводка: 85 мс после контакта — клинок виден выходящим из тела */
  const u=Math.min(1,(e-c-ft)/Math.max(1,T-c-ft)),end=15.6+(T-c-ft)/41.7*1.5;return 15.6+(end-15.6)*u*u*(3-2*u)} /* возврат */
/* реакция на попадание поверх любого движения: фигура подаётся от удара, корпус прогибается назад и доворачивается по ходу клинка, голова запаздывает.
   Это только показ: на состояние и сроки атаки не влияет. На время стоп-кадра (da=0) поза держится и чуть дрожит */
/* ошибка до 2026-12-27: пока движение стоит (стоп-кадр попадания), three.js не переписывает кости заново, и поворот реакции прибавлялся каждый кадр — за стоп-кадр фигура проворачивалась
   на 100–180° (щит героя «летал», Истлевший ломался) и потом рывком возвращалась. Теперь перед реакцией кости возвращаются к позе движения: реакция одна и та же при любой частоте кадров */
function g3Flinch(C,da){const FB=C.fb||(C.fb=g3FB(C));for(const b of FB){if(b.g3a&&b.g3on&&b.quaternion.equals(b.g3a))b.quaternion.copy(b.g3b);if(b.g3pa&&b.g3on&&b.position.equals(b.g3pa))b.position.copy(b.g3pb);b.g3on=0}
  let f=C.fz,a=0;if(f){a=Math.exp(-f.t/(f.d||.11))*f.k;if(a<.012)C.fz=f=null} /* вздрагивание ведёт ядро (сила, срок, направление) — здесь его только показывают */
  if(!f&&!C.pz)return; /* pz — слой позы поверх движения (замах Истлевшего, блок щитом): кладётся на те же «чистые» кости, что и реакция, и так же снимается перед следующим кадром */
  for(const b of FB){(b.g3b||(b.g3b=new THREE.Quaternion())).copy(b.quaternion);if(b.g3pb)b.g3pb.copy(b.position)}
  if(C.pz)C.pz(C);
  if(f){const j=da===0?.022:0;C.root.position.x+=f.dx*.11*a+(Math.random()-.5)*j;C.root.position.z+=f.dy*.11*a+(Math.random()-.5)*j;
    const ax=g3.v1.set(f.dy,0,-f.dx),q=g3.q1.setFromAxisAngle(ax,.17*a).multiply(g3.q2.setFromAxisAngle(g3.v2.set(0,1,0),-.14*a*f.s));
    for(const b of C.sp){b.parent.getWorldQuaternion(g3.q3);b.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(q).multiply(g3.q3))}
    if(C.hd){const ah=(f.t<.04?f.t/.04:Math.exp(-(f.t-.04)/.13))*f.k;C.hd.parent.getWorldQuaternion(g3.q3);C.hd.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(g3.q1.setFromAxisAngle(ax,.2*ah)).multiply(g3.q3))}}
  for(const b of FB){(b.g3a||(b.g3a=new THREE.Quaternion())).copy(b.quaternion);if(b.g3pa)b.g3pa.copy(b.position);b.g3on=1}}
function g3FB(C){const L=[...(C.sp||[]),C.hd,...(C.xb||[])].filter(Boolean);if(G3_LWV[VS.lw]&&C!==g3.h){const S=g3Skel(C,'e').bones;for(const o of S)if(!L.includes(o.b))L.push(o.b);const h=S[0].b;h.g3pa=new THREE.Vector3();h.g3pb=new THREE.Vector3()}return L}
/* что показывает Истлевший в состоянии E: движение, его время и слой позы — только от состояния ядра (st, t, k, ent), без смешивания. Этим пользуются и показ, и таблицы зон тела — поэтому зоны совпадают с картинкой */
function g3EAn(C,E){if(C.th)return g3EAnT(C,E);const T=C3.T,t=E.t,A=C.A,sl=f=>{A.slash.a.time=Math.min(A.slash.d-.01,f/24)},EW=G3_EW[VS.ew]||G3_EW[1],wn=A[EW[0]]?EW[0]:'walk';let st='stance',fade=.16;
  switch(E.st){
    case'walk':case'roam':st=wn;break;
    case'start':st=t>160?wn:'stance';fade=.26;break;
    case'go':st=wn;fade=.2;break;
    case'ent':{const D=(E.ent[0]-1)*T.ent+T.otv;st='slash';sl(3*Math.min(1,t/D));fade=.2;break}
    case'otv':st='slash';sl(3*Math.min(1,t/T.otv));fade=.09;break;
    case'wind':{const[a,b,c]=T.wind;st='slash';sl(t<a?3+4*t/a:t<a+b?7+4*(t-a)/b:11+1.5*Math.min(1,(t-a-b)/c));fade=.08;break} /* замах: подъём 110 мс, удержание 300 мс, срыв 50 мс */
    case'k':st='slash';sl(12.5+2*Math.min(1,t/T.k));fade=.03;break; /* контакт — кадр 14 движения */
    case'hit':st='slash';sl(14.5+4.5*Math.min(1,t/200));fade=.03;break;
    case'miss':st='slash';sl(t<190?14.5+3*t/190:17.5+8.5*Math.min(1,(t-190)/540));fade=.03;break; /* промах: клинок уходит дальше, возврат долгий — окно для ответа */
    case'hurt':{st='hit';const u=Math.min(1,t/350);A.hit.a.time=(1+12*(1-(1-u)*(1-u)))/24;fade=C.pst==='hurt'?.05:0;break} /* прерванный: поза удара сразу, без плавного входа */}
  const lu=E.k==='t'&&['ent','otv','wind','k','hit','miss'].includes(E.st);const LC=lu&&!!A.lunge,lu2=lu&&!LC&&(E.st==='k'||E.st==='hit'||E.st==='miss'&&t<400||E.st==='wind'&&t>=T.wind[0]+T.wind[1]+T.wind[2]-G3_LW-70),ls=lu&&!LC?g3LStride(C):null;if(LC){const bk=E.st==='miss'&&t>=400;st=bk?'stance':'lunge';fade=bk?.25:.1;if(!bk)A.lunge.a.time=g3LT(E)}else if(lu){st=lu2?ls.n:'stance';fade=lu2?.06:.1} /* выпад: до рывка основа — стойка, в рывке и ударе — кадр широкого шага (переход к нему начинается за 70 мс до рывка, чтобы к началу рывка поза уже была та, по которой снята таблица клинка); руку с мечом и корпус ведёт слой позы g3LPose */
  {let cz=0,fz=0;if(+VS.er){const[a,b,c]=T.wind;switch(E.st){case'ent':cz=.45*Math.min(1,t/((E.ent[0]-1)*T.ent+T.otv));break;case'otv':cz=.45*Math.min(1,t/T.otv);break;
      case'wind':if(t<a)cz=.45+.55*t/a;else if(t<a+b)cz=1;else{const u=Math.min(1,(t-a-b)/c);cz=1-u;fz=.6*u}break;case'k':fz=.6+.4*Math.min(1,t/T.k);break;case'hit':fz=Math.max(0,1-Math.max(0,t-127)/260);break;case'miss':fz=Math.max(0,1-Math.max(0,t-127)/420);break}} /* пока клинок «живой» (до кадра 16,5 = 127 мс проводки), поза та же, по которой снята таблица клинка; возврат начинается после */
    C.pv={cz,fz};C.pz=cz||fz?g3EPose:null}
  if(LC){const z=T.wind[0]+T.wind[1]+T.wind[2]-G3_LW;let pv=null;switch(E.st){case'ent':case'otv':pv={a:1,f:11};break;case'wind':pv={a:1,f:t<z?11:11+1.5*Math.min(1,(t-z)/G3_LW)};break;case'k':pv={a:1,f:12.5+2*Math.min(1,t/T.k)};break;case'hit':pv={a:1,f:14.5};break;case'miss':pv=t<400?{a:1,f:14.5}:null;break}
    if(pv){pv.k='t';pv.cz=pv.fz=0;if(G3_LWV[VS.lw]){const q=g3LWw(E.st,t,E.st==='ent'?(E.ent[0]-1)*T.ent+T.otv:T.otv);if(q){pv.w=q.w;pv.d=q.d}}}C.pv=pv;C.pz=pv?g3LArm:null}else if(lu){const[a,b,c]=T.wind;let pv=null;switch(E.st){case'ent':case'otv':{const D=E.st==='ent'?(E.ent[0]-1)*T.ent+T.otv:T.otv,w=Math.min(1,t/D);pv={k:'t',cz:.5*w,fz:0,a:.6*w,u:0};break}
      case'wind':pv=t<a?{k:'t',cz:.5+.5*t/a,fz:0,a:.6+.4*t/a,u:0}:t<a+b+c-G3_LW?g3LPv(10):g3LPv(11+1.5*Math.min(1,(t-(a+b+c-G3_LW))/G3_LW));break;
      case'k':pv=g3LPv(12.5+2*Math.min(1,t/T.k));break;
      case'hit':{const w=Math.max(0,1-Math.max(0,t-200)/300);pv={k:'t',cz:0,fz:w,a:w,u:1};break}
      case'miss':{const w=Math.max(0,1-Math.max(0,t-190)/540);pv={k:'t',cz:0,fz:w,a:w,u:1};break}}
    C.pv=pv;C.pz=pv?g3LPose:null}
  const vt=E.k==='v'&&['ent','otv','wind','k','hit','miss'].includes(E.st);if(vt){st='vert';fade=E.st==='ent'?.2:.1;A.vert.a.time=g3VCt(E.st,t,E.ent);C.pv={k:'v',ct:A.vert.a.time};C.pz=g3VWr} /* проба: вертикальный удар — слой позы поверх стойки */
  return{st,fade,lu,lu2,ls,wn,vt}}
const g3Mod=(x,d)=>((x%d)+d)%d;
function g3Enemy(C,E,now,da){const H=W.hero;C.root.visible=C.bl.visible=true;
  if(C.ref!==E){if(C.sw&&C.sw.c0){const s=C.sw,n=s.n;if(n.parent!==s.c0.par){s.c0.par.add(n);n.position.copy(s.c0.p);n.quaternion.copy(s.c0.q)}s.c0=null;C.shs=0}C.ref=E;g3Kind(C,E);C.ft=0;C.hp=E.hp;C.fz=null;for(const k in C.A)C.A[k].w=0;C.A[C.th?C.gsn:'stance'].w=1;C.mst='';C.pvL=null}
  const T=C3.T,t=E.t,A=C.A,an=g3EAn(C,E),lu=an.lu,lu2=an.lu2,ls=an.ls;let st=an.st,fade=an.fade;
  if(E.st==='dead'){st='fall';C.ft=Math.min(A.fall.d-.03,C.ft+da*1.35);A.fall.a.time=C.ft;fade=.08}
  C.pst=E.st;C.ang=E.da;if(E.st!=='dead')fade=E.fd; /* поворот тела, время движений и срок плавного перехода — из ядра */
  {const q=A[an.sn||'stance'];q.t=q.a.time=lu||an.vt?0:g3Mod(E.an.stance,q.d)}{const q=A[an.wn];q.t=q.a.time=g3Mod(E.an.walk,q.d)}if(lu&&ls&&(lu2||A[ls.n].w>0)){A[ls.n].a.time=ls.t;A[ls.n].t=ls.t}
  /* реакция корпусом зависит от того, что противник делает (владелец 2026-12-27: «ломалась анимация скелета именно когда он бьёт после того, как я по нему попал»):
     в замахе и ударе, который попадание не прервало, — только короткий толчок, движение удара остаётся читаемым; в сбитом состоянии работает само движение «получил удар», добавка небольшая; идёт или стоит — заметный наклон и разворот */
  C.fz=E.fz; /* вздрагивание от удара — из ядра: его сила зависит от того, что противник делал (в замахе и ударе — короткий толчок, открыт после промаха — полная) */
  if(E.hp<C.hp){C.fl=.6;g3.hitNow={x:E.x,y:E.y,v:C.hp-E.hp}}C.hp=E.hp; /* пока клинок «живой», тело не вздрагивает: клинок на экране идёт там же, где его считает ядро */
  /* слой позы удара не обрывается разом, а сходит вместе с переходом к следующему движению — так же считает ядро */
  if(C.pz)C.pvL={pv:C.pv,pz:C.pz};else if(C.pvL&&E.bl.u<1&&E.st!=='dead'){const k=1-E.bl.u,q=C.pvL.pv;C.pv=Object.assign({},q,{cz:q.cz*k,fz:q.fz*k});if(q.a!=null)C.pv.a=q.a*k;C.pz=C.pvL.pz}else C.pvL=null;
  if(A.lunge&&!an.th){const lc=E.bl.cl==='lunge'||E.bl.cl==='vert',arm=C.pz===g3LArm||C.pz===g3VWr;if(lc)C.lg=1;else if(E.bl.u>=1||E.st==='dead')C.lg=0;if(C.lg){if(lc&&E.bl.u>=1&&arm)C.pvL=null; /* переход закончен: рука ставится по цели точно в текущий миг — как в таблице клинка */
    else if(lc||arm||!C.pz){C.pv=null;C.pz=g3LRow;C.pvL=null}else{const z=C.pz;C.pz=C=>{z(C);g3LRow(C)}}}} /* пока движение выпада входит или сходит — рука из ядра */
  if(E.st==='dead'){g3Mix(C,st,fade,da);C.mst=''}else g3MixC(C,st,E.bl.u,E.bl.n);g3Flash(C,da);g3Place(C,E.x,E.y);C.bl.material.opacity=E.st==='dead'?Math.max(0,.55-C.ft*.4):.55;C.mx.update(0);C.gda=da;g3Flinch(C,da);
  /* сигнал «сейчас»: короткий блик на клинке ровно в миг, когда открывается окно идеального блока: за bw мс до касания клинка (касание — в среднем через 60 мс после конца замаха, кадр 14,4). Не единственный признак — к этому мигу тело уже взведено */
  {const z=T.wind[0]+T.wind[1]+T.wind[2]+60-(+VS.bw);if(E.st!=='wind')C.gl=0;else if(!C.gl&&t>=z&&VS.gl==='1'&&C.sw){C.gl=1;g3Glint(C)}}}
/* клинок героя в мире: замер «клинок — тело цели», точка контакта, след */
function g3Seg(p1,q1,p2,q2){const d1=q1.clone().sub(p1),d2=q2.clone().sub(p2),r=p1.clone().sub(p2),a=d1.dot(d1),e=d2.dot(d2),f=d2.dot(r),c=d1.dot(r),b=d1.dot(d2),den=a*e-b*b;
  let s=den>1e-9?Math.max(0,Math.min(1,(b*f-c*e)/den)):0,t=(b*s+f)/e;if(t<0){t=0;s=Math.max(0,Math.min(1,-c/a))}else if(t>1){t=1;s=Math.max(0,Math.min(1,(b-c)/a))}
  const c1=p1.clone().addScaledVector(d1,s),c2=p2.clone().addScaledVector(d2,t);return{d:c1.distanceTo(c2),c1,c2}}
function g3Blade(da,now){const C=g3.h,s=C.sw,tr=g3.tr,H=W.hero;if(!s)return;C.root.updateMatrixWorld(true);
  const b=s.base.clone().applyMatrix4(s.n.matrixWorld),t=s.tip.clone().applyMatrix4(s.n.matrixWorld),sw=C.sw3;g3.bl=[b,t];
  if(tr.lt&&da>0){const d=g3.v1.copy(t).sub(tr.lt),l=d.length();C.tvS=l/da;if(l>1e-4)(C.tv||(C.tv=new THREE.Vector3())).copy(d).multiplyScalar(1/l)}if(da>0)(tr.lt||(tr.lt=new THREE.Vector3())).copy(t); /* куда и как быстро идёт остриё — для следа и для эффекта попадания */
  const axis=(x,z)=>g3Seg(b,t,new THREE.Vector3(x,.45,z),new THREE.Vector3(x,1.65,z));
  if(g3.hitNow){const h=g3.hitNow,q=axis(h.x,h.y);g3.hitNow=null;
    if(VS.fx3==='1'){const n=new THREE.Vector3(H.x-h.x,0,H.y-h.y),l=n.length()||1;g3HitBody(q.c2.clone().addScaledVector(n,.2/l),C.tv&&C.tvS>2?C.tv:new THREE.Vector3(Math.sin(C.ang),0,-Math.cos(C.ang)),h.v?h.v/W.cfg.hero.dmg:1,0)}} /* эффект — в настоящей точке, где клинок ближе всего к телу, а не «где-то у противника» */
  /* след: лента по настоящим положениям клинка за последние 0,1 с; между кадрами дуга достраивается вокруг героя */
  const P=tr.p;for(const q of P)q.a+=da;while(P.length&&(P[0].a>G3_TRL||P.length>60))P.shift();const sp=Math.max(.45,Math.min(1,(C.tvS||0)/12));
  if(VS.fx3==='1'&&sw&&sw.on){const ox=H.x,oz=H.y,cyl=v=>[Math.hypot(v.x-ox,v.z-oz),Math.atan2(v.z-oz,v.x-ox),v.y],tb=b.clone().lerp(t,.68),cb=cyl(tb),ct=cyl(t),L=tr.last; /* след — только от дальней трети клинка, узкий и полупрозрачный (владелец: «сейчас он выглядит почти как магическая атака») */
    if(da>0||!tr.cont){if(L&&tr.cont){const n=Math.min(12,Math.ceil(Math.abs(g3Wrap(ct[1]-L.ct[1]))/.1));
        for(let i=1;i<n;i++){const u=i/n,f=(A,B)=>{const r=A[0]+(B[0]-A[0])*u,th=A[1]+g3Wrap(B[1]-A[1])*u;return new THREE.Vector3(ox+Math.cos(th)*r,A[2]+(B[2]-A[2])*u,oz+Math.sin(th)*r)};P.push({b:f(L.cb,cb),t:f(L.ct,ct),a:da*(1-u),s:sp})}}
      P.push({b:tb.clone(),t:t.clone(),a:0,s:sp});tr.last={cb,ct};tr.cont=1}}else tr.cont=0;
  g3TrDraw(tr,G3_TRL,G3_HTC,.34,0)}
/* ---------- боевые эффекты. Правила: эффект дополняет движение, а не заменяет его; ничего не светится «магически», не закрывает бойцов и живёт доли секунды ---------- */
/* наклон полоски на экране: куда на экране смотрит направление d из точки p */
function g3SAng(p,d){const el=g3.R.domElement,a=g3.v1.copy(p).project(g3.cam),ax=a.x,ay=a.y,b=g3.v2.copy(p).addScaledVector(d,.2).project(g3.cam);return Math.atan2(b.y-ay,(b.x-ax)*el.width/el.height)}
function g3FxS(col,add,dt,dot){return new THREE.Sprite(new THREE.SpriteMaterial({map:add&&!dot?g3.stT:g3.dotT,color:col,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,depthWrite:false,depthTest:!!dt,transparent:true}))}
/* блик: узкий отблеск стали пробегает по клинку от гарды к острию и гаснет; в начале — короткая поперечная искра, чтобы миг читался. Не шар света */
function g3Glint(C){const s=g3FxS(0xfff1d8,1),c=g3FxS(0xfff6e8,1);g3.sc.add(s);g3.sc.add(c);
  g3.sp.push({s,t:0,l:.24,u(q,p){const sw=C.sw;if(!sw)return;const b=g3.v3.copy(sw.base).applyMatrix4(sw.n.matrixWorld),d=g3.v4.copy(sw.tip).applyMatrix4(sw.n.matrixWorld).sub(b),L=d.length()||1,e=1-(1-p)*(1-p),z=q.z||1,a=p<.1?p/.1:1-(p-.1)/.9;
    s.position.copy(b).addScaledVector(d,.1+.82*e);const r=g3SAng(s.position,d);s.material.rotation=r;s.scale.set(L*.75*z,.17*z,1);s.material.opacity=a;
    c.position.copy(s.position);c.material.rotation=r+Math.PI/2;c.scale.set(.44*z,.11*z,1);c.material.opacity=p<.5?a:0}});
  g3.sp.push({s:c,t:0,l:.24,u(){}})}
/* след клинка: лента между серединой клинка и остриём по его настоящим положениям; ярче всего по пути острия, к рукояти сходит на нет; чем быстрее клинок, тем заметнее */
function g3TrNew(){const N=G3_TRN,geo=new THREE.BufferGeometry(),pa=new Float32Array(N*6),ca=new Float32Array(N*8),ix=[];for(let i=0;i<N-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  geo.setAttribute('position',new THREE.BufferAttribute(pa,3));geo.setAttribute('color',new THREE.BufferAttribute(ca,4));geo.setIndex(ix);
  const M=g3.trM||(g3.trM=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false})),m=new THREE.Mesh(geo,M);m.frustumCulled=false;m.visible=false;m.renderOrder=3;g3.sc.add(m);return{p:[],cont:0,m,pa,ca}}
function g3CR(a,b,c,d,f){const f2=f*f,f3=f2*f,w=(p,q,r,s)=>.5*(2*q+(r-p)*f+(2*p-5*q+4*r-s)*f2+(3*q-p-3*r+s)*f3);return new THREE.Vector3(w(a.x,b.x,c.x,d.x),w(a.y,b.y,c.y,d.y),w(a.z,b.z,c.z,d.z))}
function g3TrDraw(tr,L,c,amp,sub){const P=tr.p,m=tr.m,n=P.length,pa=tr.pa,ca=tr.ca;if(n<2){m.visible=false;return}let j=0;
  const put=(b,t,a,s)=>{if(j>=G3_TRN)return;const o=j*6,q=j*8;pa[o]=b.x;pa[o+1]=b.y;pa[o+2]=b.z;pa[o+3]=t.x;pa[o+4]=t.y;pa[o+5]=t.z;ca[q]=ca[q+4]=c[0];ca[q+1]=ca[q+5]=c[1];ca[q+2]=ca[q+6]=c[2];ca[q+3]=0;ca[q+7]=Math.pow(Math.max(0,1-a/L),2)*amp*(s||1);j++};
  for(let i=0;i<n;i++){const q=P[i];put(q.b,q.t,q.a,q.s);
    if(sub&&i<n-1){const p0=P[i?i-1:0],p2=P[i+1],p3=P[i+2<n?i+2:n-1];for(let u=1;u<sub;u++){const f=u/sub;put(g3CR(p0.b,q.b,p2.b,p3.b,f),g3CR(p0.t,q.t,p2.t,p3.t,f),q.a+(p2.a-q.a)*f,q.s+(p2.s-q.s)*f)}}}
  m.visible=j>1;m.geometry.attributes.position.needsUpdate=true;m.geometry.attributes.color.needsUpdate=true;m.geometry.setDrawRange(0,(j-1)*6)}
/* след клинка противника: только пока клинок бьёт и идёт быстро (замах и возврат следа не дают) */
function g3ETrail(C,E,da){const sw=C.sw;if(!sw)return;const Q=g3.tf&&C.th?(G3_TF.tr[E.k||'s']||G3_TF.tr.s)[g3.tf]:null,L=Q?Q.L:G3_ETL,tr=C.tr||(C.tr=g3TrNew()),P=tr.p,tip=sw.tip.clone().applyMatrix4(sw.n.matrixWorld);let t=tip,b=sw.base.clone().lerp(sw.tip,Q&&Q.b!=null?Q.b:.45).applyMatrix4(sw.n.matrixWorld);
  for(const q of P)q.a+=da;while(P.length&&(P[0].a>L||P.length>30))P.shift();let v=0;
  if(tr.lt&&da>0){const d=g3.v1.copy(tip).sub(tr.lt),l=d.length();v=l/da;if(l>1e-4)(C.tv||(C.tv=new THREE.Vector3())).copy(d).multiplyScalar(1/l)}
  const hitS=E.st==='k'||E.st==='hit'||E.st==='miss';let act=hitS;
  if(Q&&Q.no)act=false; /* укол: клинок идёт вдоль себя — лента вырождается, а путь острия закрыт самим клинком; вместо ленты — росчерк вдоль клинка (g3Tf) */
  if(da>0)C.tvS=v;
  if(g3.tf&&C.th&&da>0){if(hitS&&tr.py>G3_TF.fl&&tip.y<=G3_TF.fl&&v>2&&VS.fx3==='1')g3Dust(g3.v2.set(tip.x,0,tip.z).clone(),C.tv,1,9);tr.py=tip.y} /* пыль — только если остриё на самом деле дошло до пола */
  if(da>0){(tr.lt||(tr.lt=new THREE.Vector3())).copy(tip);const q={b,t,a:0,s:Math.min(1,v/13)};
    if(VS.fx3==='1'&&act&&v>G3_ETV&&v<60){if(!tr.cont&&tr.pv){tr.pv.a=da;tr.pv.s=q.s;P.push(tr.pv)}P.push(q);tr.cont=1}else tr.cont=0;tr.pv=q}
  g3TrDraw(tr,L,Q?Q.c:G3_ETC,Q?Q.a:.42,P.length>10?1:P.length>5?2:4)}
function g3HitBody(p,d,pw,red,o){d=d.clone();const z=Math.sqrt(pw),r=()=>Math.random()-.5;
  if(red){d.y=d.y*.3+.15;if(o)d.addScaledVector(o,.7);d.normalize(); /* брызги — по ходу клинка и наружу от тела; отвесная часть ослаблена, иначе при ударе сверху кровь уходит внутрь фигуры и не видна */
    const m=g3FxS(0x6a0d0a,0,1);g3.sc.add(m);g3.sp.push({s:m,t:0,l:.24,u(q,k){const e=1-(1-k)*(1-k);m.position.copy(p).addScaledVector(d,.12*e);m.scale.setScalar((.12+.24*e)*z*(q.z||1));m.material.opacity=.6*(1-k)}}); /* взвесь: маленькая и на 0,2 с */
    for(let i=0,n=Math.round(6*z);i<n;i++){const c=g3FxS(0x7c120d,0,1),k=2.2+Math.random()*3;c.position.copy(p);g3.sc.add(c);g3.ch.push({s:c,own:1,sk:1,w:.055,t:0,l:.22+Math.random()*.16,z:.85,vx:d.x*k+r()*2.4,vy:.5+Math.random()*1.6+d.y*k*.5,vz:d.z*k+r()*2.4})} /* вытянутые брызги по ходу клинка */
    for(let i=0,n=Math.round(9*z);i<n;i++){const c=new THREE.Sprite(g3.blM),k=1.6+Math.random()*2.8;c.position.copy(p);g3.sc.add(c);g3.ch.push({s:c,t:0,l:.26+Math.random()*.18,z:.05+Math.random()*.035,vx:d.x*k+r()*2.6,vy:.6+Math.random()*1.8+d.y*k*.5,vz:d.z*k+r()*2.6})} /* мелкие капли: гаснут в воздухе */
    if(G3_FXL.bleed)g3FxBleed(p,d,z);return}
  const s=g3FxS(0xe6dcc6,1,0,1);s.position.copy(p);s.material.rotation=g3SAng(p,d);g3.sc.add(s);g3.sp.push({s,t:0,l:.08,u(q,k){const m=q.z||1;s.scale.set((.3+.36*k)*z*m,.065*(1-.5*k)*m,1);s.material.opacity=.8*(1-k*k)}});
  for(let i=0;i<2;i++){const m=g3FxS(0x6f675a,0,1),o=p.clone().addScaledVector(d,.05*i);g3.sc.add(m);g3.sp.push({s:m,t:0,l:.3+.1*i,u(q,k){const e=1-(1-k)*(1-k);m.position.copy(o).addScaledVector(d,(.22+.1*i)*e);m.position.y+=.1*e;m.scale.setScalar((.14+.28*e)*z*(q.z||1));m.material.opacity=.55*(1-k)}})}
  for(let i=0,n=Math.round(7*z);i<n;i++){const c=new THREE.Sprite(g3.chM),k=1.8+Math.random()*2.6;c.position.copy(p);g3.sc.add(c);g3.ch.push({s:c,t:0,l:.26+Math.random()*.14,z:.07+Math.random()*.06,vx:d.x*k+r()*.9,vy:.5+Math.random()*1.8+d.y*.5,vz:d.z*k+r()*.9})}}
/* БИБЛИОТЕКА ЭФФЕКТОВ (в бою выключено). Кровь на полу: крупные капли падают и оставляют пятна, которые впитываются (g3Stain, g3Stains). Оставлено для будущей механики кровотечения (владелец 2026-12-28: «сохрани в библиотеке эффектов… Пока механику кровотечения не реализовываем»). Посмотреть: добавка к адресу #fx=bleed */
const G3_FXL={bleed:/[#&]fx=bleed/.test(location.hash)};
function g3FxBleed(p,d,z){const r=()=>Math.random()-.5;for(let i=0,n=Math.round(9*z);i<n;i++){const c=new THREE.Sprite(g3.blM),k=1.4+Math.random()*3;c.position.copy(p);g3.sc.add(c);g3.ch.push({s:c,bl:1,t:0,l:.9,z:.04+Math.random()*.05,vx:d.x*k+r()*2,vy:.6+Math.random()*2.4+d.y*.5,vz:d.z*k+r()*2})}}
/* пятна крови на полу: плоские, тёмные, медленно впитываются. Не больше G3_STN штук — самые старые уходят первыми */
const G3_STN=22;
function g3Stain(p,z){const L=g3.stn||(g3.stn=[]);let q=L.length<G3_STN?null:L.reduce((a,b)=>a.t>b.t?a:b);
  if(!q){const m=new THREE.Mesh(g3.stG||(g3.stG=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:g3.dotT,color:0x3d0705,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.renderOrder=1;g3.sc.add(m);q={m};L.push(q)}
  q.t=0;q.m.visible=true;q.m.position.set(p.x,.012+Math.random()*.004,p.z);q.m.scale.set(z*(2.2+Math.random()*1.6),1,z*(2.2+Math.random()*1.6));q.m.material.opacity=.8}
function g3Stains(da){const L=g3.stn;if(!L)return;for(const q of L){if(!q.m.visible)continue;q.t+=da;const k=q.t/9;if(k>=1){q.m.visible=false;continue}q.m.material.opacity=.8*(k<.6?1:1-(k-.6)/.4)}}
/* кровь на клинке нападающего: после попадания по телу героя (не в щит) клинок от острия покрывается кровью — с каждым таким ударом выше. Рисуется в шейдере материала самого меча, по месту точки на клинке */
function g3BloodSetup(C){const sw=C.sw;if(!sw||!sw.n.g3m||C.blU)return;const ax=sw.tip.clone().sub(sw.base),L=ax.length()||1,U=C.blU={value:0},b0={value:sw.base.clone()},ba={value:ax.clone().multiplyScalar(1/L/L)},ns={value:26/L};C.bld=0;
  const S=C.blS=m=>{m.customProgramCacheKey=()=>'g3blood2';
    m.onBeforeCompile=sh=>{sh.uniforms.g3bl=U;sh.uniforms.g3b0=b0;sh.uniforms.g3ba=ba;sh.uniforms.g3ns=ns;
      sh.vertexShader=sh.vertexShader.replace('void main() {','uniform vec3 g3b0;uniform vec3 g3ba;varying float g3b;varying vec3 g3p;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n\tg3b=dot(position-g3b0,g3ba);g3p=position;');
      sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float g3bl;uniform float g3ns;varying float g3b;varying vec3 g3p;\nvoid main() {')
        .replace('#include <map_fragment>','#include <map_fragment>\n\tfloat g3n=fract(sin(dot(floor(g3p*g3ns),vec3(12.9898,78.233,37.719)))*43758.5453);float g3n2=fract(sin(dot(floor(g3p*g3ns*0.31)+7.0,vec3(39.346,11.135,83.155)))*43758.5453);float g3t=1.0-g3bl*0.85;float g3e=smoothstep(g3t-0.12,g3t+0.12,g3b+g3n2*0.36-0.18)*step(0.001,g3bl)*(0.3+0.62*smoothstep(0.2,0.8,g3n*0.45+g3n2*0.55));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.075,0.007,0.006),g3e);')
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\ttotalEmissiveRadiance*=1.0-0.97*g3e;')};m.needsUpdate=true};
  for(const o of sw.n.g3m){const m=o.material=o.material.clone();C.mats.push(m);S(m)}}
function g3Blood(da){for(const C of g3.es){const U=C.blU;if(!U)continue;const t=C.bld||0;if(U.value!==t)U.value=t>U.value?Math.min(t,U.value+da/.18):t}}
/* удар по щиту: звонкий. Короткая горячая точка и сноп искр от щита наружу; искры вытянуты по полёту, падают и гаснут */
/* удар в щит: металл по металлу. Точка удара маленькая и на 0,06 с (не вспышка и не звезда); искры тонкие, летят по ходу клинка вдоль щита, гаснут за 0,1–0,27 с от белого к янтарному */
function g3HitShield(p,d,n,pw){const z=Math.sqrt(pw),f=g3FxS(0xffd9a0,1,0,1),r=()=>Math.random()-.5;f.position.copy(p);g3.sc.add(f);g3.sp.push({s:f,t:0,l:.06,u(q,k){f.scale.setScalar((.13+.09*k)*z*(q.z||1));f.material.opacity=.85*(1-k)}});
  const tg=d.clone().addScaledVector(n,-d.dot(n));tg.y=tg.y*.3+.2;tg.addScaledVector(n,.75).normalize(); /* вдоль хода клинка по щиту и наружу от него; отвесная часть ослаблена — иначе искры уходят в пол под героем и не видны */
  for(let i=0,c=Math.round(10*z);i<c;i++){const s=g3FxS(0xfff4dc,1,0,1),k=3+Math.random()*4.5;s.position.copy(p);g3.sc.add(s);g3.ch.push({s,own:1,sk:1,hot:1,w:.042,t:0,l:.1+Math.random()*.17,z:1,vx:tg.x*k+r()*1.5,vy:tg.y*k+.4+Math.random()*1.3,vz:tg.z*k+r()*1.5})}}
/* удар по герою: точка контакта — там, где клинок противника на самом деле у тела или у щита */
function g3HeroHit(){const h=g3.hhFx;if(!h)return;g3.hhFx=null;if(VS.fx3!=='1')return;const C=g3.h,H=W.hero,V=THREE.Vector3,EC=g3.es.find(c=>c.ref&&c.ref.id===h.id),sw=EC&&EC.sw;let b=null,t=null;
  if(sw){b=sw.base.clone().applyMatrix4(sw.n.matrixWorld);t=sw.tip.clone().applyMatrix4(sw.n.matrixWorld)}
  const n=new V(Math.cos(C.ang),0,Math.sin(C.ang)),d=EC&&EC.tv?EC.tv.clone():n.clone().negate();
  if(h.sh){if(!C.lf)return;if(C.shd===undefined){C.shd=null;let L=0;C.lf.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh){o.geometry.computeBoundingBox();const z=o.geometry.boundingBox.getSize(new V()),l=Math.max(z.x,z.y,z.z);if(l>L){L=l;C.shd={n:o,c:o.geometry.boundingBox.getCenter(new V())}}}})} /* щит — самый крупный предмет на левой руке; его середина и есть место удара */
    const p=C.shd?C.shd.c.clone().applyMatrix4(C.shd.n.matrixWorld):C.lf.getWorldPosition(new V()).addScaledVector(n,.22);
    if(b){const e=t.clone().sub(b),u=Math.max(0,Math.min(1,p.clone().sub(b).dot(e)/(e.lengthSq()||1))),q=b.clone().addScaledVector(e,u).sub(p),l=q.length();if(l>1e-3)p.addScaledVector(q,Math.min(l,.12)/l)}
    g3HitShield(p,d,n,h.v/41)}
  else{const E=EC&&EC.ref,m=E?new V(E.x-H.x,0,E.y-H.y):n.clone(),l=m.length()||1,p=(b?g3Seg(b,t,new V(H.x,.45,H.y),new V(H.x,1.65,H.y)).c2:new V(H.x,1.1,H.y)).addScaledVector(m,.2/l);g3HitBody(p,d,h.v/55*(h.op?1.35:1),1,m.clone().multiplyScalar(1/l));if(EC)EC.bld=Math.min(1,(EC.bld||0)+(h.op?.6:.45))}}
/* оглушение (механики в ядре ещё нет; показ готов, смотреть по добавке к адресу #fx=stun): над головой медленно кружат три тусклых росчерка — знак виден сразу и ничего не закрывает */
function g3Stun(C,on,now){let s=C.stn;if(!on){if(s)s.visible=false;return}
  if(!s){const T=g3.stnT||(g3.stnT=g3Tex(128,x=>{x.translate(64,64);x.lineCap='round';const arc=(dark)=>{for(let j=15;j>=0;j--){const a0=-j*.1,al=1-j/16;x.strokeStyle=dark?'rgba(0,0,0,'+(al*.55).toFixed(3)+')':'rgba(255,255,255,'+(al*al).toFixed(3)+')';x.lineWidth=(dark?6:2)+7*al;x.beginPath();x.arc(0,0,44,a0-.1,a0);x.stroke()}};
      for(let i=0;i<3;i++){x.rotate(Math.PI*2/3);arc(1)}for(let i=0;i<3;i++){x.rotate(Math.PI*2/3);arc(0);x.fillStyle='#fff';x.beginPath();x.arc(44,0,6.5,0,7);x.fill()}}));
    s=C.stn=new THREE.Mesh(new THREE.PlaneGeometry(.84,.84),new THREE.MeshBasicMaterial({map:T,color:0xf3e3b0,transparent:true,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));s.rotation.x=-Math.PI/2;s.renderOrder=4;g3.sc.add(s);C.stH=C.root.getObjectByName("mixamorigHead")}
  s.visible=true;if(C.stH){C.stH.getWorldPosition(s.position);s.position.y+=.34+.02*Math.sin(now*.006)}s.rotation.z=-now*.0062}
/* прогрев (замеры 2026-12-28: первый удар стоил 10 мс работы страницы): вспышка, искры и след клинка один раз рисуются невидимыми в первых кадрах — их программы и текстуры готовы до первого удара; шрифты надписей тоже */
function g3Warm(){const H=W.hero,n0=g3.sp.length,c0=g3.ch.length;{const p=new THREE.Vector3(H.x,1,H.y),d=new THREE.Vector3(1,0,0);g3HitBody(p,d,1,0);g3HitBody(p,d,1,1);g3HitShield(p,d,d,1);g3Glint(g3.h)}for(let i=n0;i<g3.sp.length;i++)g3.sp[i].z=1e-4;for(let i=c0;i<g3.ch.length;i++){const q=g3.ch[i];q.z=1e-4;q.vx=q.vy=q.vz=0}
  for(const f of['800 19px','800 18px','800 16px','600 11px']){ctx.font=f+' system-ui,sans-serif';ctx.measureText('−17 щит')}}
/* предупреждение об ударе «Двуручного»: занесённый клинок ловит свет — холодный отблеск стали лежит вдоль клинка всё время замаха (по нему видно, куда клинок смотрит: над плечом — широкий удар, над головой — удар сверху),
   у выпада клинок смотрит на героя и виден с торца, поэтому на острие — маленькая холодная искра. Не свечение раскалённого металла и не вспышка: узкая полоса шириной с клинок, гаснет с началом удара. Только показ */
const G3_TG={c:0xcfe0f2,a:.4,w:.11,in:.12,out:.07,tip:.3,lx:.3,ln:.9,tk:{t:.45,v:0,s:0}}; /* с «я33»: отблеск — это сам клинок, который стал светлее (lx — прибавка к яркости его материала), и узкая полоса уже клинка и не длиннее его; звезда на острие осталась только у выпада, маленькая и неподвижная */
function g3Tele(C,da){const E=C.ref,sw=C.sw,G=G3_TG;if(!C.th||!sw||!E){if(C.tg){C.tg.s.visible=C.tg.c.visible=false}return}
  const on=E.st==='wind'&&g3.tgOn!==0?1:0;C.tk=Math.max(0,Math.min(1,(C.tk||0)+(on?da/G.in:-da/G.out)));if(sw.thm)sw.thm.material.userData.lx=G3_SWD.lx+G.lx*C.tk;if(!C.tg){if(!C.tk)return;g3TgTex();const s=g3FxS(G.c,1,1),c=g3FxS(G.c,1,1);s.material.map=g3.tgT; /* полоса: ровная по длине, мягкая по ширине и к концам */s.renderOrder=c.renderOrder=3;g3.sc.add(s);g3.sc.add(c);C.tg={s,c,ph:0}}
  const T=C.tg,s=T.s,c=T.c;if(!C.tk||!C.root.visible){s.visible=c.visible=false;return}T.ph+=da;
  const b=g3.v3.copy(sw.base).applyMatrix4(sw.n.matrixWorld),tp=g3.v4.copy(sw.tip).applyMatrix4(sw.n.matrixWorld),d=tp.clone().sub(b),L=d.length()||1,tc=g3.cam.getWorldDirection(g3.v1).clone().multiplyScalar(-.09),k=C.tk;
  s.visible=true;s.position.copy(b).addScaledVector(d,.52).add(tc);s.material.rotation=g3SAng(s.position,d);const fw=g3.cam.getWorldDirection(g3.v1),ps=g3.v2.copy(d).addScaledVector(fw,-d.dot(fw)).length(); /* длина клинка на экране, м */
  s.scale.set(Math.max(.1,ps*G.ln),G.w,1);s.material.opacity=G.a*k;
  const tip=G.tk[E.k||'s']||0;c.visible=tip>0;c.position.copy(tp).add(tc);c.material.rotation=s.material.rotation;c.scale.set(G.tip*tip,G.tip*tip,1);c.material.opacity=G.a*k}
function g3TgTex(){if(!g3.tgT)g3.tgT=g3Tex(64,x=>{const d=x.createImageData(64,64);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const u=Math.abs(i-31.5)/31.5,w=Math.abs(j-31.5)/31.5,a=Math.max(0,1-Math.pow(u,6))*Math.exp(-w*w*7),o=4*(j*64+i);d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=Math.round(255*a)}x.putImageData(d,0,0)});return g3.tgT}
/* ===== Библиотека предупреждений особых ударов (с «я34», владелец 2026-12-29: «Разрабатываем визуальные эффекты подготовки специальных атак двуручного Истлевшего. В дальнейшем они станут основой общей визуальной системы боя ASHORDEN»).
   Два знака различаются не только цветом, но формой и движением:
   выпад (t)  — холодный, ЛИНИЯ, БЕЖИТ: в миг закрепления направления узкий блик пробегает по самому металлу клинка от гарды к острию и срывается с острия короткой иглой туда, куда пойдёт выпад; на острие остаётся малая искра до самого укола; в выпаде за остриём узкий след.
   сверху (v) — тёплый, ПОПЕРЁК, СТОИТ НА МЕСТЕ: в миг, когда меч занесён, на клинке раскрывается короткая поперечная вспышка, клинок остаётся янтарным, пока занесён; в ударе — широкий тяжёлый след; пыль с пола — только если остриё на самом деле дошло до пола.
   широкий (s) — предупреждения нет, только лёгкий след в ударе.
   Всё привязано к состояниям ядра (закрепление направления E.lk, конец удержания E.hold, рывок, удар): прервали замах — знак гаснет за 0,07 с; ложных знаков нет. Сила: #tf=1 сдержанная, 2 выразительная (по умолчанию), 3 усиленная; #tf=0 — как в «я33». Только показ: ядро их не читает */
const G3_TF={cold:[.81,.88,.95],amber:[1,.55,.16],fl:.16,
  t:[0,{run:.24,bi:1.2,bw:.1,lx:.1,gl:[.3,.1,.55],tip:.15,keep:.4,nd:[.6,.07,.6,.2],sk:[.07,.4]},
       {run:.22,bi:2,bw:.12,lx:.16,gl:[.4,.13,.75],tip:.19,keep:.5,nd:[.95,.09,.8,.24],sk:[.09,.55]},
       {run:.2,bi:3,bw:.14,lx:.22,gl:[.5,.14,.85],tip:.23,keep:.6,nd:[1.35,.11,.95,.28],sk:[.11,.7],run2:1,dust:1}],
  v:[0,{fl:[.5,.08,.65,.26],warm:.5,lx:0},
       {fl:[.75,.1,.85,.3],warm:.75,lx:0,st:.3},
       {fl:[1.05,.12,1,.34],warm:1,lx:0,st:.45,p2:.6}],
  tr:{s:[0,{L:.09,c:[.8,.71,.6],a:.42},{L:.09,c:[.8,.71,.6],a:.42},{L:.09,c:[.8,.71,.6],a:.42}],
      t:[0,{no:1,L:.09,c:[.8,.86,.93],a:0},{no:1,L:.09,c:[.8,.86,.93],a:0},{no:1,L:.09,c:[.8,.86,.93],a:0}],
      v:[0,{b:.34,L:.12,c:[.95,.7,.42],a:.5},{b:.24,L:.15,c:[.95,.7,.42],a:.62},{b:.14,L:.18,c:[.95,.7,.42],a:.75}]}};
g3.tf=+((/[#&]tf=([0-3])/.exec(location.hash)||[0,'2'])[1]);
/* блик живёт в материале клинка: полоса света вдоль клинка (g3gp — где она, 0 гарда … 1 остриё) и общий тёплый отсвет (g3gu); яркость следует рисунку стали — ржавчина почти не отвечает, чистый металл отвечает. Это отражение на металле, а не картинка рядом с мечом */
function g3TfMat(C,m){const sw=C.sw,ax=sw.tip.clone().sub(sw.base),L=ax.length()||1,U=C.tfU={p:{value:-1},w:{value:.1},i:{value:0},u:{value:0},c:{value:new THREE.Vector3(.81,.88,.95)},h0:{value:sw.base.clone()},ha:{value:ax.multiplyScalar(1/L/L)}},ob=m.onBeforeCompile,key=m.customProgramCacheKey?m.customProgramCacheKey():'';
  m.customProgramCacheKey=()=>'g3tf2'+key;
  m.onBeforeCompile=sh=>{if(ob)ob(sh);sh.uniforms.g3gp=U.p;sh.uniforms.g3gw=U.w;sh.uniforms.g3gi=U.i;sh.uniforms.g3gu=U.u;sh.uniforms.g3gc=U.c;sh.uniforms.g3h0=U.h0;sh.uniforms.g3ha=U.ha;
    sh.vertexShader=sh.vertexShader.replace('void main() {','uniform vec3 g3h0;uniform vec3 g3ha;varying float g3h;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n\tg3h=dot(position-g3h0,g3ha);');
    sh.fragmentShader=sh.fragmentShader.replace('void main() {','uniform float g3gp;uniform float g3gw;uniform float g3gi;uniform float g3gu;uniform vec3 g3gc;varying float g3h;\nvoid main() {')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n\t{float g3q=(g3h-g3gp)/g3gw;float g3l=dot(diffuseColor.rgb,vec3(0.3333));float g3w=clamp(g3gu,0.0,1.0)*smoothstep(0.1,0.28,g3h);vec3 g3t=mix(vec3(1.0),g3gc*1.25,g3w);diffuseColor.rgb*=g3t;totalEmissiveRadiance=totalEmissiveRadiance*g3t+g3gc*(g3gi*exp(-g3q*g3q)+0.35*g3gu*g3w)*(0.2+1.6*g3l);}')};m.needsUpdate=true}
/* пыль с каменного пола: серо-бурые клубы расходятся по полу и чуть поднимаются, гаснут за полсекунды; света не дают. p — точка на полу, d — куда несёт (или null), z — размер, n — сколько клубов */
function g3Dust(p,d,z,n){const r=()=>Math.random()-.5;for(let i=0;i<n;i++){const m=g3FxS(0xb5aa98,0,1),vx=(d?d.x*.35:0)+r()*.9,vz=(d?d.z*.35:0)+r()*.9,up=.12+Math.random()*.3,z0=.7+Math.random()*.6;m.material.opacity=0;g3.sc.add(m);
    g3.sp.push({s:m,t:0,l:.42+Math.random()*.25,u(q,k){const e=1-(1-k)*(1-k);m.position.set(p.x+vx*e*z,.07+up*e*z,p.z+vz*e*z);m.scale.setScalar((.1+.34*e)*z*z0*(q.z||1));m.material.opacity=.42*(1-k)*Math.min(1,k/.12)}})}}
function g3TfHide(C){const S=C.tfS,U=C.tfU,sw=C.sw;if(S)S.a.visible=S.b.visible=S.c.visible=false;if(U){U.i.value=0;U.u.value=0}if(sw&&sw.thm)sw.thm.material.userData.lx=G3_SWD.lx}
function g3Tf(C,da){const E=C.ref,sw=C.sw,lv=g3.tf;if(C.tg)C.tg.s.visible=C.tg.c.visible=false;if(!C.th||!sw||!sw.thm||!C.tfU)return;
  const X=C.tf||(C.tf={k:0,lk:0,t:9,t2:9,ev:0,kd:''}),U=C.tfU,sp=!!E&&C.root.visible&&VS.fx3==='1'&&(E.k==='t'||E.k==='v'),lk=sp&&E.st==='wind'&&E.lk?1:0,on=lk||sp&&E.st==='k'&&X.k>0&&E.k===X.kd;
  if(lk&&!X.lk){X.t=0;X.t2=9;X.ev=0;X.kd=E.k}X.lk=lk;X.t+=da;X.t2+=da;X.k=Math.max(0,Math.min(1,X.k+(on?da/.08:-da/.07)));
  const P=X.kd?G3_TF[X.kd][lv]:null;if(!P||!X.k){g3TfHide(C);return}
  if(!C.tfS){if(!g3.ndT)g3.ndT=g3Tex(64,x=>{const d=x.createImageData(64,64);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const u=i/63,w=Math.abs(j-31.5)/31.5,a=Math.min(1,u/.07)*Math.pow(1-u,1.4)*Math.exp(-w*w*9),o=4*(j*64+i);d.data[o]=d.data[o+1]=d.data[o+2]=255;d.data[o+3]=Math.round(255*a)}x.putImageData(d,0,0)}); /* игла: яркая у острия, сходит на нет вперёд */
    const a=g3FxS(0xffffff,1,0),b=g3FxS(0xffffff,1,0),c=g3FxS(0xffffff,1,0);g3TgTex();a.renderOrder=b.renderOrder=c.renderOrder=3;g3.sc.add(a);g3.sc.add(b);g3.sc.add(c);C.tfS={a,b,c}}
  const S=C.tfS,a=S.a,b=S.b,c=S.c,cf=E.cf,k=X.k,bs=g3.v3.copy(sw.base).applyMatrix4(sw.n.matrixWorld),tp=g3.v4.copy(sw.tip).applyMatrix4(sw.n.matrixWorld),d=tp.clone().sub(bs),fw=g3.cam.getWorldDirection(g3.v1).clone(),tc=fw.clone().multiplyScalar(-.09),scr=v=>g3.v2.copy(v).addScaledVector(fw,-v.dot(fw)).length(),ps=scr(d),mid=bs.clone().addScaledVector(d,.62),ang=g3SAng(mid,d);
  a.visible=b.visible=c.visible=false;sw.thm.material.userData.lx=G3_SWD.lx+P.lx*k;
  if(X.kd==='t'){const col=G3_TF.cold,dash=E.st==='wind'&&E.t>=C3.WIND-cf.dashW;U.c.value.set(col[0],col[1],col[2]);U.u.value=0;U.w.value=P.bw;
    if(P.run2&&dash&&!(X.ev&2)){X.ev|=2;X.t2=0} /* усиленный: второй, быстрый пробег в миг рывка */
    const r1=X.t/P.run,r2=X.t2/(P.run*.6),r=r2<1?r2:r1,e=1-(1-Math.min(1,r))*(1-Math.min(1,r));U.p.value=-.05+1.15*e;U.i.value=r<1?P.bi*k*(r<.12?r/.12:1):0;
    if(P.dust&&dash&&!(X.ev&4)){X.ev|=4;g3Dust(new THREE.Vector3(E.x-Math.cos(E.la)*.45,0,E.y-Math.sin(E.la)*.45),new THREE.Vector3(-Math.cos(E.la),0,-Math.sin(E.la)),.75,5)} /* усиленный: пыль из-под толчковой ноги */
    if(r<1){const G=P.gl,g=r<.12?r/.12:1;b.visible=true;b.material.map=g3.tgT;b.material.color.setRGB(col[0],col[1],col[2]);b.position.copy(bs).addScaledVector(d,Math.min(1,.02+e)).add(tc);b.material.rotation=g3SAng(bs,d);b.scale.set(Math.max(.14,ps*G[0]),G[1],1);b.material.opacity=G[2]*g*k} /* бегущее пятно света на клинке: от гарды к острию */
    if(r1>=.85){c.visible=true;c.material.map=g3.stT;c.material.color.setRGB(col[0],col[1],col[2]);c.material.rotation=0;c.position.copy(tp).add(tc);c.scale.set(P.tip,P.tip,1);c.material.opacity=P.keep*k} /* малая искра на острие — до самого укола */
    const tn=X.t-P.run*.85,N=P.nd;if(tn>=0&&tn<N[3]){const q=tn/N[3],dir=new THREE.Vector3(Math.cos(E.la),0,Math.sin(E.la)),len=N[0]*(.4+.6*Math.min(1,tn/.04)),pl=Math.max(.2,scr(dir)*len); /* игла: в миг, когда блик дошёл до острия, — тонкая линия через остриё по закреплённому направлению выпада */
      a.visible=true;a.material.map=g3.tgT;a.material.color.setRGB(col[0],col[1],col[2]);a.position.copy(tp).addScaledVector(dir,len*.12).add(tc);a.material.rotation=g3SAng(tp,dir);a.scale.set(pl,N[1],1);a.material.opacity=N[2]*(1-q)*(1-q)*k}
    else if((dash||E.st==='k')&&C.tv&&C.tvS>5&&C.tvS<60&&C.tv.dot(d)>.8*d.length()){const K=P.sk,len=Math.min(1.5,C.tvS*.08),pl=Math.max(.2,scr(C.tv)*len); /* росчерк: пока клинок летит в выпаде остриём вперёд, вдоль него ложится мягкая светлая линия — тем длиннее, чем он быстрее; клинок пошёл вбок (выпад кончился) — росчерка нет */
      a.visible=true;a.material.map=g3.tgT;a.material.color.setRGB(col[0],col[1],col[2]);a.position.copy(tp).addScaledVector(C.tv,-len*.5).add(tc);a.material.rotation=g3SAng(tp,C.tv);a.scale.set(pl,K[0],1);a.material.opacity=K[1]*Math.min(1,(C.tvS-5)/6)*k}}
  else{const col=G3_TF.amber,F=P.fl,hd=cf.shold+cf.vhold;U.c.value.set(col[0],col[1],col[2]);U.i.value=0;U.u.value=P.warm*k;
    if(P.p2&&E.st==='wind'&&E.hold>=hd&&!(X.ev&2)){X.ev|=2;X.t2=0} /* усиленный: вторая, малая вспышка в миг, когда удержание кончилось и меч пошёл */
    const env=(t,l)=>t<0||t>=l?0:t<.05?t/.05:Math.pow(1-(t-.05)/(l-.05),2),e1=env(X.t,F[3]),e2=P.p2?env(X.t2,F[3]*.7)*P.p2:0,e=Math.max(e1,e2);
    if(P.st||e>0){b.visible=true;b.material.map=g3.tgT;b.material.color.setRGB(col[0],col[1],col[2]);b.position.copy(mid).addScaledVector(d,-.1).add(tc);b.material.rotation=ang;b.scale.set(Math.max(.1,ps*.82),F[1]+.02,1);b.material.opacity=Math.min(1,(P.st||0)+.5*e)*k} /* полоса вдоль клинка: во вспышке и (с выразительного) пока меч занесён */
    if(e>0){const z=Math.sqrt(e);a.visible=true;a.material.map=g3.tgT;a.material.color.setRGB(col[0],col[1],col[2]);a.position.copy(mid).add(tc);a.material.rotation=ang+Math.PI/2;a.scale.set(F[0]*(.5+.5*z),F[1],1);a.material.opacity=F[2]*e*k; /* поперечный луч */
      c.visible=true;c.material.map=g3.stT;c.material.color.setRGB(1,.72,.36);c.material.rotation=0;c.position.copy(mid).add(tc);c.scale.set(F[0]*.42,F[0]*.42,1);c.material.opacity=.8*e*k}}}
function g3Fx(dt,now,da){for(const C of g3.es)(g3.tf?g3Tf:g3Tele)(C,da);for(const f of g3.fire){const k=.86+.1*Math.sin(now*.011+f.ph)+.06*Math.sin(now*.027+f.ph*2);f.L.intensity=(g3.fk||G3_FIRE)*k;f.s.scale.set(.6*k,.8*k,1)}
  for(const q of g3.sp){q.t+=da;const p=Math.min(1,q.t/(q.l||.11));if(q.u){q.u(q,p);continue}q.s.scale.setScalar((q.z||1)*(.2+p*.5));q.s.material.opacity=Math.max(0,1-p*p)}
  g3.sp=g3.sp.filter(q=>{if(q.t<(q.l||.11))return true;g3.sc.remove(q.s);q.s.material.dispose();return false});
  for(const q of g3.ch){q.t+=da;q.vy-=9.8*da;q.s.position.x+=q.vx*da;q.s.position.y=Math.max(.03,q.s.position.y+q.vy*da);q.s.position.z+=q.vz*da;
    if(q.sk){if(q.s.position.y<=.031&&q.vy<0){q.vy*=-.35;q.vx*=.5;q.vz*=.5}const k=q.t/q.l,v=g3.v3.set(q.vx,q.vy,q.vz),l=v.length();q.s.material.rotation=g3SAng(q.s.position,v);q.s.scale.set(Math.max(.12,Math.min(.45,l*.075))*q.z,(q.w?q.w*(1-.5*k):q.hot?.075-.02*k:.07)*q.z,1);if(q.hot)q.s.material.color.setRGB(1,.95-.45*k,.82-.77*k);q.s.material.opacity=Math.max(0,q.w?1-k:1-k*k)}else if(q.em){const k=q.t/q.l;q.vy+=(9.8-9.8*q.g)*da;q.vx*=1-2*da;q.vz*=1-2*da;q.s.scale.setScalar(q.z*(1.6+Math.sin(now*.05+q.vx*9)*.5));q.s.material.opacity=Math.max(0,1-k*k)}else if(q.bl){q.s.scale.setScalar(q.z);if(q.s.position.y<=.031&&q.vy<0){g3Stain(q.s.position,q.z);q.t=q.l}}else q.s.scale.setScalar(q.z*Math.max(.15,1-q.t/q.l))}
  g3Stains(da);g3Blood(da);
  g3.ch=g3.ch.filter(q=>{if(q.t<q.l)return true;g3.sc.remove(q.s);if(q.own)q.s.material.dispose();return false})}
function g3Cam(w,h,dt,shake){const S={hx:W.hero.x,hy:W.hero.y};if(!g3.camO){g3.camO=g3.cam;g3.camP=new THREE.PerspectiveCamera(30,1,1,300)}const pf=G3_PF[VS.cm],cam=g3.cam=pf?g3.camP:g3.camO,vw=G3_W[VS.zm]||8.4,vh=vw*h/w,el=(G3_EL[VS.cm]||55)*Math.PI/180,se=Math.sin(el),ce=Math.cos(el);
  /* по бокам камера не выезжает за стены */
  const x0=G3_RM.x0-.9+vw/2,x1=G3_RM.x1+.9-vw/2,tx=x0<x1?Math.max(x0,Math.min(x1,S.hx)):10.5;
  /* по высоте. «Lower» — прежнее: герой на 12% ниже середины. «Clear of buttons»: герой стоит так, чтобы противник на дистанции боя (до 1,75 м к югу) оставался выше кнопок;
     у южной стены камера может опуститься ниже порога — под кнопками тогда камень, а не бой. Кадр не уходит выше верха северной стены */
  const clr=VS.hp3==='c',ct=clr?g3Ctl(h):0,za=G3_RM.y0-.7+(vh/2-1.25-2.8*ce)/se,zb=G3_RM.y1+.7-(vh/2-1.5)/se,lo=Math.min(za,zb);let hi=Math.max(za,zb),want=S.hy-(.9*ce+vh*.12)/se;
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
function g3Cols(dt){const L=g3.cols;if(!L)return;const on=VS.col==='t',d=g3.cam.getWorldDirection(g3.v1).negate(),P=[[W.hero.x,W.hero.y]];for(const E of W.en)if(E.st!=='dead')P.push([E.x,E.y]);
  for(const c of L){let hid=0;if(on)for(const[x,z]of P){for(const h of[.3,.95,1.6]){g3.ray.origin.set(x,h,z);g3.ray.direction.copy(d);if(g3.ray.intersectsBox(c.box)){hid=1;break}}if(hid)break}
    c.o+=((hid?.28:1)-c.o)*Math.min(1,dt*11);const tr=c.o<.985;if(tr!==c.m.transparent){c.m.transparent=tr;c.m.needsUpdate=true}c.m.opacity=tr?c.o:1}}
const g3L=(ru,en)=>g3.ru!==false?ru:en;
/* слой позы Истлевшего: замах читается телом. cz — «взвод» (корпус отклонён назад и довёрнут к мечу, рука с мечом выше), fz — «выброс» (корпус падает вперёд за клинком). Сроки атаки не меняются */
const G3_EP={lb:-.3,lf:.34,tw:-.42,tf:.3,arm:0};
function g3EPv(f){if(f<11)return{cz:1,fz:0};if(f<12.5){const u=(f-11)/1.5;return{cz:1-u,fz:.6*u}}if(f<14.5)return{cz:0,fz:.6+.4*(f-12.5)/2};return{cz:0,fz:1}} /* та же поза как функция кадра удара — по ней строится таблица клинка для правила попадания */
function g3EPose(C){const p=C.pv;if(!p)return;const k=+VS.er||0,fx=Math.cos(C.ang),fy=Math.sin(C.ang),P=G3_EP,ln=(P.lb*p.cz+P.lf*p.fz)*k/3,tw=(P.tw*p.cz+P.tf*p.fz)*k/3;
  const q=g3.q1.setFromAxisAngle(g3.v1.set(fy,0,-fx),ln).multiply(g3.q2.setFromAxisAngle(g3.v2.set(0,1,0),tw));
  for(const b of C.sp){b.parent.getWorldQuaternion(g3.q3);b.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(q).multiply(g3.q3))}
  if(C.ra&&p.cz>0){C.ra.parent.getWorldQuaternion(g3.q3);C.ra.quaternion.premultiply(g3.q4.copy(g3.q3).invert().multiply(g3.q1.setFromAxisAngle(g3.v1.set(fy,0,-fx),P.arm*p.cz*k)).multiply(g3.q3))}}
/* ===== вторая атака Истлевшего — выпад (владелец 2026-12-27: «Выпад да, делаем»; грубый прототип из имеющейся модели, без новых движений).
   Силуэт другой: меч не поднят, а отведён к бедру остриём на цель; корпус взведён; затем рывок вперёд по закреплённой прямой и выброс руки.
   G3_LQ — положения плеча, предплечья и кисти в двух позах (подобраны поиском, t3_lunge_pose_search.js): b — меч отведён, f — рука выброшена. Поза корпуса — g3LSpine */
const G3_LQ={b:[[-.5164,-.6826,-.1294,.5006],[.7188,-.1755,-.3946,.5448],[-.1207,-.0294,.0864,.9885]],f:[[-.4007,-.2466,.8298,.3],[.1036,-.6957,-.6599,.264],[-.4507,-.1799,.2723,.8309]]},G3_LP={lb:-.12,lf:.16,tw:-.22,tf:0};
const G3_LY=[40,.1,.5,.4,.9,1.08]; /* доворот выпада: градусы, с какой по какую секунду движения он набирается, и на сколько метров таз отодвинут назад в вытянутой позе */
/* время движения «выпад» по кадру удара (11…19, как у широкого удара): рывок — взлёт руки и шаг (0,5→1,0 с), касание — рука вытянута (1,0→1,1 с), дальше поза держится */
function g3LF(f){return f<=11?.5:f<12.5?.5+.5*(f-11)/1.5:f<14.5?1+.1*(f-12.5)/2:1.1+.012*(f-14.5)}
function g3LT(E){const T=C3.T,t=E.t,z=T.wind[0]+T.wind[1]+T.wind[2]-G3_LW;switch(E.st){case'ent':return .22*Math.min(1,t/((E.ent[0]-1)*T.ent+T.otv));case'otv':return .22*Math.min(1,t/T.otv);
  case'wind':if(t<z){const u=t/z;return .22+.28*(1-(1-u)*(1-u))}return g3LF(11+1.5*Math.min(1,(t-z)/G3_LW)); /* замах: быстро присел и замер — затем взрыв */
  case'k':return g3LF(12.5+2*Math.min(1,t/T.k));case'hit':return g3LF(14.5+4.5*Math.min(1,t/200));case'miss':return t<190?g3LF(14.5+3*t/190):g3LF(17.5)+(t-190)/1000*.5}return 0}
/* рука с мечом в выпаде. Тело и ноги ведёт заказанное движение, но рука в нём идёт широкой дугой сбоку — от такого выпада не уйти шагом в сторону. Поэтому рука ставится по цели:
   начало и остриё клинка идут по тем же точкам, что у выпада до замены движения (G3_LB: кадры 11…14,5 через полкадра, оси противника — вперёд, вверх, вправо): от бедра остриём на цель к вытянутой руке.
   Дальность и окна уклонения остаются прежними — меняется только тело */
const G3_LB=[[.034,1.107,.214,.663,1.281,.35],[.193,1.03,.164,.847,1.151,.204],[.368,1.02,.121,1.028,1.09,.065],[.533,1.077,.1,1.191,1.092,-.002],[.579,1.113,.107,1.24,1.119,.023],[.619,1.156,.121,1.283,1.153,.062],[.652,1.204,.14,1.318,1.195,.116],[.677,1.258,.164,1.343,1.244,.184]];
function g3LArm(C){const p=C.pv;if(!p||!(p.a>0)||!C.ra||!C.rf||!C.rh||!C.sw)return;if(p.w>0)g3LPrep(C);const V=THREE.Vector3,fx=Math.cos(C.ang),fz=Math.sin(C.ang),B=G3_LB,g=Math.min(B.length-1,Math.max(0,((p.f||11)-11)*2)),i0=Math.min(B.length-2,Math.floor(g)),k0=g-i0,m=p.bt?i=>p.bt[i]:i=>B[i0][i]+(B[i0+1][i]-B[i0][i])*k0,tx=m(0),tz=m(2),X=C.root.position.x,Z=C.root.position.z;
  const T=new V(X+fx*tx-fz*tz,m(1),Z+fz*tx+fx*tz),F=new V(X+fx*m(3)-fz*m(5),m(4),Z+fz*m(3)+fx*m(5)).sub(T).normalize(),R=new V(-fz,0,fx),a=new V(),b=new V(),c=new V(),d=new V(),Q=new THREE.Quaternion(),I=new THREE.Quaternion(),P=new THREE.Quaternion();
  if(C.swD)T.addScaledVector(F,C.swD); /* проба: длинный меч держат за ту же рукоять */
  const aim=(bone,from,to)=>{Q.setFromUnitVectors(from,to);if(p.a<1)Q.copy(I.identity().slerp(Q,p.a));bone.parent.getWorldQuaternion(P);bone.quaternion.premultiply(I.copy(P).invert().multiply(Q).multiply(P));bone.updateWorldMatrix(false,true)},wp=(o,v)=>o.getWorldPosition(v);
  const blade=()=>{a.copy(C.sw.base).applyMatrix4(C.sw.n.matrixWorld);b.copy(C.sw.tip).applyMatrix4(C.sw.n.matrixWorld).sub(a).normalize();aim(C.rh,b,F)};
  C.root.updateMatrixWorld(true);
  for(let it=0;it<3;it++){blade();a.copy(C.sw.base).applyMatrix4(C.sw.n.matrixWorld);wp(C.rh,b);const Th=c.copy(T).sub(a.sub(b)),S=wp(C.ra,new V()),El=wp(C.rf,new V()),L1=El.distanceTo(S),L2=b.distanceTo(El);
    d.copy(Th).sub(S);const dl=Math.min(d.length(),L1+L2-.004),dn=d.normalize(),k=(L1*L1-L2*L2+dl*dl)/(2*dl),h=Math.sqrt(Math.max(0,L1*L1-k*k)),pole=new V(0,-1,0).addScaledVector(R,.5).addScaledVector(new V(fx,0,fz),-.3);pole.addScaledVector(dn,-pole.dot(dn)).normalize();
    const Ep=new V().copy(S).addScaledVector(dn,k).addScaledVector(pole,h);aim(C.ra,a.copy(El).sub(S).normalize(),b.copy(Ep).sub(S).normalize());wp(C.rf,El);wp(C.rh,b);aim(C.rf,a.copy(b).sub(El).normalize(),c.copy(S).addScaledVector(dn,dl).sub(El).normalize())}
  blade()}
/* ===== подготовка выпада — «сжатая пружина» (владелец 2026-12-28: «собирается, переносит вес на опорную ногу, отводит оружие и готовится резко атаковать, словно сжатая пружина»;
   сам выпад, урон и дальность не меняются). Из трёх вариантов хореографии владелец выбрал третий — «зверь»: припал к земле, левая рука к полу, меч низко вдоль земли (варианты «пружина» и «тетива» убраны). #lw=0 — прежняя подготовка.
   Слой кладётся поверх заказанного движения только до начала рывка и к его началу сходит в ноль: с первого мгновения рывка поза та же, что прежде, — таблица клинка и зоны тела в рывке и ударе не меняются.
   Зоны тела в подготовке снимаются с этой же позы (таблицы тела строятся теми же функциями). Ступни остаются там, куда их ставит движение (ноги достраиваются по ступням).
   Числа — в осях противника: вперёд, вверх, вправо (м) и радианы. h — сдвиг таза; py/pp — поворот (минус — плечо с мечом назад) и наклон вперёд таза; sy/sp/sr — то же для корпуса и наклон вбок;
   ff/bf — сдвиг передней (правой) и задней ступни; bl — клинок: начало и остриё; lh — левая кисть; hk — насколько голова остаётся повёрнутой к цели. С буквой D — добавка «дожима» перед срывом */
const G3_LWV={
  3:{nm:'зверь',h:[-.12,-.33,0],hD:[-.04,-.03,0],py:-.2,pp:.22,sy:-.4,syD:-.1,sp:.5,spD:.06,sr:0,ff:[.06,0,0],bf:[0,0,0],bl:[-.36,.5,.4,.28,.4,.5],blD:[-.08,0,0,-.08,0,0],lh:[.4,.3,-.26],hk:.95}}; /* владелец 2026-12-28: «наклоняется настолько низко, что кажется, будто он падает. Я бы чуть приподнял корпус» — наклон корпуса убавлен на треть, таз выше на 7 см, левая кисть не на полу, а у колена */
/* вес слоя по часам состояния: сбор за 0,2 с (быстро и с торможением — «собрался и замер»), удержание, «дожим» (ещё чуть глубже) и срыв — последние 65 мс до рывка, с разгоном */
function g3LWw(st,t,D){const T=C3.T,z=T.wind[0]+T.wind[1]+T.wind[2]-G3_LW;let ta;if(st==='ent'||st==='otv')ta=T.otv*Math.min(1,t/D);else if(st==='wind'&&t<z)ta=T.otv+t;else return null;
  const x=Math.min(1,ta/(T.otv+T.wind[0])),c=1-(1-x)*(1-x)*(1-x),tw=ta-T.otv,u=Math.max(0,Math.min(1,(tw-125)/70)),r=tw<z-65?0:(tw-(z-65))/65;return{w:c*(1-r*r),d:u*u*(3-2*u)}}
function g3LPrep(C){const p=C.pv,V=G3_LWV[VS.lw],w=p.w,d=p.d||0;if(!V||!(w>0))return;const nm=n=>C.root.getObjectByName('mixamorig'+n);
  const B=C.lwb||(C.lwb={hp:nm('Hips'),nk:nm('Neck'),hd:nm('Head'),lu:nm('LeftUpLeg'),ll:nm('LeftLeg'),lf:nm('LeftFoot'),ru:nm('RightUpLeg'),rl:nm('RightLeg'),rf:nm('RightFoot'),la:nm('LeftArm'),le:nm('LeftForeArm'),lh:nm('LeftHand')});
  const TV=THREE.Vector3,TQ=THREE.Quaternion,fx=Math.cos(C.ang),fz=Math.sin(C.ang),X=C.root.position.x,Z=C.root.position.z,P=new TQ(),I=new TQ(),Q=new TQ(),Q2=new TQ(),A=new TV();
  const k=n=>w*((V[n]||0)+d*(V[n+'D']||0)),k3=n=>{const a=V[n]||[0,0,0],b=V[n+'D']||[0,0,0];return[w*(a[0]+d*b[0]),w*(a[1]+d*b[1]),w*(a[2]+d*b[2])]},ax=(v,o)=>o.set(fx*v[0]-fz*v[2],v[1],fz*v[0]+fx*v[2]);
  const wp=(o,v)=>o.getWorldPosition(v),wq=o=>o.getWorldQuaternion(new TQ()),rot=(b,q)=>{b.parent.getWorldQuaternion(P);b.quaternion.premultiply(I.copy(P).invert().multiply(q).multiply(P))};
  const ypr=(y,pp,r)=>Q.setFromAxisAngle(A.set(fz,0,-fx),pp).multiply(Q2.setFromAxisAngle(A.set(fx,0,fz),r)).multiply(Q2.setFromAxisAngle(A.set(0,1,0),y)); /* сначала поворот вокруг вертикали, затем наклон к цели */
  const aim=(b,from,to)=>{Q.setFromUnitVectors(from,to);rot(b,Q);b.updateWorldMatrix(false,true)};
  const pw=Math.min(1,w*2.5),ik=(a,b,c,tg,pole)=>{const S=wp(a,new TV()),E=wp(b,new TV()),H=wp(c,new TV()),L1=E.distanceTo(S),L2=H.distanceTo(E),dv=tg.clone().sub(S),dl=Math.max(Math.abs(L1-L2)+.004,Math.min(dv.length(),L1+L2-.004)),dn=dv.normalize(),kk=(L1*L1-L2*L2+dl*dl)/(2*dl),h=Math.sqrt(Math.max(0,L1*L1-kk*kk));
    {const nt=E.clone().sub(S);nt.addScaledVector(dn,-nt.dot(dn));pole.addScaledVector(dn,-pole.dot(dn)).normalize();if(nt.length()>.02)pole.multiplyScalar(pw).addScaledVector(nt.normalize(),1-pw).normalize()} /* куда смотрит колено или локоть: от своего направления в движении к направлению позы — плавно, без перещёлкивания */
    const Ep=S.clone().addScaledVector(dn,kk).addScaledVector(pole,h);aim(a,E.sub(S).normalize(),Ep.sub(S).normalize());wp(b,E);wp(c,H);aim(b,H.sub(E).normalize(),S.addScaledVector(dn,dl).sub(E).normalize())};
  C.root.updateMatrixWorld(true);const pl=wp(B.lf,new TV()),pr=wp(B.rf,new TV()),ql=wq(B.lf),qr=wq(B.rf),qn=wq(B.nk),qh=wq(B.hd);
  /* таз: назад на опорную ногу и вниз, поворот; корпус закручивается и наклоняется */
  {const hw=wp(B.hp,new TV()).add(ax(k3('h'),A));B.hp.position.copy(B.hp.parent.worldToLocal(hw));rot(B.hp,ypr(k('py'),k('pp'),0));B.hp.updateWorldMatrix(false,true)}
  for(const b of C.sp){rot(b,ypr(k('sy')/3,k('sp')/3,k('sr')/3));b.updateWorldMatrix(false,true)}
  /* взгляд остаётся на цели: шея берёт половину, голова — остальное */
  {const hk=w*(V.hk==null?.85:V.hk);B.nk.parent.getWorldQuaternion(P);B.nk.quaternion.slerp(I.copy(P).invert().multiply(qn),hk*.5);B.nk.updateWorldMatrix(false,true);B.hd.parent.getWorldQuaternion(P);B.hd.quaternion.slerp(I.copy(P).invert().multiply(qh),hk);B.hd.updateWorldMatrix(false,true)}
  /* ноги: ступни там же (со сдвигом варианта), колени — задней ноги наружу, передней вперёд */
  ik(B.lu,B.ll,B.lf,pl.add(ax(k3('bf'),A)),new TV(fx*.5+fz*.8,.25,fz*.5-fx*.8));B.lf.parent.getWorldQuaternion(P);B.lf.quaternion.copy(P.invert().multiply(ql));
  ik(B.ru,B.rl,B.rf,pr.add(ax(k3('ff'),A)),new TV(fx*.6-fz*.3,.7,fz*.6+fx*.3));B.rf.parent.getWorldQuaternion(P);B.rf.quaternion.copy(P.invert().multiply(qr));
  /* левая рука — к своей цели */
  if(V.lh){const hl=wp(B.lh,new TV()),tg=ax(V.lh,new TV());tg.x+=X;tg.z+=Z;ik(B.la,B.le,B.lh,hl.lerp(tg,w),new TV(-fx*.3+fz*.5,-1,-fz*.3-fx*.5))}
  /* клинок: от цели прежней подготовки (кадр 11) к отведённому */
  {const b0=G3_LB[0],bd=V.blD||[0,0,0,0,0,0],o=[];for(let i=0;i<6;i++)o.push(b0[i]+((V.bl[i]+d*bd[i])-b0[i])*w);p.bt=o}}
/* ===== ПРОБА: вертикальный рубящий удар обычного Истлевшего (владелец 2026-12-28: «Делай»; движение заказано в Meshy с разрешения владельца). Только по добавке #v=. Третья атака ядра E.k='v': с места, без рывка.
   Тело, ноги и путь руки — из заказанного движения (3d/enemy-vert.glb); таблица клинка и зоны тела снимаются с него же. */
/* заказанное движение: какой миг движения (с) показывать на каком кадре удара. Подъём меча и шаг — быстро, до закрепления направления; удержание наверху — на устойчивой позе; сам удар идёт с настоящей скоростью */
const G3_VY=[[0,23],[1.34,23],[1.42,8],[1.5,2],[3,2]], /* доворот корпуса по ходу движения (с, градусы): в самом движении удар уходит наискось влево — доворот выпрямляет его в полосу прямо перед бойцом */
  G3_VC=[[0,.25],[3,.5],[7,1],[11,1.2],[12.5,1.27],[14.5,1.42],[19,1.75]];
function g3VCf(F){const K=G3_VC;let i=0;while(i<K.length-2&&F>K[i+1][0])i++;const A=K[i],B=K[i+1];return A[1]+(B[1]-A[1])*Math.max(0,Math.min(1,(F-A[0])/(B[0]-A[0])))}
function g3VCt(st,t,ent){const T=C3.T,[a,b,c]=T.wind;switch(st){case'ent':return g3VCf(3*Math.min(1,t/(((ent?ent[0]:4)-1)*T.ent+T.otv)));case'otv':return g3VCf(3*Math.min(1,t/T.otv));
  case'wind':return g3VCf(t<a?3+4*t/a:t<a+b?7+4*(t-a)/b:11+1.5*Math.min(1,(t-a-b)/c));case'k':return g3VCf(12.5+2*Math.min(1,t/T.k));case'hit':return g3VCf(14.5+4.5*Math.min(1,t/200));
  case'miss':return t<190?g3VCf(14.5+3*t/190):g3VCf(17.5)+.4*Math.min(1,(t-190)/540)}return 0}
/* кисть: в заказанном движении меча нет, и кисть повёрнута как придётся (клинок висел за спиной и уходил в пол). Наклон клинка задан по ходу движения: вверх на замахе, вперёд и вниз в ударе; путь руки — из самого движения */
const G3_VW=[[.1,60],[.45,95],[1,105],[1.2,115],[1.27,95],[1.33,50],[1.38,10],[1.42,-15],[1.5,-22],[2,-20]];
function g3VWr(C){const p=C.pv;if(!p||!C.rh||!C.sw)return;const K=G3_VW;let i=0;while(i<K.length-2&&p.ct>K[i+1][0])i++;const A=K[i],B=K[i+1],th=(A[1]+(B[1]-A[1])*Math.max(0,Math.min(1,(p.ct-A[0])/(B[0]-A[0]))))*Math.PI/180;
  const V=THREE.Vector3,F=new V(Math.cos(C.ang)*Math.cos(th),Math.sin(th),Math.sin(C.ang)*Math.cos(th)),a=new V(),b=new V(),Q=new THREE.Quaternion(),P=new THREE.Quaternion(),I=new THREE.Quaternion();C.root.updateMatrixWorld(true);
  a.copy(C.sw.base).applyMatrix4(C.sw.n.matrixWorld);b.copy(C.sw.tip).applyMatrix4(C.sw.n.matrixWorld).sub(a).normalize();Q.setFromUnitVectors(b,F);C.rh.parent.getWorldQuaternion(P);C.rh.quaternion.premultiply(I.copy(P).invert().multiply(Q).multiply(P));C.rh.updateWorldMatrix(false,true)}
/* в бою руку с мечом показ не решает сам, а берёт из ядра: повороты плеча, предплечья и кисти — из той же строки позы, по которой ядро считает зоны тела (в ней рука уже поставлена по цели, а переходы между движениями смешаны). Так рука на экране и в расчёте совпадает и в переходах */
function g3LRow(C){const E=C.ref,row=E&&E.bl&&E.bl.row;if(!row)return;const all=!!G3_LWV[VS.lw];if(!C.lb){const SK=g3Skel(C,'e');C.lb=SK.bones.map((o,i)=>({b:o.b,i})).filter(o=>all||o.b===C.ra||o.b===C.rf||o.b===C.rh)}for(const o of C.lb)o.b.quaternion.fromArray(row,3+4*o.i);if(all)C.lb[0].b.position.set(row[0],row[1],row[2])} /* со слоем подготовки (#lw) в переходах из ядра берётся всё тело: таз, ноги, корпус, руки */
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
/* ===== «Двуручный»: заказанные движения (стойка, походка, широкий удар, выпад, удар сверху). Меча в них нет — клинок и хват левой рукой ставит код =====
   yk — какая доля собственного разворота таза оставлена (широкий удар в исходном движении закручивает бойца спиной к цели); ya — добавка разворота [с, град; влево +];
   F — «кадр удара» ядра (0…26, раскладка как у широкого удара обычного: 3 — начало замаха, 7 — меч занесён и держится, 11 — срыв, 14 — касание, 17,5 — конец проводки) → секунда движения;
   B — клинок по ходу движения: [с, поворот от взгляда (влево +), наклон вверх], градусы. Числа стартовые, подбираются по картинке */
const G3_THN=['stance','walk','slash','lunge','smash','draw','idle','cwalk','gmid','ghigh','cwalk3','slash2','lunge2'],G3_THA=['slash','lunge','smash'],G3_THG=.13,G3_THW=1.2;
/* походка Двуручного (владелец 2026-12-28: «Хочу сравнить два варианта походки»): #gw=a — «палач»: основа — походка обычного Истлевшего, вне боя волочит меч одной рукой остриём по полу, при приближении героя поднимает его в хват двумя руками; #gw=b — «воин»: меч двумя руками перед корпусом.
   #gb=<движение>, #gs=<движение> — основа походки и стойки для сравнения. Руки в стойке и на ходу ставятся расчётом (g3THands): обе кисти на рукояти, локти вниз и наружу. */
const G3_SV={m:{s:'th_gmid',w:'th_cwalk3',guard:{p:[.33,-.11,.07],b:[22,38]},carry:{p:[.33,-.11,.08],b:[22,41]}},h:{s:'th_ghigh',w:'th_cwalk3',guard:{p:[.25,-.18,.28],b:[-110,74]},carry:{p:[.25,-.18,.28],b:[-110,74]}},o:{s:'stance',w:'th_cwalk'}}; /* боевая стойка «воина»: m — средняя (меч перед корпусом по диагонали), h — высокая (меч у правого плеча), o — как в «я26»; guard/carry — где середина хвата от таза [вперёд, влево, вверх] и куда смотрит клинок [поворот, подъём] стоя и на ходу */
const G3_GW=(()=>{const h=location.hash,v=(/[#&]gw=([ab])/.exec(h)||[0,'b'])[1],b=(/[#&]gb=([a-z0-9_]+)/.exec(h)||[])[1],q=(/[#&]gs=([a-z0-9_]+)/.exec(h)||[])[1],c=(/[#&]gc=([a-z0-9_]+)/.exec(h)||[])[1],sv=v==='a'?null:G3_SV[q]||(q?null:G3_SV.m);return{v,sv,sd:!/[#&]sd=0/.test(location.hash),ps:!/[#&]ps=0/.test(location.hash),w:c||(v==='a'?b||'walk':sv?sv.w:'th_cwalk'),p:b||(v==='a'?'walk':'walk3'),s:sv?sv.s:q||'stance'}})(); /* w — боевая походка, p — патрульная (#gc и #gb подменяют их для сравнения); #gs=m|h|o — боевая стойка «воина» */
/* эскизы доспехов Двуручного (#ar=1|2|3|4) — простые детали на костях, только чтобы выбрать направление (владелец 2026-12-28: «Сначала подготовить концепты для выбора. Не заказывать три полноценные модели»).
   1 — «Павший воин»: потёртый нагрудник, кольчуга, крупные наплечники. 2 — «Павший рыцарь»: повреждённые латы, частично закрывающие скелет, остаток накидки. 3 — «Ветеран крипты»: асимметрия, массивный левый наплечник, наручи, остатки табарда.
   Готовый доспех потом делается один, настоящей моделью. Светящихся контуров нет — работают форма и материал. На расчёт попаданий эскизы не влияют */
function g3ArmTex(c0,c1,kind){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d');let s=kind*977+c0.charCodeAt(2)*31+13;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.fillStyle=c0;x.fillRect(0,0,128,128);
  const blob=(c,n,a,r0,r1)=>{for(let i=0;i<n;i++){const X=r()*128,Y=r()*128,R=r0+r()*(r1-r0),g=x.createRadialGradient(X,Y,0,X,Y,R);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=a;x.fillStyle=g;x.fillRect(X-R,Y-R,2*R,2*R)}x.globalAlpha=1};
  if(kind===1){x.lineWidth=1.6;for(let j=0;j<17;j++)for(let i=0;i<17;i++){x.strokeStyle='rgba(0,0,0,.65)';x.beginPath();x.arc(i*8+(j%2)*4,j*8,3.4,0,6.3);x.stroke();x.strokeStyle='rgba(255,255,255,.3)';x.beginPath();x.arc(i*8+(j%2)*4,j*8-1,3.4,3.5,5.9);x.stroke()}x.lineWidth=1;blob('#5b3a24',5,.45,10,24)} /* кольчуга: ряды колец */
  else if(kind>=2){if(kind===3&&c1){x.fillStyle=c1;x.fillRect(46,0,36,128)}for(let i=0;i<1100;i++){x.fillStyle=r()<.55?'rgba(0,0,0,.15)':'rgba(255,255,255,.07)';x.fillRect(r()*128,r()*128,1,3+r()*8)}blob('#17110d',9,.5,8,26)} /* ткань: нити, грязь; 3 — с полосой */
  else{for(let i=0;i<300;i++){x.strokeStyle=r()<.5?'rgba(255,255,255,.11)':'rgba(0,0,0,.17)';x.beginPath();const X=r()*128,Y=r()*128;x.moveTo(X,Y);x.lineTo(X+(r()-.5)*22,Y+(r()-.5)*22);x.stroke()}blob(c1,11,.7,7,24);blob('#15171a',7,.4,6,18)} /* сталь: потёртости, ржавчина, копоть */
  const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(kind===1)t.repeat.set(7,2);return t}
const G3_AM=!/[#&]am=0(?![0-9])/.test(location.hash); /* «я32»: доспех Двуручного — готовая модель (3d/armor-th.glb); #am=0 — без неё */
/* посадка доспеха: модель сделана под человеческие пропорции, а фигура Истлевшего коренастая, с короткой грудной клеткой и крупной головой. Поэтому она не масштабируется целиком, а раскладывается по фигуре: туловище — по высоте от пояса до шеи, наплечники — поверх прежних, длинный подол отрезан (у фигуры своя рваная ткань). Каждая точка привязана к костям: кираса — к позвоночнику, наплечники — к ключицам, набедренники — к тазу и бёдрам */
const G3_AMF={kb:[[-1,.62],[-.45,.9],[-.15,1.07],[0,1.14],[.15,1.24],[.72,1.5],[.95,1.6]],kp:[[-1,1.22],[.15,1.31],[.8,1.6],[.95,1.64]],sx:.72,sp:.52,sz:.665,z0:-.03,cut:-.5,wk:.86}; /* с «я33» доспех уже: кираса ближе к рёбрам, пояс и набедренники сужены (wk), наплечники меньше — прежние наплечники фигуры под ними убраны (g3ThBodyCut) */
function g3ThArmGeo(src,ix,bm){const F=G3_AMF,P=src.attributes.position,N=src.attributes.normal,I=src.index,n=P.count,p=new Float32Array(n*3),nn=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
  const lin=(K,x)=>{if(x<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x<=K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return K[K.length-1][1]},sm=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
  const B={H:ix('Hips'),S:ix('Spine'),S1:ix('Spine1'),S2:ix('Spine2'),sh:[ix('RightShoulder'),ix('LeftShoulder')],ar:[ix('RightArm'),ix('LeftArm')],ul:[ix('RightUpLeg'),ix('LeftUpLeg')]};
  /* кираса выше пояса привязана к тем же костям, что и рёбра под ней (по трём ближайшим точкам туловища фигуры): иначе при замахе рёбра и пластина расходятся и рёбра пробивают доспех */
  const bP=bm.geometry.attributes.position,bI=bm.geometry.attributes.skinIndex,bW=bm.geometry.attributes.skinWeight,tor=new Set([B.H,B.S,B.S1,B.S2,ix('Neck'),B.sh[0],B.sh[1]]),cn=[];for(let i=0;i<bP.count;i++){if(bP.getY(i)<1.02||bP.getY(i)>1.62)continue;let m=0,k=0;for(let j=0;j<4;j++){const q=bW.getComponent(i,j);if(q>m){m=q;k=bI.getComponent(i,j)}}if(tor.has(k))cn.push(i)}
  const cP=new Float32Array(cn.length*3);cn.forEach((v,k)=>{cP[k*3]=bP.getX(v);cP[k*3+1]=bP.getY(v);cP[k*3+2]=bP.getZ(v)});
  const near=(x,y,z)=>{let a=-1,b=-1,c=-1,da=9,db=9,dc=9;for(let k=0;k<cn.length;k++){const ex=cP[k*3]-x,ey=cP[k*3+1]-y,ez=cP[k*3+2]-z,d=ex*ex+ey*ey+ez*ez;if(d<dc){if(d<db){c=b;dc=db;if(d<da){b=a;db=da;a=k;da=d}else{b=k;db=d}}else{c=k;dc=d}}}
    const M=new Map();let tot=0;for(const[k,d]of[[a,da],[b,db],[c,dc]]){if(k<0)continue;const v=cn[k],u=1/(d+4e-4);for(let j=0;j<4;j++){const q=bW.getComponent(v,j),bn=bI.getComponent(v,j);if(q<=0||!tor.has(bn))continue;M.set(bn,(M.get(bn)||0)+q*u);tot+=q*u}}return tot>0?[...M].map(e=>[e[0],e[1]/tot]):null};
  for(let i=0;i<n;i++){const X=-P.getX(i),Y=P.getY(i),Z=P.getZ(i),ax=Math.abs(X),sd=X<0?0:1,pf=sd?sm(.3,.38,ax)*sm(.08,.18,Y):sm(.27,.35,ax)*sm(.3,.4,Y); /* модель отражена слева направо: большой наплечник с гребнем — на левом плече */
    let x=ax<=.28?ax*F.sx:.28*F.sx+(ax-.28)*F.sp;if(Y>.6&&ax>.1&&ax<.3)x+=(Y-.6)*.3; /* гребень наплечника отодвинут от шлема */
    const y=lin(F.kb,Y)*(1-pf)+lin(F.kp,Y)*pf,z=Z*(F.sz+.05*pf)+F.z0;x*=F.wk+(1-F.wk)*sm(1.02,1.22,y);p[i*3]=sd?x:-x;p[i*3+1]=y;p[i*3+2]=z;
    {const a=-N.getX(i)/F.sx,b=N.getY(i)/.5,c=N.getZ(i)/F.sz,l=Math.hypot(a,b,c)||1;nn[i*3]=a/l;nn[i*3+1]=b/l;nn[i*3+2]=c/l}
    const w=[];if(y>=1.39)w.push([B.S2,1]);else if(y>=1.28){const t=(y-1.28)/.11;w.push([B.S1,1-t],[B.S2,t])}else if(y>=1.17){const t=(y-1.17)/.11;w.push([B.S,1-t],[B.S1,t])}else if(y>=1.07){const t=(y-1.07)/.1;w.push([B.H,1-t],[B.S,t])}else{const u=Math.min(1,(1.07-y)/.17)*.6*sm(.04,.1,x);w.push([B.H,1-u],[B.ul[sd],u])}
    {const t=sm(1.07,1.17,y);if(t>0){const nw=near(sd?x:-x,y,z);if(nw){for(const q of w)q[1]*=1-t;for(const e of nw){const o=w.find(q=>q[0]===e[0]);if(o)o[1]+=e[1]*t;else w.push([e[0],e[1]*t])}}}}
    if(pf>0){const a=Math.max(0,Math.min(.5,(x-.27)/.1));for(const q of w)q[1]*=1-pf;w.push([B.sh[sd],pf*(1-a)],[B.ar[sd],pf*a])}
    {const M=new Map();for(const q of w)if(q[1]>0)M.set(q[0],(M.get(q[0])||0)+q[1]);const L=[...M].sort((a,b)=>b[1]-a[1]).slice(0,4),tt=L.reduce((a,e)=>a+e[1],0)||1;for(let k=0;k<4;k++){si[i*4+k]=L[k]?L[k][0]:0;sw[i*4+k]=L[k]?L[k][1]/tt:0}}}
  const ia=[];for(let t=0;t<I.count;t+=3){const a=I.getX(t),b=I.getX(t+1),c=I.getX(t+2);const cy=F.cut+.16*Math.abs(Math.sin(P.getX(a)*31+P.getZ(a)*17));if(P.getY(a)<cy&&P.getY(b)<cy&&P.getY(c)<cy)continue;ia.push(a,c,b)} /* подол обрезан неровно, клочьями */
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setAttribute('uv',src.attributes.uv);g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setIndex(ia);return g}
/* прежние наплечники фигуры (они слиты с телом в один кусок и привязаны к руке, поэтому при поднятой руке ехали на лицо) под новым доспехом не рисуются: из списка треугольников тела убраны те, что привязаны к ключице или плечу, лежат в области наплечника и окрашены не как кость (по картинке модели: кость светлая и тёплая, сталь и ремни — нет). Сами точки тела не меняются, без доспеха (#am=0) фигура прежняя */
function g3ThBodyCut(C,bm,on){if(!on){if(C.bg0){bm.geometry=C.bg0;C.bg0=null}return}if(C.bg0)return;const src=bm.geometry;if(src.userData.cut===undefined){src.userData.cut=null;try{const P=src.attributes.position,U=src.attributes.uv,SI=src.attributes.skinIndex,SW=src.attributes.skinWeight,I=src.index,nm=bm.skeleton.bones.map(b=>b.name),n=P.count,in_=new Uint8Array(n);
    const im=bm.material.map.image,cv=document.createElement('canvas'),w=cv.width=256,h=cv.height=256,cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(im,0,0,w,h);const px=cx.getImageData(0,0,w,h).data;
    for(let i=0;i<n;i++){let m=0,k=0;for(let j=0;j<4;j++){const q=SW.getComponent(i,j);if(q>m){m=q;k=SI.getComponent(i,j)}}if(!/(Shoulder|Arm)$/.test(nm[k])||/Fore/.test(nm[k]))continue;const x=Math.abs(P.getX(i)),y=P.getY(i);if(x<.1||x>.44||y<1.25||y>1.7)continue;
      const o=4*(Math.min(h-1,Math.max(0,Math.floor(U.getY(i)*h)))*w+Math.min(w-1,Math.max(0,Math.floor(U.getX(i)*w)))),r=px[o],g=px[o+1],b=px[o+2];in_[i]=r>145&&r-b>45&&g>r*.7?0:1}
    const ia=[];let cut=0;for(let t=0;t<I.count;t+=3){const a=I.getX(t),b=I.getX(t+1),c=I.getX(t+2);if(in_[a]&&in_[b]&&in_[c]){cut++;continue}ia.push(a,b,c)}const g=new THREE.BufferGeometry();for(const k in src.attributes)g.setAttribute(k,src.attributes[k]);g.setIndex(ia);g.boundingSphere=src.boundingSphere;g.boundingBox=src.boundingBox;g.userData.n=cut;src.userData.cut=g}catch(e){console.error(e)}}
  if(!src.userData.cut)return;C.bg0=src;bm.geometry=src.userData.cut}
function g3ThArmM(C,on){if(C.am){if(C.am.parent)C.am.parent.remove(C.am);const i=C.mats.indexOf(C.am.material);if(i>=0)C.mats.splice(i,1);C.am.material.dispose();C.am=null}
  let bm=null;C.root.traverse(o=>{if(o.isSkinnedMesh&&!bm)bm=o});if(!bm)return;g3ThBodyCut(C,bm,!!(on&&g3.tha));if(!on||!g3.tha)return;const sk=bm.skeleton;
  if(!g3.thaG)g3.thaG=g3ThArmGeo(g3.tha.geo,n=>Math.max(0,sk.bones.findIndex(b=>b.name==='mixamorig'+n)),bm); /* порядок костей у всех копий фигуры один, расчёт посадки — один раз */
  const tx=g3.tha.map,m=new THREE.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:G3_LIFT,color:0xc0c8d4,roughness:.55,metalness:.4,envMap:g3.env||null,envMapIntensity:1.2,side:THREE.DoubleSide}),o=new THREE.SkinnedMesh(g3.thaG,m);m.userData.lx=.06; /* с «я33» сталь ведёт себя как металл (отражает свод и огни), а не как мел: у факела героя не белеет, вдали от него чуть светлее пола */
  o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.position.copy(bm.position);o.quaternion.copy(bm.quaternion);o.scale.copy(bm.scale);bm.parent.add(o);o.bind(sk,bm.bindMatrix);C.mats.push(m);C.am=o}
function g3ThArmor(C,v){const T=THREE,V=T.Vector3,RD=Math.PI/180;
  if(C.arm){for(const o of C.arm){if(o.parent)o.parent.remove(o);o.geometry.dispose()}for(const m of C.armM){const i=C.mats.indexOf(m);if(i>=0)C.mats.splice(i,1);if(m.map)m.map.dispose();m.dispose()}}C.arm=[];C.armM=[];if(!v)return;
  let sk=null;C.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o.skeleton});if(!sk)return;
  const mat=(c0,c1,kind)=>{const tx=g3ArmTex(c0,c1,kind),m=new T.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:G3_LIFT,roughness:kind?.95:.6,metalness:kind?0:.3,side:T.DoubleSide});C.mats.push(m);C.armM.push(m);return m};
  const put=(bone,geo,m,p,r,sc)=>{const b=C.root.getObjectByName('mixamorig'+bone),i=sk.bones.indexOf(b);if(i<0)return;const o=new T.Mesh(geo,m);o.matrixAutoUpdate=false;o.matrix.compose(new V(p[0],p[1],p[2]),new T.Quaternion().setFromEuler(new T.Euler((r?r[0]:0)*RD,(r?r[1]:0)*RD,(r?r[2]:0)*RD)),sc?new V(sc[0],sc[1],sc[2]):new V(1,1,1)).premultiply(sk.boneInverses[i]);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;b.add(o);C.arm.push(o)}; /* место детали задаётся в исходной позе фигуры, метры до масштаба; дальше она едет со своей костью */
  const lathe=(pts,a0,a1)=>new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0],q[1])),22,(a0||0)*RD,((a1===undefined?360:a1)-(a0||0))*RD), /* угол 0 — спереди, +90 — левый бок фигуры */
    cap=(r,th)=>new T.SphereGeometry(r,16,8,0,6.2832,0,th*RD),tube=(r0,r1,h)=>new T.CylinderGeometry(r0,r1,h,14,1,true),
    rag=(w0,w1,h,sd,bend)=>{const g=new T.PlaneGeometry(1,1,6,5),P=g.attributes.position;let s=sd*7919+1;const r=()=>(s=(s*16807)%2147483647)/2147483647,cut=[];for(let i=0;i<7;i++)cut.push(r()*r()*.42);
      for(let i=0;i<P.count;i++){const u=P.getX(i)+.5,t=.5-P.getY(i),col=Math.round(u*6);P.setXYZ(i,(u-.5)*(w0+(w1-w0)*t),-t*h*(1-cut[col]),-(bend||0)*Math.pow((u-.5)*2,2)+Math.sin(t*5+col)*.006)}g.computeVertexNormals();return g}, /* лоскут с рваным нижним краем; верх в нуле, висит вниз */
    Z=-.035,pl=(S,bone,x,r,th,tilt,sc)=>put(bone,cap(r,th),S,[x,1.5,-.055],[0,0,tilt],sc||[1.12,.82,1.12]),lame=(S,bone,x,y,r,tilt)=>put(bone,cap(r,82),S,[x,y,-.06],[0,0,tilt],[1.05,.9,1.05]),
    brace=(S,sd)=>{put(sd>0?'LeftForeArm':'RightForeArm',tube(.062,.05,.21),S,[sd*.575,1.398,-.07],[0,0,sd*-88]);put(sd>0?'LeftForeArm':'RightForeArm',tube(.068,.066,.03),S,[sd*.475,1.395,-.075],[0,0,sd*-88])};
  if(v===1){const S=mat('#5f6f84','#9a5630',0),M=mat('#484b50',null,1);
    put('Spine1',lathe([[.165,1.17],[.2,1.24],[.218,1.33],[.2,1.41],[.15,1.47],[.105,1.5]]),S,[0,0,Z],null,[1,1,.84]); /* нагрудник со спинкой */
    put('Spine2',lathe([[.1,1.57],[.13,1.52],[.2,1.475],[.236,1.44]]),M,[0,0,-.05],null,[1,1,.85]); /* кольчужный ворот */
    put('Hips',lathe([[.172,1.19],[.2,1.08],[.236,.93]]),M,[0,0,-.04],null,[1,1,.82]); /* кольчужный подол */
    put('LeftArm',tube(.064,.058,.2),M,[.324,1.424,-.07],[0,0,-105]);put('RightArm',tube(.064,.058,.2),M,[-.324,1.42,-.07],[0,0,104]); /* кольчужные рукава */
    for(const sd of[1,-1]){pl(S,sd>0?'LeftShoulder':'RightShoulder',sd*.25,.13,80,sd*-22);lame(S,sd>0?'LeftArm':'RightArm',sd*.305,1.455,.112,sd*-62)}}
  else if(v===2){const S=mat('#474e5a','#7d4526',0),K=mat('#4c1c22',null,2);
    put('Spine1',lathe([[.211,1.3],[.222,1.36],[.2,1.42],[.15,1.475],[.105,1.5]]),S,[0,0,Z],null,[1,1,.84]); /* верх кирасы цел */
    put('Spine',lathe([[.17,1.165],[.2,1.23],[.213,1.3]],-18,262),S,[0,0,Z],null,[1,1,.84]); /* низ пробит справа: видны рёбра */
    put('Spine2',lathe([[.1,1.57],[.112,1.5],[.168,1.468]]),S,[0,0,-.05],null,[1,1,.88]); /* горжет */
    pl(S,'LeftShoulder',.25,.128,80,-22);lame(S,'LeftArm',.3,1.458,.112,-58);lame(S,'LeftArm',.345,1.428,.1,-78);pl(S,'RightShoulder',-.245,.112,68,20,[1.05,.75,1.05]); /* слева наплечник целый, справа остался один щиток */
    put('LeftUpLeg',lathe([[.1,.99],[.112,.86],[.108,.72]],-50,125),S,[.1,0,-.04]);put('RightUpLeg',lathe([[.1,.99],[.11,.88]],-125,50),S,[-.1,0,-.04]); /* набедренники: правый обломан */
    put('LeftLeg',cap(.075,100),S,[.122,.54,-.005],[90,0,0]);put('RightLeg',cap(.075,100),S,[-.13,.544,-.005],[90,0,0]); /* наколенники */
    brace(S,1);brace(S,-1);
    put('Spine2',rag(.3,.26,.66,3,.05),K,[.1,1.5,-.215],[7,0,-3])} /* остаток накидки — с левого плеча за спину */
  else if(v===4){const S=mat('#565c62','#8a4a28',0),L=mat('#3b2a1f',null,2),B=mat('#8d8672','#5e2a24',3); /* выбор владельца 2026-12-28: «сочетание Воина и Ветерана крипты: выразительные асимметричные наплечники, повреждённый нагрудник, наручи и остатки старой ткани. Не превращать противника в тяжёлого латника или Палача» */
    put('Spine1',lathe([[.208,1.3],[.22,1.36],[.2,1.42],[.15,1.475]]),S,[0,0,Z],null,[1,1,.84]);put('Spine',lathe([[.172,1.19],[.2,1.24],[.211,1.3]],-15,250),S,[0,0,Z],null,[1,1,.84]); /* нагрудник: верх цел, низ пробит справа — рёбра видны */
    put('LeftShoulder',cap(.15,80),S,[.255,1.5,-.055],[0,0,-22],[1.05,.8,1.05]);lame(S,'LeftArm',.32,1.455,.125,-58);lame(S,'LeftArm',.36,1.42,.11,-78);put('LeftShoulder',new T.CylinderGeometry(.085,.105,.075,12,1,true,205*RD,140*RD),S,[.25,1.6,-.055],[0,0,-10]); /* левый наплечник большой, с гребнем */
    pl(S,'RightShoulder',-.245,.118,74,22); /* правый — меньше */
    brace(S,1);brace(S,-1);put('Spine',new T.TorusGeometry(.2,.022,8,24),L,[0,1.165,Z],[90,0,0],[1,.84,1]);
    put('Spine1',lathe([[.2,1.19],[.226,1.26],[.236,1.35],[.215,1.43]],-24,24),B,[0,0,Z],null,[1,1,.84]);put('Hips',rag(.17,.19,.36,5,.02),B,[0,1.17,.14],[-8,0,0]); /* остаток табарда спереди */
    put('Spine2',rag(.3,.24,.74,11,.05),B,[.03,1.49,-.218],[6,0,2])} /* лоскут старой ткани на спине — его видно с игровой камеры */
  else{const S=mat('#55606e','#8a4a28',0),L=mat('#3b2a1f',null,2),B=mat('#8d8672','#5e2a24',3);
    put('Spine1',lathe([[.17,1.2],[.205,1.28],[.218,1.35],[.2,1.42],[.15,1.47]],-28,192),S,[0,0,Z],null,[1,1,.84]); /* нагрудная пластина только слева */
    put('LeftShoulder',cap(.162,84),S,[.26,1.5,-.055],[0,0,-22],[1.15,.85,1.15]);lame(S,'LeftArm',.32,1.455,.132,-58);lame(S,'LeftArm',.365,1.42,.114,-78); /* массивный левый наплечник */
    put('LeftShoulder',new T.CylinderGeometry(.105,.128,.11,12,1,true,205*RD,140*RD),S,[.262,1.625,-.055],[0,0,-10]); /* гребень, прикрывающий шею */
    brace(S,1);brace(S,-1);
    put('Spine',new T.TorusGeometry(.2,.024,8,24),L,[0,1.165,Z],[90,0,0],[1,.84,1]); /* пояс */
    put('Spine1',lathe([[.196,1.17],[.226,1.25],[.236,1.35],[.215,1.43],[.17,1.48]],-36,36),B,[0,0,Z],null,[1,1,.84]);put('Hips',rag(.21,.25,.52,5,.03),B,[0,1.17,.135],[-8,0,0]); /* табард спереди: по груди и ниже пояса */
    put('Spine1',lathe([[.196,1.17],[.226,1.25],[.236,1.35],[.215,1.43]],146,214),B,[0,0,Z],null,[1,1,.84]);put('Hips',rag(.21,.22,.36,8,.03),B,[0,1.17,-.21],[8,0,0])}}
/* проба пропорций и вида Двуручного (владелец 2026-12-28: «сравнить: текущий рост, +5%, +10%, +15%; текущую и умеренно увеличенную ширину плеч; меч длиной 150, 170 и 185 см… Не утверждать новые размеры до визуальной проверки»).
   Только добавками к адресу, по умолчанию всё как было: #hs=5|10|15 — рост, %; #sh=15 — плечи шире, %; #sl=170|185 — длина меча, см (удлиняется клинок, рукоять та же); #ar=1|2|3 — вариант доспехов.
   Размеры честные: расчётный клинок и тело берутся с той же фигуры, что на экране, — с ростом и длиной меча растёт и дальность. Расстояния, с которых противник начинает удар, при этом прежние (это числа ядра) */
const G3_VR=(()=>{const h=location.hash,n=k=>{const m=new RegExp('[#&]'+k+'=([0-9.]+)').exec(h);return m?+m[1]:0},sl=n('sl')/100;return{hs:1+Math.min(30,n('hs'))/100,sh:Math.min(40,n('sh')),sl:sl>1.2&&sl<2.4?sl:0,ar:n('ar')|0}})();
const G3_GSP={walk:1.2,walk2:.9,walk3:.82,th_walk:1.2,th_cwalk:.84,th_cwalk3:1.12};
/* меч за спиной и извлечение («воин», #gw=b, при спокойном поведении). Ножен нет: клинок 0,9 м длиннее руки (0,6 м), из ножен за спиной его не вынуть — крепление открытое, меч снимается через плечо.
   T — всё извлечение, мс; g — на какой секунде кисть берётся за рукоять; c — отрезки купленного движения th_draw, с: [начало, взялся, вынес]; m — крепление: середина хвата от верха груди [вперёд, влево, вверх] м и куда смотрит клинок;
   via — через какую точку (от таза) идёт хват между спиной и боевым положением */
const G3_DR={T:1250,g:.45,c:[.42,.9,1.35],m:{p:[-.17,-.10,.30],d:[0,.42,-.9]},via:[.05,-.26,.86]}; /* скорость шага в самих движениях, м/с */
/* позы хвата: p — середина хвата правой кисти от таза [вперёд, влево, вверх], м; b — клинок [влево, вверх], град. carry — на ходу, guard — в стойке, drag — волочит; pr, pl — куда смотрят локти; R — ближе этого поднимает меч, R2 — дальше этого снова волочит */
const G3_GP={carry:{p:[.30,0,.05],b:[28,52]},guard:{p:[.32,-.03,0],b:[14,36]},drag:{p:[-.22,-.27,-.10]},pr:[-.35,-.75,-.55],pl:[-.15,.8,-.55],ln:[5,0,4,8],R:4.2,R2:5.2}; /* ln — наклон корпуса под весом меча, град: [вперёд, вправо] в хвате двумя руками и когда волочит */ /* G3_THG — на сколько левая кисть ниже правой по рукояти (м, для меча обычной длины); G3_THW — скорость, под которую снята походка, м/с */
if(G3_GW.sv&&G3_GW.sv.guard){G3_GP.guard=G3_GW.sv.guard;G3_GP.carry=G3_GW.sv.carry}
const G3_TH={
  stance:{ya:[[0,0]],B:[[0,14,36]]},
  gmid:{ya:[[0,-32]],hd:24,B:[[0,14,36]]},ghigh:{ya:[[0,-30]],hd:26,B:[[0,14,36]]}, /* боевые стойки «воина»: средняя и высокая (куплены в Meshy, спина прямая) */
  cwalk3:{ya:[[0,-3]],B:[[0,14,36]],cut:[.70,2.00]}, /* боевая походка «воина»: прямая спина, развёрнутые плечи, ровный шаг; из купленного движения взят отрезок, который замыкается в круг */
  walk:{ya:[[0,-14]],B:[[0,14,36]]},
  cwalk:{ya:[[0,-27]],B:[[0,14,36]],cut:[.43,2.63],sp:.5}, /* боевая походка: в исходном движении боец идёт наискось влево — корпус довёрнут вправо, чтобы он шёл туда, куда смотрит ядро, левым плечом вперёд */
  slash:{ln:[14,.3],fl:[1.0,.2],yk:.5,ya:[[0,0]],F:[[0,0],[3,.15],[7,.3],[11,.72],[12.5,.82],[14.5,.95],[16.5,1.05],[17.5,1.1],[19,1.15],[26,1.9]],B:[[0,22,38],[.2,-150,25],[.6,-150,22],[.72,-110,18],[.82,-55,8],[.9,-10,0],[.95,25,-4],[1.05,75,-12],[1.15,110,-18],[1.9,115,-18],[2.5,50,40],[2.9,22,38]]},
  lunge:{ln:[20,.35],dr:.2,ya:[[0,0],[.1,0],[.6,-40],[2.4,-45],[2.9,0]],F:[[0,0],[3,.2],[7,.5],[11,.8],[12.5,1.1],[14.5,1.2],[17.5,1.3],[19,1.35],[26,1.8]],B:[[0,22,38],[.3,0,8],[.8,0,5],[1.1,0,0],[2.4,0,-2],[2.9,22,38]]},
  smash:{sn:[0,1,0],gp:[[0,0,0,0],[.3,0,0,0],[.5,.31,.36,.15],[.65,.31,.36,.15],[.8,.43,.36,.29],[.95,.43,.36,.29],[1.08,0,.22,0],[1.18,0,0,0],[3,0,0,0]],ln:[18,.2],fl:[1.12,.12],yk:.15,ya:[[0,0],[.3,20],[3,20],[3.4,0]],F:[[0,.05],[3,.3],[7,.6],[11,1.08],[12.5,1.18],[14.5,1.28],[16.5,1.33],[17.5,1.4],[19,1.5],[26,2.4]],B:[[0,22,38],[.3,0,80],[.5,0,132],[.62,0,146],[.8,0,178],[.93,0,192],[1.08,0,94],[1.1,0,92],[1.18,0,50],[1.25,0,10],[1.3,0,-8],[2.5,0,-8],[3,20,28],[3.4,22,38]]}};
/* «я30»: широкий удар и выпад куплены заново (владелец 2026-12-28: «Попробуем новые генерации широкого удара и выпада в Meshy. Старые движения сохраняем для сравнения. Особое внимание уделить работе ног, таза, переносу веса, естественному хвату и ощущению тяжести оружия»).
   В новых движениях спина прямая и кисти вместе; удар делает разворот таза и плеч. Прежние остаются: добавка #an=0 */
G3_TH.slash2={fk:1,pr:[[0,-.35,-.75,-.55],[.1,-.35,-.75,-.55],[.22,-.85,-.15,-.5],[.42,-.85,-.15,-.5],[.52,-.35,-.75,-.55],[3,-.35,-.75,-.55]],ln:[14,.3],fl:[1.0,.2],yk:.45,ya:[[0,0]],F:[[0,0],[3,.15],[7,.4],[11,.52],[12.5,.68],[14.5,.82],[16.5,.95],[17.5,1.0],[19,1.1],[26,1.9]],B:[[0,22,38],[.25,-140,25],[.5,-150,20],[.6,-110,14],[.68,-55,6],[.76,-5,0],[.84,40,-4],[.92,85,-10],[1.0,112,-14],[1.6,115,-14],[2.3,50,40],[2.9,22,38]]};
G3_TH.lunge2={rb:-1,ln:[24,.35],dr:.2,yk:0,ya:[[0,0]],F:[[0,0],[3,.2],[7,.33],[11,.45],[12.5,.74],[14.5,.9],[17.5,1.05],[19,1.15],[26,2.25]],B:[[0,22,38],[.2,5,12],[.4,0,6],[.9,0,2],[1.3,0,0],[2.0,0,-2],[2.5,15,25],[2.9,22,38]]};
const G3_AN=!/[#&]an=0/.test(location.hash),G3_ANM=G3_AN?{slash:'slash0',lunge:'lunge0',slash2:'slash',lunge2:'lunge'}:{}; /* под каким именем движение живёт в игре: новые встают на место прежних, прежние остаются рядом */
if(G3_AN){G3_TH.slash0=G3_TH.slash;G3_TH.lunge0=G3_TH.lunge;G3_TH.slash=G3_TH.slash2;G3_TH.lunge=G3_TH.lunge2}
function g3ThK(K,x){let i=0;while(i<K.length-2&&x>K[i+1][0])i++;const A=K[i],B=K[i+1]||A,u=B===A?0:Math.max(0,Math.min(1,(x-A[0])/(B[0]-A[0])));return A.map((v,j)=>j?v+(B[j]-v)*u:x)}
/* кадр удара по состоянию ядра — та же раскладка, что frameE в ядре */
function g3ThF(E){const T=C3.T,t=E.t,[a,b,c]=T.wind;switch(E.st){case'ent':return 3*Math.min(1,t/(((E.ent?E.ent[0]:4)-1)*T.ent+T.otv));case'otv':return 3*Math.min(1,t/T.otv);
  case'wind':{const d=E.k==='t'?(E.cf||C3.CFG.en).dashW:c,z=a+b+c-d;return t<a?3+4*t/a:t<z?7+4*(t-a)/(z-a):11+1.5*Math.min(1,(t-z)/d)}
  case'k':return 12.5+2*Math.min(1,t/T.k);case'hit':return 14.5+4.5*Math.min(1,t/200);case'miss':return t<190?14.5+3*t/190:17.5+8.5*Math.min(1,(t-190)/540)}return 0}
/* что показывает «Двуручный» в состоянии E — как g3EAn у обычного: только от состояния ядра */
function g3EAnT(C,E){const t=E.t,A=C.A,un=E.armed===0&&!!A.th_draw,sn=un&&A.th_idle?'th_idle':C.gsn,wn=un?C.gwp:C.gwn;let st=sn,fade=.16;
  if(un&&E.st==='start'){const R=G3_DR,d=E.dr/1000,q=A.th_draw;st='th_draw';q.a.time=d<R.g?R.c[0]+(R.c[1]-R.c[0])*d/R.g:R.c[1]+(R.c[2]-R.c[1])*Math.min(1,(d-R.g)/(R.T/1000-R.g));fade=.2}
  else if(E.st==='walk'||E.st==='go'||E.st==='roam'||E.st==='start'&&t>160)st=wn;
  else if(E.st==='hurt'){st='hit';const u=Math.min(1,t/350);A.hit.a.time=(1+12*(1-(1-u)*(1-u)))/24;fade=C.pst==='hurt'?.05:0}
  else if(['ent','otv','wind','k','hit','miss'].includes(E.st)&&!(E.k==='t'&&E.st==='miss'&&t>=400)){const n=E.k==='t'?'lunge':E.k==='v'?'smash':'slash',q=A['th_'+n];st='th_'+n;q.a.time=Math.min(q.d-.01,g3ThK(G3_TH[n].F,g3ThF(E))[1]);fade=.1}
  C.pv={k:'T'};C.pz=g3THands;return{st,fade,lu:false,lu2:false,ls:null,wn,sn,vt:false,th:1}}
/* рука: плечо и предплечье ставятся так, чтобы кисть пришла в точку G (wt — доля) */
function g3IK3(up,lo,hd,T,pole,pw){const V=THREE.Vector3,S=new V().setFromMatrixPosition(up.matrixWorld),E=new V().setFromMatrixPosition(lo.matrixWorld),H=new V().setFromMatrixPosition(hd.matrixWorld),cl=x=>Math.max(-1,Math.min(1,x));
  const a=S.distanceTo(E),b=E.distanceTo(H),c=Math.max(Math.abs(a-b)+.01,Math.min(a+b-.004,S.distanceTo(T)));
  const v1=S.clone().sub(E).normalize(),v2=H.clone().sub(E).normalize(),ax=v1.clone().cross(v2);if(ax.lengthSq()<1e-8)ax.set(0,1,0);ax.normalize();
  const Q=new THREE.Quaternion().setFromAxisAngle(ax,Math.acos(cl((a*a+b*b-c*c)/(2*a*b)))-Math.acos(cl(v1.dot(v2)))),P=new THREE.Quaternion(),I=new THREE.Quaternion();
  lo.parent.getWorldQuaternion(P);lo.quaternion.premultiply(I.copy(P).invert().multiply(Q).multiply(P));up.updateWorldMatrix(false,true);
  const n=T.clone().sub(S).normalize();H.setFromMatrixPosition(hd.matrixWorld).sub(S).normalize();Q.setFromUnitVectors(H,n);up.parent.getWorldQuaternion(P);up.quaternion.premultiply(I.copy(P).invert().multiply(Q).multiply(P));up.updateWorldMatrix(false,true);
  if(pole&&pw>0){E.setFromMatrixPosition(lo.matrixWorld).sub(S);const e1=E.addScaledVector(n,-E.dot(n)),p1=pole.clone().addScaledVector(n,-pole.dot(n)); /* локоть доворачивается вокруг линии «плечо — кисть» в сторону pole: кисть при этом остаётся на месте */
    if(e1.lengthSq()>1e-5&&p1.lengthSq()>1e-5){e1.normalize();p1.normalize();Q.setFromAxisAngle(n,Math.atan2(n.dot(e1.clone().cross(p1)),e1.dot(p1))*Math.min(1,pw));up.quaternion.premultiply(I.copy(P).invert().multiply(Q).multiply(P));up.updateWorldMatrix(false,true)}}}
/* «палач» волочит меч: остриё лежит на полу и тянется за кистью, как прицеп (настоящая длина меча); если оказалось впереди — уводится за спину. Возвращает долю «волочит» 0…1 */
function g3Drag(C,hp,loc){const E=C.ref;if(G3_GW.v!=='a'||!E||!C.gk)return 0;const G=G3_GP,H=W.hero,d=Math.hypot(E.x-H.x,E.y-H.y),calm=['idle','roam','start','walk','go','guard','stop'].includes(E.st),rest=E.st==='idle'||E.st==='roam',da=C.gda||0;C.gda=0;
  const RR=g3.gpR||G;let tg=C.dgT;if(W.cfg.calm&&!g3.gpR)tg=rest||calm&&d>RR.R2+1.5&&tg===1?1:rest?1:calm&&d>RR.R2+2.5?1:0;else if(!calm||d<RR.R)tg=0;else if(d>RR.R2||tg==null)tg=1;C.dgT=tg; /* со спокойным поведением: волочит, пока не заметил героя; заметил — поднимает. Без него (прогоны) — по расстоянию */ /* g3.gpR — подмена расстояний для съёмки */
  if(C.du==null)C.du=tg;else C.du=tg>C.du?Math.min(tg,C.du+da/.9):Math.max(tg,C.du-da/.6);
  const u=C.du,sm=u*u*(3-2*u),Pd=hp.clone().add(loc(G.drag.p[0],G.drag.p[1],G.drag.p[2])),L=C.gk.sT,Lh=Math.sqrt(Math.max(.09,L*L-(Pd.y-.03)*(Pd.y-.03))),bk=loc(-.95,-.3,0);bk.y=0;bk.normalize();
  let t=C.dtp;if(!t||sm<.02){t=C.dtp||(C.dtp=new THREE.Vector3());t.set(Pd.x+bk.x*Lh,.03,Pd.z+bk.z*Lh)} /* пока меч в боевом хвате, «место на полу» держится за спиной — туда он и ляжет */
  else{let vx=t.x-Pd.x,vz=t.z-Pd.z,l=Math.hypot(vx,vz);if(l<1e-3){vx=bk.x;vz=bk.z;l=1}vx/=l;vz/=l;
    const dt=vx*bk.x+vz*bk.z;if(dt<.45){const a=Math.atan2(vx*bk.z-vz*bk.x,dt),st=Math.sign(a)*Math.min(Math.abs(a),4*da),c=Math.cos(st),q=Math.sin(st),x=vx*c-vz*q;vz=vx*q+vz*c;vx=x}
    const ox=t.x,oz=t.z;t.set(Pd.x+vx*Lh,.03,Pd.z+vz*Lh);
    if(sm>.9&&da>0&&VS.fx3==='1'){const mv=Math.hypot(t.x-ox,t.z-oz);C.dsd=(C.dsd||0)+mv;if(C.dsd>(C.dsn||(C.dsn=.4+Math.random()))){C.dsd=0;C.dsn=.7+Math.random()*1.5; /* редкие мелкие искры там, где остриё на самом деле идёт по камню */
      const r=()=>Math.random()-.5,ux=mv>1e-4?(t.x-ox)/mv:0,uz=mv>1e-4?(t.z-oz)/mv:0;for(let i=0,n=1+(Math.random()<.45?1:0);i<n;i++){const p=g3FxS(0xfff0d0,1,0,1),k=.6+Math.random()*1.2;p.position.set(t.x,.05,t.z);g3.sc.add(p);g3.ch.push({s:p,own:1,sk:1,hot:1,w:.028,t:0,l:.09+Math.random()*.12,z:.6,vx:-ux*k+r()*.8,vy:.5+Math.random()*.8,vz:-uz*k+r()*.8})}}}}
  C.dPd=Pd;return sm}
/* осанка в ударах (с «я29», владелец: «в момент атаки противник чрезмерно сгибается, теряет рост, силуэт и ощущение силы»). В купленных движениях таз стоит над точкой бойца, а рукоять уходит далеко вперёд — тело складывалось пополам.
   Теперь корпус выпрямляется (наклон сверх c0 град режется до доли g), а чтобы руки по-прежнему доставали до рукояти, таз подаётся к удару (до G3_PS.hs м), ступни остаются на месте — колени сгибаются сильнее.
   Клинок при этом стоит ровно там же: T — середина хвата, взятая из исходной позы до правки; если руки не достают, корпус выпрямляется меньше. Голова смотрит туда же, куда смотрела. #ps=0 — как было */
const G3_PS={hs:.24,up:.3,pv:[.35,.3,.35],hd:[8,.85]}; /* pv — как срезаемый наклон делится между тазом, поясницей и верхом спины; hd — голова не клонится от вертикали дальше hd[0] град (сверх того убирается доля hd[1]) */
function g3ThPost(C,T,D,w,c0,g,dr,ka,rho){const V=THREE.Vector3,QN=THREE.Quaternion,S=C.sp||[],s0=S[0],s2=S[2],hp=C.hpB,B=C.pb||(C.pb=(()=>{const f=n=>C.root.getObjectByName('mixamorig'+n);return{nk:f('Neck'),hd:f('Head'),ru:f('RightUpLeg'),rl:f('RightLeg'),rf:f('RightFoot'),lu:f('LeftUpLeg'),ll:f('LeftLeg'),lf:f('LeftFoot')}})());
  if(!s0||!s2||!hp||!B.nk||!B.hd||!B.rf||!B.lf||!C.ra||!C.la||w<.01)return;const wp=o=>new V().setFromMatrixPosition(o.matrixWorld),H=wp(hp),N=wp(B.nk),up=N.clone().sub(H).normalize(),th=Math.acos(Math.max(-1,Math.min(1,up.y))),c=c0*Math.PI/180;
  const ax=new V(-up.z,0,up.x),P=new QN(),I=new QN(),R=new QN(),a=new V(),F=new V(),PV=G3_PS.pv,qh=hp.quaternion.clone(),ph=hp.position.clone(),q0=s0.quaternion.clone(),q2=s2.quaternion.clone(),Pp=hp.parent.getWorldQuaternion(new QN());
  if(th>c&&ax.lengthSq()>1e-8){ax.normalize();
    const rot=(b,q,f)=>{b.parent.getWorldQuaternion(P);b.quaternion.copy(q).premultiply(I.copy(P).invert().multiply(R.setFromAxisAngle(ax,f)).multiply(P));b.updateWorldMatrix(false,false)},
      put=(f,s,r)=>{hp.quaternion.copy(qh).premultiply(I.copy(Pp).invert().multiply(R.setFromAxisAngle(ax,f*PV[0])).multiply(Pp));a.copy(H).addScaledVector(F,s);a.y+=r;hp.position.copy(hp.parent.worldToLocal(a));hp.updateWorldMatrix(false,false);rot(s0,q0,f*PV[1]);s2.parent.updateWorldMatrix(false,false);rot(s2,q2,f*PV[2]);hp.updateWorldMatrix(false,true)}; /* поза-кандидат: таз, поясница и верх спины довёрнуты назад на f, таз сдвинут на s к удару и поднят на r */
    const Sr=wp(C.ra),Sl=wp(C.la),Lr=Sr.distanceTo(wp(C.rf))+wp(C.rf).distanceTo(wp(C.rh)),lh=C.lhd||(C.lhd=C.root.getObjectByName('mixamorigLeftHand')),Ll=lh&&C.lf?Sl.distanceTo(wp(C.lf))+wp(C.lf).distanceTo(wp(lh)):Lr;
    const SC=C.hsc||1,Tl=T.clone().addScaledVector(D,-G3_THG*(C.swG||C.swK||1)*SC),cR=T.clone().addScaledVector(D,ka),dW=S=>{a.copy(S).sub(cR);const x=a.dot(D),y=Math.sqrt(Math.max(0,a.lengthSq()-x*x))-rho;return Math.sqrt(x*x+y*y)},mR=Math.max(Lr*.98,dW(Sr)+.004),mL=Math.max(Ll*.99,Tl.distanceTo(Sl)+.004); /* dW — от плеча до ближайшего места, где может быть запястье (оно на круге вокруг рукояти) */
    const tr=wp(B.ru),tl=wp(B.lu),aR=wp(B.rf),aL=wp(B.lf),kR=wp(B.rl),kL=wp(B.ll),LR=tr.distanceTo(kR)+kR.distanceTo(aR),LL=tl.distanceTo(kL)+kL.distanceTo(aL),eR=Math.max(LR*.985,tr.distanceTo(aR))+dr,eL=Math.max(LL*.985,tl.distanceTo(aL))+dr,qR=B.rf.getWorldQuaternion(new QN()),qL=B.lf.getWorldQuaternion(new QN()),
      ok=(f,s,r)=>{put(f,s,r);return dW(wp(C.ra))<=mR&&wp(C.la).distanceTo(Tl)<=mL},lg=()=>wp(B.ru).distanceTo(aR)<=eR&&wp(B.lu).distanceTo(aL)<=eL;
    let d=(th-c)*(1-g)*w;{const td=th-d;for(let i=0;i<3;i++){put(d,0,0);const n=wp(B.nk).sub(H).normalize();d=Math.max(0,d+Math.acos(Math.max(-1,Math.min(1,n.y)))-td)}} /* угол подобран так, чтобы наклон «таз — шея» стал нужным */
    put(d,0,0);F.copy(T).sub(wp(C.ra).add(wp(C.la)).multiplyScalar(.5));F.y=0;const fl=F.length();if(fl>1e-4)F.multiplyScalar(1/fl);
    let sm=G3_PS.hs*SC*w*Math.min(1,fl/(.15*SC));for(let i=0;i<8&&sm>.004;i++){put(d,sm,0);if(lg())break;sm*=.75} /* таз подаётся не дальше, чем достают ноги (dr — на сколько ступня может проскользить) */
    let k=1,s=0;if(!ok(d,0,0)){if(ok(d,sm,0)){let lo=0,hi=sm;for(let i=0;i<8;i++){const m=(lo+hi)/2;if(ok(d,m,0))hi=m;else lo=m}s=hi}else{s=ok(0,sm,0)?sm:0;let lo=0,hi=1;for(let i=0;i<8;i++){const m=(lo+hi)/2;if(ok(d*m,s,0))lo=m;else hi=m}k=lo}}
    const f=d*k;let r=0;{const Hs=(LR+(aR.y+aL.y)/2)*.93,rm=Math.min(G3_PS.up*SC*w,.85*(Hs-H.y));if(rm>.004){if(ok(f,s,rm)&&lg())r=rm;else{let lo=0,hi=rm;for(let i=0;i<7;i++){const m=(lo+hi)/2;if(ok(f,s,m)&&lg())lo=m;else hi=m}r=lo}}} /* и таз поднимается, насколько достают руки и ноги: боец меньше приседает */
    put(f,s,r);
    if(f>.003||s>.003||r>.003)for(const[u,l,ft,t,kn,q,L]of[[B.ru,B.rl,B.rf,aR,kR,qR,LR],[B.lu,B.ll,B.lf,aL,kL,qL,LL]]){const h=wp(u),t2=t.clone(),e=h.distanceTo(t)-L*.985;
      if(e>0){a.copy(h).sub(t);a.y=0;const al=a.length();if(al>1e-4){a.multiplyScalar(1/al);let lo=0,hi=Math.min(al,e*3+.02);for(let i=0;i<8;i++){const m=(lo+hi)/2;if(h.distanceTo(F.copy(t).addScaledVector(a,m))<=L*.985)hi=m;else lo=m}t2.addScaledVector(a,hi)}} /* нога не достаёт — ступня подтягивается по полу к тазу (скользит), а не отрывается */
      g3IK3(u,l,ft,t2,kn.clone().sub(a.copy(h).add(t).multiplyScalar(.5)),1);ft.parent.getWorldQuaternion(P);ft.quaternion.copy(P.invert().multiply(q));ft.updateWorldMatrix(false,true)}}
  {if(!B.hu){B.hu=new V(0,1,0);let sk=null;C.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o.skeleton});const i=sk?sk.bones.indexOf(B.hd):-1;if(i>=0)B.hu.transformDirection(sk.boneInverses[i])} /* «вверх» головы в её собственных осях — из исходной позы скелета */
    const hu=B.hu.clone().applyQuaternion(B.hd.getWorldQuaternion(P)),t=Math.acos(Math.max(-1,Math.min(1,hu.y))),e=(t-G3_PS.hd[0]*Math.PI/180)*G3_PS.hd[1]*w;
    if(e>.003){a.set(-hu.z,0,hu.x);if(a.lengthSq()>1e-8){R.setFromAxisAngle(a.normalize(),e);B.nk.parent.getWorldQuaternion(P);B.nk.quaternion.premultiply(I.copy(P).invert().multiply(R).multiply(P));B.nk.updateWorldMatrix(false,true)}}}} /* голова не висит: смотрит вперёд, а не в пол */
/* слой позы «Двуручного»: клинок смотрит по таблице B ведущего движения (при смене движений — смесь по весам), левая кисть ложится на рукоять ниже правой. Работает на той доле, какую занимают в смеси его движения */
/* «я31» (владелец 2026-12-28: «у него меч прокручивается когда выпад делает», «руки оказывается в хвате перекручены»). Прежние правила: добавка #tw=0.
   g3TwB — с какой стороны кисть подходит к рукояти. Она следует за предплечьем, а когда рука вытягивается вдоль клинка (выпад), к этому добавлялось «вверх». Но в стойке и в замахе выпада кисть лежит на рукояти сверху,
   и «вверх» в миг укола перекидывало её вместе с мечом на другую сторону рукояти, а на возврате она шла дальше по кругу: за выпад меч делал полный оборот вокруг своей оси. Теперь у выпада опора — «вниз» (rb:-1 в G3_TH):
   кисть остаётся сверху от замаха до возврата. У широкого удара и удара сверху меч поднят, кисть под рукоятью — там «вверх» верно и оставлено как было.
   g3Untw — поворот кисти вокруг оси предплечья переносится в само предплечье (у человека так и есть: запястье не скручивается). Положение и поворот кисти в мире не меняются — клинок и таблицы те же. */
const G3_TW=!/[#&]tw=0/.test(location.hash),G3_TWK=1,G3_TWR=.6; /* G3_TWK — вес опоры «вниз» в ударах, где она задана (rb в G3_TH); G3_TWR — предел доворота кисти вокруг рукояти ради длины руки, рад */
function g3TwB(r,D,qb,rb,SN,sW){const sp=Math.sqrt(Math.max(0,1-r.dot(D)*r.dot(D))),k=.15+qb*Math.max(0,1-sp/.6);let W=0; /* k — сила опоры: мала, пока предплечье идёт поперёк рукояти (кисть просто продолжает предплечье), и растёт, когда предплечье ложится вдоль клинка и «поперёк» теряет смысл */
  if(G3_TW&&SN&&sW>0){const t=SN.clone().cross(D);if(t.lengthSq()>.01&&sp>1e-3){t.normalize();W=Math.min(1,sW*1.5);r.addScaledVector(t,k*W*Math.max(-1,Math.min(1,3*(r.dot(t)-r.dot(D)*D.dot(t))/sp)))}} /* «я32»: в ударе с осью замаха sn (удар сверху) опора — не «вверх», а ход клинка: костяшки тянутся к ближайшему из двух лезвий */
  if(G3_TW&&rb<0){const w=Math.min(1,-rb*4);r.y+=(k*(1-w)-Math.max(k,G3_TWK)*w)*(1-W)}else r.y+=k*(1-W)} /* rb<0 — доля ударов с опорой «вниз» (выпад) */
function g3TwPl(G,n,w){const o=new THREE.Vector3(G[0],G[1],G[2]).multiplyScalar(1-Math.min(1,w.w));return G3_TW?o.add(w.v):o.set(G[0],G[1],G[2])} /* «я32»: где встать локтю в ударе (pr — правому, pl — левому; вперёд, влево, вверх; по времени движения) — в долю веса удара вместо общего положения */
function g3Untw(C,F,H,w){if(!G3_TW||!F||!H||w<=0)return;const QN=THREE.Quaternion,T=C.utw||(C.utw=new Map());let b=T.get(H);
  if(b===undefined){b=null;let sk=null;C.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o.skeleton});const i=sk?sk.bones.indexOf(H):-1,j=sk?sk.bones.indexOf(F):-1;
    if(i>=0&&j>=0)b={qi:new QN().setFromRotationMatrix(new THREE.Matrix4().copy(sk.boneInverses[j]).multiply(new THREE.Matrix4().copy(sk.boneInverses[i]).invert())).invert(),ax:H.position.clone().normalize()};T.set(H,b)}
  if(!b)return;const d=H.quaternion.clone().multiply(b.qi);let t=2*Math.atan2(d.x*b.ax.x+d.y*b.ax.y+d.z*b.ax.z,d.w);if(t>Math.PI)t-=2*Math.PI;if(t<-Math.PI)t+=2*Math.PI;
  t*=Math.min(1,w); /* предплечье берёт весь поворот: запястье не скручено никогда, а на ±180° предплечье приходит в одно и то же положение с обеих сторон — скачка нет */if(Math.abs(t)<1e-4)return;const q=new QN().setFromAxisAngle(b.ax,t);F.quaternion.multiply(q);H.quaternion.premultiply(q.invert());F.updateWorldMatrix(false,true)}
function g3THands(C){const A=C.A,sw=C.sw;if(!sw||!C.rh)return;const V=THREE.Vector3,QN=THREE.Quaternion,G=G3_GP,RD=Math.PI/180,wt=n=>{const q=A[n];if(!q)return 0;const k=q.a.getEffectiveWeight();return k>0?k:0};
  const SC=C.hsc||1;let wa=0,f=0,l=0,u=0,lc=0,lg=0,fh=0,fq=0,fd=0,rbS=0,snW=0,snx=0,sny=0,snz=0,lrW=0;const pwR={w:0,v:new THREE.Vector3()},pwL={w:0,v:new THREE.Vector3()},gpS={w:0,v:new THREE.Vector3()};for(const n of G3_THA){const q=A['th_'+n],k=wt('th_'+n);if(!k)continue;const B=g3ThK(G3_TH[n].B,q.a.time),y=B[1]*RD,p=B[2]*RD,ln=G3_TH[n].ln;wa+=k;rbS+=k*(G3_TH[n].rb||0);{const T=G3_TH[n];for(const[K,o]of[[T.pr,pwR],[T.pl,pwL],[T.gp,gpS]])if(K){const v=g3ThK(K,q.a.time);o.w+=k;o.v.x+=k*v[1];o.v.y+=k*v[2];o.v.z+=k*v[3]}if(T.fk)lrW+=k;if(T.sn){const w=k;snW+=w;snx+=w*T.sn[0];sny+=w*T.sn[1];snz+=w*T.sn[2]}}lc+=k*ln[0];lg+=k*ln[1];{const fl=G3_TH[n].fl;if(fl){fh+=k*fl[0];fq+=k*fl[1]}fd+=k*(G3_TH[n].dr||.05)}f+=k*Math.cos(p)*Math.cos(y);l+=k*Math.cos(p)*Math.sin(y);u+=k*Math.sin(p)}
  const E0=C.ref,un=!!(E0&&E0.armed===0&&A.th_draw),ws=wt(C.gsn)+(un?0:wt('th_draw')),ww=wt(C.gwn),wp=C.ra&&C.rf&&C.hpB?ws+ww:0;let WT=Math.min(1,wa+wp);rbS/=Math.max(1e-6,wa+wp);for(const o of[pwR,pwL,gpS]){o.w/=Math.max(1e-6,wa+wp);o.v.multiplyScalar(1/Math.max(1e-6,wa+wp))}snW/=Math.max(1e-6,wa+wp);lrW/=Math.max(1e-6,wa+wp);if(WT<.01&&!un&&!C.shs)return;
  const cs=Math.cos(C.ang),sn=Math.sin(C.ang),loc=(x,y,z)=>new V(x*cs+y*sn,z,x*sn-y*cs),a=new V(),b=new V(),P=new QN(),I=new QN();const SN=snW>1e-4?loc(snx,sny,snz).normalize():null;
  C.root.updateMatrixWorld(true);a.copy(sw.base).applyMatrix4(sw.n.matrixWorld);const tp=new V().copy(sw.tip).applyMatrix4(sw.n.matrixWorld),rh0=new V().setFromMatrixPosition(C.rh.matrixWorld);b.copy(tp).sub(a).normalize();
  if(!sw.al){const de=g3SwAx(sw),d=de.d,e=de.e;
    sw.m0=new THREE.Matrix4().makeBasis(d,e.clone(),d.clone().cross(e));
    {const fm=C.rh.children.find(o=>o.isBone);if(fm){const m=new V().setFromMatrixPosition(fm.matrixWorld).sub(rh0).applyQuaternion(sw.n.getWorldQuaternion(new QN()).invert());m.addScaledVector(d,-m.dot(d));if(m.lengthSq()>1e-6)e.copy(m).normalize()}} /* опора поворота кисти — куда смотрит сама кисть (к пальцам), поперёк оси меча: тогда запястье остаётся прямым. Раньше опорой было лезвие, и кисть могла встать задом наперёд */
    sw.al=d;sw.el=e;sw.ml=new THREE.Matrix4().makeBasis(d,e,d.clone().cross(e))}
  if(!C.gk||C.gk.K!==C.swK){const c0=a.clone().addScaledVector(b,rh0.clone().sub(a).dot(b));const qi=sw.n.getWorldQuaternion(new QN()).invert();C.gk={K:C.swK,ks:rh0.clone().sub(c0).applyQuaternion(qi),go:new V().setFromMatrixPosition(sw.n.matrixWorld).sub(c0).applyQuaternion(qi),sT:tp.clone().sub(c0).dot(b)}} /* ks — где запястье относительно середины хвата (в осях меча); sT — от середины хвата до острия */
  /* куда смотрит клинок и где середина хвата: в стойке и на ходу — по позам G3_GP (от таза), в ударах — направление по таблице B, кисть — из самого движения; при смене — смесь по весам */
  let D=null,Pg=null,kr=0,dg=0,rl=0;
  const dw=un||C.shs?g3Sheath(C,E0,un,loc):null;if(dw===1||WT<.01&&!dw)return;if(dw){D=dw.D;Pg=dw.P;kr=1;dg=dw.dg;rl=dw.rl;wa=0;WT=1;rh0.setFromMatrixPosition(C.rh.matrixWorld)}
  if(!dw&&wp>0){const k=ws/wp,ca=G.carry,gu=G.guard,hp=new V().setFromMatrixPosition(C.hpB.matrixWorld),mx=(x,y)=>x+(y-x)*k;let yw=mx(ca.b[0],gu.b[0]),pt=mx(ca.b[1],gu.b[1]);
    Pg=hp.clone().add(loc(mx(ca.p[0],gu.p[0]),mx(ca.p[1],gu.p[1]),mx(ca.p[2],gu.p[2])).multiplyScalar(SC));dg=g3Drag(C,hp,loc);
    if(dg>0){const Dd=C.dtp.clone().sub(C.dPd).normalize();let yd=Math.atan2(Dd.x*sn-Dd.z*cs,Dd.x*cs+Dd.z*sn)/RD;if(yd>40)yd-=360;yw+=(yd-yw)*dg;pt+=(Math.asin(Math.max(-1,Math.min(1,Dd.y)))/RD-pt)*dg;Pg.lerp(C.dPd,dg)} /* подъём меча из волочения идёт через правую сторону, не сквозь ноги */
    D=loc(Math.cos(pt*RD)*Math.cos(yw*RD),Math.cos(pt*RD)*Math.sin(yw*RD),Math.sin(pt*RD));kr=wp/(wa+wp);
    {const sp=C.sp&&C.sp[0],L=G.ln,fw=(L[0]+(L[2]-L[0])*dg)*RD*wp,rt=(L[1]+(L[3]-L[1])*dg)*RD*wp;if(sp&&(fw||rt)){const q=new QN().setFromAxisAngle(loc(0,1,0),fw).multiply(new QN().setFromAxisAngle(loc(1,0,0),rt));sp.parent.getWorldQuaternion(P);sp.quaternion.premultiply(I.copy(P).invert().multiply(q).multiply(P));sp.updateWorldMatrix(false,true);rh0.setFromMatrixPosition(C.rh.matrixWorld)}}}
  if(wa>0){const Da=loc(f,l,u).normalize();D=D?D.multiplyScalar(wp).addScaledVector(Da,wa).normalize():Da}
  if(WT<1)D.lerp(b,1-WT).normalize();
  /* когда предплечье почти вдоль клинка (вытянутая рука в конце выпада), «в сторону предплечья» теряет смысл и кисть могла за кадр провернуться вокруг рукояти (остриё дёргалось на 20 см): там опорой плавно становится «вверх» */
  /* кисть ставится однозначно: ось меча — по D, лезвие — в сторону предплечья (с долей «вверх»), а не «кратчайшим поворотом» от случайной позы кисти: тот в миг, когда кисть смотрит против D, перебрасывал меч рывком */
  const qb=.6;
  const fad=()=>C.rf?new V().setFromMatrixPosition(C.rh.matrixWorld).sub(new V().setFromMatrixPosition(C.rf.matrixWorld)).normalize():new V(0,1,0),
    qt=()=>{const r=fad();g3TwB(r,D,qb,rbS,SN,snW);r.addScaledVector(D,-r.dot(D));if(r.lengthSq()<1e-4)r.set(-D.z,0,D.x);r.normalize();const q=new QN().setFromRotationMatrix(new THREE.Matrix4().makeBasis(D,r,D.clone().cross(r))).multiply(I.setFromRotationMatrix(sw.ml).invert());return rl?new QN().setFromAxisAngle(D,rl).multiply(q):q};
  /* в ударах клинок остаётся там же, где был в «я24» (таблицы клинка и дальность не меняются): кисть теперь повёрнута иначе — прямо, без вывиха, — поэтому запястье сдвигается так, чтобы ось меча не сместилась */
  const qo=()=>{const r=fad();r.y+=.4;r.addScaledVector(D,-r.dot(D));if(r.lengthSq()<1e-4)r.set(-D.z,0,D.x);r.normalize();return new QN().setFromRotationMatrix(new THREE.Matrix4().makeBasis(D,r,D.clone().cross(r))).multiply(I.setFromRotationMatrix(sw.m0).invert())};
  let qf=null;{const ka=C.gk.ks.dot(sw.al),rho=Math.sqrt(Math.max(0,C.gk.ks.lengthSq()-ka*ka)),pole=(v=>loc(v.x,v.y,v.z))(g3TwPl(G.pr,0,pwR)),ca=kr<1?rh0.clone().sub(C.gk.ks.clone().applyQuaternion(qo())):null,TC=ca?(kr>0?ca.clone().lerp(Pg,kr):ca.clone()):Pg.clone();if(G3_TW&&gpS.w>0&&kr<1)TC.add(loc(gpS.v.x,gpS.v.y,gpS.v.z).multiplyScalar(SC*(1-kr))); /* TC — где должна быть середина хвата; gp — сдвиг хвата в ударе (вперёд, влево, вверх, м; по времени движения): только в замахе, до живого клинка — там, где исходное движение уносит рукоять туда, куда вторая рука не достаёт */
    if(ca&&wa>0&&!dw){ /* в ударах середина хвата берётся ровно та, что была на экране и в расчёте до «я28» включительно: прежняя постановка кисти (два прохода, без согласования поворота) проигрывается начерно, с неё снимается точка — и рука возвращается обратно. Так дальность и линия клинка в ударах не меняются от того, что корпус теперь стоит иначе */
      const s1=C.ra.quaternion.clone(),s2=C.rf.quaternion.clone(),s3=C.rh.quaternion.clone(),qO=()=>{const e=C.ref,st=e?e.st:'',qb0=st==='guard'||st==='go'||st==='walk'||st==='stop'?.6*Math.min(1,(e.t||0)/100):0,r=fad();r.y+=.15+qb0*Math.max(0,1-Math.sqrt(Math.max(0,1-r.dot(D)*r.dot(D)))/.6);r.addScaledVector(D,-r.dot(D));if(r.lengthSq()<1e-4)r.set(-D.z,0,D.x);r.normalize();const q=new QN().setFromRotationMatrix(new THREE.Matrix4().makeBasis(D,r,D.clone().cross(r))).multiply(I.setFromRotationMatrix(sw.ml).invert());return rl?new QN().setFromAxisAngle(D,rl).multiply(q):q};
      for(let i=0;i<2;i++)g3IK3(C.ra,C.rf,C.rh,TC.clone().add(C.gk.ks.clone().applyQuaternion(qO())),pole,1);
      {const Q=qO().multiply(sw.n.getWorldQuaternion(new QN()).invert());C.rh.parent.getWorldQuaternion(P);C.rh.quaternion.premultiply(I.copy(P).invert().multiply(Q).multiply(P));C.rh.updateWorldMatrix(false,true)}
      TC.setFromMatrixPosition(sw.n.matrixWorld).sub(C.gk.go.clone().applyQuaternion(sw.n.getWorldQuaternion(new QN())));C.ra.quaternion.copy(s1);C.rf.quaternion.copy(s2);C.rh.quaternion.copy(s3);C.ra.updateWorldMatrix(false,true);
      if(G3_GW.ps){{const h=fh/wa*SC,y=TC.y;if(y<h)TC.y+=(h-(h-y)*(fh>0?fq/fh*h/SC:1)-y)*(1-kr)} /* рукоять в конце удара не опускается ниже пояса: иначе до неё не достать, не сложившись пополам */
        g3ThPost(C,TC,D,(1-kr)*WT,lc/wa,lg/wa,fd/wa*SC,ka,rho);rh0.setFromMatrixPosition(C.rh.matrixWorld)}}
    if(G3_TW&&wa>0&&kr<1){const rs=C.rsh===undefined?(C.rsh=C.root.getObjectByName('mixamorigRightShoulder')||null):C.rsh;if(rs){const sp=new V().setFromMatrixPosition(C.ra.matrixWorld),ep=new V().setFromMatrixPosition(C.rf.matrixWorld),h2=new V().setFromMatrixPosition(C.rh.matrixWorld),cp=new V().setFromMatrixPosition(rs.matrixWorld),tg=TC.clone().add(C.gk.ks.clone().applyQuaternion(qt())),need=tg.distanceTo(sp)-(sp.distanceTo(ep)+ep.distanceTo(h2))*.95;
      if(need>0){const u=sp.clone().sub(cp).normalize(),w=tg.clone().sub(cp).normalize(),ax=u.clone().cross(w);if(ax.lengthSq()>1e-8){const q=new QN().setFromAxisAngle(ax.normalize(),Math.min(.5,u.angleTo(w))*Math.min(1,need/.08)*WT*(1-kr));rs.parent.getWorldQuaternion(P);rs.quaternion.premultiply(I.copy(P).invert().multiply(q).multiply(P));rs.updateWorldMatrix(false,true);rh0.setFromMatrixPosition(C.rh.matrixWorld)}}}} /* «я31»: рукоять на пределе длины руки — правое плечо (ключица) подаётся к ней, как левое; раньше недостающую длину кисть добирала, перекидываясь вокруг рукояти, — меч в выпаде крутился */
    for(let i=0;i<3;i++){qf=qt();const S=new V().setFromMatrixPosition(C.ra.matrixWorld),Lm=(S.distanceTo(a.setFromMatrixPosition(C.rf.matrixWorld))+a.distanceTo(b.setFromMatrixPosition(C.rh.matrixWorld)))*.99,ko=C.gk.ks.clone().applyQuaternion(qf);
      if(TC.clone().add(ko).distanceTo(S)>Lm){const cR=TC.clone().addScaledVector(D,ka),o=ko.clone().addScaledVector(D,-ka),v=S.clone().sub(cR);v.addScaledVector(D,-v.dot(D));if(o.lengthSq()>1e-8&&v.lengthSq()>1e-8){const fu=Math.atan2(D.dot(o.clone().cross(v)),o.dot(v));let lo=0,hi=1;const Q=new QN();for(let j=0;j<8;j++){const m=(lo+hi)/2;if(cR.clone().add(o.clone().applyQuaternion(Q.setFromAxisAngle(D,fu*m))).distanceTo(S)<=Lm)hi=m;else lo=m}qf=Q.setFromAxisAngle(D,G3_TW?Math.max(-G3_TWR,Math.min(G3_TWR,fu*hi)):fu*hi).multiply(qf)}} /* вытянутой руке не хватает длины — кисть доворачивается вокруг рукояти ближе к плечу, а клинок остаётся на своей линии */
      g3IK3(C.ra,C.rf,C.rh,rh0.clone().lerp(TC.clone().add(C.gk.ks.clone().applyQuaternion(qf)),WT),pole,WT)}} /* правая рука: запястье приходит туда, где середина хвата окажется в TC (несколько проходов: положение кисти зависит от предплечья) */
  {const Q=qf.multiply(sw.n.getWorldQuaternion(new QN()).invert()); /* кисть поворачивается ровно тем же поворотом, по которому ставилось запястье: середина хвата приходит точно в расчётную точку, как бы ни легло предплечье */if(WT<1)Q.slerp(I.identity(),1-WT);C.rh.parent.getWorldQuaternion(P);C.rh.quaternion.premultiply(I.copy(P).invert().multiply(Q).multiply(P));C.rh.updateWorldMatrix(false,true);g3Untw(C,C.rf,C.rh,WT)}
  /* левая кисть — зеркально правой на рукояти ниже неё: та же ось меча, костяшки туда же, ладони навстречу. Зеркало осей кистей берётся из исходной позы скелета */
  const lh=C.lhd||(C.lhd=C.root.getObjectByName('mixamorigLeftHand'));if(!lh||!C.la||!C.lf)return;const x=Math.min(1,dg/.6),kl=WT*(1-x*x*(3-2*x));if(kl<.002)return;
  if(C.gM===undefined){C.gM=null;let sk=null;C.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o.skeleton});const bi=n=>{const i=sk?sk.bones.indexOf(n):-1;return i<0?null:new THREE.Matrix4().extractRotation(sk.boneInverses[i].clone().invert())},mr=bi(C.rh),ml=bi(lh);if(mr&&ml)C.gM=ml.transpose().multiply(new THREE.Matrix4().makeScale(-1,1,1)).multiply(mr)}
  const Qs=sw.n.getWorldQuaternion(new QN()),Dw=sw.al.clone().applyQuaternion(Qs).normalize(),rw=sw.el.clone().applyQuaternion(Qs);rw.addScaledVector(Dw,-rw.dot(Dw)).normalize();
  a.copy(sw.base).applyMatrix4(sw.n.matrixWorld);const rh=new V().setFromMatrixPosition(C.rh.matrixWorld),c=a.clone().addScaledVector(Dw,rh.clone().sub(a).dot(Dw)),cl=c.clone().addScaledVector(Dw,-G3_THG*(C.swG||C.swK||1)*SC),lh0=new V().setFromMatrixPosition(lh.matrixWorld);
  if(!C.gM){g3IK3(C.la,C.lf,lh,lh0.lerp(cl,kl),loc(G.pl[0],G.pl[1],G.pl[2]),kl);return}
  if(!C.gl){const Qr=C.rh.getWorldQuaternion(new QN()).invert(),m=v=>v.applyQuaternion(Qr).applyMatrix4(C.gM),al=m(Dw.clone()).normalize(),ko=m(rh.clone().sub(c)),fm=lh.children.find(o=>o.isBone),el=fm?new V().setFromMatrixPosition(fm.matrixWorld).sub(lh0).applyQuaternion(lh.getWorldQuaternion(new QN()).invert()):m(rw.clone());
    if(C.fst&&C.fst.on&&C.hf&&C.hf.R&&C.hf.L){const vR=c.clone().sub(rh).applyQuaternion(Qr),dR=vR.dot(C.hf.R.m);ko.set(0,-vR.y,0).addScaledVector(C.hf.L.m,-dR)} /* левая ладонь ложится на рукоять на ту же глубину и тем же местом, что правая (по замеру самих кистей, а не по зеркалу костей: зеркало уводило рукоять на 2 см от ладони) */
    el.addScaledVector(al,-el.dot(al)).normalize();C.gl={ko,mi:new QN().setFromRotationMatrix(new THREE.Matrix4().makeBasis(al,el,al.clone().cross(el))).invert()}} /* левая кисть в своих осях: ось меча и место запястья — зеркало правой; «вперёд» — куда смотрит сама кисть */
  const pole=(v=>loc(v.x,v.y,v.z))(g3TwPl(G.pl,1,pwL));if(G3_TW&&lrW>0){const s=new V().setFromMatrixPosition(C.la.matrixWorld),u=lh0.clone().sub(s).normalize(),e=new V().setFromMatrixPosition(C.lf.matrixWorld).sub(s);e.addScaledVector(u,-e.dot(u));const m=e.length(),w=Math.min(1,lrW)*Math.min(1,m/(.1*SC));if(m>1e-4)pole.normalize().multiplyScalar(1-w).addScaledVector(e,w/m)} /* «я32»: в ударах с пометкой fk локоть левой руки смотрит туда же, куда в самом движении (до постановки кисти на рукоять), а не в общую сторону стойки */
  let rP=null;const ql=()=>{const r=new V().setFromMatrixPosition(lh.matrixWorld).sub(new V().setFromMatrixPosition(C.lf.matrixWorld)).normalize();g3TwB(r,Dw,qb,rbS,SN,snW);r.addScaledVector(Dw,-r.dot(Dw));if(r.lengthSq()<1e-4)r.set(-Dw.z,0,Dw.x);r.normalize();if(G3_TW){if(rP&&r.dot(rP)>-.9)r.lerp(rP,.5).normalize();rP=r.clone()} /* подбор поворота кисти и места запястья идёт с затуханием: без него рядом с положением «предплечье вдоль рукояти» расчёт качался между двумя ответами */return new QN().setFromRotationMatrix(new THREE.Matrix4().makeBasis(Dw,r,Dw.clone().cross(r))).multiply(C.gl.mi)};
  {const ls=C.lsh===undefined?(C.lsh=C.root.getObjectByName('mixamorigLeftShoulder')||null):C.lsh;if(ls){const sp=new V().setFromMatrixPosition(C.la.matrixWorld),ep=new V().setFromMatrixPosition(C.lf.matrixWorld),cp=new V().setFromMatrixPosition(ls.matrixWorld),tg=cl.clone().add(C.gl.ko.clone().applyQuaternion(ql())),need=tg.distanceTo(sp)-(sp.distanceTo(ep)+ep.distanceTo(lh0))*.97;
      if(need>0){const u=sp.clone().sub(cp).normalize(),w=tg.clone().sub(cp).normalize(),ax=u.clone().cross(w);if(ax.lengthSq()>1e-8){const q=new QN().setFromAxisAngle(ax.normalize(),Math.min(.65,u.angleTo(w))*Math.min(1,need/.08)*kl);ls.parent.getWorldQuaternion(P);ls.quaternion.premultiply(I.copy(P).invert().multiply(q).multiply(P));ls.updateWorldMatrix(false,true);lh0.setFromMatrixPosition(lh.matrixWorld)}}}} /* рукоять дальше, чем достаёт рука, — плечо (ключица) подаётся к ней, как у человека при двуручном хвате */
  let Ql=null;for(let i=0;i<(G3_TW?6:2);i++){Ql=ql();g3IK3(C.la,C.lf,lh,lh0.clone().lerp(cl.clone().add(C.gl.ko.clone().applyQuaternion(Ql)),kl),pole,kl)}
  if(!G3_TW)Ql=ql(); /* «я32»: кисть поворачивается тем же поворотом, с которым ставилось запястье (как у правой), — иначе в кадрах, где предплечье ложится вдоль рукояти, ладонь оказывалась рядом с рукоятью, а не на ней */lh.parent.getWorldQuaternion(P);I.copy(P).invert().multiply(Ql);if(kl<1)lh.quaternion.slerp(I,kl);else lh.quaternion.copy(I);lh.updateWorldMatrix(false,true);g3Untw(C,C.lf,lh,kl)}
/* меч за спиной и его извлечение. Возвращает: 1 — меч на спине (руки свободны или правая тянется к рукояти), слой рук дальше не нужен; {D,P,dg,rl} — меч уже в кисти и идёт со спины в боевое положение: куда смотрит клинок, где середина хвата,
   насколько левая рука ещё свободна, доворот вокруг оси клинка; null — меч в руках, как обычно. Меч никогда не перескакивает: в миг взятия кисть стоит точно на рукояти, и он переходит из «на спине» в «в кисти» в одном и том же месте */
function g3Sheath(C,E,un,loc){const sw=C.sw,n=sw.n,V=THREE.Vector3,QN=THREE.Quaternion,M4=THREE.Matrix4,R=G3_DR,sm=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
  if(!sw.c0)sw.c0={p:n.position.clone(),q:n.quaternion.clone(),par:n.parent};
  const inHand=()=>{if(n.parent!==sw.c0.par){sw.c0.par.add(n);n.position.copy(sw.c0.p);n.quaternion.copy(sw.c0.q);n.updateWorldMatrix(false,true)}};
  if(!un){inHand();C.shs=0;return null}
  const sp=C.sp2===undefined?(C.sp2=C.root.getObjectByName('mixamorigSpine2')||null):C.sp2;if(!sp||!sw.m0||!C.gk||!C.gk.go){inHand();C.shs=0;return null}
  if(!sw.mt||sw.mtK!==C.swK){let sk=null;C.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o.skeleton});const bm=b=>{const i=sk?sk.bones.indexOf(b):-1;return i<0?null:new M4().copy(sk.boneInverses[i]).invert()},Ms=bm(sp),Ml=bm(C.la),Mr=bm(C.ra);if(!Ms||!Ml||!Mr){inHand();C.shs=0;return null}
    const lf=new V().setFromMatrixPosition(Ml).sub(new V().setFromMatrixPosition(Mr));lf.y=0;lf.normalize();const up=new V(0,1,0),fw=lf.clone().cross(up),k=1/G3_K,lm=(f,l,u)=>fw.clone().multiplyScalar(f).addScaledVector(lf,l).addScaledVector(up,u);
    const Dm=lm(R.m.d[0],R.m.d[1],R.m.d[2]).normalize(),e=Dm.clone().cross(fw).normalize(),Qm=new QN().setFromRotationMatrix(new M4().makeBasis(Dm,e,Dm.clone().cross(e))).multiply(new QN().setFromRotationMatrix(sw.m0).invert());
    const Gm=new V().setFromMatrixPosition(Ms).add(lm(R.m.p[0],R.m.p[1],R.m.p[2]).multiplyScalar(k)),Nm=Gm.add(C.gk.go.clone().multiplyScalar(k/(C.hsc||1)).applyQuaternion(Qm)),L=new M4().copy(Ms).invert().multiply(new M4().compose(Nm,Qm,new V(1,1,1)));
    sw.mt={p:new V().setFromMatrixPosition(L),q:new QN().setFromRotationMatrix(new M4().extractRotation(L))};sw.mtK=C.swK} /* крепление считается один раз в исходной позе скелета: рукоять над правым плечом, клинок плашмя по спине к левому бедру */
  const d=(E.dr||0)/1000,T=R.T/1000;sp.updateWorldMatrix(true,false);
  const Ws=new M4().compose(sw.mt.p,sw.mt.q,new V(1,1,1)).premultiply(sp.matrixWorld),QA=new QN().setFromRotationMatrix(new M4().extractRotation(Ws)),NA=new V().setFromMatrixPosition(Ws),GA=NA.clone().sub(C.gk.go.clone().applyQuaternion(QA)),DA=sw.al.clone().applyQuaternion(QA).normalize();
  if(d<R.g){ /* меч на спине; правая кисть идёт к рукояти */
    if(n.parent!==sp){sp.add(n);n.position.copy(sw.mt.p);n.quaternion.copy(sw.mt.q);n.updateWorldMatrix(false,true)}C.shs=1;C.dr0=null;
    const w=sm((d-.06)/(R.g-.1));if(w>0&&C.ra&&C.rf){const tg=GA.clone().add(C.gk.ks.clone().applyQuaternion(QA)),rh=new V().setFromMatrixPosition(C.rh.matrixWorld),pole=loc(-.2,-.9,.2);for(let i=0;i<2;i++)g3IK3(C.ra,C.rf,C.rh,rh.clone().lerp(tg,w),pole,w);
      const P=C.rh.parent.getWorldQuaternion(new QN()),Qh=P.invert().multiply(QA.clone().multiply(sw.c0.q.clone().invert()));if(w<1)C.rh.quaternion.slerp(Qh,w);else C.rh.quaternion.copy(Qh);C.rh.updateWorldMatrix(false,true)}
    return 1}
  inHand();C.shs=2;const s=Math.min(1,(d-R.g)/(T-R.g)),ss=sm(s),hp=new V().setFromMatrixPosition(C.hpB.matrixWorld),cs=Math.cos(C.ang),sn=Math.sin(C.ang),G=G3_GP.guard,RD=Math.PI/180;
  /* клинок идёт назад и вверх через плечо, потом вперёд-вниз в боевое положение — мимо тела */
  const fA=DA.x*cs+DA.z*sn,lA=DA.x*sn-DA.z*cs,uA=DA.y;let tA=Math.atan2(uA,fA);if(tA>0)tA-=2*Math.PI;const tC=Math.atan2(Math.sin(G.b[1]*RD),Math.cos(G.b[1]*RD)*Math.cos(G.b[0]*RD))-2*Math.PI,th=tA+(tC-tA)*ss,l=lA+(Math.cos(G.b[1]*RD)*Math.sin(G.b[0]*RD)-lA)*ss,h=Math.sqrt(Math.max(0,1-l*l)),D=loc(Math.cos(th)*h,l,Math.sin(th)*h).normalize();
  const SC=C.hsc||1,Vv=hp.clone().add(loc(R.via[0],R.via[1],R.via[2]).multiplyScalar(SC)),Cc=hp.clone().add(loc(G.p[0],G.p[1],G.p[2]).multiplyScalar(SC)),P=GA.clone().multiplyScalar((1-ss)*(1-ss)).addScaledVector(Vv,2*ss*(1-ss)).addScaledVector(Cc,ss*ss);
  if(C.dr0==null){ /* в миг взятия: насколько положение меча на спине повёрнуто вокруг своей оси относительно обычной постановки кисти — этот доворот потом плавно сходит */
    const r=new V().setFromMatrixPosition(C.rh.matrixWorld).sub(new V().setFromMatrixPosition(C.rf.matrixWorld)).normalize();r.y+=.15;r.addScaledVector(DA,-r.dot(DA)).normalize();const qT=new QN().setFromRotationMatrix(new M4().makeBasis(DA,r,DA.clone().cross(r))).multiply(new QN().setFromRotationMatrix(sw.ml).invert()),dq=QA.clone().multiply(qT.invert()),ang=2*Math.atan2(new V(dq.x,dq.y,dq.z).dot(DA),dq.w);C.dr0=ang>Math.PI?ang-2*Math.PI:ang<-Math.PI?ang+2*Math.PI:ang}
  return{D,P,dg:.6*(1-sm((s-.55)/.4)),rl:C.dr0*(1-sm(s/.55))}}
/* таблица клинка «Двуручного»: как g3ETab, но по его движению и с его мечом (длина уже в таблице) */
function g3ETabT(n){const C=g3.e,P=G3_TH[n],q=C.A['th_'+n],sv={},L=[];for(const k in C.A){sv[k]=C.A[k].a.time;C.A[k].a.setEffectiveWeight(k==='th_'+n?1:0)}
  const p0=C.root.position.clone(),r0=C.root.rotation.y,a0=C.ang,pv0=C.pv,pz0=C.pz,fz0=C.fz;C.fz=null;C.root.position.set(0,0,0);C.ang=0;C.root.rotation.y=Math.PI/2;
  for(let i=0;i<=48;i++){q.a.time=Math.min(q.d-.01,g3ThK(P.F,11+i/8)[1]);C.mx.update(0);C.pv={k:'T'};C.pz=g3THands;g3Flinch(C,0);C.root.updateMatrixWorld(true);const b=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),e=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld);L.push([b.x,b.y,b.z,e.x,e.y,e.z])}
  for(const k in C.A){C.A[k].a.time=sv[k];C.A[k].a.setEffectiveWeight(C.A[k].w)}C.root.position.copy(p0);C.root.rotation.y=r0;C.ang=a0;C.pv=pv0;C.pz=pz0;C.fz=fz0;C.mx.update(0);for(const b of C.fb||[])b.g3on=0;C.root.updateMatrixWorld(true);return L}
/* таблицы «Двуручного» для ядра (rig.kd.th): тело и три клинка — снимаются с первой фигуры противника, на время переведённой в его вид */
function g3RigT(){const C=g3.e;if(!C||!C.A.th_slash||!C.sw)return null;const E0={kind:'',cf:{bl:1}},bl=C3.PROBE.kinds.th.bl,tb=r=>({rows:r,x0:11,x1:17,step:.125,sub:.1,abs:1});C.ref=null;g3Kind(C,{kind:'th',cf:{bl}});
  try{return{eb:g3BodyTab('e'),slash:tb(g3ETabT('slash')),lunge:tb(g3ETabT('lunge')),vert:tb(g3ETabT('smash'))}}finally{g3Kind(C,E0);C.ref=null}}
/* таблица клинка Истлевшего: начало и остриё клинка в осях противника (он в нуле, смотрит вдоль +x) по кадрам удара 11…17 через 1/8 кадра — снято с той же модели и того же движения, что на экране */
function g3ETab(kd){const C=g3.e,lg=kd==='t',vt=kd==='v',key=vt?'V':lg?'L':'t'+VS.er;if(!C||!C.sw||!C.A.slash)return null;const K=g3.et||(g3.et={});if(K[key])return K[key];
  const LC=lg&&!!C.A.lunge,ls=lg&&!LC?g3LStride(C):null,sv={};for(const n in C.A){sv[n]=C.A[n].a.time;C.A[n].a.setEffectiveWeight(n===(vt?'vert':LC?'lunge':lg?ls.n:'slash')?1:0)}
  const p0=C.root.position.clone(),r0=C.root.rotation.y,a0=C.ang,pv0=C.pv,pz0=C.pz,fz0=C.fz,L=[];C.fz=null;C.root.position.set(0,0,0);C.ang=0;C.root.rotation.y=Math.PI/2;
  for(let i=0;i<=48;i++){const f=11+i/8;if(vt){C.A.vert.a.time=g3VCf(f);C.mx.update(0);C.pv={k:'v',ct:g3VCf(f)};C.pz=g3VWr}else if(LC){C.A.lunge.a.time=g3LF(f);C.mx.update(0);C.pv={k:'t',cz:0,fz:0,a:1,f};C.pz=g3LArm}else if(lg){C.A[ls.n].a.time=ls.t;C.mx.update(0);C.pv=g3LPv(f);C.pz=g3LPose}else{C.A.slash.a.time=f/24;C.mx.update(0);C.pv=g3EPv(f);C.pz=+VS.er?g3EPose:null}g3Flinch(C,0);C.root.updateMatrixWorld(true);
    const b=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld);L.push([b.x,b.y,b.z,q.x,q.y,q.z])}
  for(const n in C.A){C.A[n].a.time=sv[n];C.A[n].a.setEffectiveWeight(C.A[n].w)}C.root.position.copy(p0);C.root.rotation.y=r0;C.ang=a0;C.pv=pv0;C.pz=pz0;C.fz=fz0;C.mx.update(0);for(const b of C.fb||[])b.g3on=0;C.root.updateMatrixWorld(true);
  return K[key]=L}
/* таблица клинка героя: начало и остриё в осях героя (он в нуле, смотрит вдоль +x) по времени удара через 2,5 мс — снято с той же модели и того же движения, что на экране */
function g3HTab(){const C=g3.h;if(!C||!C.sw||!C.A||!C.A.slash)return null;const SL=VS.sl==='n'&&C.A.slash2?'slash2':'slash',ST=G3_ST[VS.st3]||G3_ST[417],c=ST[0],T=ST[1],key=SL+c+'_'+T,K=g3.ht||(g3.ht={});if(K[key])return K[key];
  const sv={};for(const n in C.A){sv[n]=C.A[n].a.time;C.A[n].a.setEffectiveWeight(n===SL?1:0)}
  const p0=C.root.position.clone(),r0=C.root.rotation.y,pz0=C.pz,fz0=C.fz,L=[];C.fz=null;C.pz=null;C.root.position.set(0,0,0);C.root.rotation.y=Math.PI/2;L.e0=c-G3_HW0;L.e1=c+G3_HW1;L.rm=0;let a0=9,a1=-9;
  for(let e=L.e0;e<=L.e1+.01;e+=G3_HDT){if(SL==='slash2')C.A.slash2.a.time=Math.min(C.A.slash2.d-.01,g3SwF(e,c,T)/12);else C.A.slash.a.time=(e<c?5+8*Math.pow(e/c,1.15):13+11*Math.pow((e-c)/(T-c),.8))/24;
    C.mx.update(0);g3Flinch(C,0);C.root.updateMatrixWorld(true);const b=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),q=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld);L.push([b.x,b.y,b.z,q.x,q.y,q.z]);
    const r=Math.hypot(q.x,q.z),a=Math.atan2(q.z,q.x);if(r>L.rm)L.rm=r;if(r>.7){a0=Math.min(a0,a);a1=Math.max(a1,a)}}
  L.ac=a0<a1?(a0+a1)/2:0;L.aw=a0<a1?(a1-a0)/2:G3_ARC*Math.PI/180;
  for(const n in C.A){C.A[n].a.time=sv[n];C.A[n].a.setEffectiveWeight(C.A[n].w)}C.root.position.copy(p0);C.root.rotation.y=r0;C.pz=pz0;C.fz=fz0;C.mx.update(0);for(const b of C.fb||[])b.g3on=0;C.root.updateMatrixWorld(true);
  return K[key]=L}
const G3_CSD=[.966,.259]; /* куда лежит длинная тень: вправо и чуть к камере */
function g3CsInit(C){const B=n=>C.root.getObjectByName('mixamorig'+n),T=g3.csT||(g3.csT=g3Tex(64,x=>{const g=x.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.6,'rgba(0,0,0,.9)');g.addColorStop(.84,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}));
  const cs=C.cs={f:[[B('LeftFoot'),B('LeftToeBase')],[B('RightFoot'),B('RightToeBase')]].filter(q=>q[0]),hip:B('Hips'),m:[],h0:null,a:new THREE.Vector3(),b:new THREE.Vector3()};
  for(let i=0;i<cs.f.length;i++){const m=new THREE.Mesh(g3.csG||(g3.csG=new THREE.PlaneGeometry(1,1)),new THREE.MeshBasicMaterial({map:T,transparent:true,depthWrite:false,opacity:.7}));m.rotation.x=-Math.PI/2;m.position.y=.024;m.renderOrder=1;m.visible=false;g3.sc.add(m);cs.m.push(m)}
  /* длинная тень вбок (вариант): мягкая полоса от ног вправо и чуть к камере — не прячется ни за самой фигурой, ни за соседом, поэтому по двум таким теням видно, кто ближе, кто дальше */
  const L=cs.L=new THREE.Mesh(g3.csG,new THREE.MeshBasicMaterial({map:T,transparent:true,depthWrite:false,opacity:.5}));L.rotation.x=-Math.PI/2;L.rotation.z=Math.atan2(-G3_CSD[1],G3_CSD[0]);L.position.y=.022;L.renderOrder=1;L.visible=false;g3.sc.add(L)}
function g3Cs(C){if(!C||!C.root)return;if(!C.cs)g3CsInit(C);const cs=C.cs,on=VS.cs!=='o'&&C.root.visible&&C.bl.visible!==false;for(const m of cs.m)m.visible=on;cs.L.visible=on&&VS.cs==='l';if(!on||!cs.f.length)return;
  const k=Math.min(1,C.bl.material.opacity/.55),P=[];let lo=9;C.root.updateMatrixWorld(true);
  for(const[a,t]of cs.f){a.getWorldPosition(cs.a);let tx=cs.a.x,tz=cs.a.z;if(t){t.getWorldPosition(cs.b);tx=cs.b.x;tz=cs.b.z}P.push([cs.a.x,cs.a.y,cs.a.z,tx,tz]);lo=Math.min(lo,cs.a.y)}
  if(cs.h0==null||lo<cs.h0)cs.h0=Math.max(.05,lo);
  for(let i=0;i<P.length;i++){const[ax,ay,az,tx,tz]=P[i],m=cs.m[i],f=Math.max(0,Math.min(1,1-(ay-cs.h0)/.3)),dx=tx-ax,dz=tz-az,s=1+.6*(1-f);
    m.position.set(ax+dx*.45,.024,az+dz*.45);if(Math.hypot(dx,dz)>.02)m.rotation.z=Math.atan2(-dz,dx);m.scale.set(.62*s,.4*s,1);m.material.opacity=k*(.3+.6*f)}
  if(cs.hip){cs.hip.getWorldPosition(cs.a);C.bl.position.x=cs.a.x;C.bl.position.z=cs.a.z}C.bl.material.opacity=k*.8;C.bl.scale.setScalar(1.1);
  if(cs.L.visible){let mx=0,mz=0;for(const q of P){mx+=q[0];mz+=q[2]}mx/=P.length;mz/=P.length;cs.L.position.x=mx+G3_CSD[0]*.5;cs.L.position.z=mz+G3_CSD[1]*.5;cs.L.scale.set(1.35,.52,1);cs.L.material.opacity=k*.8}}function g3Ctl(h){return .74} /* низ кадра занят полем ходьбы — бой идёт выше (доля высоты, как в п21) */
/* таблицы клинков для ядра: герой — по времени удара (100…217 мс через 2,5 мс), Истлевший — по кадрам движения 11…17 через 1/8 кадра (широкий удар и выпад) */
/* ---------- зоны тела: объёмы по костям. [кость-начало, кость-конец, радиус м, доля начала, доля конца]. Радиусы — по замеру моделей (body_measure.js): около трёх четвертей вершин кожи лежит внутри. Оружие, щит, кисти с оружием, рога шлема и лоскуты одежды телом не считаются ---------- */
const G3_BZ={
  h:[['Hips','Neck',.21],['Neck','HeadTop_End',.15,0,.55],['LeftShoulder','LeftArm',.13],['RightShoulder','RightArm',.13],['LeftArm','LeftForeArm',.11],['LeftForeArm','LeftHand',.085],['RightArm','RightForeArm',.11],['RightForeArm','RightHand',.085],['LeftUpLeg','LeftLeg',.16],['LeftLeg','LeftFoot',.14],['RightUpLeg','RightLeg',.16],['RightLeg','RightFoot',.14]],
  e:[['Hips','Neck',.135],['Neck','HeadTop_End',.16],['LeftShoulder','LeftArm',.11],['RightShoulder','RightArm',.11],['LeftArm','LeftForeArm',.1],['LeftForeArm','LeftHand',.05],['RightArm','RightForeArm',.1],['RightForeArm','RightHand',.05],['LeftUpLeg','LeftLeg',.12],['LeftLeg','LeftFoot',.09],['RightUpLeg','RightLeg',.12],['RightLeg','RightFoot',.09]]};
/* скелет для ядра: кости, нужные зонам, с их предками до таза; у каждой — номер родителя и смещение от него. Ядро по этим данным само считает, где кости (так же, как их ставит картинка) */
function g3Skel(C,kd){if(C.sk)return C.sk;const nm=n=>C.root.getObjectByName('mixamorig'+n),bones=[],idx=new Map(),add=b=>{if(idx.has(b))return idx.get(b);const hips=b.name==='mixamorigHips',pa=hips?-1:add(b.parent);idx.set(b,bones.length);bones.push({b,pa});return bones.length-1};
  const caps=[],r=[];C.bz=[];for(const[a,b,rad,ta,tb]of G3_BZ[kd]){const p=nm(a),q=nm(b);if(!p||!q)continue;caps.push([add(p),add(q),ta||0,tb==null?1:tb]);r.push(rad);C.bz.push({p,q,r:rad,ta:ta||0,tb:tb==null?1:tb})}
  const fsp=(C.sp||[]).map(b=>idx.get(b)).filter(v=>v!=null),fhd=C.hd&&idx.has(C.hd)?idx.get(C.hd):-1;
  return C.sk={bones,caps,r,core:2,fsp,fhd,par:bones.map(o=>o.pa),off:bones.map(o=>o.b.position.toArray().map(v=>Math.round(v*1e5)/1e5))}}
/* таблицы поз тела: боец в нуле, смотрит вдоль +x; для каждого движения — ряд поз (по времени состояния или по кругу движения). Снимаются с тех же моделей и теми же функциями, что рисуют кадр */
function g3BodyTab(kd){const C=kd==='h'?g3.h:g3.e,A=C.A,T=C3.T,sv={};for(const n in A)sv[n]=A[n].a.time;
  const p0=C.root.position.clone(),r0=C.root.rotation.y,a0=C.ang,pv0=C.pv,pz0=C.pz,fz0=C.fz,pst0=C.pst,t={};C.fz=null;C.root.position.set(0,0,0);C.ang=0;C.root.rotation.y=Math.PI/2;
  const SK=g3Skel(C,kd),hips=SK.bones[0].b,r5=v=>Math.round(v*1e5)/1e5;C.root.updateMatrixWorld(true);const M0=hips.parent.matrixWorld,rp=new THREE.Vector3(),rq=new THREE.Quaternion(),rs=new THREE.Vector3();M0.decompose(rp,rq,rs);
  const root={p:rp.toArray().map(r5),q:rq.toArray().map(r5),s:r5((rs.x+rs.y+rs.z)/3)};let chk=0;
  const shot=st=>{for(const n in A)A[n].a.setEffectiveWeight(n===st?1:0);C.mx.update(0);g3Flinch(C,0);const row=[hips.position.x,hips.position.y,hips.position.z];for(const o of SK.bones)row.push(o.b.quaternion.x,o.b.quaternion.y,o.b.quaternion.z,o.b.quaternion.w);
    if(chk++%7===0){C.root.updateMatrixWorld(true);const P=C3.fk({par:SK.par,off:SK.off,root},row),v=g3.v1;SK.bones.forEach((o,i)=>{o.b.getWorldPosition(v);g3.fkErr=Math.max(g3.fkErr||0,Math.hypot(v.x-P[i*3],v.y-P[i*3+1],v.z-P[i*3+2]))})} /* самопроверка: скелет ядра ставит кости туда же, куда картинка */
    return row.map(r5)};
  if(kd==='h'){const ST=G3_ST[VS.st3]||G3_ST[417],K=G3_K;C.pz=null;
    for(const[n,sp,min]of[['idle'],['stance'],['walk',G3_SP.walk*K,.5],['back',G3_SP.back*K,.4],['strafe',G3_SP.strafe*K,.4]]){const q=A[n],rows=[],N=Math.max(8,Math.ceil(q.d*30));for(let i=0;i<N;i++){q.a.time=q.d*i/N;rows.push(shot(n))}t[n]={rows,d:q.d,sp:sp||0,min:min||0}}
    {const rows=[];for(let i=0;i<=50;i++){A.slash2.a.time=Math.min(A.slash2.d-.01,g3SwF(ST[1]*i/50,ST[0],ST[1])/12);rows.push(shot('slash2'))}t.slash={rows}}
    {const rows=[];for(let i=0;i<=12;i++){A.hit.a.time=(1+10*i/12)/24;rows.push(shot('hit'))}t.hit={rows}}}
  else{const EW=G3_EW[VS.ew]||G3_EW[1],wn=A[EW[0]]?EW[0]:'walk',D=3*T.ent+T.otv,WD=T.wind[0]+T.wind[1]+T.wind[2],ls=g3LStride(C);
    const pose=(st,tm,k,ph)=>{const an=g3EAn(C,{st,t:tm,k,ent:[4,0]});A[an.sn||'stance'].a.time=an.lu?0:(ph||0);if(st==='walk')A[an.wn].a.time=ph||0;if(an.lu&&an.lu2&&an.ls)A[an.ls.n].a.time=an.ls.t;return shot(an.st)};C.pst='';
    for(const[n,st]of[['stance','idle'],['walk','walk']]){const q=A[C.th?(st==='walk'?C.gwn:C.gsn):st==='walk'?wn:'stance'],rows=[],N=Math.max(8,Math.ceil(q.d*30));for(let i=0;i<N;i++)rows.push(pose(st,0,'',q.d*i/N));t[n]={rows,d:q.d};if(st==='walk')t[n].rate=Math.max(.35,C.th?W_EV()/((G3_GSP[C.gwn]||1.2)*(/^th_/.test(C.gwn)?1:G3_K)):W_EV()/(EW[1]*G3_K))}
    const tab=(nm,st,kk,t0,t1)=>{const rows=[],N=Math.max(1,Math.ceil((t1-t0)/12));for(let i=0;i<=N;i++)rows.push(pose(st,t0+(t1-t0)*i/N,kk));t[nm]={rows}},zw=WD-C3.CFG.en.dashW-70;
    for(const[k,kk]of g3.vp||C.th?[['s',''],['l','t'],['v','v']]:[['s',''],['l','t']])for(const[st,dur]of[['ent',D],['otv',T.otv],['wind',WD],['k',T.k],['hit',T.hit],['miss',T.miss]]){
      if(kk==='t'&&st==='wind'){tab('lwind',st,kk,0,zw-.01);tab('lwind2',st,kk,zw,WD)}else if(kk==='t'&&st==='miss'){tab('lmiss',st,kk,0,399.99);tab('lmiss2',st,kk,400,T.miss)}else tab(k+st,st,kk,0,dur)} /* у выпада основа позы меняется скачком (стойка ↔ широкий шаг) — таблицы режутся по этим местам, чтобы не усреднять через скачок */
    {const rows=[];C.pst='hurt';for(let i=0;i<=7;i++)rows.push(pose('hurt',350*i/7,''));t.hurt={rows}}}
  for(const n in A){A[n].a.time=sv[n];A[n].a.setEffectiveWeight(A[n].w)}C.root.position.copy(p0);C.root.rotation.y=r0;C.ang=a0;C.pv=pv0;C.pz=pz0;C.fz=fz0;C.pst=pst0;C.mx.update(0);for(const b of C.fb||[])b.g3on=0;C.root.updateMatrixWorld(true);
  return{r:SK.r,caps:SK.caps,core:SK.core,fsp:SK.fsp,fhd:SK.fhd,par:SK.par,off:SK.off,root,t}}
const W_EV=()=>C3.CFG.en.v;
function g3Rig(){const h=g3HTab(),sl=g3ETab(''),lu=g3ETab('t'),R=g3Rig0(h,sl,lu);if(g3.vp)R.vert={rows:g3ETab('v'),x0:11,x1:17,step:.125,sub:.1};{const q=g3RigT();if(q)R.kd={th:q}}return R}
function g3Rig0(h,sl,lu){
  return{hb:g3BodyTab('h'),eb:g3BodyTab('e'),hero:{rows:h.map(r=>r.slice()),x0:h.e0,x1:h.e1,step:G3_HDT,sub:G3_HDT,rm:h.rm,ac:h.ac,aw:h.aw},slash:{rows:sl,x0:11,x1:17,step:.125,sub:.1},lunge:{rows:lu,x0:11,x1:17,step:.125,sub:.1}}}
/* герой: место, поворот, состояние и время удара — из ядра; здесь только смешивание движений и свет */
function g3Hero(dt,now,da){const C=g3.h,H=W.hero,A=C.A,sw=H.sw,v=H.v||0;let st=H.st,fade=H.fd; /* срок плавного перехода между движениями — из ядра */
  if(C.hn!==H.hitN){if(C.hn!==undefined&&H.hitN)C.fl=Math.max(C.fl,.7);C.hn=H.hitN}C.fz=H.fz;
  C.sw3=null; /* во время взмаха тело не «вздрагивает»: клинок на экране обязан идти там же, где его считает ядро; отклик на полученный удар — стоп-кадр, вспышка и дрожание кадра */
  if(st==='fall'){C.ft=Math.min(A.fall.d-.03,C.ft+da*1.2);A.fall.a.time=C.ft;fade=.1}
  else{C.ft=0;
    if(st==='slash'&&sw){st='slash2';const f=g3SwF(sw.e,sw.c,sw.T);A.slash2.a.time=Math.min(A.slash2.d-.01,f/12);C.sw3={t0:sw.t0,e:sw.e,c:sw.c,on:f>11.9&&f<15.3}}
    else if(st==='hit'){A.hit.a.time=(1+10*Math.min(1,(W.t-H.hitT)/330))/24}}
  C.st=st;C.sd=H.sd;C.ang=H.ang;
  for(const n of['idle','stance','walk','back','strafe']){const q=A[n];q.t=q.a.time=g3Mod(H.an[n],q.d)} /* время движений — из ядра */
  {const fk=.9+.07*Math.sin(now*.013)+.05*Math.sin(now*.031+1),sx=Math.sin(C.ang),cx=Math.cos(C.ang);
    C.lift=.13;if(C.key){C.key.value.w=G3_KEY;C.met.value=1}for(const m of C.mats)if(m.envMap)m.envMapIntensity=G3_ENV;C.bl.material.opacity=.82;C.bl.scale.setScalar(1.15);
    g3.hl.intensity=G3_HL*fk;g3.hl.position.set(H.x+sx*.35+cx*.25,1.9,H.y-cx*.35+sx*.25)}
  C.pz=null;if(st==='fall'){g3Mix(C,st,fade,da);C.mst=''}else g3MixC(C,st,H.bl.u,H.bl.n);g3Flash(C,da);g3Place(C,H.x,H.y);C.mx.update(0);g3Flinch(C,da);
}

/* ---------- подписи и отклик: события ядра → числа урона, причины промаха, звук, дрожание ---------- */
const FXL=[];let shake=0,ac=null;g3.log=[];
const n2=v=>v.toFixed(2).replace('.',',');
function snd(kind){const a=ac;if(!a||a.state!=='running')return;try{const t=a.currentTime;
  if(kind==='thock'){const g=a.createGain();g.gain.value=.5;g.connect(a.destination);const b=a.createBuffer(1,a.sampleRate*.06|0,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2.5);
    const n=a.createBufferSource(),f=a.createBiquadFilter(),gn=a.createGain();n.buffer=b;f.type='bandpass';f.frequency.value=850;f.Q.value=1.2;gn.gain.value=.55;n.connect(f);f.connect(gn);gn.connect(g);n.start(t);
    const o=a.createOscillator(),go=a.createGain();o.type='sine';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);go.gain.setValueAtTime(.7,t);go.gain.exponentialRampToValueAtTime(.001,t+.12);o.connect(go);go.connect(g);o.start(t);o.stop(t+.13)}
  else{const g=a.createGain();g.gain.setValueAtTime(.32,t);g.gain.exponentialRampToValueAtTime(.001,t+.13);g.connect(a.destination);const o=a.createOscillator();o.type='triangle';o.frequency.setValueAtTime(640,t);o.frequency.exponentialRampToValueAtTime(380,t+.1);o.connect(g);o.start(t);o.stop(t+.14);
    const b=a.createBuffer(1,a.sampleRate*.04|0,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,2);const n=a.createBufferSource(),f=a.createBiquadFilter();n.buffer=b;f.type='bandpass';f.frequency.value=2400;n.connect(f);f.connect(g);n.start(t)}}catch(e){}}
function onEvents(){for(const e of W.ev.splice(0)){g3.log.push(e);if(g3.log.length>300)g3.log.shift();const t0=W.rt;
  if(e.k==='hit'){FXL.push({k:'mtxt',id:e.id,t:'−'+e.v,col:'#fff',t0});snd('thock')}
  else if(e.k==='hhit'){const A=W.en.find(q=>q.id===e.id),H=W.hero,dx=A?A.x-H.x:0,dy=A?A.y-H.y:-1,dl=Math.hypot(dx,dy)||1;FXL.push({k:'htxt',t:'−'+e.v+(e.sh?tr(' щит'):e.op?tr(' открыт'):''),col:'#ff5a4f',dx:.3,t0,o:[dx/dl,dy/dl]},{k:'edge',t0});shake=Math.max(shake,.45);g3.shT=t0;try{navigator.vibrate&&navigator.vibrate(40)}catch(x){}g3.hhFx={id:e.id,sh:e.sh,v:e.v,op:e.op};if(e.sh)snd('shield')}
  else if(e.k!=='over'&&!g3.dbg){} /* причины промаха и отказа в ударе — только в отладке (#dbg) */
  else if(e.k==='why'||e.k==='miss'){for(let i=FXL.length;i--;)if(FXL[i].w)FXL.splice(i,1); /* одна подпись причины за раз */
    const t=e.k==='why'?{move:'на ходу удара нет',early:'оружие не готово',ref:'удар не начат'}[e.why]:e.why==='wall'?'мешает преграда':e.why==='arc'?'цель сбоку: '+Math.round(e.a*180/Math.PI)+'°':'клинок не достал: '+n2(Math.max(.01,e.gap))+' м';FXL.push({k:'htxt',t,col:'#bfe0ff',dx:.01,w:1,t0})}
  else if(e.k==='emiss')FXL.push({k:'mtxt',id:e.id,t:e.why==='wall'?'мимо: преграда':e.why==='arc'?'мимо: сбоку '+e.a+'°':'мимо: далеко '+n2(e.d)+' м',col:'#ffd9a0',up:.5,t0})
  else if(e.k==='over')g3.overAt=t0+(e.r==='won'?900:500)}}
function g3Hud(w,h,now){const dtH=Math.min(.1,Math.max(0,(now-(g3.hudT||now))/1000));g3.hudT=now;if(hudC.width!==Math.round(w*dpr)||hudC.height!==Math.round(h*dpr)){hudC.width=Math.round(w*dpr);hudC.height=Math.round(h*dpr)}ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const H=W.hero;
  const bar=(x,y,k,nm)=>{const bw=58,bh=6;ctx.fillStyle='rgba(8,6,10,.78)';ctx.fillRect(x-bw/2-1.5,y-1.5,bw+3,bh+3);ctx.fillStyle='#3a1414';ctx.fillRect(x-bw/2,y,bw,bh);ctx.fillStyle=k>.5?'#d8483a':k>.25?'#e0762c':'#f0b030';ctx.fillRect(x-bw/2,y,bw*Math.max(0,Math.min(1,k)),bh);
    if(nm){ctx.font='600 11px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='rgba(0,0,0,.8)';ctx.strokeText(nm,x,y-5);ctx.fillStyle='#e8e2d6';ctx.fillText(nm,x,y-5)}};
  const txt=(t,X,Y,p,sz,col)=>{ctx.save();ctx.globalAlpha=p>.65?Math.max(0,(1-p)/.35):1;ctx.font='800 '+sz+'px system-ui,sans-serif';ctx.textAlign='center';ctx.lineWidth=4;ctx.strokeStyle='rgba(0,0,0,.85)';ctx.strokeText(t,X,Y);ctx.fillStyle=col||'#fff';ctx.fillText(t,X,Y);ctx.restore()};
  for(const E of W.en)if(E.st!=='dead'){let[x,y]=g3P(E.x,E.y,2.28,w,h);
    if(g3.vp||g3.pk){const C=g3.es.find(c=>c.ref===E);if(C&&C.sw){let up=0;if(E.armed!==0){const sw=C.sw,b=g3.v1.copy(sw.base).applyMatrix4(sw.n.matrixWorld),d=g3.v2.copy(sw.tip).applyMatrix4(sw.n.matrixWorld).sub(b);
        for(let i=0;i<=6;i++){const q=-.3+1.36*i/6,[sx,sy]=g3P(b.x+d.x*q,b.z+d.z*q,b.y+d.y*q,w,h);if(Math.abs(sx-x)<50&&sy<y+12)up=Math.max(up,y-(sy-16))}}
      up=Math.min(up,110);const b0=C.bh||0;C.bh=up>b0?Math.min(up,b0+420*dtH):Math.max(up,b0-90*dtH);y-=C.bh}} /* полоска здоровья и подпись не лежат на оружии: если клинок или рукоять на экране заходят в их место, полоска уходит выше клинка и плавно возвращается. Мерка — по экрану, с любой стороны и для любого замаха */
    bar(x,y,E.hp/E.max,W.en.length>1&&!g3.pk?'':tr(E.name))}
  for(let i=FXL.length;i--;)if(now-FXL[i].t0>=1000)FXL.splice(i,1);
  for(const f of FXL){const p=(now-f.t0)/1000;
    if(f.k==='mtxt'){const E=W.en.find(q=>q.id===f.id);if(E)f.pos=[E.x,E.y];if(!f.pos)continue;const[x,y]=g3P(f.pos[0],f.pos[1],1.75,w,h);txt(f.t,x,y-(f.up||0)*26-p*36,p,19,f.col)}
    if(f.k==='htxt'&&f.o){const[x,y]=g3P(H.x-f.o[0]*.75,H.y-f.o[1]*.75,.2,w,h);txt(f.t,x,y+p*14,p,18,f.col)} /* урон по герою пишется со стороны, противоположной ударившему: надпись не закрывает ни противника, ни место удара */
    else if(f.k==='htxt'){const[x,y]=g3P(H.x,H.y,2.05,w,h);txt(f.t,x+(f.dx||.3)*52,y-p*34+(f.w?24:0),p,f.w?16:18,f.col)}
    if(f.k==='edge'&&p<.4){const a=.5*(1-p/.4),g=ctx.createRadialGradient(w/2,h/2,Math.min(w,h)*.35,w/2,h/2,Math.max(w,h)*.72);g.addColorStop(0,'rgba(200,20,10,0)');g.addColorStop(1,'rgba(200,20,10,'+a+')');ctx.fillStyle=g;ctx.fillRect(0,0,w,h)}}
  if(g3.dbgZ){const pm=Math.hypot(...((a,b)=>[b[0]-a[0],b[1]-a[1]])(g3P(H.x,H.y,1,w,h),g3P(H.x+1,H.y,1,w,h))),ln=(Z,col)=>{ctx.strokeStyle=col;ctx.lineCap='round';for(const z of Z){const a=g3P(z.ax,z.az,z.ay,w,h),b=g3P(z.bx,z.bz,z.by,w,h);ctx.lineWidth=Math.max(2,2*z.r*pm);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}};
    ln(C3.zones(W,H,true),'rgba(80,200,255,.38)');for(const E of W.en)if(E.st!=='dead')ln(C3.zones(W,E,false),'rgba(255,90,70,.38)')} /* отладка (адрес с #zones): зоны получения урона, как их считает ядро */
  /* верхняя полоса здоровья героя, готовность оружия на поле ходьбы, итог боя */
  {const k=Math.max(0,H.hp/H.max),s=Math.round(H.hp)+' / '+H.max;if(g3.hpS!==s){g3.hpS=s;document.getElementById('hpf').style.width=(k*100)+'%';document.getElementById('hpt').textContent=s}
   const left=H.cd-W.t,p=left>0?1-left/W.cfg.hero.cd:1,ps=''+Math.round(p*50);if(g3.cdS!==ps){g3.cdS=ps;pad.style.setProperty('--p',(p*100).toFixed(1)+'%')}
   const end=document.getElementById('end'),on=!!W.over&&now>=(g3.overAt||0);if(end.hidden===on){end.hidden=!on;end.className=W.over;end.firstElementChild.textContent=tr(W.over==='won'?'Победа':'Поражение')}}}

/* ---------- кадр ---------- */
let last=0;
/* ---------- диагностика производительности: адрес с #perf (владелец 2026-12-28: «отключаемый диагностический режим, который автоматически сохраняет показатели и позволяет скопировать результаты после боя»).
   Без добавки #perf ничего из этого не работает. Что пишется: длительность каждого кадра, время стадий (логика, подготовка показа, отрисовка, надписи), шаги логики, что происходило в кадре.
   Раз в 2 с один кадр рисуется с ожиданием видеочипа — так видно настоящую цену кадра для него в начале боя и после просадки.
   Через 3 с после боя — проба: кадр рисуется в нескольких вариантах (без теней, без огней, меньше точек, без фигур) — сколько стоит каждая часть картинки на этом телефоне. Варианты включаются только на время пробы и возвращаются обратно.
   Добавки для нагрузочных прогонов: #en=N — число противников (0–5), #long — бой не кончается (никто не гибнет), проба — на 45-й секунде */
const PF=/[#&]perf/.test(location.hash)?{busy:0,fl:new Float64Array(45),px:new Uint8Array(4),ih:0,dn:0,up:0}:null;
const PF_SL=21,PF_FL=['герой бьёт','кольцо готовности обновилось','враг атакует','надписи урона','след клинка','искры и вспышки','палец двигался','палец на экране','стоп-кадр','колонна прозрачнеет','есть живой враг','герой идёт','бой окончен','касание началось','касание отпущено'],PF_HB=[17.5,21,26,34,51];
function pfReset(){const P=PF;if(!P)return;Object.assign(P,{lt:0,t0:0,sec:[],cur:null,slow:[],n:0,iv:0,sl:0,pe:0,gap:0,pr:null,prOn:0,pg:0,rn:0,ih:0,dn:0,up:0,lgS:0,lgMx:0,ihS:0,cd:'',mxc:0,mxt:0,seg:[[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0]],st:[0,0,0,0],gl:0,skip:0,gp:[],run:0,runs:0,runMx:0,m0:null,fin:0});P.fl.fill(0);pfBtn()}
function pfFrame(ts,pa,pb,pc,pd,pe,nt,gp,lg){const P=PF,H=W.hero,ih=P.ih,dn=P.dn,up=P.up;P.ih=P.dn=P.up=0;if(P.fin)return;if(P.pr&&W.over&&W.rt>=(g3.overAt||0)+10000){P.fin=1;pfSave();return} /* через 10 с после боя запись останавливается — отчёт остаётся коротким */
  if(!P.lt){P.lt=ts;if(!P.t0)P.t0=ts;return}const iv=ts-P.lt,T=ts-P.t0;P.lt=ts;
  if(!P.m0){const M=g3.R.info.memory;let ob=0;g3.sc.traverse(()=>ob++);P.m0=[M.geometries,M.textures,ob]}
  if(gp>=0){P.gp.push([Math.round(T/1000),gp,W.over?1:0]);if(P.cur)P.cur.gp=gp;P.skip=2}if(P.skip){P.skip--;P.pe=0;return} /* кадр с ожиданием видеочипа и следующий за ним в счёт не идут */
  if(iv>1000||iv<=0){P.gap++;P.pe=0;return} /* страница была скрыта — не кадр */
  let f=0,atk=0,al=0,col=0;for(const E of W.en){if(E.st!=='dead')al++;const s=E.st;if(s==='ent'||s==='otv'||s==='wind'||s==='k'||s==='hit'||s==='miss')atk=1}if(g3.cols)for(const c of g3.cols)if(c.o<.985)col=1;
  if(H.sw)f|=1;if(g3.cdS!==P.cd)f|=2;P.cd=g3.cdS;if(atk)f|=4;if(FXL.length)f|=8;if(g3.tr.m&&g3.tr.m.visible)f|=16;if(g3.sp.length+g3.ch.length)f|=32;if(P.pe)f|=64;if(padP!==null)f|=128;if(W.stop>0)f|=256;if(col)f|=512;if(al)f|=1024;if(W.in.mx||W.in.my)f|=2048;if(W.over)f|=4096;if(dn)f|=8192;if(up)f|=16384;
  const sl=iv>PF_SL?1:0,sg=P.seg[W.over?2:T<15000?0:1];for(let i=0;i<15;i++)if(f>>i&1){P.fl[i*3]++;P.fl[i*3+1]+=iv;P.fl[i*3+2]+=sl}
  P.n++;P.iv+=iv;P.sl+=sl;sg[0]++;sg[1]+=iv;sg[2]+=sl;{let b=0;while(b<5&&iv>PF_HB[b])b++;sg[3+b]++}P.st[0]+=pb-pa;P.st[1]+=pc-pb;P.st[2]+=pd-pc;P.st[3]+=pe-pd;P.lgS+=lg;if(lg>P.lgMx)P.lgMx=lg;P.ihS+=ih;
  if(sl){P.run+=iv;P.rn=(P.rn||0)+1}else{if(P.rn>=3){P.runs++;if(P.run>P.runMx)P.runMx=P.run}P.run=0;P.rn=0} /* просадка — три и больше медленных кадра подряд */
  const I=g3.R.info.render;if(I.calls>P.mxc)P.mxc=I.calls;if(I.triangles>P.mxt)P.mxt=I.triangles;
  const s=Math.floor(T/1000);let c=P.cur;if(!c||c.s!==s){if(c&&P.sec.length<1500)P.sec.push(c);c=P.cur={s,n:0,iv:0,mx:0,sl:0,js:0,rn:0,tk:0,al:0,pe:0,f:0,gp:-1,lg:0,ih:0,hp:performance.memory?performance.memory.usedJSHeapSize:0}}
  c.n++;c.iv+=iv;if(iv>c.mx)c.mx=iv;c.sl+=sl;c.js+=pe-pa;c.rn+=pd-pc;c.tk+=nt;c.al=al;c.pe+=P.pe;c.f|=f;if(lg>c.lg)c.lg=lg;c.ih+=ih;
  if(sl){if(P.slow.length>=400)P.slow.splice(200,1);P.slow.push([Math.round(T),Math.round(iv),Math.round((pe-pa)*10)/10,nt,f,Math.round(lg),Math.round(ih*10)/10])}P.pe=0;
  if(!P.pr&&!P.busy&&g3.man==null&&(W.over?W.rt>=(g3.overAt||0)+3000:g3.long&&T>=45000))pfProbe()}
/* проба отрисовки: кадр и сразу чтение одной точки — чтение заставляет дождаться видеочипа, поэтому время — настоящая цена кадра для него */
function pfProbe(){const P=PF,R=g3.R,gl=R.getContext(),px=P.px,res=[],w=view.clientWidth,h=view.clientHeight;if(P.busy)return;P.busy=1;P.prOn=1;P.pg=R.info.programs?R.info.programs.length:0;pfBtn();let rt=null;
  const run=n=>{let s=0,mn=1e9;for(let i=0;i<n;i++){const a=performance.now();if(rt)R.setRenderTarget(rt);for(let k=0;k<8;k++)R.render(g3.sc,g3.cam);if(rt){R.readRenderTargetPixels(rt,0,0,1,1,px);R.setRenderTarget(null)}else gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);const d=(performance.now()-a)/8;s+=d;if(d<mn)mn=d}return[s/n,mn]}; /* восемь кадров подряд и одно ожидание — часы телефона идут шагом 1 мс, так точнее */
  const upd=()=>g3.sc.traverse(o=>{if(o.material)o.material.needsUpdate=true}),ch=v=>{g3.h.root.visible=v;for(let i=0;i<g3.es.length;i++)g3.es[i].root.visible=v&&!!W.en[i]},sm=R.shadowMap.enabled;
  const V=[['как есть',()=>{},()=>{}],['без теней',()=>{R.shadowMap.enabled=false;g3.moon.castShadow=false;upd()},()=>{R.shadowMap.enabled=sm;g3.moon.castShadow=sm;upd()}],
    ['без огней жаровен',()=>{for(const f of g3.fire)f.L.visible=false},()=>{for(const f of g3.fire)f.L.visible=true}],['точек экрана ×1',()=>{R.setPixelRatio(1);R.setSize(w,h,false)},()=>{g3.q='';g3Q()}],
    ['без сглаживания краёв (в текстуру)',()=>{rt=new THREE.WebGLRenderTarget(R.domElement.width,R.domElement.height)},()=>{rt.dispose();rt=null}],
    ['без фигур бойцов',()=>ch(false),()=>ch(true)],['пустая сцена',()=>{g3.sc.visible=false},()=>{g3.sc.visible=true}]];let i=0;
  const step=()=>{if(i>=V.length){try{run(1)}catch(e){}P.pr=res;P.busy=0;P.prOn=0;P.lt=0;pfSave();pfBtn();return}const v=V[i++];try{v[1]();run(1);const r=run(4);res.push([v[0],r[0],r[1]]);v[2]()}catch(e){res.push([v[0],-1,-1]);try{v[2]()}catch(x){}}setTimeout(step,30)};setTimeout(step,30)}
function pfReport(){const P=PF,n1=v=>(Math.round(v*10)/10).toString().replace('.',','),R=g3.R,L=[],sec=P.cur?P.sec.concat([P.cur]):P.sec,N=P.n||1;let gpu='';try{const gl=R.getContext(),x=gl.getExtension('WEBGL_debug_renderer_info');gpu=x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):''}catch(e){}
  const cv=R.domElement,pc=(a,b)=>b?Math.round(a/b*100):0,sg=(t,q)=>t+': '+(q[0]?n1(1000*q[0]/q[1])+' к/с, медленных '+pc(q[2],q[0])+'%, кадров '+q[0]+' ['+q.slice(3).join(' ')+']':'—');
  L.push('ядро '+CORE_BUILD+' · замеры · '+new Date().toISOString().slice(0,19)+'Z'+(g3.long?' · долгий прогон':'')+' · '+(W.over==='won'?'победа':W.over==='lost'?'поражение':'бой идёт'));
  L.push('экран '+view.clientWidth+'×'+view.clientHeight+' · точек на точку '+(devicePixelRatio||1)+' · холст '+cv.width+'×'+cv.height+' · врагов '+W.en.length+' · '+(gpu||'видеочип не назван'));L.push(navigator.userAgent.replace(/Mozilla\/5\.0 |\(KHTML, like Gecko\) /g,'').slice(0,110));
  L.push('кадров '+P.n+' за '+n1(P.iv/1000)+' с · в среднем '+n1(P.iv/N)+' мс ('+n1(1000*N/(P.iv||1))+' к/с) · медленных (дольше '+PF_SL+' мс) '+pc(P.sl,N)+'% · просадок (3+ медленных подряд) '+(P.runs+(P.rn>=3?1:0))+', самая долгая '+Math.round(Math.max(P.runMx,P.rn>=3?P.run:0))+' мс · пропусков страницы '+P.gap);
  L.push('по отрезкам; в скобках — сколько кадров длилось до 17,5 / 21 / 26 / 34 / 51 / дольше мс');L.push(' '+sg('первые 15 с',P.seg[0]));L.push(' '+sg('бой после 15 с',P.seg[1]));L.push(' '+sg('после боя',P.seg[2]));
  L.push('стадии, мс на кадр: логика '+n1(P.st[0]/N)+' · подготовка показа '+n1(P.st[1]/N)+' · отрисовка (команды) '+n1(P.st[2]/N)+' · надписи '+n1(P.st[3]/N)+' · всего '+n1((P.st[0]+P.st[1]+P.st[2]+P.st[3])/N)+' · обработка касаний '+n1(P.ihS/N)+' · опоздание начала кадра: в среднем '+n1(P.lgS/N)+', наибольшее '+Math.round(P.lgMx));
  let ob=0;g3.sc.traverse(()=>ob++);const M=R.info.memory,m0=P.m0||[0,0,0];L.push('сцена: вызовов отрисовки до '+P.mxc+' · треугольников до '+P.mxt+' · программ '+(P.pg||(R.info.programs?R.info.programs.length:0))+' · геометрий '+m0[0]+'→'+M.geometries+' · текстур '+m0[1]+'→'+M.textures+' · объектов '+m0[2]+'→'+ob+' · качество '+VS.q3);
  const big=sec.length>150;if(!big)L.push('кадр с ожиданием видеочипа, мс (секунда:мс; после боя — со звёздочкой): '+(P.gp.map(q=>q[0]+':'+n1(q[1])+(q[2]?'*':'')).join(' ')||'—'));
  if(sec.length>=120){const cut=(a,b)=>{let n=0,iv=0,sl=0,g=0,gn=0;for(const c of sec)if(c.s>=a&&c.s<b){n+=c.n;iv+=c.iv;sl+=c.sl;if(c.gp>=0){g+=c.gp;gn++}}return iv?n1(1000*n/iv)+' к/с, медленных '+pc(sl,n)+'%, видеочип '+(gn?n1(g/gn):'—')+' мс':'—'},e=sec[sec.length-1].s;L.push('начало против конца: первая минута — '+cut(0,60)+' | последняя минута — '+cut(e-60,e+1))}
  L.push('признаки — с признаком: кадров, мс, медленных % | без него: мс, медленных %');
  for(let i=0;i<15;i++){const a=P.fl[i*3],b=P.fl[i*3+1],c=P.fl[i*3+2],o=P.n-a;L.push(' '+PF_FL[i]+': '+a+', '+(a?n1(b/a):'—')+', '+pc(c,a)+'% | '+(o?n1((P.iv-b)/o):'—')+', '+pc(P.sl-c,o)+'%')}
  L.push('проба отрисовки ('+(g3.long?'на 45-й секунде':'после боя')+'), мс на кадр (в среднем / наименьшее):'+(P.pr?'':' не проводилась'));if(P.pr)for(const r of P.pr)L.push(' '+r[0]+': '+n1(r[1])+' / '+n1(r[2]));
  L.push('по секундам: с · кадров · наибольший мс · медленных · всего мс на кадр · из них отрисовка · шагов логики · врагов · движений пальца · признаки · наибольшее опоздание начала кадра мс · обработка касаний мс за секунду');
  if(big){L.pop();L.push('по 30 секунд: с · к/с · медленных % · наибольший кадр мс · всего мс на кадр · кадр с ожиданием видеочипа мс');const B=[];for(const c of sec){const b=B[Math.floor(c.s/30)]||(B[Math.floor(c.s/30)]={n:0,iv:0,sl:0,mx:0,js:0,g:0,gn:0});b.n+=c.n;b.iv+=c.iv;b.sl+=c.sl;b.js+=c.js;if(c.mx>b.mx)b.mx=c.mx;if(c.gp>=0){b.g+=c.gp;b.gn++}}
    B.forEach((b,i)=>{if(b&&b.n)L.push(i*30+' '+n1(1000*b.n/b.iv)+' '+pc(b.sl,b.n)+' '+Math.round(b.mx)+' '+n1(b.js/b.n)+' '+(b.gn?n1(b.g/b.gn):'—'))})}
  else for(const c of sec)if(c.n)L.push(c.s+' '+c.n+' '+Math.round(c.mx)+' '+c.sl+' '+n1(c.js/c.n)+' '+n1(c.rn/c.n)+' '+c.tk+' '+c.al+' '+c.pe+' '+c.f.toString(16)+' '+Math.round(c.lg)+' '+n1(c.ih)+(c.hp?' '+n1(c.hp/1048576):''));
  L.push('медленные кадры: мс от начала · длительность · всего мс · шагов логики · признаки · опоздание начала кадра · обработка касаний'+(P.sl>60?' (первые 30 и последние 30 из '+P.sl+')':''));for(const q of P.slow.length>60?P.slow.slice(0,30).concat(P.slow.slice(-30)):P.slow)L.push(q[0]+' '+q[1]+' '+n1(q[2])+' '+q[3]+' '+q[4].toString(16)+' '+q[5]+' '+n1(q[6]));
  return L.join('\n')}
function pfSave(){try{localStorage.setItem('c3perf',pfReport())}catch(e){}}
function pfCopy(b){let t='';try{t=PF.n>60?pfReport():localStorage.getItem('c3perf')||pfReport()}catch(e){t=pfReport()}try{localStorage.setItem('c3perf',t)}catch(e){}
  const ok=()=>{b.textContent='Скопировано';setTimeout(pfBtn,1500)},no=()=>{let a=document.getElementById('pft');if(!a){a=document.createElement('textarea');a.id='pft';a.readOnly=true;a.style.cssText='position:fixed;left:4%;top:12%;width:92%;height:60%;z-index:9;font:11px/1.25 monospace;background:#0b0807;color:#e8e2d6;border:1px solid #c9a46a;border-radius:8px;padding:8px;-webkit-user-select:text;user-select:text';a.addEventListener('blur',()=>a.remove());document.body.appendChild(a)}a.value=t;a.focus();a.select()};
  try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}}
function pfBtn(){const P=PF;if(!P)return;let a=document.getElementById('pfa'),b=document.getElementById('pfb');
  if(!a){a=document.createElement('a');a.id='pfa';a.href='#';document.getElementById('top').appendChild(a);b=document.createElement('button');b.id='pfb';document.getElementById('end').appendChild(b);
    const go=e=>{e.preventDefault();e.stopPropagation();if(!P.busy)pfCopy(e.currentTarget)};a.addEventListener('click',go);b.addEventListener('click',go)}
  a.textContent=P.prOn?'проба…':'замеры';b.textContent=P.prOn?'Проба отрисовки…':'Скопировать замеры'}
function frame(ts){const man=g3.man!=null;let raw=man?g3.man:Math.min(250,ts-last||0);last=ts;if(g3.slw&&!man)raw*=.3; /* #slow — замедленный показ (в 3,3 раза), только чтобы рассмотреть движение */const w=view.clientWidth,h=view.clientHeight;if(!W||!w||PF&&PF.busy){if(!man)requestAnimationFrame(frame);return} /* пока идёт проба отрисовки, бой стоит */
  if(g3.only)for(const E of W.en)if(E.kind==='th'&&E.st!=='dead'){const o=g3.only,ak=['ent','otv','wind','k','hit','miss'].includes(E.st); /* #only=s|t|v — показ для приёмки: «Двуручный» бьёт только одним видом удара (s — широкий, t — выпад, v — сверху). Правила боя те же, меняется лишь выбор удара */
    if(!E.cfO)E.cfO=E.cf;if(E.cf===E.cfO)E.cf=Object.assign({},E.cfO,o==='v'?{vert:1,vstill:99,vsec:180}:{vert:0},o==='t'?{lone:0,lnorep:0,lungeCd:0,lside:0}:{});
    if(o==='t'){if(!ak){E.fl=1;E.lc=0}}else{E.lc=W.t+1e6;E.fl=0;if(o==='v')E.vm=0}}
  if(g3.lws)for(const E of W.en){if(E.st==='wind')E.lwl=E.k==='t'?1:0;if(E.st!=='dead'&&!E.lwl)E.fl=1} /* #lwshow — показ: противник чередует широкий удар и выпад (выпад — при первой возможности после широкого удара), чтобы подготовку можно было рассмотреть, не отступая */
  const pa=PF?performance.now():0,t0=W.t,nt=C3.advance(W,raw);const da=(W.t-t0)/1000,dt=Math.min(.05,raw/1000),now=W.rt;onEvents();const pb=PF?performance.now():0;
  const sk=shake&&now-g3.shT<160?shake*(1-(now-g3.shT)/160):0;if(!sk)shake=0;
  try{dpr=Math.min(devicePixelRatio||1,2);g3Q();g3Mood();g3Hero(dt,now,da);
    for(let i=0;i<g3.es.length;i++){const C=g3.es[i],E=W.en[i];if(E)g3Enemy(C,E,now,da);else C.root.visible=C.bl.visible=false;g3Cs(C)}
    g3Cs(g3.h);g3Blade(da,now);for(let i=0;i<g3.es.length;i++){const C=g3.es[i],E=W.en[i];if(E)g3ETrail(C,E,da);else if(C.tr)C.tr.m.visible=false;g3Stun(C,!!E&&E.st!=='dead'&&(E.stun>0||g3.fxs),now)}g3Stun(g3.h,W.hero.hp>0&&(W.hero.stun>0||g3.fxs),now);g3HeroHit();if(g3.warm){if(g3.warm===3)g3Warm();g3.warm--;const m=g3.tr.m;if(m&&!m.visible){g3.tr.ca.fill(0,0,16);m.geometry.attributes.color.needsUpdate=true;m.geometry.setDrawRange(0,6);m.visible=true}}g3Fx(dt,now,da);g3Cam(w,h,dt,sk);g3Cols(dt);const pc=PF?performance.now():0;g3.R.render(g3.sc,g3.cam);let gp=-1;if(PF&&!man&&ts-PF.gl>=2000){PF.gl=ts;const gl=g3.R.getContext();gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,PF.px);gp=performance.now()-pc}
    const pd=PF?performance.now():0;g3Hud(w,h,now);if(PF)pfFrame(man?pd:ts,pa,pb,pc,pd,performance.now(),nt,gp,man?0:Math.max(0,pa-ts))}catch(e){console.error(e);g3.err='сбой показа: '+(e&&e.message||e);g3Note();return}
  {const t=performance.now();g3.fn++;if(t-g3.ft>=1000){g3.fps=Math.round(g3.fn*1000/(t-g3.ft));g3.fn=0;g3.ft=t;g3Note()}}
  if(!man)requestAnimationFrame(frame)}
/* новый бой: мгновенно, с теми же правилами. n — сколько противников (со второго — заход В) */
/* комната. Большая (13×15,8 м, четыре колонны; герой входит с юга, противники у северной стены, до них ~10 м) — в игре; прежняя (9×11 м, две колонны, бой сразу) — в прогонах (#test) и по добавке #room=0. #big — большая и в прогоне */
const G3_BIG=/[#&]big(?![a-z])/.test(location.hash)||!/[#&]test(?![a-z])/.test(location.hash)&&!/[#&]room=0/.test(location.hash);
const G3_RM=G3_BIG?{x0:4,x1:17,y0:5.2,y1:21,cols:[[7.5,9.5],[13.5,9.5],[7.5,14.6],[13.5,14.6]],hero:{x:10.5,y:18.8},sp:[[{x:10.5,y:8.3}],[{x:9,y:8},{x:12.3,y:8.9}]]}:{x0:6,x1:15,y0:6,y1:17,cols:[[8.5,11.5],[12.5,11.5]],hero:null,sp:null};
G3_RM.rects=[[-60,-60,G3_RM.x0,60],[G3_RM.x1,-60,60,60],[-60,-60,60,G3_RM.y0],[-60,G3_RM.y1,60,60]].concat(G3_RM.cols.map(q=>[q[0]-.5,q[1]-.5,q[0]+.5,q[1]+.5]));G3_RM.cz=(G3_RM.y0+G3_RM.y1)/2;
/* большая комната собирается из тех же частей модели: стены раздвигаются и добавляются звенья, жаровни уходят в углы, колонн становится четыре; пол — тот же рисунок, по краям продолжен зеркально (камни того же размера) */
function g3RoomBig(S){const R=G3_RM,N={};S.traverse(o=>{if(o.name)N[o.name]=o});const X=R.x1-10.5,z0=R.y0-17,z1=R.y1-17,H=z1-z0,Wd=2*X;
  const f=N.floor;if(f&&f.isMesh){const p=f.geometry.attributes.position,u=f.geometry.attributes.uv;let iN=0;for(let i=1;i<p.count;i++)if(p.getZ(i)<p.getZ(iN))iN=i;const vN=u.getY(iN);
    f.scale.set(Wd/9,1,H/11);f.position.set(0,f.position.y,z1);const m=f.material;for(const k of['map','normalMap','roughnessMap','metalnessMap','aoMap']){const t=m[k];if(!t)continue;t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.repeat.set(Wd/9,H/11);t.offset.set(-(X-4.5)/9,vN<.5?(z0+11)/11:-z1/11);t.needsUpdate=true}}
  const n=4,L=H/n,put=(o,x,z,len)=>{o.position.x=x;o.position.z=z;o.scale.x=len/1.903};
  for(const s of['E','W']){const a=[N['wall'+s+'0'],N['wall'+s+'1'],N['wall'+s+'2']];if(!a[0])continue;const c=a[0].clone();a[0].parent.add(c);a.push(c);a.forEach((o,i)=>put(o,(s==='E'?1:-1)*(X+.35),z0+L*(i+.5),L))}
  if(N.wallN1)put(N.wallN1,-(2+(X-2)/2),z0-.35,X-2);if(N.wallN2)put(N.wallN2,2+(X-2)/2,z0-.35,X-2);if(N.arch)N.arch.position.z=z0-.357;
  [[-1,1],[1,1],[-1,0],[1,0]].forEach((q,i)=>{const o=N['brazier'+i];if(o){o.position.x=q[0]*(X-.3);o.position.z=q[1]?z1-.3:z0+.3}});
  R.cols.forEach((q,i)=>{let o=N['column'+i];if(!o&&N.column0){o=N.column0.clone();o.name='column'+i;N.column0.parent.add(o)}if(o){o.position.x=q[0]-10.5;o.position.z=q[1]-17}})}
const SPAWN=G3_RM.sp||[[{x:10.5,y:8.5}],[{x:9.2,y:8.5},{x:11.8,y:8.5}]],SPAWN_T=[[9.2,8.5],[11.8,8.5],[10.5,7.3],[8.1,7.3],[12.9,7.3]]; /* SPAWN_T — только для нагрузочных прогонов (#en=N): 0, 3–5 противников */
function fight(n){n=n!=null?n:g3.nEn!=null?g3.nEn:1;g3.nEn=n;const mk=()=>{W=C3.create({rig:g3.rig,rects:G3_RM.rects,hero:G3_RM.hero,enemies:(SPAWN[n-1]||SPAWN_T.slice(0,n).map(q=>({x:q[0],y:q[1]}))).map((q,i)=>g3.pk&&g3.pk[i]?Object.assign({},q,{kind:g3.pk[i]}):q),cfg:g3.cfg});pfReset();FXL.length=0;shake=0;g3.overAt=0;g3.hpS=g3.cdS='';g3.snap=1;g3.hitNow=null;const C=g3.h;C.hn=undefined;C.fz=null;C.ft=0;for(const k in C.A)C.A[k].w=0;C.A.idle.w=1;C.mst='';for(const q of g3.es){q.ref=null;q.bld=0;if(q.blU)q.blU.value=0}if(g3.stn)for(const q of g3.stn)q.m.visible=false;document.getElementById('end').hidden=true};
  if(g3.es.length<n)return g3AddEnemy().then(()=>fight(n));mk()}

/* ---------- управление: поле ходьбы. Повёл палец — герой идёт; коснулся и отпустил быстрее 0,3 с, не сдвинув героя, — удар ---------- */
const PAD_R=30,PAD_DZ=7,FP_TAP=300;let padP=null,tp=null;const keys={};
/* поле ходьбы. Замеры 2026-12-28 на iPhone владельца: каждое начало касания стоит одного пропущенного кадра (33 мс). Проверено шесть вариантов — сдвиг поля без пересчёта раскладки, касания без запрета по умолчанию, без пробуждения звука, без захвата касания, «голое» касание (на странице ничего не меняется): пропуск остаётся в 100 % случаев. Причина вне кода страницы (телефон или браузер); опыты убраны. Вернуться при упаковке игры в приложение */
function padSet(e){const r=pad.getBoundingClientRect(),dx=e.clientX-(r.left+r.right)/2,dy=e.clientY-(r.top+r.bottom)/2,l=Math.hypot(dx,dy),kn=pad.firstElementChild;
  if(l<PAD_DZ){W.in.mx=W.in.my=0}else{const k=Math.min(1,.35+(l-PAD_DZ)/(PAD_R-PAD_DZ)*.65)/l;W.in.mx=dx*k;W.in.my=dy*k;if(tp)tp.mv=1}
  const c=Math.min(1,22/(l||1));kn.style.transform='translate('+Math.round(dx*c)+'px,'+Math.round(dy*c)+'px)'}
/* поле «плавающее», как в п21: где палец коснулся (на самом поле или рядом с ним, до 105 px от его места), туда поле и встаёт — касание всегда приходится в его середину, поэтому короткое касание — удар, а не шаг. Отпустил — поле возвращается на место */
const PAD_ZONE=105;
function padHome(){pad.style.right=pad.style.bottom=''}
function padUp(e){if(e.pointerId!==padP)return;const pt=PF?performance.now():0;if(PF)PF.up++;padP=null;const t=tp;tp=null;if(W){W.in.mx=W.in.my=0}pad.firstElementChild.style.transform='';padHome();sndOn();if(W&&e.type==='pointerup'&&t&&!t.mv&&e.timeStamp-t.t<=FP_TAP)C3.press(W);if(PF)PF.ih+=performance.now()-pt}
function sndOn(){if(!ac){try{ac=new(window.AudioContext||window.webkitAudioContext)()}catch(x){}}if(ac&&ac.state==='suspended')ac.resume()}
view.addEventListener('pointerdown',e=>{if(!W||padP!==null||e.target.closest('#end'))return;const pt=PF?performance.now():0;if(PF)PF.dn++;const v=view.getBoundingClientRect(),r=pad.getBoundingClientRect();
  if(Math.hypot(e.clientX-(r.left+r.right)/2,e.clientY-(r.top+r.bottom)/2)>PAD_ZONE)return;e.preventDefault();sndOn();padP=e.pointerId;try{view.setPointerCapture(e.pointerId)}catch(x){}
  const x=Math.max(v.left+46,Math.min(v.right-46,e.clientX)),y=Math.max(v.top+46,Math.min(v.bottom-46,e.clientY));pad.style.right=Math.round(v.right-x-46)+'px';pad.style.bottom=Math.round(v.bottom-y-46)+'px';
  tp={t:e.timeStamp,mv:0};padSet(e);if(PF)PF.ih+=performance.now()-pt});
view.addEventListener('pointermove',e=>{const pt=PF?performance.now():0;if(W&&e.pointerId===padP)padSet(e);if(PF){PF.pe++;PF.ih+=performance.now()-pt}});view.addEventListener('pointerup',padUp);view.addEventListener('pointercancel',padUp);
/* телефон не должен приближать и двигать страницу: двойное касание, щипок, прокрутка */
view.addEventListener('touchstart',e=>{if(!e.target.closest('#end')&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
{let lt=0;document.addEventListener('touchend',e=>{const n=performance.now();if(n-lt<350&&!e.target.closest('#end button')&&e.cancelable)e.preventDefault();lt=n},{passive:false})} /* второе касание подряд вне игрового поля (верхняя полоса) — тоже без приближения */
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
/* клавиатура — для проверки на компьютере: стрелки или WASD — ход, пробел — удар */
const KEYD={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
function keySet(){let x=0,y=0;for(const k in keys){x+=KEYD[k][0];y+=KEYD[k][1]}const l=Math.hypot(x,y)||1;if(W){W.in.mx=x/l;W.in.my=y/l}}
addEventListener('keydown',e=>{if(KEYD[e.code]){keys[e.code]=1;keySet();e.preventDefault()}else if(e.code==='Space'&&W&&!e.repeat){C3.press(W);e.preventDefault()}});addEventListener('keyup',e=>{if(KEYD[e.code]){delete keys[e.code];keySet()}});
document.querySelector('#end button').addEventListener('click',()=>fight());
document.addEventListener('contextmenu',e=>e.preventDefault());
/* страница сама проверяет, не вышла ли сборка новее (телефон держит старую страницу в памяти): при расхождении — перезагрузка мимо памяти */
setTimeout(()=>{try{if(/[?&]b=/.test(location.search)&&sessionStorage.getItem('c3rl')===location.search)return;fetch('3d-core.ver?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(t=>{t=t.trim();if(t&&t.length<12&&t!==CORE_BUILD){const q='?b='+encodeURIComponent(t);sessionStorage.setItem('c3rl',q);location.replace(location.pathname+q+location.hash)}}).catch(()=>{})}catch(e){}},50);
/* вход. С «#test» в адресе кадры идут по команде проверки (step), а не сами */
g3.onReady=()=>{g3.warm=3;const en=/[#&]en=(\d)/.exec(location.hash);fight(g3.pk?g3.pk.length:en?Math.min(5,+en[1]):/[#&]two/.test(location.hash)?2:1);if(/[#&]test/.test(location.hash))g3.man=0;else requestAnimationFrame(frame)};
window.__c3={C3,g3,PF,get W(){return W},fight,press:()=>C3.press(W),step:ms=>{g3.man=ms;frame(0)}};
g3.dbgZ=/[#&]zones/.test(location.hash);g3.only=(/[#&]only=([stv])/.exec(location.hash)||[])[1]||'';g3.peace=/[#&]peace/.test(location.hash);g3.zn=/[#&]post/.test(location.hash)?'столб':/[#&]core/.test(location.hash)?'враг — всё тело, герой — корпус и голова':'всё тело';g3.cfg=g3.zn==='столб'?{zone:'post',block:'p21'}:g3.zn==='всё тело'?{}:{zoneHero:'core'};g3.solo=/[#&]solo/.test(location.hash);if(g3.solo)g3.cfg.grp={on:false}; /* #solo — противники каждый сам по себе, как в «я4» */
g3.dbg=/[#&]dbg/.test(location.hash);{const m=/[#&]x=(0[123]{0,3})(?![0-9])/.exec(location.hash);if(m){g3.xp=m[1];C3.exp(g3.cfg,g3.xp)}} /* #x=0 — для сравнения: бой по прежним правилам, без трёх правил «я22» (C3.EXP); #x=01, #x=02, #x=03 — прежние плюс одно из них */g3.fxs=/[#&]fx=stun/.test(location.hash);{const m=/[#&]p=([12]{1,2})(?![0-9])/.exec(location.hash);if(m){g3.pk=m[1].split('').map(c=>c==='2'?'th':'');g3.cfg.en=Object.assign({},g3.cfg.en,C3.PROBE.en);g3.cfg.kinds=C3.PROBE.kinds}}
{const m=/[#&]v=([12]{1,2})(?![0-9])/.exec(location.hash);if(m){g3.vp=1;g3.pk=m[1].split('').map(c=>c==='2'?'th':'');g3.cfg.en=Object.assign({},g3.cfg.en,C3.PROBE_V.en);g3.cfg.kinds=C3.PROBE_V.kinds}}if(g3.peace)g3.cfg.en=Object.assign({},g3.cfg.en,{peace:1});if(G3_BIG&&!/[#&]calm=0/.test(location.hash)){g3.cfg.calm={r:4.4,near:1.8,call:4.5,roam:1.6,v:.45,rest:[900,2600]};if(G3_GW.v==='b'&&g3.cfg.kinds&&g3.cfg.kinds.th)g3.cfg.kinds=Object.assign({},g3.cfg.kinds,{th:Object.assign({},g3.cfg.kinds.th,{draw:G3_DR.T})})} /* «воин» в патруле носит меч за спиной и достаёт его, заметив героя */ /* в большой комнате противники до обнаружения стоят и бродят (см. C3 calm); #calm=0 — бой сразу */ /* #peace — показ: противники подходят и стоят, не бьют (смотреть походку и стойку) */ /* #v= — проба вертикального удара обычного Истлевшего: 1 — один, 11 — два, 12 — обычный и «двуручный» (у него вертикального нет) */ /* #p= — проба двух видов противников: 1 — обычный с новыми правилами выпада, 2 — «двуручный»; две цифры — пара */g3.lws=/[#&]lwshow/.test(location.hash);g3.lpa=/[#&]lp=a/.test(location.hash);if(g3.lpa)g3.cfg.en=Object.assign({},g3.cfg.en,{lhold:120}); /* #lp=a — прежний срок подготовки выпада 0,47 с, для сравнения (по умолчанию 0,65 с) */g3.slw=/[#&]slow/.test(location.hash);window.addEventListener('hashchange',()=>location.reload()); /* добавки к адресу читаются при загрузке: при переходе по ссылке, где отличается только добавка, телефон страницу сам не перезагружает */g3.long=/[#&]long/.test(location.hash);if(g3.long){g3.cfg.immortalHero=true;g3.cfg.immortalEnemy=true} /* #long — долгий прогон для замеров: никто не гибнет */ /* #dbg — отладочные подписи: причины промаха и отказа в ударе. Без добавки на поле только урон */ /* сравнение зон — по адресу: без добавки — всё тело у обоих; #core — у героя только корпус и голова; #post — столб, как в п21 */
if(PF){const wl=()=>{try{if(navigator.wakeLock)navigator.wakeLock.request('screen').catch(()=>{})}catch(e){}};wl();document.addEventListener('visibilitychange',()=>{if(!document.hidden)wl()})} /* в режиме замеров экран не гаснет: долгий прогон можно оставить без касаний */
g3Start();
