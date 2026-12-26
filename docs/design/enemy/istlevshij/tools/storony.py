# Слой оружия Истлевшего в восьми сторонах. Одна и та же поза тела рисуется PixelLab в любую сторону (позы заданы в координатах тела),
# а меч — слой: его положение в пространстве тела одно, а на экран он ложится проекцией. Отсюда и «видимое укорочение» клинка:
# клинок НЕ становится короче, он повёрнут к зрителю или от него.
#   клинок в теле: вперёд f = cos(угол), вверх u = sin(угол), вправо r = LAT (остриё чуть наружу, от правой ноги)
#   на экране:     x = земля.x ;  y = земля.y·KY − u   (KY — во сколько раз глубина пола сжата видом «сверху-сбоку»)
# Порядок слоя: меч перед телом, если его середина ближе к зрителю, чем таз; иначе за телом.
# python3 storony.py <лист.png> <сторона> <клип> [...]   |   build(клип, сторона) → out/<клип>@<сторона>/NN.png и sloi.json
import sys,os,json,math,glob
from PIL import Image,ImageDraw
import mech,oruzhie as O,clips
R=O.R
DIRS={'east':0,'south-east':45,'south':90,'south-west':135,'west':180,'north-west':225,'north':270,'north-east':315}
RU={'east':'вправо','south-east':'вправо-вниз','south':'вниз','south-west':'влево-вниз','west':'влево','north-west':'влево-вверх','north':'вверх','north-east':'вправо-вверх'}
KY=0.55;LAT=0.16;KMIN=0.34;MINK=0.55;PX=75.7            # PX — точек кадра в единице позы
HAND0=(0.27,0.07)                              # кисть с мечом относительно таза (вправо, вперёд), если поз у клипа нет (покой, гибель)
def basis(dr):
    a=math.radians(DIRS[dr]);return (math.cos(a),math.sin(a)),(-math.sin(a),math.cos(a))     # вперёд и вправо тела на экране (y вниз)
def proj(ang,dr,lat=LAT):
    """угол клинка в теле → (угол на экране, укорочение, глубина острия относительно кисти в долях длины).
    Клинок, направленный почти на зрителя или от него, сжимается в обрубок и перестаёт читаться. Художник в таком ракурсе
    держит меч круче к вертикали — делаем то же: уменьшаем долю «вперёд», пока на экране не останется хотя бы MINK длины.
    Для почти горизонтального клинка (удар от зрителя) этого не делаем: там обрубок — правда ракурса."""
    if dr=='east':return ang,1.0,lat
    f=math.cos(math.radians(ang));u=math.sin(math.radians(ang));d,rg=basis(dr)
    for s in (1,.8,.6,.45,.3,.2):
        n=math.hypot(f*s,u);ff,uu=f*s/n,u/n;gx=ff*d[0]+lat*rg[0];gy=ff*d[1]+lat*rg[1];sx=gx;sy=gy*KY-uu
        if abs(u)<0.3 or math.hypot(sx,sy)>=MINK:break
    return math.degrees(math.atan2(-sy,sx)),max(KMIN,min(1.0,math.hypot(sx,sy))),gy
def frames(clip,dr,st='telo'):return sorted(glob.glob(f'{R}/src/{st}/anim/{clip}/{dr}/*.png'))
def key(clip,dr,i,st='telo'):return f'{st}/{clip}/{i:02d}' if dr=='east' else f'{st}/{clip}@{dr}/{i:02d}'
def hand_depth(clip,i,dr):
    ps=clips.CLIPS[clip][4];d,rg=basis(dr);h=HAND0
    if ps and i<len(ps) and 'right_hand' in ps[i]:h=ps[i]['right_hand'][:2]
    return h[1]*d[1]+h[0]*rg[1]                # в единицах позы; >0 — ближе к зрителю
def hand_side(clip,i,dr):
    ps=clips.CLIPS[clip][4];d,rg=basis(dr);h=HAND0
    if ps and i<len(ps) and 'right_hand' in ps[i]:h=ps[i]['right_hand'][:2]
    return h[1]*d[0]+h[0]*rg[0]                # на сколько кисть в стороне от середины тела на экране, в единицах позы
