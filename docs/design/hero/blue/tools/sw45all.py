import sys,os,glob
sys.path.insert(0,'.')
from PIL import Image,ImageDraw
import sw45
AN={'walk':[(36,55),(35,55),(35,55),(35,54),(35,54),(35,55),(35,56),(35,56),(35,55),(36,54),(36,54),(36,55)],
'wide':[(34,54),(34,54),(34,54),(34,54),(34,55),(34,56),(35,57),(35,57),(35,56),(35,55),(34,54),(34,54)]}
J=[('idle',(36,54))]+[('%s/%02d'%(k,i),g) for k in AN for i,g in enumerate(AN[k])]
R=lambda a,L:dict(zip(range(a,a+len(L)),L))
# левый край передней ноги по строкам (с 57-й) в исходниках широкого шага: там меч был позади ноги
LG={0:R(57,[33,32,31,31,31,31,32,32,32,32,32,32,31,30,28,27,27,27,28]),1:R(57,[33,32,32,32,32,32,32,33,33,33,34,34,33,33,32,31,30,30,31]),2:R(57,[34,33,33,33,33,33,34,34,34,35,36,36,36,34,33,32,32,33]),
10:R(57,[34,33,33,33,34,34]+[35]*10),11:R(57,[33,32,32,32,32,32,32,33,33,33,33,33,32,31,30,29,29,29])}
# кадр: из какого кадра широкого шага взята нога и на сколько сдвинута
SRC={'walk0':(0,1,0),'walk1':(1,2,0),'walk2':(2,1,0),'walk9':(10,3,-2),'walk10':(10,2,0),'walk11':(11,1,0),'idle':(2,2,-1),
'wide0':(0,0,0),'wide1':(1,0,0),'wide2':(2,0,0),'wide9':(10,2,-2),'wide10':(10,0,0),'wide11':(11,0,0)}
def leg(n):
    if n not in SRC:return None
    i,dx,dy=SRC[n];q=Image.open('gen/swv41/%02d.png'%(i+1)).convert('RGBA').load();P={}
    if n[:4]!='wide' or dx:
        for y in range(65+dy,78):
            for x in range(27,46):P[(x,y)]=(0,0,0,0)
    for y,l in LG[i].items():
        for x in range(l,40 if y<64 else 44):
            c=q[x,y]
            if c[3]>40:P[(x+dx,y+dy)]=(0,0,0,255) if x==l else c
            elif n[:4]=='wide' and not dx:P[(x,y)]=(0,0,0,0)
    return P
def main(out='sw_new'):
    for n,g in J:
        im=sw45.put(Image.open('sw_base/%s.png'%n).convert('RGBA'),g,leg=leg(n.replace('/0','').replace('/','')));os.makedirs(os.path.dirname(out+'/'+n),exist_ok=True);im.save('%s/%s.png'%(out,n))
def view(d,o,box=(12,40,48,80),Z=9,c=7):
    w,h=(box[2]-box[0])*Z,(box[3]-box[1])*Z;W=Image.new('RGB',(c*(w+6),((len(J)+c-1)//c)*(h+18)),'#5b4636');D=ImageDraw.Draw(W)
    for i,(n,g) in enumerate(J):
        X,Y=(i%c)*(w+6),(i//c)*(h+18);s=Image.open('%s/%s.png'%(d,n)).convert('RGBA').crop(box).resize((w,h),0);W.paste(s,(X,Y+18),s);D.text((X+4,Y+3),n+' '+str(g),fill='yellow')
    W.save(o)
if __name__=='__main__':main();view('sw_base','b0.png');view('sw_new','b1.png')
