# Листы показа Истлевшего (PNG в show/): раскадровка атаки, остальные движения, сравнение трёх способов, кадры рядом с героем.
# Подписи раскадровок: режим · сторона · номер кадра. python3 listy.py [ataka] [dvizh] [sposoby] [ryadom]
import sys,os,glob
from PIL import Image,ImageDraw
import scena as S,oruzhie as O
R=S.R;F=S.F;BGC=(30,27,30);GOLD=(240,214,150);TXT=(226,218,204);DIM=(160,150,142)
CR=(24,10,170,118)        # вырезка холста слоя (тело + меч)
def cell(clip,i,Z):
    if clip not in S._built:O.build(clip);S._built.add(clip)
    im=Image.open(f'{R}/out/{clip}/{i:02d}.png').convert('RGBA').crop(CR);return im.resize((im.width*Z,im.height*Z),Image.NEAREST)
def body(st,clip,i,Z,cr=(14,4,88,90)):
    im=Image.open(sorted(glob.glob(f'{R}/src/{st}/anim/{clip}/east/*.png'))[i]).convert('RGBA').crop(cr);return im.resize((im.width*Z,im.height*Z),Image.NEAREST)
def wrap(d,text,font,w):
    out=[];line=''
    for word in text.split():
        t=(line+' '+word).strip()
        if d.textlength(t,font=font)<=w:line=t
        else:out.append(line);line=word
    if line:out.append(line)
    return out
