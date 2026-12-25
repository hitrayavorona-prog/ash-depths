# Обычный шаг вниз-влево: старый тонкий меч заменить эталонным по той же линии (остриё на прежнем месте)
import sys,math,os;sys.path.insert(0,'.')
from PIL import Image
import hold,pose8draw as pd
B='/home/user/ash-depths/docs/design/hero/blue/'
def run(src,dst):
    os.makedirs(dst,exist_ok=True);out=[]
    for i in range(12):
        im=Image.open(src+'/%02d.png'%i).convert('RGBA');p=im.load()
        br=lambda x,y:p[x,y][3]>40 and sum(p[x,y][:3])>450
        # клинок: яркая полоса шириной 3 по диагонали вниз-влево, от острия вверх
        ty=max(y for y in range(60,90) for x in range(4,40) if br(x,y));tx=min(x for x in range(4,40) if br(x,ty));P=[(tx,ty)];x,y=tx,ty
        u=(0,0);gx=gy=0
        out.append((im,(tx+1,ty),u,(gx,gy)))
    U=(-19/29.83,23/29.83);st=hold.ST[hold.KIND];L=28.62
    for i,(im,tip,u,g) in enumerate(out):
        p=im.load();h=(round(tip[0]-U[0]*(L+3.5)),round(tip[1]-U[1]*(L+3.5)));V=(U[0]*L,U[1]*L)
        for (x,y),c in hold.sword(h,V,st).items():
            if 0<=x<96 and 0<=y<96:p[x,y]=c
        F=pd.fist(h)
        for q,c in F.items():p[q]=c
        hold.leather(im,h,h,V,st,F);im.save(dst+'/%02d.png'%i)
run(B+'sw/walk','ab2w/sw')
W=Image.new('RGB',(6*384,2*384),(120,105,90))
for i in range(12):
    im=Image.open('ab2w/sw/%02d.png'%i).resize((384,384),0);W.paste(im,((i%6)*384,(i//6)*384),im)
W.save('sw_new.png')
