# Скелеты для PixelLab (animate-with-skeleton-v3): W — шаг, V — широкий, J — бег. Кадры в игре: walk — зерно 21, wide — 33, run — 5; на запрос шли кадры с повтором края.
# Походка по расчёту: опорная стопа едет назад ровно со скоростью пола, таз и плечи работают в противоход, колени — обратная кинематика.
import sys,json,math,base64;sys.path.insert(0,'.')
import api
from PIL import Image,ImageDraw
T=2*math.pi;R={k['label']:(k['x']*96,k['y']*96,k['z_index']) for k in json.load(open('sk_e.json'))['keypoints']}
def leg(p,G):
    """p — фаза ноги 0..1, 0 = постановка. -> (x стопы относ. таза, подъём, наклон стопы град)"""
    L,D,s0,toe=G['L'],G['duty'],G['strike'],G['toe'];F=7.
    def st(q): # опора
        x=s0-L*q;tx=x+F # носок, если стопа плоская
        if tx>=toe+G['roll']:return x,(1.0*max(0,1-q/.06) if G['heel'] else 0),0
        k=min(1,(toe+G['roll']-tx)/G['roll']);a=math.radians(G['pitch']*k);return tx-F*math.cos(a),F*math.sin(a),G['pitch']*k
    if p<D:return st(p)
    x0,y0,_=st(D);u=(p-D)/(1-D);e=u*u*(3-2*u);x1=s0
    return x0+(x1-x0)*(e*.75+u*.25),y0*(1-u)**1.5+G['lift']*math.sin(math.pi*u**G['early']),0
def ik(h,a,l1,l2):
    dx,dy=a[0]-h[0],a[1]-h[1];d=math.hypot(dx,dy);m=(l1+l2)*.995
    if d>m:a=(h[0]+dx*m/d,h[1]+dy*m/d);dx,dy=a[0]-h[0],a[1]-h[1];d=m
    c=(l1*l1+d*d-l2*l2)/(2*l1*d);t=math.atan2(dy,dx)-math.acos(max(-1,min(1,c)));return (h[0]+l1*math.cos(t),h[1]+l1*math.sin(t)),a,d/(l1+l2)
def frames(G,N):
    out=[];chk=[]
    for i in range(N):
        p=(i+G.get('ph0',0))/N;q=(p+.5)%1
        bob=G['bob']*math.cos(2*T*(p-G['bobph'])) # + = ниже
        tw=math.cos(T*(p-.02)) # правая (ближняя) нога впереди -> +1
        P={}
        rh=(R['RIGHT HIP'][0]+G['pel']*tw+G['cx'],54.9+bob+G['low']);lh=(R['LEFT HIP'][0]-1.5-G['pel']*tw+G['cx'],53+bob+G['low'])
        cx=47+G['cx']
        fx,fy,_=leg(p%1,G);kn,an,s=ik(rh,(cx-1.2+fx,74.3-fy),10,9.6);P['RIGHT HIP'],P['RIGHT KNEE'],P['RIGHT LEG']=rh,kn,an;chk.append((round(an[0],1),round(74.3-an[1],1),round(s,2)))
        fx,fy,_=leg(q,G);kn,an,s2=ik(lh,(cx+.6+fx,71.2-fy*.95),9.6,9.2);P['LEFT HIP'],P['LEFT KNEE'],P['LEFT LEG']=lh,kn,an
        ub=bob*.85+G['low'];ln=G['lean'];sh=G['sh']*tw
        def U(k,dx,dy=0):P[k]=(R[k][0]+dx+G['cx'],R[k][1]+ub+dy)
        U('NECK',ln);U('RIGHT SHOULDER',ln-sh,.4*math.sin(T*p));U('LEFT SHOULDER',ln+sh,-.4*math.sin(T*p))
        U('RIGHT ELBOW',ln*.6-sh*1.3+G['ebx']);U('RIGHT ARM',ln*.4-G['sw']*tw+G['hx'],G['hy'])
        U('LEFT ELBOW',ln*.6+sh*1.2+G['la']*.45*tw-1);U('LEFT ARM',ln*.4+G['la']*tw+G['lhx'],-abs(tw)*1.2+G['lhy'])
        for k in('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'):U(k,ln*1.15,-ub*.25+G['hd'])
        out.append(P)
    return out,chk
