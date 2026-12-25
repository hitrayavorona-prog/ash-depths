# Удар влево правой (дальней от нас) рукой — правило 26. Тело: PixelLab, свой рисунок движения (9 кадров, left/strike_src), меч наш.
# Углы меча — зеркало удара вправо (180° − угол), кисть — по кадрам тела. Меч за телом: рука дальняя, корпус и шлем его частично закрывают.
# Запуск из tools/: python3 strike_left.py  ->  left/strike/NN.png (+ промах NNm, попадание NNh), холст 128x126, тело сдвинуто на (32,30)
import sys,math,os;sys.path.insert(0,'.')
from PIL import Image
import hold,strike_build as sb
OX,OY=32,30;W,Hh=128,126;L=28.62;sb.OY,sb.W,sb.Hh=OY,W,Hh;B='/home/user/ash-depths/docs/design/hero/blue/left/'
FIST={1:(45,51),2:(57,17),3:(59,13),4:(36,15),5:(13.5,44),6:(17,55),7:(22,55),8:(35,50),9:(45,52)}
ANG={i:180-a for i,(h,a) in sb.POSE.items()}
POSE={i:((FIST[i][0]+OX,FIST[i][1]),ANG[i]) for i in FIST}
POSE_H={i:(POSE[i][0],180-a) for i,(h,a) in sb.POSE_H.items()};POSE_M={i:(POSE[i][0],180-a) for i,(h,a) in sb.POSE_M.items()}
sb.POSE=POSE;sb.TR={4:(3,(80,4),.3)};TRM={5:(4,(50,28),.5),6:(5,(44,50),.4)}
def frame(i,miss=False,hit=False):
    a=Image.open(B+'strike_src/%02d.png'%i).convert('RGBA');im=Image.new('RGBA',(W,Hh));im.paste(a,(OX,OY));p=im.load()
    h,ang=(POSE_H if hit else POSE_M if miss else {}).get(i,POSE[i]);h=(h[0],h[1]+OY);t=math.radians(ang);V=(L*math.cos(t),-L*math.sin(t))
    S=hold.sword(h,V,hold.ST[hold.KIND]);body={(x,y) for x in range(W) for y in range(Hh) if p[x,y][3]>40}
    if i in sb.TR and not miss and not hit:sb.trail(im,i,S)
    if miss and i in TRM:sb.trail(im,i,S,TRM[i],True)
    for (x,y),c in S.items():
        if 0<=x<W and 0<=y<Hh and (x,y) not in body:p[x,y]=c
    return sb.snap(im)
if __name__=='__main__':
    os.makedirs(B+'strike',exist_ok=True)
    for i in range(1,10):
        frame(i).save(B+'strike/%02d.png'%i)
        if i in TRM or i in POSE_M:frame(i,True).save(B+'strike/%02dm.png'%i)
        if i in POSE_H:frame(i,hit=True).save(B+'strike/%02dh.png'%i)
    z=4;S=Image.new('RGB',(9*100*z,126*z),(120,105,90))
    for i in range(1,10):
        c=Image.open(B+'strike/%02d.png'%i).crop((14,0,114,126)).resize((100,126)).resize((100*z,126*z),0);S.paste(c,((i-1)*100*z,0),c)
    S.save('/tmp/claude-0/s/447826742143/scratchpad/stl.png')
