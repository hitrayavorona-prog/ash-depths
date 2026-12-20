const fs=require('fs'),D=__dirname+'/res/';
const G=process.argv[2]==='2'?'am2':'am';const ld=nn=>{const n=nn.replace(/^am\./,G+'.');const f=D+n+'.json';if(!fs.existsSync(f))return null;const a=JSON.parse(fs.readFileSync(f))[0],R=a.raids,t=k=>R.reduce((s,r)=>s+(+r[k]||0),0),n0=R.length;
 return{dead:t('dead')/n0,T:t('fT')/n0,pot:t('potU')/n0,inc:t('dIn')/n0,sud:t('sud')/n0,stun:t('stunS')/Math.max(1,t('fT')),dps:(t('dA')+t('dT')+t('dS')+t('dSide')+t('dDot'))/Math.max(1,t('fT')),dod:t('nDodge')/Math.max(1,t('nDodge')+t('nIn')),hp:R[0].hero.hp,arm:R[0].hero.arm}};
const P=x=>Math.round(x*100),f=a=>a?`${P(a.dead)}% ${Math.round(a.T)}с ${a.pot.toFixed(1)}з ${Math.round(a.inc)}у вн${P(a.sud)} ог${P(a.stun)} ув${P(a.dod)}`:'-';
const C=['ctlA','ctlB','ccc','lll','ppp','cpl','pcp','clc','v2c','v2l','v2p','v3l','v3p','shb','sht'].filter(c=>ld(`am.c.${c}.30.s`));
for(const s of ['s','skill']){console.log(`\n### меч, зачистка, ${s} (гибель время зелья урон внезапн оглуш уворот)`);
 for(const c of C)console.log(c.padEnd(5),[5,15,30,50].map(fl=>f(ld(`am.c.${c}.${fl}.${s}`))).join(' | '));
 console.log(`--- Страж ${s}`);for(const c of C)console.log(c.padEnd(5),[30,50].map(fl=>f(ld(`am.b.${c}.${fl}.${s}`))).join(' | '));
 console.log(`--- лук толпа 5 ${s}`);for(const c of ['ctlB','lll','ppp','v3l'])console.log(c.padEnd(5),[15,50].map(fl=>f(ld(`am.k.${c}.${fl}.${s}`))).join(' | '));
 console.log(`--- крайние ${s} (x / v3 / контроль 0), рубеж 30 | 50`);
 for(const n of ['mace_cb','dag2_l','dagt_l','axe2_p','staff_c','sw_pt'])for(const sc of ['c','b'])for(const g of ['x','v3','0']){const r=[30,50].map(fl=>ld(`am.x.${n}.${g}.${sc}.${fl}.${s}`));if(r[0])console.log(`${n} ${sc} ${g}`.padEnd(14),r.map(f).join(' | '))}}
