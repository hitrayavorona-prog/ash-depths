#!/bin/bash
# Весь путь одной командой: ./all.sh dead.json выход лист.png ["движения"] ["виды"]   (PY — python с bpy, pillow, numpy, scipy)
# Движения и виды — группы через пробел, внутри группы через запятую; каждая пара групп снимается отдельным процессом, по 4 сразу.
# Только вправо, всё: ./all.sh dead52.json кадры лист.png "walk idle,wind,strike,head recover,hit die" e
# Рядом с листом кладёт лист.json: клетка, строки-направления, движения со временем кадров, точки и наклон головы и груди.
set -e; PY=${PY:-python3}; H=$(cd "$(dirname "$0")" && pwd); J=$1; O=$2; rm -rf "$O"; mkdir -p "$O"
export PY H J O
for v in ${5:-s,se e,ne n,nw w,sw}; do for a in ${4:-walk}; do echo "$v $a"; done; done > "$O/jobs"
xargs -P4 -L1 bash -c '$PY "$H/forge.py" "$J" "$O/$0+$1" "$0" "$1" > "$O/$0+$1.log" 2>&1' < "$O/jobs"
$PY - "$O" <<'P'
import json, sys, glob, os, shutil
O = sys.argv[1]; M = None
for l in open(f'{O}/jobs'):
    d = f'{O}/' + '+'.join(l.split()); m = json.load(open(d + '/meta.json'))
    if M is None: M = m
    else:
        M['views'] += [v for v in m['views'] if v not in M['views']]; M['anims'].update(m['anims'])
        for v in m['points']: M['points'].setdefault(v, {}).update(m['points'][v])
        for v, c in m['contact'].items():
            if c: M['contact'][v] = c
    for f in glob.glob(d + '/*.png'): shutil.move(f, O)
json.dump(M, open(f'{O}/meta.json', 'w'))
P
$PY "$H/pixel.py" "$J" "$O" "$3"
