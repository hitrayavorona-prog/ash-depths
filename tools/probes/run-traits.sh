#!/bin/bash
# замер черт 4г: стенд равных условий, одна переменная — черта. CFG="dagger:-:kro:tih bow:-:zas:tvr staff:-:pch:isk" — другие виды оружия
cd "$(dirname "$0")/../.."; mkdir -p ${TMPDIR:-/tmp}/b4g; export NODE_PATH=$(npm root -g); D=${TMPDIR:-/tmp}/b4g
N=${N:-40}
for cfg in ${CFG:-"sword:-:otv:per" "axe:-:mya:zar" "mace:-:tya:kol"}; do IFS=: read w a b c <<< "$cfg"
 for t in $a $b $c; do for mode in f20 f26 boss; do
  case $mode in f20) FL=20; BB=;; f26) FL=26; BB=;; boss) FL=20,25; BB=1;; esac
  TR=$t; [ "$t" = "-" ] && TR=
  WPN=$w TRT=$TR BENCH=${BENCH:-20,20,20,2,2} BFL=$FL BBOSS=$BB TVS=$TVS OUT=$D/$w-$t-$mode.json SEED=${SEED:-7} timeout 900 node tools/sim.js ${RUNS:-6} $N bench >/dev/null 2>&1 || echo "FAIL $w $t $mode"
 done; done; done
node -e '
const fs=require("fs"),D=(process.env.TMPDIR||"/tmp")+"/b4g/";const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
for(const w of ["sword","axe","mace","dagger","bow","staff"])for(const m of ["f20","f26","boss"]){for(const t of {sword:["-","otv","per","otp","nap","rub","shg","put"],axe:["-","mya","zar"],mace:["-","tya","kol"],dagger:["-","kro","tih","shg"],bow:["-","zas","tvr"],staff:["-","pch","isk"]}[w]){let a;try{a=JSON.parse(fs.readFileSync(D+w+"-"+t+"-"+m+".json"))}catch(e){continue}
 const R=a.flatMap(x=>x.raids),n=R.length,tr={};R.forEach(r=>{for(const k in r.trN||{})tr[k]=(tr[k]||0)+r.trN[k]});
 console.log([w,m,t,"n="+n,"гибель "+Math.round(100*R.filter(r=>r.dead).length/n)+"%","урон по герою "+Math.round(av(R.map(r=>r.dIn||0))),"время боя "+av(R.map(r=>r.fT||0)).toFixed(1),"боёв "+av(R.map(r=>r.fights||0)).toFixed(1),"обычных ударов "+Math.round(av(R.map(r=>r.nA||0))),"врасплох "+av(R.map(r=>r.amb||0)).toFixed(1)+"/"+av(R.map(r=>r.ambN||0)).toFixed(1),"отходов "+av(R.map(r=>r.kite||0)).toFixed(1),"ответ "+av(R.map(r=>r.nOtp||0)).toFixed(1),"рубеж "+av(R.map(r=>r.nRub||0)).toFixed(2),"срабатываний "+JSON.stringify(tr),"мясник "+Math.round(av(R.map(r=>r.nMya||0))),"сбито "+av(R.map(r=>r.nTya||0)).toFixed(1),"колокол "+av(R.map(r=>r.nKol||0)).toFixed(1)].join(" | "))}console.log("")}'
