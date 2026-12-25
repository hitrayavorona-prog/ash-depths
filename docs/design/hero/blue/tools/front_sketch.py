# ЭСКИЗ (в игру не идёт): поза «вниз» с мечом у правого бедра вместо «наискось перед собой». Сейчас вниз-влево 226°, вниз 315°, вниз-вправо 315° — на повороте вниз ↔ вниз-влево клинок перекидывается на 89°.
# Предлагается вниз 258°, длина 24 (укорочен: клинок смотрит на зрителя) — повороты 32° и 57°. Картинка и видео поворота: ../../show/eskiz-poza-vniz.png/.mp4
import json,math,sys,os;sys.path.insert(0,'.')
from PIL import Image,ImageDraw,ImageFont
import hold
ANG,LEN=258,24
d=json.load(open('../lay11.json'));F=d['front'];st=hold.ST[hold.KIND];b=Image.open('../front/idle_l.png').convert('RGBA')
def new():
    im=b.copy();q=im.load();t=math.radians(ANG)
    for (x,y),c in hold.sword(tuple(F['h'][0]),(math.cos(t)*LEN,-math.sin(t)*LEN),st).items():
        if 0<=x<96 and 0<=y<96:q[x,y]=c
    for x,y,*c in F['top']:q[F['h'][0][0]+x,F['h'][0][1]+y]=tuple(c)
    return im
I=lambda n:Image.open('../%s/idle.png'%n).convert('RGBA')
ROW=[('СЕЙЧАС',[I('sw'),I('front'),I('se')],[226,315,315]),('ПРЕДЛАГАЕТСЯ (эскиз)',[I('sw'),new(),I('se')],[226,ANG,315])]
if __name__=='__main__':
    z=5;f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);g=f.font_variant(size=17)
    W=Image.new('RGB',(3*80*z+40,2*(84*z+70)+10),(30,26,22));dr=ImageDraw.Draw(W)
    for r,(name,ims,A) in enumerate(ROW):
        oy=r*(84*z+70);dr.text((14,oy+8),name,font=f,fill=(240,192,96))
        dr.text((330,oy+12),'поворот клинка: вниз-влево ↔ вниз %d°,  вниз ↔ вниз-вправо %d°'%(abs(A[1]-A[0]),abs(A[2]-A[1])),font=g,fill=(216,204,184))
        for k,(im,lab) in enumerate(zip(ims,('вниз-влево','вниз','вниз-вправо'))):
            c=im.crop((8,12,88,96)).resize((80*z,84*z),0);bg=Image.new('RGB',c.size,(120,105,90));bg.paste(c,(0,0),c);W.paste(bg,(20+k*80*z,oy+40));dr.text((20+k*80*z+8,oy+44),'%s · %d°'%(lab,A[k]),font=g,fill=(255,255,255))
    W.save('../../show/eskiz-poza-vniz.png')
    T='/tmp/claude-0/s/447826742143/scratchpad/wsw/ft';os.makedirs(T,exist_ok=True);seq=[0,1,2,1]*4;n=0
    for s in seq:
        for _ in range(4):
            V=Image.new('RGB',(2*80*z+60,84*z+60),(30,26,22));dv=ImageDraw.Draw(V)
            for r,(name,ims,A) in enumerate(ROW):
                c=ims[s].crop((8,12,88,96)).resize((80*z,84*z),0);bg=Image.new('RGB',c.size,(120,105,90));bg.paste(c,(0,0),c);V.paste(bg,(20+r*(80*z+20),46));dv.text((24+r*(80*z+20),10),'Сейчас' if r==0 else 'Эскиз',font=f,fill=(240,192,96))
            V.save('%s/%03d.png'%(T,n));n+=1
    os.system('ffmpeg -y -loglevel error -framerate 10 -i %s/%%03d.png -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" -r 30 -c:v libx264 -pix_fmt yuv420p -crf 20 ../../show/eskiz-poza-vniz.mp4'%T)
