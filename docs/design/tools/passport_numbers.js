// Печатает числа удара героя прямо из кода игры — для сверки с docs/design/attack-passport.md. Игру не меняет.
// node docs/design/tools/passport_numbers.js   (из корня репозитория)
const fs=require('fs');const g={};
for(const f of ['17k2-strike.js','17k5-stance.js','17k6-stance-left.js']){const s=fs.readFileSync('src/js/'+f,'utf8').replace(/^const /mg,'g.');eval(s.replace(/FP_NS\./g,'g.FP_NS.').replace(/g\.g\./g,'g.'))}
const K=g.FP_ATK[0];let t=0;const cum=K.tk.map(x=>(t+=x,t));const ms=n=>Math.round(n*1000/60);
console.log('шаги кадров',K.tk.join(','),'| кадр контакта',K.hit,'| замах',cum[K.hit-1],'шагов =',ms(cum[K.hit-1]),'мс | контакт',K.tk[K.hit],'шага =',ms(K.tk[K.hit]),'мс | возврат',t-cum[K.hit],'шагов =',ms(t-cum[K.hit]),'мс | всего',t,'шагов =',ms(t),'мс');
for(const [n,N] of [['вправо',g.FP_NS],['влево',g.FP_NS.L]])console.log(n,'клетка',N.cw+'×'+N.ch,'опора',N.px+';'+N.py,'кадров',N.n,'стойка',JSON.stringify(N.st),'=',N.st.reduce((a,b)=>a+b[1],0),'шагов; вход',N.in.join(','),'; удар попал',JSON.stringify(N.atk.h),'; промах',JSON.stringify(N.atk.m));
const tr=fs.readFileSync('src/js/17k-trial.js','utf8'),mf=fs.readFileSync('src/js/17-map-fight.js','utf8');
console.log('проба:',(tr.match(/const FP_V1=\{[^}]*\}/)||[''])[0],'|',(mf.match(/WSPD=\{[^/]*/)||[''])[0],'|',(mf.match(/MF_EARLY=\d+/)||[''])[0]);
console.log('стоп-кадр и толчок:',(mf.match(/d:s\.cr\?90:55/)||['?'])[0],(mf.match(/s\.cr\?\.17:\.13/)||['?'])[0]);
