# мерцание плеча: после снятия хода плеча — сколько точек рисунка меняется от кадра к кадру (в среднем, рамка наплечника)
import sys;sys.path.insert(0,'.')
import pauld,back,subprocess,io
from PIL import Image
G='/home/user/ash-depths'
def old(f):
    r=subprocess.run(['git','-C',G,'show','HEAD:'+f],capture_output=True).stdout;return Image.open(io.BytesIO(r)).convert('RGBA') if r else None
for d in pauld.P:
    fs=['docs/design/hero/blue/%s/wide/%02d.png'%(d,i) for i in range(12)]
    for n,L in(('было ',[old(f) for f in fs]),('стало',[Image.open(G+'/'+f).convert('RGBA') for f in fs])):
        if L[0] is None:continue
        for c,r,X,Y in pauld.P[d]:
            t=0;q=(int(c[0]-4),int(c[1]-4),int(c[0]+5),int(c[1]+5));cu=[pauld.off(L[0],f,q+(X[i],Y[i]))[1:] for i,f in enumerate(L)]
            for i in range(12):
                a,b=L[i].load(),L[(i+1)%12].load();u,v=cu[i],cu[(i+1)%12]
                t+=sum(sum(abs(a[x+u[0],y+u[1]][k]-b[x+v[0],y+v[1]][k]) for k in(0,1,2))>45 for x in range(q[0],q[2]) for y in range(q[1],q[3]))
            st=max(max(abs(cu[(i+1)%12][k]-cu[i][k]) for k in(0,1)) for i in range(12));print(d,n,'меняется точек за кадр %.1f из 81, скачок %d'%(t/12,st))
