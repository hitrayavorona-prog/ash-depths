// (с «я31») замер: поворот меча вокруг своей оси и скрут кистей/предплечий Двуручного по состояниям боя и покадрово за одну атаку. node th_twist.js "<добавка>" [шаг печати]
const {chromium}=require('playwright');(async()=>{const h=process.argv[2]||'v=2&only=t',pr=+(process.argv[3]||3);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage();const er=[];p.on('pageerror',e=>er.push(String(e).slice(0,200)));await p.goto('http://localhost:8377/3d-core.html#test&'+h);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
console.log(await p.evaluate(pr=>{const c=__c3,g=c.g3,W=c.W,C=g.es[0],E=W.en[0],V=THREE.Vector3,Q=THREE.Quaternion,M=THREE.Matrix4;g.R.render=()=>{};W.cfg.immortalHero=true;W.cfg.immortalEnemy=true;
 let sk=null;C.root.traverse(o=>{if(o.isSkinnedMesh&&!sk)sk=o});const S=sk.skeleton,bi=n=>S.bones.findIndex(x=>x.name==='mixamorig'+n),bw=i=>new M().copy(S.boneInverses[i]).invert(),
  bl=n=>{const i=bi(n),pa=S.bones[i].parent,j=S.bones.indexOf(pa);const m=j<0?bw(i):new M().copy(S.boneInverses[j]).multiply(bw(i));return new Q().setFromRotationMatrix(m)};
 const tw=(n,ch)=>{const B=S.bones[bi(n)],q0=bl(n),dq=B.quaternion.clone().multiply(q0.clone().invert()),ax=B.position.clone().normalize();const d=dq.x*ax.x+dq.y*ax.y+dq.z*ax.z;let t=2*Math.atan2(d,dq.w)*180/Math.PI;if(t>180)t-=360;if(t<-180)t+=360;const tq=new Q().setFromAxisAngle(ax,t*Math.PI/180),sq=dq.clone().multiply(tq.invert());return[t,2*Math.acos(Math.min(1,Math.abs(sq.w)))*180/Math.PI]};
 const wp=o=>new V().setFromMatrixPosition(o.matrixWorld),sw=C.sw,out=[],R=[];let prev=null,acc=0,st0='',n=0;
 for(let f=0;f<1500;f++){c.step(1000/60);c.step(0);C.root.updateMatrixWorld(true);const a=sw.base.clone().applyMatrix4(sw.n.matrixWorld),t=sw.tip.clone().applyMatrix4(sw.n.matrixWorld),D=t.sub(a).normalize(),e=new V().setFromMatrixColumn(sw.m0,1).applyQuaternion(sw.n.getWorldQuaternion(new Q())).normalize();
  const up=new V(0,1,0);up.addScaledVector(D,-up.dot(D));let roll=null;if(up.lengthSq()>.05){up.normalize();roll=Math.atan2(D.dot(up.clone().cross(e)),up.dot(e))*180/Math.PI}
  if(roll!=null&&prev!=null){let d=roll-prev;if(d>180)d-=360;if(d<-180)d+=360;acc+=d}if(roll!=null)prev=roll;
  
  const hr=tw('RightHand','RightHand'),hl=tw('LeftHand','LeftHand');
  const fr=tw('RightForeArm','RightHand'),fl=tw('LeftForeArm','LeftHand');
  // ось кисти: к пальцам — первый ребёнок-кость, иначе продолжение предплечья
  R.push({f,st:E.st+(E.k||''),acc,roll,frt:fr[0],flt:fl[0],hrt:hr,hlt:hl})}
 // сводка по состояниям атаки
 const by={};for(const r of R){const k=r.st;(by[k]=by[k]||[]).push(r)}
 const mm=(L,fn)=>{let lo=1e9,hi=-1e9;for(const r of L){const v=fn(r);if(v==null||isNaN(v))continue;lo=Math.min(lo,v);hi=Math.max(hi,v)}return lo.toFixed(0)+'…'+hi.toFixed(0)};
 for(const k in by){const L=by[k];out.push(k.padEnd(8)+' кадров '+String(L.length).padStart(4)+' | поворот меча вокруг оси (накопл.) '+mm(L,r=>r.acc)+'° | предплечье П скрут '+mm(L,r=>r.frt)+' Л '+mm(L,r=>r.flt)+' | кисть П скрут '+mm(L,r=>r.hrt[0])+' изгиб '+mm(L,r=>r.hrt[1])+' | кисть Л скрут '+mm(L,r=>r.hlt[0])+' изгиб '+mm(L,r=>r.hlt[1]))}
 // один цикл атаки подробно
 let i0=R.findIndex(r=>/^wind/.test(r.st)),i1=i0;while(i1<R.length&&!/^guard|^walk|^go/.test(R[i1].st))i1++;out.push('--- одна атака покадрово (шаг '+pr+'):');for(let i=Math.max(0,i0-6);i<Math.min(R.length,i1+12);i+=pr){const r=R[i];out.push(String(r.f).padStart(4)+' '+r.st.padEnd(7)+' меч '+(r.roll==null?'  —':r.roll.toFixed(0).padStart(4))+'° накопл '+r.acc.toFixed(0).padStart(5)+' | предпл П '+r.frt.toFixed(0).padStart(4)+' Л '+r.flt.toFixed(0).padStart(4)+' | кисть П '+r.hrt[0].toFixed(0).padStart(4)+'/'+r.hrt[1].toFixed(0).padStart(3)+' Л '+r.hlt[0].toFixed(0).padStart(4)+'/'+r.hlt[1].toFixed(0).padStart(3))}
 return out.join('\n')},pr));console.log(er.join('|')||'без ошибок');await b.close()})();
