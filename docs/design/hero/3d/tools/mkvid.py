# Собирает видео: неподвижная комната (base.png) + пересчитанная область с бойцами в каждом кадре.
import sys,os,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageFilter
V=sys.argv[1];OUT=sys.argv[2];X0,Y0=103,746
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',40)
base=Image.open(V+'base.png').convert('RGBA');bg=Image.new('RGBA',base.size,(7,7,10,255));base=Image.alpha_composite(bg,base)
segs=[('idle','Покой',[0,0,0,0,2,2,2,2,4,4,4,4,6,6,6,6,8,8,8,8]),('walk','Ходьба в бою',list(range(21))*2),('slash','Удар: замах — удар — возврат',[0,0,0]+list(range(19))+[18,18,18]+list(range(19))+[18,18]),('back','Отход назад',list(range(16))*2),('strafe','Шаг вбок',list(range(15))*2)]
os.makedirs(V+'seq',exist_ok=True);n=0
for name,title,idx in segs:
    for i in idx:
        cr=Image.open(V+'v_%s_%02d.png'%(name,i)).convert('RGBA');fr=base.copy()
        tile=Image.alpha_composite(Image.new('RGBA',cr.size,(7,7,10,255)),cr)
        m=Image.new('L',cr.size,0);ImageDraw.Draw(m).rectangle([14,14,cr.size[0]-15,cr.size[1]-15],fill=255);m=m.filter(ImageFilter.GaussianBlur(7))
        fr.paste(tile,(X0,Y0),m);d=ImageDraw.Draw(fr);w=d.textlength(title,font=F);d.text(((fr.size[0]-w)/2,1700),title,font=F,fill=(235,225,200),stroke_width=3,stroke_fill=(0,0,0))
        fr.convert('RGB').save(V+'seq/%04d.png'%n);n+=1
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','12','-i',V+'seq/%04d.png','-vf','scale=720:-2:flags=lanczos','-c:v','libx264','-pix_fmt','yuv420p','-crf','19','-movflags','+faststart',OUT],check=True)
print('VIDEO',n,'кадров',round(n/12,1),'сек.')
