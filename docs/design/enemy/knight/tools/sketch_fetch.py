# Скачивает готовые эскизы (zip PixelLab) и раскладывает повороты: sketch/<буква><номер>/<сторона>.png
# Запуск: python3 -I sketch_fetch.py <каталог для zip> <буква><номер>=<id> ...
import sys,os,io,zipfile,urllib.request
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
zd=sys.argv[1]
for a in sys.argv[2:]:
    k,i=a.split('=');p=os.path.join(zd,k+'.zip')
    if not os.path.exists(p):
        r=urllib.request.urlopen(urllib.request.Request('https://api.pixellab.ai/v2/characters/%s/zip'%i,headers={'Authorization':'Bearer dummy'}),timeout=90)
        b=r.read()
        if b[:2]!=b'PK':print(k,'ещё не готов',b[:80]);continue
        open(p,'wb').write(b)
    z=zipfile.ZipFile(p);out=os.path.join(ROOT,'sketch',k);os.makedirs(out,exist_ok=True);n=0
    for nm in z.namelist():
        if nm.lower().endswith('.png') and '/rotations/' in '/'+nm:
            open(os.path.join(out,os.path.basename(nm)),'wb').write(z.read(nm));n+=1
    print(k,n,[x for x in z.namelist() if not x.endswith('.png')][:3])
