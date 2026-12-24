import glob,os,json,numpy as np
from PIL import Image
R='/home/user/ash-depths/docs/design/hero/blue/'
def A(f):return np.asarray(Image.open(f).convert('RGBA')).astype(int)
def sil(a,top,r0,r1):
    m=a[top+r0:top+r1,:,3]>40;xs=[np.where(r)[0] for r in m];return max(x.max()-x.min()+1 for x in xs if len(x)),min(x.min() for x in xs if len(x)),max(x.max() for x in xs if len(x))
for d in('front','back','se','sw','ne','nw','right','left'):
    I=R+d+'/idle.png';I=I if os.path.exists(I) else sorted(glob.glob(R+'idle/north/*'))[0]
    F=sorted(glob.glob(R+d+'/wide/*.png')) or sorted(glob.glob(R+'wide/north/*.png'))
    o=[]
    for f in [I]+F:
        a=A(f);top=np.where((a[...,3]>40).any(1))[0].min();h=a[top:top+12,:,3]>40;hx=np.where(h.any(0))[0];c=(hx.min()+hx.max())/2
        w,l,r=sil(a,top,16,32);o.append((w,round(c-l),round(r-c)))
    w=[q[0] for q in o[1:]];print('%-6s шлем %d | ширина от плеч до локтей: стойка %d, шаг %d–%d | влево от головы %d–%d, вправо %d–%d'%(d,hx.max()-hx.min()+1,o[0][0],min(w),max(w),min(q[1] for q in o[1:]),max(q[1] for q in o[1:]),min(q[2] for q in o[1:]),max(q[2] for q in o[1:])))
# кость: длины руки в скелете исходных стоек
for d in('ne','nw','se','sw','n','s','e','w'):
    f='sk_%s.json'%{'ne':'north-east','nw':'north-west','se':'south-east','sw':'south-west'}.get(d,d)
    if not os.path.exists(f):print(d,'нет скелета');continue
    k={q['label']:(q['x']*96,q['y']*96) for q in json.load(open(f))['keypoints']};D=lambda a,b:np.hypot(k[a][0]-k[b][0],k[a][1]-k[b][1])
    print(d,' '.join('%s: плечо–локоть %.0f, локоть–кисть %.0f, кисть от бедра вбок %.0f'%(s,D(s+' SHOULDER',s+' ELBOW'),D(s+' ELBOW',s+' ARM'),abs(k[s+' ARM'][0]-k[s+' HIP'][0])) for s in('RIGHT','LEFT')))
