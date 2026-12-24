# Походка «влево» и «лицом к игроку»: та же механика, что у «вправо» (gait.py), фаза 0 — постановка правой ноги во всех сторонах.
import sys,json,math,base64;sys.path.insert(0,'.')
import api,swd,gait as g
from PIL import Image,ImageDraw
V=dict(g.W,L=56,duty=.55,strike=11.5,toe=-12,roll=9,pitch=55,lift=3.0,bob=1.4,low=1.5,lean=1.8,pel=1.9,sh=2.3,la=6)
T=2*math.pi
RW,RS=({k['label']:(k['x']*96,k['y']*96,k['z_index']) for k in json.load(open('sk_%s.json'%d))['keypoints']} for d in 'ws')
SM=95.1 # зеркало «вправо» → «влево»: сумма абсцисс
def west(G,N):
    a=[]
    for i in range(N):
        E=g.frames(dict(G,ph0=i+N/2),1)[0][0] if 0 else None
    F=g.frames(G,N)[0]
    for i in range(N):
        E=F[(i+N//2)%N];p=i/N;tw=math.cos(T*(p-.02)) # tw=1 — правая (дальняя) нога впереди
        P={}
        for n,m in(('RIGHT','LEFT'),('LEFT','RIGHT')):
            for k in('HIP','KNEE','LEG','SHOULDER'):x,y=E[n+' '+k];P[m+' '+k]=(SM-x,y)
        P['NECK']=(SM-E['NECK'][0],E['NECK'][1])
        ub=E['NECK'][1]-g.R['NECK'][1];ln=G['lean'];la=G['la']
        P['LEFT ELBOW']=(51.6-ln*.6-la*.4*tw,47.5+ub);P['LEFT ARM']=(48.6-ln*.4-la*.85*tw,54.8+ub-abs(tw)*1.0) # свободная рука — в противоход ноге
        P['RIGHT ELBOW']=(46.5-ln*.6+1.0*tw,44.3+ub);P['RIGHT ARM']=(44.0-ln*.4+1.4*tw,49.5+ub) # рука с мечом ходит мало
        for k in('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'):P[k]=(RW[k][0]-ln*1.15,RW[k][1]+ub*.75)
        a.append(P)
    return a
def south(G,N,K=.42):
    a=[]
    for i in range(N):
        p=i/N;tw=math.cos(T*(p-.02));bob=G['bob']*math.cos(2*T*(p-G['bobph']));low=G['low'];P={}
        sway=-1.1*math.sin(T*(p-.03)) # корпус над опорной ногой: правая опорная — влево по экрану
        for s,q,t in((-1,p%1,1),(1,(p+.5)%1,-1)):
            n='RIGHT' if s<0 else 'LEFT';fx,fy,_=g.leg(q,G);hf=G['pel']*tw*t # вперёд
            h=(hf,51.3+bob+low);kn,an,_=g.ik(h,(fx,70.3-fy),10,9.6)
            sw=max(0,min(1,fy/3)) # в переносе нога ближе к середине
            P[n+' HIP']=(47.6+s*5.0+sway,h[1]+K*.5*hf)
            P[n+' KNEE']=(47.6+s*(7.3-.8*sw)+sway*.5,kn[1]+K*kn[0]*.8)
            P[n+' LEG']=(47.6+s*(8.0-1.6*sw),an[1]+K*an[0])
        ub=bob*.85+low;sh=G['sh']*tw
        def U(k,dx=0,dy=0):P[k]=(RS[k][0]+dx+sway*.8,RS[k][1]+ub+dy)
        U('NECK');U('RIGHT SHOULDER',.5*abs(tw),-sh*.5);U('LEFT SHOULDER',-.5*abs(tw),sh*.5)
        U('LEFT ELBOW',-1.0*max(0,tw),sh*.7);U('LEFT ARM',-2.6*max(0,tw),G['la']*.55*tw-abs(tw)*.8)
        U('RIGHT ELBOW',0,-sh*.4);U('RIGHT ARM',.5*tw,-.8*tw)
        for k in('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'):P[k]=(RS[k][0]+sway*.7,RS[k][1]+ub*.75)
        a.append(P)
    return a
def draw(F,fn):
    Z=4;S=Image.new('RGB',(len(F)*50*Z,64*Z),'#222');d=ImageDraw.Draw(S)
    for i,P in enumerate(F):
        o=lambda k:((P[k][0]-23+i*50)*Z,(P[k][1]-18)*Z)
        for a,b in g.B:d.line([o(a),o(b)],fill='#e04' if 'RIGHT' in b else '#4af' if 'LEFT' in b else '#fff',width=4)
        d.line([(i*50*Z,60*Z),((i+1)*50*Z,60*Z)],fill='#555')
    S.save(fn)
def send(F,d,name,seed,act):
    R=RW if d=='w' else RS;dr={'w':'west','s':'south'}[d];F=[F[-1]]+F+[F[0]]
    kp=lambda P:[{"label":k,"x":round(P[k][0]/96,4),"y":round(P[k][1]/96,4),"z_index":int(round(R[k][2]))} for k in P]
    ref=[{"label":k,"x":v[0]/96,"y":v[1]/96,"z_index":int(round(v[2]))} for k,v in R.items()]
    r=api.call('POST','/animate-with-skeleton-v3',{"description":"knight in worn pale steel plate armor, closed great helm, dark slate blue cape, straight steel longsword held low and steady in the right hand","action":act,"direction":dr,"view":"low top-down","first_frame":{"type":"base64","base64":base64.b64encode(open('refn_%s.png'%d,'rb').read()).decode(),"format":"png"},"first_frame_keypoints":ref,"keypoints":[kp(P) for P in F],"seed":seed})
    print(name,json.dumps(r)[:120]);json.dump(r,open('job_%s.json'%name,'w'))
if __name__=='__main__':
    L=[west(g.W,12),west(V,12),south(g.W,12),south(V,12)]
    for i,F in enumerate(L):draw(F,'k%d.png'%i)
    ims=[Image.open('k%d.png'%i) for i in range(4)];S=Image.new('RGB',(ims[0].width,ims[0].height*4))
    for i,m in enumerate(ims):S.paste(m,(0,i*m.height))
    S.resize((S.width*3//4,S.height*3//4)).save('k.png')
    if len(sys.argv)>1:
        s=int(sys.argv[1])
        for F,d,n,a in zip(L,'wwss',('ww','wv','sw','sv'),('heavy walk','heavy wide walk')*2):send(F,d,n+str(s),s,a)
