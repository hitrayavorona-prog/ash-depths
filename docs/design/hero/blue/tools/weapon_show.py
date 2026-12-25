# Показ вариантов хвата (в игру не идёт): раскадровка «стойка + удар 1–9» и видео в игровом масштабе и в увеличении. Кадры — из weapon_layers.py (WTMP)
import os,sys,glob
from PIL import Image,ImageDraw,ImageFont
T=os.environ.get('WTMP','/tmp/claude-0/s/447826742143/scratchpad/wl2');F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',22);f2=F.font_variant(size=15);BG=(86,66,48)
CW,CH=150,118
def cell(k,kind,i): # общий холст, опора (70,99): кадры стойки (опора 63,95) и удара (48,94)
    im=Image.new('RGBA',(CW,CH))
    if kind=='st':a=Image.open('%s/%s/hy/stance2-near/%02d.png'%(T,k,i)).convert('RGBA');im.alpha_composite(a,(7,4))
    else:a=Image.open('%s/%s/atk/%02d.png'%(T,k,i+1)).convert('RGBA');im.alpha_composite(a,(22,5))
    return im
def board(rows,out,title):
    z=3;W=Image.new('RGB',(10*110*z+20,len(rows)*(CH*z+34)+40),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),title,font=F,fill=(240,192,96))
    for r,(k,name) in enumerate(rows):
        oy=40+r*(CH*z+34);d.text((12,oy+2),name,font=f2,fill=(255,255,255))
        for c in range(10):
            im=cell(k,'st',0) if c==0 else cell(k,'atk',c-1);q=im.crop((20,0,130,CH)).resize((110*z,CH*z),0);bg=Image.new('RGB',q.size,BG);bg.paste(q,(0,0),q);W.paste(bg,(10+c*110*z,oy+24))
            d.text((16+c*110*z,oy+28),'вправо · стойка' if c==0 else 'вправо · удар %d%s'%(c,' · контакт' if c==5 else ''),font=f2,fill=(240,230,210))
    W.save(out)
def video(rows,out):
    TK=[2,2,3,2,4,3,3,3,3];seq=[]
    for _ in range(2):
        seq+=[('st',i%8) for i in range(8) for _ in range(8)]
        for i in range(2,9):seq+=[('atk',i)]*(TK[i]+(6 if i==4 else 0))
    seq+=[('st',i%8) for i in range(8) for _ in range(6)]
    for _ in range(2):
        for i in range(9):seq+=[('atk',i)]*(TK[i]+(6 if i==4 else 0))
        seq+=[('atk',0)]*20
    tmp=T+'/v';os.makedirs(tmp,exist_ok=True);[os.remove(x) for x in glob.glob(tmp+'/*.png')];RH=118*5+10;memo={}
    for n,(kind,i) in enumerate(seq):
        if (kind,i) not in memo:
            V=Image.new('RGB',(1080,len(rows)*RH+10),(30,26,22));d=ImageDraw.Draw(V)
            for r,(k,name) in enumerate(rows):
                im=cell(k,kind,i);oy=5+r*RH;g=im.resize((CW*2,CH*2),0);bg=Image.new('RGB',(320,RH-10),BG);bg.paste(g,(10,(RH-10-CH*2)//2),g);V.paste(bg,(5,oy))
                q=im.crop((0,0,CW,CH)).resize((CW*5,CH*5),0);bg=Image.new('RGB',(750,RH-10),BG);bg.paste(q,(0,0),q);V.paste(bg,(325,oy));d.text((12,oy+6),name,font=f2,fill=(255,255,255));d.text((12,oy+RH-36),'игровой масштаб',font=f2,fill=(216,204,184));d.text((335,oy+RH-36),'увеличение',font=f2,fill=(216,204,184))
            memo[(kind,i)]=V
        memo[(kind,i)].save('%s/%04d.png'%(tmp,n))
    os.system('ffmpeg -y -loglevel error -framerate 60 -i %s/%%04d.png -filter_complex "[0:v]scale=trunc(iw/2)*2:trunc(ih/2)*2,split[a][b];[b]setpts=4*PTS[s];[a][s]concat=n=2:v=1[o]" -map "[o]" -r 60 -c:v libx264 -pix_fmt yuv420p -crf 22 %s'%(tmp,out))
if __name__=='__main__':
    S='../../show/'
    AX=[('b','1 · как сейчас (140°)'),('b2','2 · топорище вертикальнее, головка выше шлема (97°)'),('b3','3 · топор вынесен вперёд, лезвие к противнику (68°)')]
    SW=[('c','меч 2 · гарда как была'),('c2','меч 2 · гарда уже на 18 %')]
    board(AX,S+'topor-stoika-3-varianta.png','Топор: три варианта боевой стойки + полный удар (тело не менялось)');board(SW,S+'mech2-garda.png','Меч 2: гарда как была и уже на 18 %')
    video(AX,S+'topor-stoika-3-varianta.mp4');video(SW,S+'mech2-garda.mp4')
