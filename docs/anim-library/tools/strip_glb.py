#!/usr/bin/env python3
"""Вынимает из GLB только движение: скелет (узлы и skin) и анимации. Сетка, материалы и текстуры убираются.
Данные ключей анимации переносятся байт-в-байт, без пересчёта. Запуск: strip_glb.py вход.glb выход.glb [имя_анимации]"""
import json,struct,sys,hashlib
def read(p):
    b=open(p,'rb').read();assert b[:4]==b'glTF';n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=20+n;m=struct.unpack('<I',b[o:o+4])[0];return j,b[o+8:o+8+m]
def strip(src,dst,name=None):
    j,bin_=read(src);used=[]
    def acc(i):
        if i not in used:used.append(i)
        return used.index(i)
    anims=[]
    for a in j.get('animations',[]):
        a=json.loads(json.dumps(a))
        for s in a['samplers']:s['input']=acc(s['input']);s['output']=acc(s['output'])
        if name:a['name']=name
        anims.append(a)
    skins=[]
    for s in j.get('skins',[]):
        s=dict(s)
        if 'inverseBindMatrices' in s:s['inverseBindMatrices']=acc(s['inverseBindMatrices'])
        skins.append(s)
    nodes=[{k:v for k,v in n.items() if k not in('mesh','skin','camera')} for n in j['nodes']]
    out=bytearray();views=[];accs=[];h=hashlib.sha256()
    for i in used:
        a=dict(j['accessors'][i]);v=j['bufferViews'][a['bufferView']];d=bin_[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
        while len(out)%4:out.append(0)
        nv={'buffer':0,'byteOffset':len(out),'byteLength':len(d)}
        if 'byteStride' in v:nv['byteStride']=v['byteStride']
        out+=d;h.update(d);a['bufferView']=len(views);views.append(nv);accs.append(a)
    while len(out)%4:out.append(0)
    g={'asset':j['asset'],'scene':j.get('scene',0),'scenes':j['scenes'],'nodes':nodes,'skins':skins,'animations':anims,'accessors':accs,'bufferViews':views,'buffers':[{'byteLength':len(out)}]}
    if not skins:g.pop('skins')
    js=json.dumps(g,separators=(',',':')).encode()
    while len(js)%4:js+=b' '
    open(dst,'wb').write(b'glTF'+struct.pack('<II',2,12+8+len(js)+8+len(out))+struct.pack('<I',len(js))+b'JSON'+js+struct.pack('<I',len(out))+b'BIN\x00'+bytes(out))
    a0=j['animations'][0];ts=[j['accessors'][s['input']] for s in a0['samplers']];dur=max(t['max'][0] for t in ts);n=max(t['count'] for t in ts)
    return {'meshy_name':a0.get('name'),'duration_s':round(dur,3),'keys':n,'channels':len(a0['channels']),'joints':len(j['skins'][0]['joints']) if j.get('skins') else 0,'sha256_anim':h.hexdigest()[:16]}
if __name__=='__main__':print(json.dumps(strip(sys.argv[1],sys.argv[2],sys.argv[3] if len(sys.argv)>3 else None),ensure_ascii=False))