def ataka():
    Z=3;cw=(CR[2]-CR[0])*Z;ch=(CR[3]-CR[1])*Z;per=4;lab=96;p=S.TEMPO['средний']
    PH=['боевая стойка','отвод: меч уходит за плечо','замах: меч над головой','задержка замаха','начало удара','КОНТАКТ: клинок на цели','пронос вниз','промах: провалился вперёд','промах: завис, открыт','промах: поднимается','подъём','боевая стойка']
    MS=['—',p['w'][0],p['w'][1],p['w'][2],p['w'][3],p['k'],f"{p['hit'][0]} / {p['miss'][0]}",p['miss'][1],p['miss'][2],p['miss'][3],f"{p['hit'][1]} / {p['miss'][4]}",'—']
    W=per*cw+40;H=150+3*(ch+lab)+150;im=Image.new('RGB',(W,H),BGC);d=ImageDraw.Draw(im)
    d.text((20,16),'Истлевший · обычный удар мечом · сторона: вправо',font=F(34),fill=GOLD)
    d.text((20,62),'Один общий клип, 12 кадров. До кадра контакта (№ 6) рисунок один и тот же — попадёт удар или нет.',font=F(22,0),fill=TXT)
    d.text((20,92),'Длительности — средний темп, мс. Меч — отдельный слой: длина и ширина клинка во всех кадрах одинаковы.',font=F(22,0),fill=TXT)
    for i in range(12):
        X=20+(i%per)*cw;Y=140+(i//per)*(ch+lab);d.rectangle((X+2,Y+2,X+cw-3,Y+ch-3),fill=(44,40,42));c=cell(S.AT,i,Z);im.paste(c,(X,Y),c)
        hot=(i==5);d.text((X+10,Y+ch+4),f'удар · вправо · кадр {i+1}',font=F(22),fill=(255,150,110) if hot else GOLD)
        d.text((X+10,Y+ch+32),PH[i],font=F(19,0),fill=TXT);d.text((X+10,Y+ch+58),f'{MS[i]} мс' if MS[i]!='—' else 'стоит сколько нужно',font=F(19,0),fill=DIM)
    y=140+3*(ch+lab)+6
    for t in ('Попадание: кадры 1–6, затем 7 → 11 → 12 (после контакта ≈ 0,20 сек. до стойки).','Промах: кадры 1–12 подряд (после контакта ≈ 0,73 сек. до стойки — окно для ответа героя).','От первого движения до контакта в среднем темпе: 0,55 сек. Числа — предложение для просмотра, не утверждены.'):
        d.text((20,y),t,font=F(21,0),fill=TXT);y+=30
    im.save(S.SHOW+'/10-raskadrovka-ataka.png');print('ataka',im.size)
def dvizh():
    Z=2;cw=(CR[2]-CR[0])*Z;ch=(CR[3]-CR[1])*Z;per=8
    ROWS=[('покой','A-pokoj',[0,2,4,6],'Покой. Сгорблен, меч опущен, остриё у пола. Почти неподвижен (8 кадров, движение едва заметно).'),
          ('спокойный шаг','C-shag',list(range(8)),'Спокойный шаг. Меч опущен, кисть неподвижна. Без скольжения стоп — до 0,74 клетки/с.'),
          ('в стойку','B2-stoika',list(range(7)),'Заметил цель: поднял голову (2), собрался (3), встал в боевую стойку (4–7).'),
          ('наступление','C5-nastup-12',list(range(8)),'Наступление в низкой стойке. Меч перед собой. Без скольжения стоп — до 0,96 клетки/с.'),
          ('урон','B2-uron',list(range(5)),'Получил удар: отшатнулся (1–2), вернулся в стойку (3–5).'),
          ('гибель','A-smert-nazad',list(range(12)),'Гибель: падает на спину, меч выпадает из руки и остаётся лежать отдельным предметом.')]
    hh=[(len(fr)+per-1)//per*(ch+34)+64 for _,_,fr,_ in ROWS];W=per*cw+40;H=96+sum(hh)+20;im=Image.new('RGB',(W,H),BGC);d=ImageDraw.Draw(im)
    d.text((20,16),'Истлевший · остальные движения · сторона: вправо',font=F(34),fill=GOLD);d.text((20,60),'Под каждым кадром: режим · сторона · номер кадра.',font=F(21,0),fill=TXT);y=96
    for (nm,clip,fr,txt),h in zip(ROWS,hh):
        d.text((20,y+4),txt,font=F(22,0),fill=TXT);y0=y+40
        for k,i in enumerate(fr):
            X=20+(k%per)*cw;Y=y0+(k//per)*(ch+34);d.rectangle((X+2,Y+2,X+cw-3,Y+ch-3),fill=(44,40,42));c=cell(clip,i,Z);im.paste(c,(X,Y),c)
            d.text((X+8,Y+ch+4),f'{nm} · вправо · {i+1}',font=F(17),fill=GOLD)
        y+=h
    im.save(S.SHOW+'/11-raskadrovka-dvizheniya.png');print('dvizh',im.size)
def sposoby():
    Z=2;cw=74*Z;chh=86*Z;per=12
    ROWS=[('А. Готовое движение библиотеки PixelLab («slash»)','telo','A-udar','Живое, с весом и скручиванием корпуса. Но начинается и кончается в позе покоя: боевой стойки нет, ключевые позы и длительности нам не подчиняются.'),
          ('Б. Свои позы на каждый кадр (третья редакция)','telo','B3-ataka-a','Каждая ключевая поза задана нами: стойка, замах, контакт, провал. Жёстче, зато точно совпадает с расписанием удара и зоной поражения. Мой выбор для стойки и ударов.'),
          ('В. Движение библиотеки + наши поправки поз','telo','C-udar','Живость библиотеки, руки поправлены. Но на выпаде плащ вырастает вдвое (кадры 5–7), а конец — снова поза покоя.'),
          ('А. Шаг библиотеки','telo','A-shag','Естественный шаг, рука свободно качается — меч в ней мотался бы.'),
          ('Б. Шаг своими позами','telo','B-shag','Ноги почти не двигаются: клип, написанный поза за позой, выходит скованным. Для ходьбы не годится.'),
          ('В. Шаг библиотеки + кисть с мечом закреплена','telo','C-shag','Тот же естественный шаг, но кисть с мечом неподвижна. Мой выбор для ходьбы.'),
          ('Проба: меч нарисован PixelLab вместе с телом','mech','bk-slash','Замах сильный, но клинок от кадра к кадру меняет длину и форму (в ударе — почти кинжал). Поэтому меч — отдельный слой.')]
    W=per*cw+40;H=110+len(ROWS)*(chh+92)+10;im=Image.new('RGB',(W,H),BGC);d=ImageDraw.Draw(im)
    d.text((20,16),'Истлевший · три способа анимации на одном теле',font=F(34),fill=GOLD);d.text((20,62),'Один персонаж, один размер, одна сторона (вправо). Тело без меча, кроме последнего ряда.',font=F(21,0),fill=TXT);y=104
    for ttl,st,clip,txt in ROWS:
        d.text((20,y),ttl,font=F(24),fill=GOLD);n=len(glob.glob(f'{R}/src/{st}/anim/{clip}/east/*.png'))
        for i in range(n):
            wide=(st=='mech');cw1=92*Z if wide else cw;X=20+i*cw1;d.rectangle((X+2,y+34,X+cw1-3,y+32+chh),fill=(44,40,42));c=body(st,clip,i,Z,(2,4,94,90)) if wide else body(st,clip,i,Z);im.paste(c,(X,y+32),c);d.text((X+6,y+36),str(i+1),font=F(15),fill=DIM)
        ls=wrap(d,txt,F(19,0),W-40)
        for k,l in enumerate(ls[:2]):d.text((20,y+36+chh+k*24),l,font=F(19,0),fill=TXT)
        y+=chh+92
    im.save(S.SHOW+'/12-sposoby.png');print('sposoby',im.size)
MOM=lambda XA:[('Покой (до встречи)','A-pokoj',0,XA-70),('Боевая стойка',S.ST,5,XA),('Замах',S.AT,3,XA),('Кадр контакта',S.AT,5,XA),('Промах: провалился, открыт',S.AT,8,XA-92),('Гибель',  'A-smert-nazad',11,XA)]
def ryadom():
    XA=S.HERO[0]-int(1.35*S.CELL);M=MOM(XA);cr=(XA-250,170,S.HERO[0]+130,520);w=cr[2]-cr[0];h=cr[3]-cr[1]
    W=20+2*(w+20);H=104+3*(h+50)+10;im=Image.new('RGB',(W,H),BGC);d=ImageDraw.Draw(im)
    d.text((20,16),'Истлевший рядом с героем · игровой размер',font=F(32),fill=GOLD);d.text((20,60),'Настоящий кадр комнаты пробы, точка в точку с экраном телефона. Свет вокруг героя — формула из игры. Без вспышек и следов.',font=F(19,0),fill=TXT)
    for k,(ttl,clip,i,x) in enumerate(M):
        X=20+(k%2)*(w+20);Y=104+(k//2)*(h+50);d.text((X,Y),ttl,font=F(24),fill=GOLD);im.paste(S.frame([(clip,i,x)],cr),(X,Y+34))
    im.save(S.SHOW+'/13-ryadom-s-geroem.png');print('ryadom',im.size)
def krupno():
    XA=S.HERO[0]-int(1.35*S.CELL);M=MOM(XA);w,h=400,310;Z=2
    W=20+2*(w*Z+20);H=104+3*(h*Z+50)+10;im=Image.new('RGB',(W,H),BGC);d=ImageDraw.Draw(im)
    d.text((20,16),'Истлевший · крупно (вдвое больше игрового размера)',font=F(32),fill=GOLD);d.text((20,60),'Те же шесть моментов в той же комнате.',font=F(20,0),fill=TXT)
    for k,(ttl,clip,i,x) in enumerate(M):
        X=20+(k%2)*(w*Z+20);Y=104+(k//2)*(h*Z+50);d.text((X,Y),ttl,font=F(24),fill=GOLD);x0=min(x-150,S.HERO[0]+70-w)
        fr=S.frame([(clip,i,x)],(x0,200,x0+w,200+h));im.paste(fr.resize((w*Z,h*Z),Image.NEAREST),(X,Y+34))
    im.save(S.SHOW+'/14-krupno.png');print('krupno',im.size)
if __name__=='__main__':
    a=sys.argv[1:] or ['ataka','dvizh','sposoby','ryadom','krupno']
    for k in a:globals()[k]()
