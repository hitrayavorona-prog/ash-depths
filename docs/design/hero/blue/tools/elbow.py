# стык «наплечник — предплечье»: насколько предплечье ездит относительно наплечника и сколько точек плеча меняется от кадра к кадру
import sys;sys.path.insert(0,'.')
import pauld
from PIL import Image
B='/home/user/ash-depths/docs/design/hero/blue/'
# предплечье и плечо (между наплечником и локтем) в кадре 0
FB={'right':[(40,48,48,56)],'left':[(43,48,51,56)],'se':[(30,46,38,54)],'sw':[(54,46,62,54)],'nw':[(31,48,39,56)],'ne':[(52,46,60,54)],'front':[(27,44,34,53),(60,44,67,53)]}
UB={'right':[(41,43,49,48)],'left':[(42,43,50,48)],'se':[(33,42,41,47)],'sw':[(53,44,61,49)],'nw':[(33,42,41,48)],'ne':[(52,43,60,48)],'front':[(30,40,38,45),(56,41,64,46)]}
if __name__=='__main__':
    for d in FB:
        F=[Image.open(B+d+'/wide/%02d.png'%i).convert('RGBA') for i in range(12)]
        for k,(b,u) in enumerate(zip(FB[d],UB[d])):
            X,Y=pauld.P[d][k][2:];r=[]
            for i,f in enumerate(F):
                o=pauld.off(F[0],f,b+(X[i],Y[i]),3)[1:];r.append((o[0]-X[i],o[1]-Y[i]))
            t=0
            for i in range(12):
                j=(i+1)%12;p,q=F[i].load(),F[j].load();t+=sum(sum(abs(p[x+X[i],y+Y[i]][c]-q[x+X[j],y+Y[j]][c]) for c in(0,1,2))>45 for x in range(u[0],u[2]) for y in range(u[1],u[3]))
            n=(u[2]-u[0])*(u[3]-u[1]);print(d,k+1,'предплечье−наплечник',r,'| плечо меняется %d%%'%(100*t/12/n))
