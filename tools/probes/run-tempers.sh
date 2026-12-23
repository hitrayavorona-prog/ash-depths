#!/bin/bash
# замер закалок 4д: стенд равных условий, одна переменная — закалка. CFG="оружие:закалка_оружия:закалка_брони:таланты" ("-" — нет)
cd "$(dirname "$0")/../.."; mkdir -p ${TMPDIR:-/tmp}/b4d; export NODE_PATH=$(npm root -g); D=${TMPDIR:-/tmp}/b4d
N=${N:-40}
for cfg in ${CFG:-"sword:-:-:-" "sword:ash:-:-" "sword:moon:-:-" "sword:blood:-:-" "sword:stone:-:-"}; do IFS=: read w tw ta bl <<< "$cfg"
 for mode in ${MODES:-f20 f26 boss}; do
  case $mode in boss) FL=20,25; BB=1;; b*) FL=${mode#b}; BB=1;; f*) FL=${mode#f}; BB=;; esac
  [ "$tw" = "-" ] && TW= || TW=$tw; [ "$ta" = "-" ] && TA= || TA=$ta; [ "$bl" = "-" ] && BL= || BL=$bl
  WPN=$w TMW=$TW TMA=$TA BUILD=$BL TRT= BENCH=${BENCH:-20,20,20,2,2} BFL=$FL BBOSS=$BB OUT=$D/$w-$tw-$ta-$bl-$mode.json SEED=${SEED:-7} timeout 900 node tools/sim.js ${RUNS:-6} $N bench >/dev/null 2>&1 || echo "FAIL $cfg $mode"
 done; done
CFGS="${CFG:-sword:-:-:- sword:ash:-:- sword:moon:-:- sword:blood:-:- sword:stone:-:-}" MODES="${MODES:-f20 f26 boss}" node -e '
const fs=require("fs"),D=(process.env.TMPDIR||"/tmp")+"/b4d/";const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
for(const m of process.env.MODES.split(" "))for(const c of process.env.CFGS.split(" ")){const[w,tw,ta,bl]=c.split(":");let a;try{a=JSON.parse(fs.readFileSync(D+[w,tw,ta,bl,m].join("-")+".json"))}catch(e){console.log("нет файла",c,m);continue}
 const R=a.flatMap(x=>x.raids),n=R.length,tc={};a.forEach(x=>{for(const k in x.tc||{})tc[k]=(tc[k]||0)+x.tc[k]});
 console.log([m,c,"n="+n,"гибель "+Math.round(100*R.filter(r=>r.dead).length/n)+"%","урон по герою "+Math.round(av(R.map(r=>r.dIn||0))),"время боя "+av(R.map(r=>r.fT||0)).toFixed(1),"боёв "+av(R.map(r=>r.fights||0)).toFixed(1),"обычных ударов "+Math.round(av(R.map(r=>r.nA||0))),"зелий "+av(R.map(r=>r.potU||0)).toFixed(2),"закалка оружия "+av(R.map(r=>r.tmW||0)).toFixed(1),"брони "+av(R.map(r=>r.tmA||0)).toFixed(1),bl!=="-"?"жажда "+JSON.stringify(tc):""].join(" | "))}'
