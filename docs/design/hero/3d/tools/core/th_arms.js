// Руки двуручного крупно в нужные кадры боя — проверка кистей и предплечий глазами (с «я32»).
//   node th_arms.js <файл.png> "<добавка, напр. v=2&only=s>" <кадры через запятую> [азимут° от взгляда врага=35] [подъём°=20] [полувысота кадра, м=0.8]
//   Герой скрыт, чтобы не заслонял. Камера своя, ближняя; под каждым кадром — номер кадра и состояние. Кадры склеиваются в ряд.
const {chromium}=require('playwright'),{execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path');(async()=>{const[O,hash,frs,az='35',el='20',hh='0.8']=process.argv.slice(2),fr=frs.split(',').map(Number);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const errs=[];
 const p=await(await b.newContext({viewport:{width:400,height:460},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push('PAGE '+e.message));
 await p.goto('http://localhost:8377/3d-core.html#test&'+hash);await p.waitForFunction(()=>window.__c3&&__c3.g3.rdy&&__c3.W,null,{timeout:100000});
 await p.addStyleTag({content:'#hud,.hud,#joy,.joy,#note,.note,#top,#pad{display:none!important}'});
 await p.evaluate(()=>{const c=__c3,g=c.g3;window.__rr=g.R.render.bind(g.R);g.R.render=()=>{};c.W.cfg.immortalHero=true;c.W.cfg.immortalEnemy=true;window.__f=0;if(g.h&&g.h.root)g.h.root.visible=false});
 const D=fs.mkdtempSync(path.join(os.tmpdir(),'tharms-')),files=[],lab=[];
 for(const f of fr){const st=await p.evaluate(([f,az,el,hh])=>{const c=__c3,g=c.g3,W=c.W,C=g.es[0],E=W.en[0],V=THREE.Vector3;while(__f<=f){c.step(1000/60);c.step(0);__f++}C.root.updateMatrixWorld(true);
    const B=n=>new V().setFromMatrixPosition(C.root.getObjectByName('mixamorig'+n).matrixWorld),P=B('Neck').lerp(B('RightHand'),.45),q=g.cam,a=C.ang+az*Math.PI/180,e=el*Math.PI/180,ar=400/460;
    q.left=-hh*ar;q.right=hh*ar;q.top=hh;q.bottom=-hh;q.zoom=1;q.near=.05;q.far=60;q.updateProjectionMatrix();q.position.set(P.x+Math.cos(a)*Math.cos(e)*5,P.y+Math.sin(e)*5,P.z+Math.sin(a)*Math.cos(e)*5);q.lookAt(P);q.updateMatrixWorld(true);__rr(g.sc,q);return E.st+(E.k||'')},[f,+az,+el,+hh]);
  const fn=path.join(D,'f'+f+'.png');await p.screenshot({path:fn});files.push(fn);lab.push(f+' '+st)}
 await b.close();const args=['-v','error','-y'];files.forEach(f=>args.push('-i',f));
 const fl=files.map((f,i)=>`[${i}:v]drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='${lab[i]}':x=8:y=h-26:fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6[v${i}]`).join(';')+';'+files.map((f,i)=>`[v${i}]`).join('')+(files.length>1?`hstack=inputs=${files.length}`:'null');
 execFileSync('ffmpeg',[...args,'-filter_complex',fl,O]);fs.rmSync(D,{recursive:true,force:true});console.log(lab.join(' | ')+' | '+(errs.join('|')||'без ошибок'))})();
