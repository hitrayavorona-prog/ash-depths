# Истлевший → игра: собирает все движения во всех восьми сторонах (тело + слой меча) в листы кадров и пишет src/js/17k8-ist.js.
# Лист на сторону; кадры всех сторон лежат в одном порядке: FP_IST.cl[имя]=[первый кадр, сколько]. Опора (px,py) — середина тела, низ стоп.
# python3 vigru.py [лист-проверки.png]
import sys,os,json,io,base64
from PIL import Image
import storony as S,oruzhie as O
ORD=['east','south-east','south','south-west','west','north-west','north','north-east']            # как fpDir в игре: 0 — вправо, дальше по часовой
CL=[('pokoj','A-pokoj'),('walk','P3-B5'),('start','T2-start'),('go','T2-go'),('u1','T2-udar-1'),('u4','T2-udar-4'),('u7','T2-udar-7'),('u10','T2-udar-10'),
    ('s1','T2-stop-1'),('s4','T2-stop-4'),('s7','T2-stop-7'),('s10','T2-stop-10'),('ataka','B3-ataka-a'),('uron','B2-uron'),('smert','A-smert-nazad')]
def anchor(dr,kk):
    """опора стороны: середина таза и низ стоп в покое, по оценке суставов; вправо — прежняя (45, 81)"""
    def m(d):
        xs=[];ys=[]
        for i in range(8):
            k=kk.get(S.key('A-pokoj',d,i))
            if k and 'RIGHT HIP' in k and 'LEFT HIP' in k and 'RIGHT LEG' in k and 'LEFT LEG' in k:
                xs.append((k['RIGHT HIP'][0]+k['LEFT HIP'][0])/2);ys.append((k['RIGHT LEG'][1]+k['LEFT LEG'][1])/2)
        return sum(xs)/len(xs),sum(ys)/len(ys)
    e=m('east');a=m(dr);return 45+a[0]-e[0],81+a[1]-e[1]
def main(check=None):
    kk=O.K();F={};A={}
    for d in ORD:
        A[d]=anchor(d,kk);F[d]=[]
        for _,c in CL:F[d]+=S.build(c,d)
    cl={};i=0
    for n,c in CL:
        k=len(S.frames(c,'east'));cl[n]=[i,k];i+=k
    N=i;L=T=0;Rr=B=0                                   # общий размер кадра: от опоры влево/вверх/вправо/вниз по всем кадрам всех сторон
    for d in ORD:
        ax=A[d][0]+O.PAD[0];ay=A[d][1]+O.PAD[1]
        for im in F[d]:
            b=im.getbbox()
            if b:L=max(L,ax-b[0]);T=max(T,ay-b[1]);Rr=max(Rr,b[2]-ax);B=max(B,b[3]-ay)
    L=int(L+1.5);T=int(T+1.5);Rr=int(Rr+1.5);B=int(B+1.5);cw=L+Rr;ch=T+B;cols=10;rows=(N+cols-1)//cols;src=[];tot=0
    for d in ORD:
        ax=round(A[d][0]+O.PAD[0]);ay=round(A[d][1]+O.PAD[1]);Sh=Image.new('RGBA',(cols*cw,rows*ch),(0,0,0,0))
        for j,im in enumerate(F[d]):
            Sh.alpha_composite(im.crop((ax-L,ay-T,ax+Rr,ay+B)) if ax-L>=0 and ay-T>=0 else im,((j%cols)*cw,(j//cols)*ch))
        q=Sh.quantize(colors=128,method=2,dither=0);b=io.BytesIO();q.save(b,'PNG',optimize=True);tot+=len(b.getvalue());src.append('data:image/png;base64,'+base64.b64encode(b.getvalue()).decode())
        if check and d==check[1]:q.convert('RGBA').save(check[0])
    js='/* Истлевший: кадры всех движений в восьми сторонах (собрано docs/design/enemy/istlevshij/tools/vigru.py — руками не править). Стороны: 0 вправо, дальше по часовой. Меч — слой, вплавлен при сборке; исходники слоя — в docs */\n'
    js+='const FP_IST='+json.dumps(dict(cw=cw,ch=ch,px=L,py=T,cols=cols,n=N,cl=cl),separators=(',',':'))[:-1]+',src:[\n'+',\n'.join(json.dumps(s) for s in src)+']};\n'
    open(os.path.join(O.R,'..','..','..','..','src','js','17k8-ist.js'),'w',encoding='utf-8').write(js)
    print('кадр',cw,ch,'опора',L,T,'кадров',N,'PNG всего КБ',tot//1024,'JS КБ',len(js)//1024,{d:(round(A[d][0],1),round(A[d][1],1)) for d in ORD})
if __name__=='__main__':main((sys.argv[1],sys.argv[2]) if len(sys.argv)>2 else None)