W=dict(L=47,duty=.58,strike=9.5,toe=-10.5,roll=7,pitch=50,heel=1,lift=2.2,early=.8,bob=1.0,bobph=.06,pel=1.4,low=.9,cx=0,lean=1.0,sh=2.0,sw=1.8,la=5,ebx=0,hx=0,hy=0,lhx=-1,lhy=1,hd=0)
V=dict(W,L=56,duty=.55,strike=11.5,toe=-12,roll=9,pitch=55,lift=3.0,bob=1.4,low=1.5,lean=1.8,pel=1.9,sh=2.3,la=6) # широкий шаг
J=dict(L=68,duty=.37,strike=7.5,toe=-10.5,roll=9,pitch=58,heel=0,lift=6.0,early=.72,bob=1.7,bobph=.17,pel=1.8,low=1.6,cx=0,lean=3.2,sh=2.4,sw=2.2,la=6,ebx=-1.5,hx=1,hy=-2.0,lhx=0,lhy=-3,hd=.6)
B=[('NECK','RIGHT SHOULDER'),('NECK','LEFT SHOULDER'),('RIGHT SHOULDER','RIGHT ELBOW'),('RIGHT ELBOW','RIGHT ARM'),('LEFT SHOULDER','LEFT ELBOW'),('LEFT ELBOW','LEFT ARM'),('NECK','RIGHT HIP'),('NECK','LEFT HIP'),('RIGHT HIP','RIGHT KNEE'),('RIGHT KNEE','RIGHT LEG'),('LEFT HIP','LEFT KNEE'),('LEFT KNEE','LEFT LEG'),('NECK','NOSE')]
def draw(F,fn):
    Z=4;S=Image.new('RGB',(len(F)*56*Z,60*Z),'#222');d=ImageDraw.Draw(S)
    for i,P in enumerate(F):
        o=lambda k:((P[k][0]-20+i*56)*Z,(P[k][1]-20)*Z)
        for a,b in B:d.line([o(a),o(b)],fill='#e04' if 'RIGHT' in b else '#4af' if 'LEFT' in b else '#fff',width=4)
        d.line([(i*56*Z,(78-20)*Z),((i+1)*56*Z,(78-20)*Z)],fill='#555')
    S.save(fn)
def send(F,name,seed,act):
    b=lambda f:{"type":"base64","base64":base64.b64encode(open(f,'rb').read()).decode(),"format":"png"}
    kp=lambda P:[{"label":k,"x":round(min(1,max(0,v[0]/96)),4),"y":round(min(1,max(0,v[1]/96)),4),"z_index":int(round(R[k][2]))} for k,v in P.items()]
    ref=[{"label":k,"x":v[0]/96,"y":v[1]/96,"z_index":int(round(v[2]))} for k,v in R.items()]
    r=api.call('POST','/animate-with-skeleton-v3',{"description":"knight in worn pale steel plate armor, closed great helm, dark slate blue cape, straight steel longsword held low and steady in the right hand","action":act,"direction":"east","view":"low top-down","first_frame":b('ref_e.png'),"first_frame_keypoints":ref,"keypoints":[kp(P) for P in F],"seed":seed})
    print(name,json.dumps(r)[:200]);json.dump(r,open('job_%s.json'%name,'w'))
if __name__=='__main__':
    a,c=frames(W,12);b,e=frames(J,10);draw(a,'gw.png');draw(b,'gj.png');print('шаг',c);print('бег',e)
    if len(sys.argv)>1:
        s=int(sys.argv[1]);send(a,'gw%d'%s,s,'heavy walk');send(b,'gj%d'%s,s,'heavy jog')
