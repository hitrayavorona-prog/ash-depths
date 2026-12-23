#!/bin/bash
# замер вставок 4е: стенд равных условий, одна переменная — вставка. CFG="оружие:вставка_оружия:вставка_щита" ("-" — нет), например "sword:basalt:0:-" не подходит — пиши "sword|basalt:0|-"
cd "$(dirname "$0")/../.."; mkdir -p ${TMPDIR:-/tmp}/b4e; export NODE_PATH=$(npm root -g); D=${TMPDIR:-/tmp}/b4e
N=${N:-40}
for cfg in ${CFG:-"sword|-|-" "sword|basalt:0|-" "sword|amber:0|-" "sword|-|tear:1"}; do IFS='|' read w iw is <<< "$cfg"
 for mode in ${MODES:-f7 b10}; do
  case $mode in b*) FL=${mode#b}; BB=1;; f*) FL=${mode#f}; BB=;; esac
  [ "$iw" = "-" ] && IW= || IW=$iw; [ "$is" = "-" ] && IS= || IS=$is
  WPN=$w INSW=$IW INSS=$IS TMW= TMA= BUILD= TRT= BENCH=${BENCH:-7,7,7,0,0} BFL=$FL BBOSS=$BB OUT="$D/$w-$iw-$is-$mode.json" SEED=${SEED:-7} timeout 900 node tools/sim.js ${RUNS:-6} $N bench >/dev/null 2>&1 || echo "FAIL $cfg $mode"
 done; done
CFGS="${CFG:-sword|-|- sword|basalt:0|- sword|amber:0|- sword|-|tear:1}" MODES="${MODES:-f7 b10}" node -e '
const fs=require("fs"),D=(process.env.TMPDIR||"/tmp")+"/b4e/";const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
for(const m of process.env.MODES.split(" "))for(const c of process.env.CFGS.split(" ")){const[w,iw,is]=c.split("|");let a;try{a=JSON.parse(fs.readFileSync(D+[w,iw,is,m].join("-")+".json"))}catch(e){console.log("нет файла",c,m);continue}
 const R=a.flatMap(x=>x.raids),n=R.length;
 console.log([m,c,"n="+n,"гибель "+Math.round(100*R.filter(r=>r.dead).length/n)+"%","урон по герою "+Math.round(av(R.map(r=>r.dIn||0))),"время боя "+av(R.map(r=>r.fT||0)).toFixed(1),"боёв "+av(R.map(r=>r.fights||0)).toFixed(1),"зелий "+av(R.map(r=>r.potU||0)).toFixed(2),"вставка сработала "+av(R.map(r=>r.insN||0)).toFixed(1)].join(" | "))}'
