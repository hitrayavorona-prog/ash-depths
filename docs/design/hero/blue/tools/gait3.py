# Образец «вправо и влево»: плечи лесенкой (шаг — спокойно, широкий — умеренно, бег — энергично), бег с дальним выносом ноги.
import sys,json,math,base64;sys.path.insert(0,'.')
import api,gait as g,gait2 as h
from PIL import Image
_leg=g.leg
def leg(p,G):
    x,y,t=_leg(p,G)
    if G.get('over') and p>G['duty']: # в полёте передняя нога выносится дальше места постановки и возвращается к нему
        u=(p-G['duty'])/(1-G['duty']);k=max(0,(u-.35)/.65);x+=G['over']*math.sin(math.pi*k)**1.0;y+=G['over']*.25*math.sin(math.pi*k)
    return x,y,t
g.leg=leg
W2=dict(g.W,sh=.9,la=3.6,sw=1.0,pel=1.2)
V2=dict(h.V,sh=3.4,pel=2.1)
J2=dict(g.J,L=80,duty=.35,strike=12,toe=-13,roll=9,pitch=62,lift=4.2,early=.75,over=4.5,bob=1.6,low=2.0,lean=4.4,pel=2.8,sh=2.7,la=7,sw=2.4)
def cape(src,out,k,amt): # плащ исходной стойки отводится назад: каждая строка сдвигается, просвет закрывается тканью
    im=Image.open(src).convert('RGBA');p=im.load();q=im.copy().load()
    for y in range(41,72):
        s=int(round(amt*((y-40)/31)**1.2))
        xs=[x for x in range(54,70) if q[x,y][3]>40]
        if not xs or s<1:continue
        # граница плаща слева: первая точка синей ткани правее тела
        b=[x for x in xs if q[x,y][2]-q[x,y][0]>18 and sum(q[x,y][:3])<230 and x>=k(y)]
        if not b:continue
        x0,x1=min(b),max(xs)
        for x in range(x1,x0-1,-1):p[x+s,y]=q[x,y]
        w=max(1,x1-x0-1)
        for x in range(x0,x0+s):p[x,y]=q[x0+(x-x0)%w,y]
    im.save(out)
def send(F,ref,R,dr,name,seed,act):
    F=[F[-1]]+F+[F[0]];C=lambda v:round(min(1,max(0,v/96)),4)
    kp=lambda P:[{"label":k,"x":C(P[k][0]),"y":C(P[k][1]),"z_index":int(round(R[k][2]))} for k in P]
    r0=[{"label":k,"x":v[0]/96,"y":v[1]/96,"z_index":int(round(v[2]))} for k,v in R.items()]
    r=api.call('POST','/animate-with-skeleton-v3',{"description":"knight in worn pale steel plate armor, closed great helm, dark slate blue cape, straight steel longsword held low and steady in the right hand","action":act,"direction":dr,"view":"low top-down","first_frame":{"type":"base64","base64":base64.b64encode(open(ref,'rb').read()).decode(),"format":"png"},"first_frame_keypoints":r0,"keypoints":[kp(P) for P in F],"seed":seed})
    print(name,json.dumps(r)[:110]);json.dump(r,open('job_%s.json'%name,'w'))
if __name__=='__main__':
    cape('refn_w.png','refc_w.png',lambda y:55,7);cape('refn_w.png','refr_w.png',lambda y:55,13)
    A={'er':(g.frames(J2,10)[0],'ref_e2.png',g.R,'east','heavy jog'),'wr':(h.west(dict(J2,sh=4.2),10),'refr_w.png',h.RW,'west','heavy jog'),
     'ew':(g.frames(W2,12)[0],'ref_e2.png',g.R,'east','heavy walk'),'ww':(h.west(dict(W2,sh=1.3),12),'refc_w.png',h.RW,'west','heavy walk'),'wv':(h.west(dict(V2,sh=4.2),12),'refc_w.png',h.RW,'west','heavy wide walk')}
    import shutil;shutil.copy('/home/user/ash-depths/docs/design/hero/blue/right/idle.png','ref_e2.png')
    ims=[]
    for k,v in A.items():
        h.draw(v[0],'k_%s.png'%k);ims.append(Image.open('k_%s.png'%k));print(k,'прав',[round(P['RIGHT LEG'][0]) for P in v[0]],'лев',[round(P['LEFT LEG'][0]) for P in v[0]])
    S=Image.new('RGB',(max(i.width for i in ims),sum(i.height for i in ims)));y=0
    for i in ims:S.paste(i,(0,y));y+=i.height
    S.resize((S.width*3//4,S.height*3//4)).save('k.png')
    a,b=[Image.open(f).crop((20,10,84,84)).resize((448,518),0) for f in('refc_w.png','refr_w.png')];c=Image.new('RGBA',(896,518),'#8a7a6a');c.alpha_composite(a);c.alpha_composite(b,(448,0));c.convert('RGB').save('cp.png')
    if len(sys.argv)>2:
        for k in sys.argv[2].split(','):v=A[k];send(*v[:4],k+sys.argv[1],int(sys.argv[1]),v[4])
