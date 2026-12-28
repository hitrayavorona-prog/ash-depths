// вертикальный удар: проходит ли рука или меч сквозь голову. Зазор = расстояние от оси головы (шея—макушка, радиус 0,16 м) до предплечья, кисти и клинка; меньше нуля — пересечение.
// node vert_clear.js [добавка, по умолчанию v=1] [s — мерить широкий удар для сравнения]
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:402,height:654},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&long&'+(process.argv[2]||'v=1'));await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:90000});
 const r=await p.evaluate(kind=>{const c=__c3,g=c.g3,R=g.R,rr=R.render,T=window.THREE||g.THREE;R.render=()=>{};const C=g.es[0],nm=n=>{let o=null;C.root.traverse(x=>{if(x.isBone&&x.name.replace(/^mixamorig:?/,'')===n)o=x});return o};
  const B={nk:nm('Neck'),ht:nm('HeadTop_End'),fa:nm('RightForeArm'),ha:nm('RightHand'),ua:nm('RightArm')},wp=o=>{const e=o.matrixWorld.elements;return[e[12],e[13],e[14]]};
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cl=x=>Math.max(0,Math.min(1,x));
  const seg=(p1,q1,p2,q2)=>{const d1=sub(q1,p1),d2=sub(q2,p2),r=sub(p1,p2),a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r);let s,t;if(a<1e-9&&e<1e-9){s=t=0}else if(a<1e-9){s=0;t=cl(f/e)}else{const c2=dot(d1,r);if(e<1e-9){t=0;s=cl(-c2/a)}else{const bb=dot(d1,d2),den=a*e-bb*bb;s=den>1e-9?cl((bb*f-c2*e)/den):0;t=(bb*s+f)/e;if(t<0){t=0;s=cl(-c2/a)}else if(t>1){t=1;s=cl((bb-c2)/a)}}}
   const x=[p1[0]+d1[0]*s-p2[0]-d2[0]*t,p1[1]+d1[1]*s-p2[1]-d2[1]*t,p1[2]+d1[2]*s-p2[2]-d2[2]*t];return Math.hypot(x[0],x[1],x[2])};
  const out={},n={};
  for(let i=0;i<3000;i++){const W=c.W,E=W.en[0];W.in.mx=W.in.my=0;c.step(1000/60);if((E.k||'s')!==kind||!['ent','otv','wind','k','hit','miss'].includes(E.st))continue;C.root.updateMatrixWorld(true);
   const a=wp(B.nk),h=wp(B.ht),fa=wp(B.fa),ha=wp(B.ha),ua=wp(B.ua),sb=C.sw.base.clone().applyMatrix4(C.sw.n.matrixWorld),st=C.sw.tip.clone().applyMatrix4(C.sw.n.matrixWorld),bb=[sb.x,sb.y,sb.z],bt=[st.x,st.y,st.z];
   const d={arm:seg(a,h,fa,ha)-.16-.05,upper:seg(a,h,ua,fa)-.16-.05,blade:Math.min(seg(a,h,ha,bb),seg(a,h,bb,bt))-.16-.02};
   const o=out[E.st]||(out[E.st]={arm:9,upper:9,blade:9,ta:0,tb:0});n[E.st]=(n[E.st]||0)+1;if(d.arm<o.arm){o.arm=d.arm;o.ta=Math.round(E.t)}if(d.blade<o.blade){o.blade=d.blade;o.tb=Math.round(E.t)}if(d.upper<o.upper)o.upper=d.upper}
  R.render=rr;for(const k in out)for(const j of['arm','upper','blade'])out[k][j]=+(out[k][j]*100).toFixed(1);return{out,n}},process.argv[3]==='s'?'s':'v');
 for(const k of['ent','otv','wind','k','hit','miss'])if(r.out[k])console.log(k.padEnd(5),'кадров',String(r.n[k]).padStart(4),' предплечье',r.out[k].arm,'см (t='+r.out[k].ta+')  плечо',r.out[k].upper,'см  клинок',r.out[k].blade,'см (t='+r.out[k].tb+')');
 console.log(errs.join('|')||'без ошибок');await b.close()})();
