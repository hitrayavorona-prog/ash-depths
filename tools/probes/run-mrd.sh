#!/bin/bash
cd /home/user/ash-depths
D=/tmp/claude-0/s/447826742143/scratchpad/mrd
jobs=()
for w in sword bow; do for p in curious normal; do for m in r s m; do for k in 0 1; do jobs+=("$w $p $m $k"); done; done; done; done
run(){ set -- $1; NOV=$2 WPN=$1 PACE=calm KITE=1 CROWD=1 SEED=1 MRD=$3 MKEEP=$4 OUT=$D/$1.$2.$3.k$4.json NODE_PATH=$(npm root -g) node tools/sim.js 16 30 nov >/dev/null 2>$D/err.$1.$2.$3.$4.txt; }
export -f run; export D
rm -f $D/done; printf '%s\n' "${jobs[@]}" | xargs -P 4 -I{} bash -c 'run "{}"'
rm -f /tmp/ash_simg_*.html; echo done > $D/done
