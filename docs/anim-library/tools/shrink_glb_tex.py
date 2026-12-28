#!/usr/bin/env python3
"""Уменьшает рисунок (текстуру) внутри GLB: python3 -I shrink_glb_tex.py <вход.glb> <выход.glb> [сторона=512] [качество ffmpeg -q:v=3]
Нужен ffmpeg. Геометрия не меняется. Печатает размеры до и после и профиль модели вдоль самой длинной оси (для обмера предмета)."""
import sys,json,struct,subprocess,tempfile,os
src,dst=sys.argv[1],sys.argv[2];side=int(sys.argv[3]) if len(sys.argv)>3 else 512;q=sys.argv[4] if len(sys.argv)>4 else '3'
d=open(src,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b0=20+n;bl=struct.unpack('<I',d[b0:b0+4])[0];B=d[b0+8:b0+8+bl]
vs=j['bufferViews'];parts=[B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']] for v in vs]
for im in j.get('images',[]):
    i=im['bufferView'];t=tempfile.mkdtemp();a=os.path.join(t,'a.bin');o=os.path.join(t,'o.jpg');open(a,'wb').write(parts[i])
    subprocess.check_call(['ffmpeg','-y','-loglevel','error','-i',a,'-vf','scale=%d:%d'%(side,side),'-q:v',q,o]);parts[i]=open(o,'rb').read();im['mimeType']='image/jpeg'
out=b'';
for v,p in zip(vs,parts):
    while len(out)%4: out+=b'\0'
    v['byteOffset']=len(out);v['byteLength']=len(p);out+=p
while len(out)%4: out+=b'\0'
j['buffers'][0]['byteLength']=len(out);js=json.dumps(j,separators=(',',':')).encode()
while len(js)%4: js+=b' '
open(dst,'wb').write(b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(out))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(out))+b'BIN\0'+out)
print('было',len(d),'стало',12+16+len(js)+len(out))
pr=j['meshes'][0]['primitives'][0];a=j['accessors'][pr['attributes']['POSITION']];v=vs[a['bufferView']];st=v.get('byteStride',12);o=v['byteOffset']+a.get('byteOffset',0)
P=[struct.unpack_from('<3f',out,o+k*st) for k in range(a['count'])];mn=[min(p[c] for p in P) for c in range(3)];mx=[max(p[c] for p in P) for c in range(3)]
ax=max(range(3),key=lambda c:mx[c]-mn[c]);oth=[c for c in range(3) if c!=ax];L=mx[ax]-mn[ax];print('ось',ax,'длина',round(L,4),'вершин',len(P))
N=50
for k in range(N):
    s=[p for p in P if mn[ax]+L*k/N<=p[ax]<=mn[ax]+L*(k+1)/N]
    if s: print('%5.1f%%'%(100*k/N),' '.join('%.3f'%(max(p[c] for p in s)-min(p[c] for p in s)) for c in oth),len(s))
