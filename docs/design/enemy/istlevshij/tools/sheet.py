# Быстрый просмотр: лист кадров одного или нескольких движений (увеличение ×3), подписи. python3 sheet.py <выход.png> <состояние>/<движение>[/сторона] ...
import sys,os,glob
from PIL import Image,ImageDraw,ImageFont
T=os.path.dirname(os.path.abspath(__file__));R=os.path.dirname(T);F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
def frames(spec):
    q=spec.split('/');d=os.path.join(R,'src',q[0],'anim',q[1],q[2] if len(q)>2 else 'east');return [Image.open(f).convert('RGBA') for f in sorted(glob.glob(d+'/*.png'))]
def main(out,specs,Z=3,crop=(14,6,86,90)):
    rows=[(s,frames(s)) for s in specs];cw=(crop[2]-crop[0])*Z;ch=(crop[3]-crop[1])*Z;n=max(len(f) for _,f in rows)
    S=Image.new('RGB',(n*cw,len(rows)*(ch+20)),(52,48,46));d=ImageDraw.Draw(S)
    for r,(s,fr) in enumerate(rows):
        d.text((4,r*(ch+20)+2),s,font=F,fill=(240,220,160))
        for i,im in enumerate(fr):
            im=im.crop(crop).resize((cw,ch),Image.NEAREST);S.paste(im,(i*cw,r*(ch+20)+20),im);d.text((i*cw+4,r*(ch+20)+22),str(i),font=F,fill=(200,200,200))
    S.save(out);print(out,S.size)
if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