def plan(clip,dr,st='telo'):
    if dr=='east':return O.plan(clip,st)
    sp=O.SPEC.get(clip,{});kk=O.K();fs=frames(clip,dr,st);n=len(fs);raw=[]
    ps=clips.CLIPS[clip][4];d,rg=basis(dr)
    for i in range(n):
        k=kk.get(key(clip,dr,i,st));r=O.fore(k) if k and 'RIGHT ARM' in k and 'RIGHT ELBOW' in k else None
        # кисть закрыта телом (вид со спины, дальняя рука) — оценка суставов там гадает. Тогда кисть берём из самой позы: таз из оценки + кисть из позы в проекции
        if ps and i<len(ps) and 'right_hand' in ps[i] and k and 'RIGHT HIP' in k and 'LEFT HIP' in k:
            h=ps[i]['right_hand'];px=(k['RIGHT HIP'][0]+k['LEFT HIP'][0])/2+(h[1]*d[0]+h[0]*rg[0])*PX;py=(k['RIGHT HIP'][1]+k['LEFT HIP'][1])/2+(h[1]*d[1]+h[0]*rg[1])*PX*KY-h[2]*PX
            if r is None or math.hypot(r[0][0]-px,r[0][1]-py)>10:r=((px,py),0)
        raw.append(r)
    if sp.get('cycle'):
        sm=[]
        for i in range(n):
            q=[raw[(i+j)%n][0] for j in (-1,0,1) if raw[(i+j)%n]];sm.append(((sum(p[0] for p in q)/len(q),sum(p[1] for p in q)/len(q)),0) if q else None)
        raw=sm
    out=[];d,rg=basis(dr);L=mech.ST['L']/PX
    for i,f in enumerate(fs):
        g=raw[i][0] if raw[i] else (48,60);a0=sp['ang'][i] if 'ang' in sp and i<len(sp['ang']) else -26
        a,k,gy=proj(a0,dr);fr=sp.get('free',{}).get(i);free=0
        if fr is not None:                     # меч вылетел из руки: точка задана для вида сбоку (от середины тела 45,81) — переносим на пол в нужную сторону
            fx=(fr[0]-45);up=81-fr[1];g=(45+fx*d[0],81+fx*d[1]*KY-up);free=1
        dep=hand_depth(clip,i,dr)+gy*L*0.5
        side=hand_side(clip,i,dr)
        ov=sp.get('zd',{}).get(dr)
        z=ov[i] if ov else ('f' if dep>0.02 or free or abs(side)>0.2 else 'b')   # кисть сбоку от тела — меч ничем не закрыт
        go=sp.get('gd',{}).get(dr,{}).get(i)
        if go:g=(g[0]+go[0],g[1]+go[1])
        out.append(dict(f=f,g=[round(g[0],2),round(g[1],2)],ang=round(a,1),k=round(k,2),z=z,a0=a0,free=free))
    return out
def compose(body,g,ang,k,z='f',hand=2.7):
    C=Image.new('RGBA',(O.CW,O.CH),(0,0,0,0));px=mech.draw((g[0]+O.PAD[0],g[1]+O.PAD[1]),ang,k=k)
    def sword():
        for (x,y),c in px.items():
            if 0<=x<O.CW and 0<=y<O.CH:C.putpixel((x,y),c)
    if z=='b':sword();C.alpha_composite(body,O.PAD)
    else:
        C.alpha_composite(body,O.PAD);sword();bp=body.load()
        for x in range(int(g[0]-hand-1),int(g[0]+hand+2)):
            for y in range(int(g[1]-hand-1),int(g[1]+hand+2)):
                if 0<=x<96 and 0<=y<96 and math.hypot(x-g[0],y-g[1])<=hand and bp[x,y][3]>0:C.putpixel((x+O.PAD[0],y+O.PAD[1]),bp[x,y])
    return C
def build(clip,dr,st='telo'):
    if dr=='east':return O.build(clip,st)
    P=plan(clip,dr,st);od=f'{R}/out/{clip}@{dr}';os.makedirs(od,exist_ok=True);res=[]
    for i,p in enumerate(P):
        im=compose(Image.open(p['f']).convert('RGBA'),p['g'],p['ang'],p['k'],p['z'],0 if p['free'] else 2.7);im.save(f'{od}/{i:02d}.png');res.append(im)
    json.dump([{k:v for k,v in p.items() if k!='f'} for p in P],open(f'{od}/sloi.json','w'),ensure_ascii=False)
    return res
def sheet(out,items,Z=3,per=12,cr=(40,14,136,122),pick=None):
    """items: [(клип, сторона)] — по строке на клип; pick — какие кадры показать"""
    rows=[(c,d,build(c,d)) for c,d in items]
    if pick:rows=[(c,d,[fr[i] for i in pick if i<len(fr)]) for c,d,fr in rows]
    w=(cr[2]-cr[0])*Z;h=(cr[3]-cr[1])*Z
    S=Image.new('RGB',(per*w,len(rows)*(h+14)),(58,54,56));dw=ImageDraw.Draw(S);y=0
    for c,d,fr in rows:
        dw.text((4,y+1),f'{c} · {RU[d]}',fill=(235,215,150));y+=14
        for i,im in enumerate(fr[:per]):
            q=im.crop(cr).resize((w,h),Image.NEAREST);S.paste(q,(i*w,y),q);dw.text((i*w+4,y+2),str(i+1),fill=(255,255,255))
        y+=h
    S.save(out);print(out,S.size)
if __name__=='__main__':
    sheet(sys.argv[1],[(c,sys.argv[2]) for c in sys.argv[3:]])
