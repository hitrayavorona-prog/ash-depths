# ЭСКИЗ (в игру не идёт), сторона ВЛЕВО: статические ключевые позы рядом с эталоном вправо. Оружие — в ПРАВОЙ руке (она дальняя: меч рисуется ПОД телом),
# щит — в ЛЕВОЙ (она ближняя: щит рисуется ПОВЕРХ тела). Зеркала готового героя нет: тела — отдельные кадры PixelLab влево (stance_new/w*), экипировка — те же слои, что вправо.
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw
import shield3d as S3,stance_motion5 as R5
M=R5.M;R=M.R;C=M.C;K=M.K;GW='../../pixellab/gibrid/';KW=json.load(open(R+'skelet_west.json'));KO=json.load(open(GW+'skelet_w.json'));CF=json.load(open(R+'left1.json'));PV=tuple(CF['pv']);PVL=tuple(CF['pvl'])
def shield(im,c,yaw,roll,kind): # щит влево: тот же объёмный щит, отражён по своей оси (лицом к врагу слева, к зрителю — лицевая сторона)
    p=im.load();cx=int(round(c[0]))
    for (x,y),col in S3.draw((cx,int(round(c[1]))),yaw,roll=roll,kind=kind).items():
        x=2*cx-x
        if 0<=x<128 and 0<=y<112:p[x,y]=col
def fist(kp,off):e,w=kp['RIGHT ELBOW'],kp['RIGHT ARM'];q=math.hypot(w[0]-e[0],w[1]-e[1]) or 1;return (w[0]+(w[0]-e[0])/q*2.5+off[0],w[1]+(w[1]-e[1])/q*2.5+off[1])
def comp(body,off,h,ang,sh,kind): # порядок слоёв влево: меч → тело → щит
    im=Image.new('RGBA',(128,112));R5.sword(im,h,ang,False);im.alpha_composite(body,off)
    if kind and sh:shield(im,sh[:2],sh[2],sh[3],kind)
    return im
def left(key,kind):
    k=key[0];sfx='S' if kind else 'N'
    if k=='st':
        c=CF['st'][sfx];b=Image.open('%sw%s/frame_000.png'%(R,'S5' if kind else 'S4')).convert('RGBA');lw=KW['wS5/00']['LEFT ARM'];s=CF['st']['S']['sh']
        return comp(b,(16,8),(c['fist'][0]+16,c['fist'][1]+8),c['ang'],[lw[0]+s[0]+16,lw[1]+s[1]+8,s[2],s[3]],kind),PV
    if k=='atk':
        i=key[1];n='watk'+sfx;kp=KW['%s/%02d'%(n,i-1)];b=Image.open('%s%s/frame_%03d.png'%(R,n,i-1)).convert('RGBA');a=180-C['S']['pose'][str(i)][1];h=CF['atk']['fix'].get(str(i)) or fist(kp,(0,0));s=CF['atk']['sh'];lw=kp['LEFT ARM']
        return comp(b,(16,8),(h[0]+16,h[1]+8),a,[lw[0]+s[0]+16,lw[1]+s[1]+8,s[2],s[3]],kind),PV
    n={'idle':'breathing-idle','walk':'walking-7','run':'running-6-frames'}[k];i=key[1];s=CF['carry'][k]
    if not kind or k=='idle': # без щита — принятые кадры влево как есть; покой со щитом — то же тело + слой щита
        im=Image.open('%sout_w/%s/%02d.png'%(GW,n,i)).convert('RGBA');lw=KO['%s/%02d'%(n,i)]['LEFT ARM']
        if kind:shield(im,(lw[0]+s[0]+16,lw[1]+s[1]+16),s[2],s[3],kind)
        return im,PVL
    n2={'walk':'wwalkS','run':'wrunS'}[k];kp=KW['%s/%02d'%(n2,i)];b=Image.open('%s%s/frame_%03d.png'%(R,n2,i)).convert('RGBA');lw=kp['LEFT ARM'];a=180-R5.RULE[k+'S'][0]
    return comp(b,(16,16),fist(kp,(16,16)),a,[lw[0]+s[0]+16,lw[1]+s[1]+16,s[2],s[3]],kind),PVL
KEYS=[(('idle',0),'покой'),(('walk',1),'шаг'),(('run',1),'бег'),(('st',0,0,0),'боевая стойка'),(('atk',3,'h',0),'замах, кадр 3'),(('atk',5,'h',0),'контакт, кадр 5'),(('atk',7,'h',0),'после удара, кадр 7')]
ROWS=[('ВПРАВО, эталон · щит Ордена','r','order'),('ВЛЕВО, эскиз · щит Ордена','l','order'),('ВПРАВО, эталон · без щита','r',None),('ВЛЕВО, эскиз · без щита','l',None),('ВЛЕВО, эскиз · круглый деревянный щит','l','round')]
if __name__=='__main__':
    z=4;cw,ch=116*z,108*z;W=Image.new('RGB',(12+len(KEYS)*(cw+6),50+len(ROWS)*(ch+26)),(30,26,22));d=ImageDraw.Draw(W)
    d.text((12,8),'Ключевые позы ВЛЕВО рядом с эталоном ВПРАВО. Оружие в правой руке (влево она дальняя — меч за телом), щит в левой (влево она ближняя — щит поверх тела). Эскиз',font=M.F,fill=(240,192,96))
    for j,(name,side,kind) in enumerate(ROWS):
        for i,(key,lab) in enumerate(KEYS):
            if side=='r':im,pv=R5.Col(kind).render(key);ax=44
            else:im,pv=left(key,kind);ax=66
            o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-19,pv[1]-9,pv[0]+19,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im)
            cv=Image.new('RGBA',(116,108),K.BG+(255,));cv.alpha_composite(o,(ax-pv[0],96-pv[1]));x,y=12+i*(cw+6),50+j*(ch+26);W.paste(cv.resize((cw,ch),0).convert('RGB'),(x,y+20));d.text((x,y),'%s · %s'%(name,lab) if i==0 else lab,font=M.f2,fill=(255,255,255))
    W.save(sys.argv[1]);print(W.size)
