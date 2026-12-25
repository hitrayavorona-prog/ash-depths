# Вверх-вправо: под кистью в плаще оставалась щель от стёртого старого меча с одиночной чёрной чёрточкой (владелец 2026-12-25). Щель закрывается плащом
import sys
from PIL import Image
B='/home/user/ash-depths/docs/design/hero/blue/ne/'+(sys.argv[1] if len(sys.argv)>1 else 'wide')+'/' # в игре — wide_b (тело) + wide_s (клинок ниже колен)
K=(0,0,0,255)
for k in range(12):
    im=Image.open(B+'%02d.png'%k).convert('RGBA');p=im.load();dark=lambda x,y:p[x,y][3]>40 and sum(p[x,y][:3])<60;n=0
    E=next(x for x in range(50,62) if dark(x,63) and p[x+1,63][3]<40 or dark(x,63) and not dark(x-1,63) and x>52)
    for y in range(56,63):
        g=[x for x in range(50,E) if p[x,y][3]<40]
        if not g:continue
        for x in range(50,E):
            if p[x,y][3]<40 or dark(x,y):p[x,y]=p[49,y];n+=1
        if p[E,y][3]<40:p[E,y]=K
    if n:im.save(B+'%02d.png'%k)
    print(k,E,n)
