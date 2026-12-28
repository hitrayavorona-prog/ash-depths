// Взаимное убийство: герой и последний противник наносят смертельные удары почти одновременно.
// Правило (владелец 2026-12-28): если оба удара засчитаны, гибнут оба; при 0 здоровья героя итог — поражение, победа не объявляется.
// Запуск: node mutual.js   (нужен только rig.json рядом; сервер не нужен). Здоровье 1 у обоих — только в этой проверке, чтобы любой засчитанный удар был смертельным.
const path=require('path'),fs=require('fs'),R=path.join(__dirname,'../../../../../..');
const C3=require(process.env.CORE||path.join(R,'src/js3dc/core.js')),rig=JSON.parse(fs.readFileSync(process.env.RIG||path.join(__dirname,'rig.json'),'utf8'));
let bad=0,mutual=0,won=0,lost=0,n=0;const ex=[];
for(const two of[0,1])for(let p=2000;p<=7000;p+=8){n++;
  const w=C3.create({rig,enemies:two?[{x:9.2,y:8.5},{x:11.8,y:8.5}]:[{x:10.5,y:8.5}],cfg:{hero:{hp:1},en:{hp:1}}}),H=w.hero;let ov=[],pr=0;
  for(let t=0;t<12000&&ov.length<1||t<w._end;t+=C3.TICK){if(!pr&&w.t>=p){C3.press(w);pr=1}else if(pr&&two&&w.t>=H.cd)C3.press(w);C3.tick(w,C3.TICK);for(const e of w.ev.splice(0))if(e.k==='over')ov.push(e.r);if(ov.length&&!w._end)w._end=t+1500}
  const dead=w.en.filter(E=>E.st==='dead').length,all=dead===w.en.length,err=[];
  if(ov.length>1)err.push('итог объявлен '+ov.length+' раза: '+ov.join('→'));
  if(H.hp<=0&&w.over!=='lost')err.push('здоровье героя 0, а итог «'+w.over+'»');
  if(w.over==='won'&&!all)err.push('победа при живом противнике');
  if(w.over==='lost'&&H.hp>0)err.push('поражение при живом герое');
  if(H.hp<=0&&all){mutual++;if(ex.length<3)ex.push((two?'двое':'один')+', удар на '+p+' мс')}
  if(w.over==='won')won++;if(w.over==='lost')lost++;
  if(err.length){bad++;if(bad<=5)console.log('ОШИБКА',two?'двое':'один','удар на',p,'мс:',err.join('; '))}}
console.log('боёв',n,'· побед',won,'· поражений',lost,'· из них взаимных убийств',mutual,ex.length?'(например: '+ex.join('; ')+')':'','· ошибок',bad);
if(!mutual){console.log('ПРОВЕРКА НЕ ПОКРЫЛА взаимное убийство');process.exit(2)}
process.exit(bad?1:0);
