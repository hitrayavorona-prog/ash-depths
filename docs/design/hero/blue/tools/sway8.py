# ход плеча, шлема и кисти во всех восьми сторонах по готовым рисункам: смещение от кадра 0, x и y
import sys;sys.path.insert(0,'.')
import pauld
from PIL import Image
B=(sys.argv[1] if len(sys.argv)>1 else '/home/user/ash-depths/docs/design/hero/blue/')
def track(F,box,R=5): # цепочкой не ходим: каждый кадр ищем от кадра 0
    return [pauld.off(F[0],f,box+(0,0),R)[1:] for f in F]
SH={'right':[(39,34,50,43)],'left':[(41,34,52,43)],'se':[(33,31,45,43)],'sw':[(48,33,60,45)],'nw':[(34,32,45,43)],'ne':[(48,33,59,44)],'front':[(32,31,43,42),(52,32,63,43)],'back':[(31,30,40,41),(57,30,66,41)]}
if __name__=='__main__':
    for d in('front','se','right','ne','back','nw','left','sw'):
        F=[Image.open(B+d+'/wide/%02d.png'%i).convert('RGBA') for i in range(12)]
        b=F[0].crop((0,0,96,30)).getbbox();H=track(F,(b[0]+2,b[1]+1,b[2]-2,b[1]+13),3)
        print('%-6s шлем x'%d,[h[0] for h in H],'y',[h[1] for h in H])
        for s in SH[d]:
            T=track(F,s);X=[t[0]-h[0] for t,h in zip(T,H)];Y=[t[1]-h[1] for t,h in zip(T,H)]
            v=max(abs(T[(i+1)%12][0]-T[i][0])+abs(T[(i+1)%12][1]-T[i][1]) for i in range(12))
            print('   плечо на экране x',[t[0] for t in T],'y',[t[1] for t in T],'| от шлема x',X,'y',Y,'| размах x %d y %d, рывок %d'%(max(X)-min(X),max(Y)-min(Y),v))
