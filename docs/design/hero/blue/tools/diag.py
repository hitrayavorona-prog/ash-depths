# Диагонали: тот же расчёт шага, что «вправо/влево/лицом», спроецированный на сторону. Вперёд = (cos a, K sin a), вправо от героя = (-sin a, K cos a).
import sys,json,math;sys.path.insert(0,'.')
import gait as g,gait2 as h,gait3 as G3,swd
from PIL import Image
T=2*math.pi;K=.42;RT=.7071
A={'se':('south-east',45),'sw':('south-west',135),'nw':('north-west',225),'ne':('north-east',315)}
R={k:{q['label']:(q['x']*96,q['y']*96,q['z_index']) for q in json.load(open('sk_%s.json'%d))['keypoints']} for k,(d,_) in A.items()}
def frames(k,G,N,sh):
    a=math.radians(A[k][1]);F=(math.cos(a),K*math.sin(a));S=(-math.sin(a),K*math.cos(a));r=R[k];o=[]
    c=((r['RIGHT LEG'][0]+r['LEFT LEG'][0])/2,(r['RIGHT LEG'][1]+r['LEFT LEG'][1])/2+.3)
    hc=((r['RIGHT HIP'][0]+r['LEFT HIP'][0])/2,)
    for i in range(N):
        p=i/N;tw=math.cos(T*(p-.02));bob=G['bob']*math.cos(2*T*(p-G['bobph']));low=G['low'];P={}
        sway=1.0*math.sin(T*(p-.03)) # к опорной ноге: правая опорная — вправо от героя
        pr=lambda b,f,l,z:(b[0]+f*F[0]+l*S[0],b[1]+f*F[1]+l*S[1]-z)
        for s,q,t in((1,p%1,1),(-1,(p+.5)%1,-1)):
            n='RIGHT' if s>0 else 'LEFT';fx,fy,_=g.leg(q,G);hf=G['pel']*tw*t
            hz=19.3-bob-low;kn,an,_=g.ik((hf,-hz),(fx,-fy),10,9.7) # ось y вниз
            b=(hc[0],c[1]);sw=max(0,min(1,fy/3))
            P[n+' HIP']=pr(b,hf,s*5.6+sway,hz);P[n+' KNEE']=pr(b,kn[0],s*(6.6-.6*sw)+sway*.5,-kn[1]);P[n+' LEG']=pr(b,an[0],s*(7.0-1.3*sw),-an[1])
        ub=bob*.85+low;ln=G['lean'];sd=sh*tw
        def U(j,f=0,l=0,dy=0):P[j]=(r[j][0]+f*F[0]+(l+sway*.7)*S[0],r[j][1]+ub+f*F[1]+(l+sway*.7)*S[1]+dy)
        U('NECK',ln);U('RIGHT SHOULDER',ln-sd);U('LEFT SHOULDER',ln+sd)
        U('RIGHT ELBOW',ln*.6-sd*1.2);U('RIGHT ARM',ln*.4-G['sw']*tw)
        U('LEFT ELBOW',ln*.6+sd*1.1+G['la']*.45*tw);U('LEFT ARM',ln*.4+G['la']*tw,0,-abs(tw)*1.0)
        for j in('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'):
            U(j,ln*1.1);P[j]=(P[j][0],P[j][1]-ub*.25)
        o.append(P)
    return o
def blade_se(N=24):
    P={}
    for (x,y),c in swd.west(N)[0].items():P[(-x,y)]=c
    G={(-x,y):c for (x,y),c in swd.west(N)[1].items()};return P,G
def blade_sw(N=23): # вниз, чуть влево: на 10 вниз 1 влево
    P={};C=swd
    for i in range(N):
        y=i+2;x=-(y//10);P[(x,y)]=C.RI if i<N-1 else C.LI
        if i<N-3:P[(x-1,y)]=C.LI if i<N-8 else C.MI;P[(x+1,y)]=C.DK if i<N-8 else C.ED
    B=C.outline(P);G={(x,0):C.RI if abs(x)<=1 else C.LI if x<0 else C.MI for x in range(-4,5)};return B,G
def stamp(im,g0,B,G,vis=lambda x,y:True):
    p=im.load()
    for D in(B,G):
        for (x,y),c in D.items():
            if vis(g0[0]+x,g0[1]+y):p[g0[0]+x,g0[1]+y]=c
if __name__=='__main__':
    for k in A:G=None
    # чистые исходные стойки: ровный меч
    im=Image.open('ref_south-east.png').convert('RGBA');p=im.load();g0=(44,57)
    for x in range(46,73):
        for y in range(54,76):
            d=y-(g0[1]+(x-g0[0])*.5)
            if p[x,y][3] and abs(d)<=4 and sum(p[x,y][:3])/3>75 and (p[x,y][2]>=p[x,y][0] or x>56):p[x,y]=swd.K if x<57 else (0,0,0,0)
            elif x>61 and p[x,y][3] and y<72:p[x,y]=(0,0,0,0)
    stamp(im,g0,*blade_se());im.save('refn_se.png')
    im=Image.open('ref_south-west.png').convert('RGBA');p=im.load()
    for x in range(28,37):
        for y in range(55,82):
            if p[x,y][3]:p[x,y]=(0,0,0,0)
    stamp(im,(36,54),*blade_sw());im.save('refn_sw.png')
    for k in('ne','nw'):Image.open('ref_%s.png'%A[k][0]).save('refn_%s.png'%k)
    L=[];W=Image.new('RGBA',(4*50*8,72*8),'#8a7a6a')
    for i,k in enumerate(A):W.alpha_composite(Image.open('refn_%s.png'%k).crop((24,14,74,86)).resize((400,576),0),(i*400,0))
    W.convert('RGB').save('rd.png')
    Q={}
    for k in A:
        for m,GG,sh,act in(('w',G3.W2,1.3,'heavy walk'),('v',G3.V2,3.0,'heavy wide walk')):
            F=frames(k,GG,12,sh);Q[k+m]=(F,'refn_%s.png'%k,R[k],A[k][0],act);h.draw(F,'kd.png');L.append(Image.open('kd.png').copy())
    S=Image.new('RGB',(L[0].width,L[0].height*8));[S.paste(i,(0,j*L[0].height)) for j,i in enumerate(L)];S.resize((S.width//2,S.height//2)).save('k.png')
    if len(sys.argv)>2:
        for n in sys.argv[2].split(','):v=Q[n];G3.send(*v[:4],n+sys.argv[1],int(sys.argv[1]),v[4])
