#!/bin/bash
# Весь путь одной командой: ./all.sh dead.json выход лист.png   (PY — python с bpy, pillow, numpy, scipy). Рядом с листом кладёт лист.json: клетка, строки-направления, точки тела
set -e; PY=${PY:-python3}; H=$(cd "$(dirname "$0")" && pwd); J=$1; O=$2; rm -rf "$O"; mkdir -p "$O"
for v in s,se e,ne n,nw w,sw; do $PY "$H/forge.py" "$J" "$O/$v" "$v" > "$O/$v.log" 2>&1 & done; wait
$PY - "$O" <<'P'
import json, sys, glob, os, shutil
O = sys.argv[1]; M = None
for v in ('s,se', 'e,ne', 'n,nw', 'w,sw'):
    m = json.load(open(f'{O}/{v}/meta.json'))
    if M is None: M = m
    else: M['views'] += m['views']; M['contact'].update(m['contact']); M['points'].update(m['points'])
    for f in glob.glob(f'{O}/{v}/*.png'): shutil.move(f, O)
json.dump(M, open(f'{O}/meta.json', 'w'))
P
$PY "$H/pixel.py" "$J" "$O" "$3"
$PY - "$J" "$O" "$3" <<'P'
import json, sys
c = json.load(open(sys.argv[1])); m = json.load(open(sys.argv[2] + '/meta.json')); m.update(cell=c['size'], feet=c['feet'], rows=m['views']); json.dump(m, open(sys.argv[3].rsplit('.', 1)[0] + '.json', 'w'))
P
