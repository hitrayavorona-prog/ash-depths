# Эталонный меч в кадры этапа «бег, плечи, диагонали»: место по кадру, форма всегда одна
import sys,glob,os;sys.path.insert(0,'.')
import swd,st2,st3,sword as SE_,diag
from PIL import Image
K=swd.K;CL=(0,0,0,0);lum=st3.lum
def fr(n):return [Image.open(f).convert('RGBA') for f in sorted(glob.glob('gen/%s/*.png'%n))[1:-1]]
E=SE_.sword();SB,SG=diag.blade_se();VB,VG=diag.blade_sw()
def iso(p,new,x0,x1,y0,y1,n=3,dark=999):
    for _ in range(2):
        for x in range(x0,x1):
            for y in range(y0,y1):
                if 0<x<95 and 0<y<95 and p[x,y][3]>0 and (x,y) not in new and lum(p[x,y])<dark and sum(p[x+a,y+b][3]>40 and (x+a,y+b) not in new for a in(-1,0,1) for b in(-1,0,1))<=n:p[x,y]=CL
def east(im,g):
    p=im.load();new={(g[0]+x,g[1]+y):c for (x,y),c in E.items()}
    for x in range(g[0]+2,min(95,g[0]+29)):
        for y in range(g[1]-6,g[1]+13):
            d=y-(g[1]+(x-g[0])//4)
            if (x,y) in new or not p[x,y][3] or abs(d)>4:continue
            if d<0:p[x,y]=CL if x>g[0]+5 else (K if lum(p[x,y])>95 else p[x,y])
            elif lum(p[x,y])>105 and d<=3 and p[x,y][2]>=p[x,y][0]:p[x,y]=K
    for k,c in new.items():p[k]=c
    iso(p,new,g[0]+3,95,g[1]-7,g[1]+14,3,60)
def se(im,g):
    p=im.load();new={(g[0]+x,g[1]+y):c for D in(SB,SG) for (x,y),c in D.items()}
    for x in range(g[0]+2,min(95,g[0]+29)):
        for y in range(g[1]-4,g[1]+18):
            d=y-(g[1]+(x-g[0])*.5)
            if (x,y) in new or not p[x,y][3] or abs(d)>3.5:continue
            if lum(p[x,y])>105 and p[x,y][2]>=p[x,y][0]-4:p[x,y]=K
    for k,c in new.items():p[k]=c
    iso(p,new,g[0]+12,95,g[1]+2,g[1]+20,3,60)
def sw(im,g,tilt=0):
    p=im.load();new={(g[0]+x,g[1]+y):c for D in(VB,VG) for (x,y),c in D.items()}
    for y in range(g[1]+2,min(95,g[1]+28)):
        for x in range(g[0]-14,g[0]+5):
            if (x,y) in new or not p[x,y][3]:continue
            ax=g[0]-tilt*(y-g[1])
            if abs(x-ax)<=3.2:
                if x<g[0]-3 and tilt and p[x-1,y][3]<40 or x<=g[0]-3:p[x,y]=CL
                elif lum(p[x,y])>120 and p[x,y][2]>=p[x,y][0]:p[x,y]=K
    for y in range(g[1]+2,min(95,g[1]+30)):
        for x in range(g[0]-14,g[0]+4):
            if (x,y) not in new and (tilt and x<g[0]-1 and y>g[1]+5 or y>g[1]+21 and x>g[0]-6 and lum(p[x,y])<60):p[x,y]=CL
    for k,c in new.items():p[k]=c
    iso(p,new,g[0]-14,g[0]+4,g[1]+2,g[1]+28,3,999)
AN={'er41':[(51,56),(51,58),(53,58),(54,56),(55,55),(56,55),(56,57),(55,58),(55,56),(51,56)],
'ew41':[(50,59),(50,60),(50,59),(51,58),(51,58),(52,58),(52,59),(52,59),(52,59),(51,58),(51,58),(50,59)],
'wr41':[(39,53),(39,54),(38,55),(37,54),(37,54),(36,54),(37,55),(38,55),(38,53),(38,52)],
'ww41':[(42,56),(41,56),(41,55),(39,54),(38,54),(38,55),(38,56),(38,56),(38,55),(39,54),(40,54),(41,55)],
'wv41':[(42,57),(42,56),(40,55),(39,54),(38,54),(37,56),(37,57),(37,57),(37,56),(39,54),(39,54),(41,55)],
'sev41':[(43,58),(43,59),(43,58),(44,57),(44,57),(45,58),(46,60),(46,60),(45,59),(44,57),(44,57),(43,58)],
'sew41':[(43,58),(43,58),(43,58),(44,57),(44,57),(45,58),(45,59),(45,59),(45,58),(44,57),(44,57),(43,58)],
'sww41':[(36,55),(35,55),(35,55),(35,54),(35,54),(35,55),(35,56),(35,56),(35,55),(36,54),(36,54),(36,55)],
'swv41':[(34,54),(34,54),(34,54),(34,54),(34,55),(34,56),(35,57),(35,57),(35,56),(35,55),(34,54),(34,54)]}
if __name__=='__main__':
    for n in ('er41','ew41','wr41','ww41','wv41','sev41','sew41','sww41','swv41','nwv41','nww41','nev41'):
        os.makedirs('st/'+n,exist_ok=True)
        for i,im in enumerate(fr(n)):
            if n in AN:
                g=AN[n][i];k=n[:2]
                if n[0]=='e':east(im,g)
                elif n[0]=='w':st3.west(im,g)
                elif k=='se':se(im,g)
                else:sw(im,g,.5 if n=='swv41' and i in(0,1,2,10,11) else 0)
            st3.specks(im);im.save('st/%s/%02d.png'%(n,i))
