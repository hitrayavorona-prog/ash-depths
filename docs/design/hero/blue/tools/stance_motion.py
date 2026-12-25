# ЭСКИЗ ДВИЖЕНИЯ (в игру не идёт): новая боевая стойка вправо → нынешний удар (кадры и длительности игры: 2,2,3,2,4,3,3,3,3 по 1/60 с, контакт на 5-м кадре = 150 мс) → возврат в стойку. Слева без щита, справа со щитом.
# Щит — объёмный (shield3d), положение по кадрам — таблица SH ниже (левая рука в кадрах удара скрыта корпусом). Слой щита: под телом (левая рука дальняя), меч и правая рука всегда поверх.
import os,sys,math,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont
import hold,pose8draw as pd,shield3d as S3,stance_sketch4 as K
R='../../pixellab/stance_new/';ATK=os.environ.get('ATK','/tmp/claude-0/s/447826742143/scratchpad/wl/a/atk/');L=28.62
C=json.load(open(R+'var5.json'));YAW=C['yaw'];ROLL=C['roll']
def sh_draw(im,at,yaw=None,roll=None):
    p=im.load()
    for q,col in S3.draw(at,YAW if yaw is None else yaw,roll=ROLL if roll is None else roll).items():
        if 0<=q[0]<im.width and 0<=q[1]<im.height:p[q]=col
def stance(key,i,shield): # кадр стойки 128×112 и опора
    c=C['body'][key];body=Image.open('%s%s/frame_%03d.png'%(R,c['src'],i)).convert('RGBA');b0=Image.open('%s%s/frame_000.png'%(R,c['src'])).convert('RGBA')
    pv=K.pivot(c['src']);pv=(pv[0]+c.get('pdx',0),pv[1]);im=Image.new('RGBA',(128,112))
    bob=(body.getbbox()[1]-b0.getbbox()[1]) # дыхание: щит и меч ходят вместе с корпусом
    if shield:sh_draw(im,(c['sh'][0]+16,c['sh'][1]+8+bob))
    im.alpha_composite(body,(16,8));p=im.load();h=(c['fist'][0]+16,c['fist'][1]+8+bob)
    t=math.radians(c['ang']);V=(L*math.cos(t),-L*math.sin(t));st=hold.ST[hold.KIND]
    for (x,y),col in hold.sword(h,V,st).items():
        if 0<=x<128 and 0<=y<112:p[x,y]=col
    Fi=pd.fist(h)
    for q,col in Fi.items():p[q]=col
    hold.leather(im,h,h,V,st,Fi);return im,pv
def strike(n,shield): # кадр удара 128×112 (опора 48,94)
    a=Image.open(ATK+n+'.png').convert('RGBA');im=Image.new('RGBA',(128,112));e=C['strike'][n[:2]]
    if shield and not e.get('over'):sh_draw(im,tuple(e['at']),e.get('yaw'),e.get('roll'))
    im.alpha_composite(a)
    if shield and e.get('over'):sh_draw(im,tuple(e['at']),e.get('yaw'),e.get('roll')) # в замахе корпус развёрнут к зрителю: левая рука со щитом ближе, щит поверх тела
    return im,(48,94)
TK=[2,2,3,2,4,3,3,3,3]
def timeline(hit): # список (вид, кадр, тики 1/60 с, подпись)
    T=[]
    for r in range(8):T.append(('st',r%8,7,'стойка %d'%(r%8+1)))
    N=['01','02','03','04','05','06h','07h','08h','09'] if hit else ['01','02','03','04','05m','06m','07m','08','09']
    nm=['замах 1','замах 2','замах 3','мах','КОНТАКТ' if hit else 'промах','после 1','после 2','возврат 1','возврат 2']
    for n,t,m in zip(N,TK,nm):T.append(('atk',n,t+(3 if hit and n=='05' else 0),'удар %s · %s'%(n[:2],m)))
    for r in range(4):T.append(('st',r%8,7,'стойка %d'%(r%8+1)))
    return T
