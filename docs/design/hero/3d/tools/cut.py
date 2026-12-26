import sys,numpy as np
from rembg import remove,new_session
from PIL import Image,ImageFilter
from scipy import ndimage as nd
src,dst=sys.argv[1],sys.argv[2]
im=Image.open(src).convert('RGB');im=im.resize((im.width*2,im.height*2),Image.LANCZOS)
a=np.asarray(remove(im,session=new_session('isnet-general-use'),only_mask=True))
m=nd.binary_fill_holes(a>120);lab,n=nd.label(m);sz=nd.sum(m,lab,range(1,n+1));m=lab==(1+int(np.argmax(sz)))
m=nd.binary_fill_holes(m)
al=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2))
o=im.convert('RGBA');o.putalpha(al);o=o.crop(o.getbbox())
S=max(o.size)+160;c=Image.new('RGBA',(S,S),(0,0,0,0));c.paste(o,((S-o.width)//2,(S-o.height)//2),o);c.save(dst)
w=Image.new('RGB',(S,S),(255,255,255));w.paste(c,(0,0),c);w.resize((S//2,S//2)).save(sys.argv[3]);print(c.size)
