# Скачивает персонажа PixelLab (zip со всеми его состояниями) и раскладывает исходники:
# src/<состояние>/rot/<сторона>.png, src/<состояние>/anim/<движение>/<сторона>/NN.png, src/metadata.json
# Состояния: mech — эскиз с мечом в руке (Idle), telo — тело без меча (No weapon).
# Запуск: python3 -I fetch.py <каталог для zip> <метка>=<id>   (zip — чужие данные: читаем только как архив)
import sys,os,zipfile,urllib.request,json,re,time
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
zd=sys.argv[1]
for a in sys.argv[2:]:
    k,i=a.split('=');p=os.path.join(zd,k+'.zip')
    b=urllib.request.urlopen(urllib.request.Request('https://api.pixellab.ai/v2/characters/%s/zip'%i,headers={'Authorization':'Bearer dummy'}),timeout=100).read()
    if b[:2]!=b'PK':print(k,'не готов:',b[:120]);continue
    open(p,'wb').write(b);z=zipfile.ZipFile(p);n=0;an={};ST={'Idle':'mech','No_weapon':'telo'}
    for nm in z.namelist():
        q=nm.split('/')
        if nm.endswith('metadata.json'):
            open(os.path.join(ROOT,'src','metadata.json'),'wb').write(z.read(nm));continue
        if not nm.lower().endswith('.png'):continue
        st=re.sub(r'[^A-Za-z0-9_.-]+','_',q[0]);out=os.path.join(ROOT,'src',ST.get(st,st))
        if 'rotations' in q:
            d=os.path.join(out,'rot');os.makedirs(d,exist_ok=True);open(os.path.join(d,q[-1]),'wb').write(z.read(nm))
        elif 'animations' in q:
            j=q.index('animations');name=re.sub(r'[^A-Za-z0-9_.-]+','_',q[j+1]);name=re.sub(r'-[0-9a-f]{8}$','',name);rest=[re.sub(r'[^A-Za-z0-9_.-]+','_',x) for x in q[j+2:]]
            d=os.path.join(out,'anim',name,*rest[:-1]);os.makedirs(d,exist_ok=True);m=re.search(r'(\d+)\.png$',rest[-1]);fn=('%02d.png'%int(m.group(1))) if m else rest[-1]
            open(os.path.join(d,fn),'wb').write(z.read(nm));kk=ST.get(st,st)+':'+name+'/'+'/'.join(rest[:-1]);an[kk]=an.get(kk,0)+1;n+=1
    print(k,'кадров',n,json.dumps(an,ensure_ascii=False))
