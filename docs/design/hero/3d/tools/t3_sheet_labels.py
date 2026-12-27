import sys
from PIL import Image, ImageDraw, ImageFont
out=sys.argv[1]; cols=int(sys.argv[2]); items=[a.split('=',1) for a in sys.argv[3:]]
try: F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',26)
except Exception: F=ImageFont.load_default()
ims=[(Image.open(p).convert('RGB'),t) for t,p in items]; w,h=ims[0][0].size; rows=(len(ims)+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*h),(0,0,0))
for i,(im,t) in enumerate(ims):
    d=ImageDraw.Draw(im); d.rectangle([0,0,w,38],fill=(0,0,0)); d.text((8,4),t,fill=(255,235,170),font=F); S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(out,quality=88); print(S.size)