def cell(kind,f,shield):
    return stance('s' if shield else 'n',f,shield) if kind=='st' else strike(f,shield)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20);f2=F.font_variant(size=15)
def shadowed(im,pv):
    o=Image.new('RGBA',im.size);ImageDraw.Draw(o).ellipse((pv[0]-17,pv[1]-9,pv[0]+21,pv[1]+2),fill=(20,14,10,110));o.alpha_composite(im);return o
def panel(kind,f,shield,z=5):
    im,pv=cell(kind,f,shield);q=shadowed(im,pv);cv=Image.new('RGBA',(120,96),K.BG+(255,));cv.alpha_composite(q,(34-pv[0],84-pv[1]));zo=cv.resize((120*z,96*z),0).convert('RGB')
    r=K.room(im,pv);r=r.crop((0,30,r.width,r.height-10));r=r.resize((120*z,round(r.height*120*z/r.width)),Image.NEAREST);return zo,r
def frame(kind,f,label,speed):
    a,ra=panel(kind,f,False);b,rb=panel(kind,f,True);W=Image.new('RGB',(a.width*2+36,60+a.height+12+ra.height+12),(30,26,22));d=ImageDraw.Draw(W)
    d.text((12,6),'Новая стойка вправо → нынешний удар → стойка. ЭСКИЗ движения',font=F,fill=(240,192,96));d.text((12,32),'%s   ·   скорость: %s'%(label,speed),font=f2,fill=(255,255,255))
    for i,(z,r,t) in enumerate(((a,ra,'А — без щита'),(b,rb,'В — со щитом'))):
        x=12+i*(a.width+12);W.paste(z,(x,60));W.paste(r,(x,60+a.height+12));d.text((x+8,66),t,font=f2,fill=(255,255,255))
    return W
if __name__=='__main__':
    mode=sys.argv[1] if len(sys.argv)>1 else 'board'
    if mode=='board': # раскадровка: режим, сторона, номер кадра
        T=[t for t in timeline(True) if t[0]=='atk'];T=[('st',0,0,'стойка 1')]+T+[('st',0,0,'стойка 1')];z=4;cw,ch=112*z,96*z
        W=Image.new('RGB',(12+len(T)*(cw+6),50+2*(ch+26)),(30,26,22));d=ImageDraw.Draw(W);d.text((12,8),'Раскадровка: боевая стойка (новая) и удар мечом, сторона ВПРАВО. Верх — без щита, низ — со щитом. Длительности кадров удара: 2,2,3,2,4,3,3,3,3 по 1/60 с',font=F,fill=(240,192,96))
        for i,(k,f,t,lab) in enumerate(T):
            for j,sh in enumerate((False,True)):
                im,pv=cell(k,f,sh);q=shadowed(im,pv);cv=Image.new('RGBA',(112,96),K.BG+(255,));cv.alpha_composite(q,(34-pv[0],84-pv[1]));x,y=12+i*(cw+6),50+j*(ch+26);W.paste(cv.resize((cw,ch),0).convert('RGB'),(x,y+20));d.text((x,y),lab,font=f2,fill=(255,255,255))
        W.save(sys.argv[2]);print(W.size)
    else: # кадры видео 60 к/с: попадание, промах — обычная скорость; затем то же в 4 раза медленнее
        out=sys.argv[2];os.makedirs(out,exist_ok=True);n=0
        for speed,k in(('обычная',1),('обычная',1),('в 4 раза медленнее',4)):
            for hit in(True,False):
                for kind,f,t,lab in timeline(hit):
                    W=frame(kind,f,lab+(' (попадание)' if hit else ' (промах)') if kind=='atk' else lab,speed)
                    W.save('%s/%05d.png'%(out,n));n0=n;n+=1
                    for _ in range(t*k-1):os.link('%s/%05d.png'%(out,n0),'%s/%05d.png'%(out,n));n+=1
        print(n,W.size)
