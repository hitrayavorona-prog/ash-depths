#!/bin/bash
cd /home/user/ash-depths
D=/tmp/claude-0/s/447826742143/scratchpad/dv
jobs=()
for w in sword staff; do for p in curious normal careful; do for v in A0 A B V; do jobs+=("$w $p $v"); done; done; done
run(){ set -- $1; NOV=$2 WPN=$1 PACE=calm KITE=1 CROWD=1 SEED=1 DV=$3 OUT=$D/$1.$2.$3.json NODE_PATH=$(npm root -g) node tools/sim.js 16 40 nov >/dev/null 2>$D/err.$1.$2.$3.txt; }
export -f run; export D
rm -f $D/done; printf '%s\n' "${jobs[@]}" | xargs -P 4 -I{} bash -c 'run "{}"'
rm -f /tmp/ash_simg_*.html; echo done > $D/done
