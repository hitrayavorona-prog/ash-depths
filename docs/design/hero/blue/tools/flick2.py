# мерцание: сдвигаем кадр i-1 так, чтобы клинок совпал, и считаем разные точки клинка (вне тела)
import sys;from PIL import Image
OP=lambda c:c[3]>40
def run(R):
    o=[]
    for d,box in(('right',(56,58,84,80)),('se',(48,66,66,88)),('front',(12,66,27,90)),('sw',(4,62,26,86)),('left',(10,50,34,70)),('ne',(66,54,90,74))):
        F=[Image.open(R%d+'/wide/%02d.png'%i).convert('RGBA').load() for i in range(12)];r=[]
        for i in range(12):
            a,b=F[i-1],F[i];best=1e9
            for dx in range(-4,5):
                for dy in range(-4,5):
                    n=sum(1 for x in range(box[0],box[2]) for y in range(box[1],box[3]) if (OP(a[x-dx,y-dy]) or OP(b[x,y])) and a[x-dx,y-dy]!=b[x,y]);best=min(best,n)
            r.append(best)
        o.append((d,sum(r),max(r)))
    print(R,o)
import subprocess,os
B='/home/user/ash-depths/docs/design/hero/blue/'
run(B+'%s')
os.makedirs('mix',exist_ok=True)
for d in('front','se','right','left'):
    if not os.path.islink('mix/'+d):os.symlink(os.path.abspath('ab3/'+d),'mix/'+d)
for d in('sw','ne'):
    if not os.path.islink('mix/'+d):os.symlink(os.path.abspath('ab2/'+d),'mix/'+d)
run('mix/%s')
