# Движения Истлевшего: что и как заказываем у PixelLab (animate_character, mode skeleton-v3, одна сторона — east).
# Три способа: A — готовое движение библиотеки (move); B — свои позы на каждый кадр (poses); C — движение библиотеки + свои поправки поз сверху.
# Единицы поз — доли холста (0,01 ≈ 1 точка), от таза: [вправо, вперёд, вверх]; описание формата — ../pixellab-format-poz.txt
import math
TELO='d5201667-da07-4762-a7f7-93e448e0c515'   # тело без меча
MECH='68d131c8-a7df-423e-bbcb-cf4220127b0c'   # эскиз с мечом в руке (меч рисует PixelLab)
def P(frame,**k):return dict(frame=frame,**k)
# Боевая стойка: вес ниже, левая нога вперёд, правый бок отведён, кисть с мечом у пояса, левая рука впереди для равновесия, голова поднята
S=dict(pelvis=[0,0,-0.02],hips=-10,chest=-14,lean=[-3,0],head=[3,-8],left_foot=[0,0.06,0],right_foot=[0.02,-0.03,0],right_hand=[0.23,0.16,0.05],left_hand=[-0.20,0.27,0.12],left_elbow=[-0.3,0,-1])
def st(frame,**k):d=dict(S);d.update(k);return P(frame,**d)
STOIKA=[P(1,head=[0,-10],chest=-4),
 P(2,pelvis=[0,0,-0.01],hips=-5,chest=-9,head=[0,-9],left_foot=[0,0.03,0.02],right_hand=[0.26,0.10,-0.01],left_hand=[-0.26,0.16,0.03]),
 st(3,pelvis=[0,0.005,-0.03],hips=-11,chest=-16,lean=[-2,0],right_hand=[0.23,0.15,0.06]),
 st(4),
 st(5,pelvis=[0,-0.004,-0.024],chest=-13,right_hand=[0.232,0.155,0.045],left_hand=[-0.205,0.265,0.112]),
 st(6,pelvis=[0,0.004,-0.017],chest=-15,right_hand=[0.228,0.165,0.056],left_hand=[-0.195,0.275,0.128])]
# Удар: наискось сверху из-за правого плеча, с выпадом левой ногой. Кадры 1–6 общие для попадания и промаха
UD=[st(1),
 st(2,pelvis=[0,-0.015,-0.01],hips=-14,chest=-18,lean=[-5,0],head=[6,-6],right_hand=[0.27,0.02,0.30],right_elbow=[1,-0.4,0.2],left_hand=[-0.17,0.32,0.16]),
 st(3,pelvis=[0,-0.025,0.0],hips=-16,chest=-20,lean=[-6,0],head=[8,-5],right_hand=[0.235,-0.109,0.535],right_elbow=[1,-0.6,0.3],left_hand=[-0.15,0.34,0.18]),
 st(4,pelvis=[0,-0.028,-0.005],hips=-16,chest=-20,lean=[-6,0],head=[8,-5],right_hand=[0.225,-0.125,0.54],right_elbow=[1,-0.6,0.3],left_hand=[-0.14,0.34,0.17]),
 st(5,pelvis=[0,0.02,-0.02],hips=0,chest=-5,lean=[5,0],head=[0,-2],left_foot=[0,0.15,0.02],right_hand=[0.20,0.20,0.50],right_elbow=[1,-0.2,0.3],left_hand=[-0.22,0.12,0.10]),
 st(6,pelvis=[0,0.05,-0.045],hips=12,chest=20,lean=[15,0],head=[-5,2],left_foot=[0,0.17,0],right_hand=[0.061,0.418,0.081],left_hand=[-0.26,-0.05,0.08])]
UDAR=UD+[
 st(7,pelvis=[0,0.055,-0.055],hips=12,chest=20,lean=[20,-8],head=[-8,6],left_foot=[0,0.17,0],right_hand=[-0.099,0.233,-0.059],left_hand=[-0.28,-0.10,0.10]),
 st(8,pelvis=[0,0.04,-0.04],hips=6,chest=8,lean=[10,-3],head=[-2,0],left_foot=[0,0.14,0],right_hand=[0.05,0.22,-0.03],left_hand=[-0.25,0.05,0.08]),
 st(9,pelvis=[0,0.015,-0.028],hips=-4,chest=-6,lean=[2,0],head=[2,-5],left_foot=[0,0.09,0.015],right_hand=[0.18,0.19,0.02],left_hand=[-0.22,0.20,0.10]),
 st(10)]
PROMAH=UD+[
 st(7,pelvis=[0,0.065,-0.06],hips=14,chest=20,lean=[24,-10],head=[-8,10],left_foot=[0,0.17,0],right_hand=[-0.13,0.20,-0.09],left_hand=[-0.30,-0.12,0.14]),
 st(8,pelvis=[-0.01,0.075,-0.07],hips=16,chest=20,lean=[30,-14],head=[-10,14],left_foot=[0,0.17,0],right_foot=[0.02,0.0,0],right_hand=[-0.20,0.08,-0.12],left_hand=[-0.31,-0.10,0.20]),
 st(9,pelvis=[-0.012,0.07,-0.075],hips=15,chest=20,lean=[28,-12],head=[-6,16],left_foot=[0,0.17,0],right_foot=[0.02,0.0,0],right_hand=[-0.19,0.06,-0.13],left_hand=[-0.30,-0.06,0.16]),
 st(10,pelvis=[0,0.05,-0.055],hips=8,chest=10,lean=[16,-5],head=[0,6],left_foot=[0,0.14,0],right_foot=[0.02,-0.01,0],right_hand=[-0.05,0.14,-0.08],left_hand=[-0.26,0.05,0.10]),
 st(11,pelvis=[0,0.02,-0.03],hips=-3,chest=-5,lean=[4,0],head=[2,-4],left_foot=[0,0.09,0.015],right_hand=[0.15,0.17,0.0],left_hand=[-0.22,0.20,0.10]),
 st(12)]
# Получил удар спереди (из стойки): отброс назад, шаг правой ногой, возврат в стойку
URON=[st(1,pelvis=[0,-0.02,-0.02],hips=-6,chest=-18,lean=[-12,4],head=[-10,-14],right_hand=[0.27,0.05,0.0],left_hand=[-0.27,0.10,0.20]),
 st(2,pelvis=[0,-0.035,-0.03],hips=-12,chest=-20,lean=[-16,6],head=[-6,-8],right_foot=[0.02,-0.06,0],right_hand=[0.29,-0.02,-0.03],left_hand=[-0.30,0.02,0.16]),
 st(3,pelvis=[0,-0.02,-0.035],chest=-16,lean=[-4,2],head=[0,4],right_foot=[0.02,-0.045,0],right_hand=[0.25,0.10,0.02],left_hand=[-0.23,0.20,0.10]),
 st(4,pelvis=[0,-0.005,-0.025],chest=-15,lean=[-1,0],head=[3,-4],right_hand=[0.235,0.15,0.045],left_hand=[-0.205,0.26,0.115]),
 st(5)]
def walk_b(n=8):
    """своя походка: крадётся сутуло, правая нога шагает короче (приволакивает), кисть с мечом почти не качается"""
    o=[]
    for f in range(1,n+1):
        a=2*math.pi*(f-1)/n;b=a+math.pi
        o.append(P(f,pelvis=[0,0,round(-0.012-0.008*math.cos(2*a),4)],hips=round(-8*math.cos(a),1),chest=round(6*math.cos(a),1),lean=[8,0],head=[0,-4],
          left_foot=[0,round(0.07*math.cos(a),4),round(0.035*max(0,-math.sin(a)),4)],right_foot=[0,round(0.05*math.cos(b),4),round(0.02*max(0,-math.sin(b)),4)],
          right_hand=[0.26,0.10,round(-0.04-0.006*math.cos(2*a),4)],left_hand=[-0.27,round(0.10-0.06*math.cos(a),4),-0.03]))
    return o
def idle_b(n=8):
    """своё ожидание: почти неподвижен; чуть ведёт плечами и свободной рукой, голова опущена"""
    o=[]
    for f in range(1,n+1):
        a=2*math.pi*(f-1)/n
        o.append(P(f,pelvis=[0,0,round(-0.004*math.sin(a),4)],chest=round(1.5*math.sin(a),2),head=[0,round(6+2*math.sin(a+1),2)],
          left_hand=[-0.313,round(0.047+0.012*math.sin(a+.6),4),round(-0.067+0.006*math.sin(a),4)]))
    return o
RH=[0.26,0.10,-0.04]  # кисть с мечом на ходу: низко, чуть впереди, почти не качается
CLIPS={
 # имя: (персонаж, слова для рисующей модели, кадров, move, poses)
 'A-udar':  (TELO,'swings arm in a slash',9,{'name':'slash'},None),
 'A-shag':  (TELO,'walking slowly',8,{'name':'walk','energy':0.8},None),
 'A-pokoj': (TELO,'standing still',8,{'name':'idle','energy':0.6},None),
 'A-stoika':(TELO,'fighting stance',8,{'name':'guard','energy':0.6},None),
 'A-uron':  (TELO,'recoils from a hit',6,{'name':'hit'},None),
 'B-stoika':(TELO,'drops into fighting stance',6,None,STOIKA),
 'B-udar':  (TELO,'swings arm in a slash',10,None,UDAR),
 'B-promah':(TELO,'swings arm and stumbles',12,None,PROMAH),
 'B-uron':  (TELO,'recoils from a hit',5,None,URON),
 'B-shag':  (TELO,'prowling walk',8,None,walk_b()),
 'B-pokoj': (TELO,'standing still, swaying',8,None,idle_b()),
 'C-udar':  (TELO,'swings arm in a slash',9,{'name':'slash','energy':1.1},
             [P(f,left_hand=[-0.16,0.32,0.16],head=[6,-6]) for f in (1,2,3)]+[P(4,left_hand=[-0.24,0.05,0.10],lean=[16,-4]),P(5,left_hand=[-0.27,-0.06,0.09],lean=[22,-8],head=[-6,6]),P(6,left_hand=[-0.27,-0.06,0.09],head=[-4,4])]),
 'C-shag':  (TELO,'prowling walk',8,{'name':'walk','energy':0.8},[P(f,right_hand=RH,lean=[7,0],head=[0,-4]) for f in range(1,9)]),
 'C-kradetsya':(TELO,'prowling crouched walk',8,{'name':'sneak','energy':0.8},[P(f,right_hand=[0.27,0.08,-0.05],left_hand=[-0.22,0.22,0.05],head=[0,-6]) for f in range(1,9)]),
}

# ---------- Вторая редакция своих поз (после просмотра первой): свободная рука в стойке ниже и ближе, «заметил» читается, выпад глубже ----------
S2=dict(S);S2.update(left_hand=[-0.20,0.23,0.05])
def s2(frame,**k):d=dict(S2);d.update(k);return P(frame,**d)
STOIKA2=[P(1,head=[0,-14],chest=-2,lean=[-3,0]),
 P(2,pelvis=[0,-0.005,0.008],lean=[-6,0],head=[0,-16],right_hand=[0.29,0.03,-0.06],left_hand=[-0.31,0.06,-0.05]),
 P(3,pelvis=[0,0,-0.01],hips=-5,chest=-9,head=[0,-10],left_foot=[0,0.03,0.02],right_hand=[0.26,0.10,-0.01],left_hand=[-0.26,0.16,0.02]),
 s2(4,pelvis=[0,0.005,-0.032],hips=-11,chest=-16,lean=[-2,0],right_hand=[0.23,0.15,0.06]),
 s2(5),
 s2(6,pelvis=[0,-0.004,-0.024],chest=-13,right_hand=[0.232,0.155,0.045],left_hand=[-0.205,0.225,0.044]),
 s2(7,pelvis=[0,0.004,-0.017],chest=-15,right_hand=[0.228,0.165,0.056],left_hand=[-0.195,0.235,0.058])]
UD2=[s2(1),
 s2(2,pelvis=[0,-0.015,-0.01],hips=-14,chest=-18,lean=[-5,0],head=[6,-6],right_hand=[0.27,0.02,0.30],right_elbow=[1,-0.4,0.2],left_hand=[-0.17,0.30,0.12]),
 s2(3,pelvis=[0,-0.025,0.0],hips=-16,chest=-20,lean=[-6,0],head=[8,-5],right_hand=[0.235,-0.109,0.535],right_elbow=[1,-0.6,0.3],left_hand=[-0.15,0.33,0.15]),
 s2(4,pelvis=[0,-0.028,-0.005],hips=-16,chest=-20,lean=[-7,0],head=[8,-5],right_hand=[0.225,-0.125,0.54],right_elbow=[1,-0.6,0.3],left_hand=[-0.14,0.33,0.14]),
 s2(5,pelvis=[0,0.02,-0.02],hips=0,chest=-5,lean=[6,0],head=[0,-2],left_foot=[0,0.16,0.02],right_hand=[0.20,0.20,0.50],right_elbow=[1,-0.2,0.3],left_hand=[-0.22,0.12,0.08]),
 s2(6,pelvis=[0,0.06,-0.05],hips=12,chest=20,lean=[20,0],head=[-5,2],left_foot=[0,0.19,0],right_hand=[0.061,0.418,0.081],left_hand=[-0.26,-0.05,0.08])]
UDAR2=UD2+[
 s2(7,pelvis=[0,0.065,-0.06],hips=12,chest=20,lean=[24,-8],head=[-8,6],left_foot=[0,0.19,0],right_hand=[-0.099,0.233,-0.059],left_hand=[-0.28,-0.10,0.10]),
 s2(8,pelvis=[0,0.045,-0.045],hips=6,chest=8,lean=[11,-3],head=[-2,0],left_foot=[0,0.15,0],right_hand=[0.05,0.22,-0.03],left_hand=[-0.25,0.05,0.07]),
 s2(9,pelvis=[0,0.015,-0.028],hips=-4,chest=-6,lean=[2,0],head=[2,-5],left_foot=[0,0.09,0.015],right_hand=[0.18,0.19,0.02],left_hand=[-0.22,0.18,0.06]),
 s2(10)]
PROMAH2=UD2+[
 s2(7,pelvis=[0,0.07,-0.062],hips=14,chest=20,lean=[26,-10],head=[-8,10],left_foot=[0,0.19,0],right_hand=[-0.13,0.20,-0.09],left_hand=[-0.30,-0.12,0.14]),
 s2(8,pelvis=[-0.01,0.08,-0.07],hips=16,chest=20,lean=[32,-14],head=[-10,14],left_foot=[0,0.19,0],right_foot=[0.02,0.0,0],right_hand=[-0.20,0.08,-0.12],left_hand=[-0.31,-0.10,0.20]),
 s2(9,pelvis=[-0.012,0.075,-0.075],hips=15,chest=20,lean=[30,-12],head=[-6,16],left_foot=[0,0.19,0],right_foot=[0.02,0.0,0],right_hand=[-0.19,0.06,-0.13],left_hand=[-0.30,-0.06,0.16]),
 s2(10,pelvis=[0,0.05,-0.055],hips=8,chest=10,lean=[16,-5],head=[0,6],left_foot=[0,0.15,0],right_foot=[0.02,-0.01,0],right_hand=[-0.05,0.14,-0.08],left_hand=[-0.26,0.05,0.08]),
 s2(11,pelvis=[0,0.02,-0.03],hips=-3,chest=-5,lean=[4,0],head=[2,-4],left_foot=[0,0.09,0.015],right_hand=[0.15,0.17,0.0],left_hand=[-0.22,0.18,0.06]),
 s2(12)]
URON2=[s2(1,pelvis=[0,-0.02,-0.02],hips=-6,chest=-18,lean=[-12,4],head=[-10,-14],right_hand=[0.27,0.05,0.0],left_hand=[-0.27,0.10,0.18]),
 s2(2,pelvis=[0,-0.035,-0.03],hips=-12,chest=-20,lean=[-16,6],head=[-6,-8],right_foot=[0.02,-0.06,0],right_hand=[0.29,-0.02,-0.03],left_hand=[-0.30,0.02,0.14]),
 s2(3,pelvis=[0,-0.02,-0.035],chest=-16,lean=[-4,2],head=[0,4],right_foot=[0.02,-0.045,0],right_hand=[0.25,0.10,0.02],left_hand=[-0.23,0.18,0.06]),
 s2(4,pelvis=[0,-0.005,-0.025],chest=-15,lean=[-1,0],head=[3,-4],right_hand=[0.235,0.15,0.045],left_hand=[-0.205,0.225,0.048]),
 s2(5)]
CLIPS.update({
 'B2-stoika':(TELO,'drops into fighting stance',7,None,STOIKA2),
 'B2-udar-a':(TELO,'swings arm in a slash',10,None,UDAR2),
 'B2-udar-b':(TELO,'swings arm in a slash',10,None,UDAR2),
 'B2-promah-a':(TELO,'swings arm and stumbles',12,None,PROMAH2),
 'B2-promah-b':(TELO,'swings arm and stumbles',12,None,PROMAH2),
 'B2-uron':(TELO,'recoils from a hit',5,None,URON2),
 'A-smert-nazad':(TELO,'falls back and lies still',12,{'name':'fall_back'},None),
 'A-smert-vpered':(TELO,'collapses forward',12,{'name':'fall_forward'},None),
})

# ---------- Третья редакция: ОДИН общий клип атаки (12 кадров). Попадание и промах — один и тот же рисунок до кадра контакта (№ 6);
# промах идёт дальше подряд (7–12), попадание берёт кадры 6 → 7 → 11 → 12. Кадр начала удара (№ 5) исправлен: кисть выше и впереди шлема, не поверх него.
# В словах для рисующей модели нет «slash»: на это слово она сама дорисовывала саблю.
ATAKA3=[s2(1),
 s2(2,pelvis=[0,-0.015,-0.01],hips=-14,chest=-18,lean=[-5,0],head=[6,-6],right_hand=[0.27,0.02,0.30],right_elbow=[1,-0.4,0.2],left_hand=[-0.17,0.30,0.12]),
 s2(3,pelvis=[0,-0.025,0.0],hips=-16,chest=-20,lean=[-6,0],head=[8,-5],right_hand=[0.235,-0.109,0.535],right_elbow=[1,-0.6,0.3],left_hand=[-0.15,0.33,0.15]),
 s2(4,pelvis=[0,-0.028,-0.005],hips=-16,chest=-20,lean=[-7,0],head=[8,-5],right_hand=[0.225,-0.125,0.54],right_elbow=[1,-0.6,0.3],left_hand=[-0.14,0.33,0.14]),
 s2(5,pelvis=[0,0.025,-0.02],hips=2,chest=0,lean=[8,0],head=[0,-2],left_foot=[0,0.16,0.02],right_hand=[0.17,0.31,0.45],right_elbow=[1,0.3,0.3],left_hand=[-0.22,0.12,0.08]),
 s2(6,pelvis=[0,0.06,-0.05],hips=12,chest=20,lean=[20,0],head=[-5,2],left_foot=[0,0.19,0],right_hand=[0.061,0.418,0.081],left_hand=[-0.26,-0.05,0.08]),
 s2(7,pelvis=[0,0.07,-0.062],hips=14,chest=20,lean=[26,-10],head=[-8,10],left_foot=[0,0.19,0],right_hand=[-0.13,0.20,-0.09],left_hand=[-0.30,-0.12,0.14]),
 s2(8,pelvis=[-0.01,0.08,-0.07],hips=16,chest=20,lean=[32,-14],head=[-10,14],left_foot=[0,0.19,0],right_foot=[0.02,0.0,0],right_hand=[-0.20,0.08,-0.12],left_hand=[-0.31,-0.10,0.20]),
 s2(9,pelvis=[-0.012,0.075,-0.075],hips=15,chest=20,lean=[30,-12],head=[-6,16],left_foot=[0,0.19,0],right_foot=[0.02,0.0,0],right_hand=[-0.19,0.06,-0.13],left_hand=[-0.30,-0.06,0.16]),
 s2(10,pelvis=[0,0.05,-0.055],hips=8,chest=10,lean=[16,-5],head=[0,6],left_foot=[0,0.15,0],right_foot=[0.02,-0.01,0],right_hand=[-0.05,0.14,-0.08],left_hand=[-0.26,0.05,0.08]),
 s2(11,pelvis=[0,0.02,-0.03],hips=-3,chest=-5,lean=[4,0],head=[2,-4],left_foot=[0,0.09,0.015],right_hand=[0.15,0.17,0.0],left_hand=[-0.22,0.18,0.06]),
 s2(12)]
for _v in 'abc':CLIPS['B3-ataka-'+_v]=(TELO,'lunges forward and strikes down with his fist',12,None,ATAKA3)

# Боевое сближение: шаг шире (чтобы при скорости около 1,3–1,45 клетки/с стопы не скользили), голова поднята на цель, кисть с мечом низко
for _e,_n in ((1.2,'12'),(1.4,'14')):
    CLIPS['C2-shag-'+_n]=(TELO,'striding walk, head up',8,{'name':'walk','energy':_e},[P(f,right_hand=RH,lean=[9,0],head=[0,-10]) for f in range(1,9)])

# Третья попытка боевого сближения: в C2 на двух кадрах кисть с мечом уезжала назад за тело. Корпус не раскачиваем (chest постоянный), кисть закреплена.
for _v in 'ab':
    CLIPS['C3-shag-'+_v]=(TELO,'striding walk, right arm held low in front, head up',8,{'name':'walk','energy':1.3},[P(f,right_hand=RH,chest=-3,lean=[9,0],head=[0,-10]) for f in range(1,9)])

# Четвёртая попытка: в C2/C3 кадры 1–2 рисовались вполоборота к нам, кисть уходила назад. Не даём тазу и корпусу поворачиваться.
for _v in 'ab':
    CLIPS['C4-shag-'+_v]=(TELO,'striding walk seen from the side, head up',8,{'name':'walk','energy':1.25},[P(f,right_hand=RH,hips=0,chest=0,lean=[9,0],head=[0,-10]) for f in range(1,9)])

# Боевое наступление «в стойке»: на библиотечном шаге с энергией выше 1 кисть с мечом на двух кадрах дёргается назад (C2–C4), поэтому
# для сближения в бою берём крадущийся шаг (руки перед собой, как в стойке) с большей энергией; спокойный шаг C-shag остаётся для обхода без цели.
for _e,_n in ((1.2,'12'),(1.4,'14')):
    CLIPS['C5-nastup-'+_n]=(TELO,'advancing in a low fighting crouch',8,{'name':'sneak','energy':_e},
        [P(f,right_hand=[0.23,0.16,0.05],left_hand=[-0.20,0.23,0.05],head=[3,-8]) for f in range(1,9)])
# ---------- Походка по видеореференсу скелета (2026-12-26): позы считает pohodka.py, 12 кадров на цикл ----------
import pohodka as _ph
for _k in ('A','B','V'):
    CLIPS['P-'+_k]=(TELO,_ph.V[_k]['word'],12,None,_ph.poses(_k))
# способ «библиотека с существенной переработкой»: шаг библиотеки, поверх — наши наклон, голова, руки и подъём таза из варианта А
CLIPS['P-lib']=(TELO,_ph.V['A']['word'],8,{'name':'walk','energy':1.4},
    [P(f,lean=_p['lean'],head=_p['head'],left_hand=_p['left_hand'],right_hand=_p['right_hand'],left_elbow=_p['left_elbow'],right_elbow=_p['right_elbow']) for f,_p in ((i+1,_ph.poses('A',dict(n=8,st=5))[i]) for i in range(8))])
# вторая редакция походки: шире шаг (точки рисунка = 0,76 от единиц позы), меньше наклон, выше колено
for _k in ('A','B','V'):
    CLIPS['P2-'+_k]=(TELO,_ph.V[_k]['word'],12,None,_ph.poses(_k))
# ---------- Переходы новой походки: «заметил и пошёл» и «последний шаг в замах» (без долгой боевой стойки) ----------
_DEF=dict(pelvis=[0,0,0],hips=0,chest=0,lean=[0,0],head=[0,0],left_foot=[0,0,0],right_foot=[0,0,0],right_hand=[0.283,0.034,-0.076],left_hand=[-0.313,0.047,-0.067])
def _mix(a,b,t,frame,**k):
    """поза между a и b (t от 0 до 1); k — что задать поверх"""
    d=dict(frame=frame)
    for key,dv in _DEF.items():
        x=a.get(key,dv);y=b.get(key,dv)
        if key=='chest' and 'chest' not in a:x=a.get('hips',0)
        if key=='chest' and 'chest' not in b:y=b.get('hips',0)
        d[key]=[round(p+(q-p)*t,4) for p,q in zip(x,y)] if isinstance(dv,list) else round(x+(y-x)*t,2)
    d.update(k);return d
def start(k):
    """5 кадров: стоит сгорбленный → поднял голову → перенёс вес → колено вверх → кадр 12 шага (дальше шаг с кадра 1). Левая стопа всё время на полу"""
    W=_ph.poses(k);w=W[11];R0={}
    return [_mix(R0,w,0.0,1,head=[0,-9],lean=[-1,0]),_mix(R0,w,0.1,2,head=[4,-14],lean=[-3,0],left_foot=[0,0,0],right_foot=[0,0,0]),
            _mix(R0,w,0.4,3,pelvis=[-0.022,0,-0.008],left_foot=[0.03,-0.018,0],right_foot=[-0.02,0.01,0.05],head=[3,-12]),
            _mix(R0,w,0.75,4,pelvis=[-0.02,0,0.004],left_foot=[0.03,-0.045,0],right_foot=[-0.03,0.035,0.125]),
            dict(w,frame=5)]
def vhod(k,side):
    """последний шаг в замах: из кадра шага, где стопа только встала впереди (L — кадр 7, R — кадр 1), в кадр «отвод» удара; дальше удар с кадра «замах»"""
    W=_ph.poses(k);o=ATAKA3[1]
    if side=='L':
        w=W[6];lf=w['left_foot'][1];rf=w['right_foot'][1]
        return [_mix(w,o,0.35,1,left_foot=[0.02,round(lf-0.045,4),0],right_foot=[0.0,round(rf+0.035,4),0.045],right_elbow=[1,-0.5,-0.1]),
                _mix(w,o,0.7,2,left_foot=[0.01,round(lf-0.09,4),0],right_foot=[0.01,round(rf+0.075,4),0.02],right_elbow=[1,-0.4,0.1]),
                dict(o,frame=3)]
    w=W[0];rf=w['right_foot'][1];lf=w['left_foot'][1]
    return [_mix(w,o,0.25,1,right_foot=[0.0,round(rf-0.055,4),0],left_foot=[0.02,round(lf+0.05,4),0.075],right_elbow=[1,-0.6,-0.3]),
            _mix(w,o,0.5,2,right_foot=[0.01,round(rf-0.11,4),0],left_foot=[0.01,0.0,0.095],right_elbow=[1,-0.5,-0.1]),
            _mix(w,o,0.8,3,right_foot=[0.02,round(rf-0.165,4),0],left_foot=[0.0,0.075,0.03],right_elbow=[1,-0.4,0.1]),
            dict(o,frame=4)]
for _k in ('A','B','V'):
    CLIPS['T-start-'+_k]=(TELO,'standing hunched, lifts his head, notices something ahead and starts to walk with a loose-jointed lurch, short torn rags hanging down from the belt',5,None,start(_k))
    CLIPS['T-vhodL-'+_k]=(TELO,'finishes a step, slows down and draws his right fist back over the shoulder, short torn rags hanging down from the belt',3,None,vhod(_k,'L'))
    CLIPS['T-vhodR-'+_k]=(TELO,'takes one more step, slows down and draws his right fist back over the shoulder, short torn rags hanging down from the belt',4,None,vhod(_k,'R'))

# ---------- третья редакция: Б с чертами А (одна доработанная походка; три пробы рисунка — выбираем по ровности накидки) ----------
for _k in ('B1','B2','B3','B4','B5'):
    CLIPS['P3-'+_k]=(TELO,_ph.V[_k]['word'],12,None,_ph.poses(_k))

# две повторные пробы той же походки B5: кадр 11 (ближняя нога проходит мимо опорной) рисуется размыто — берём ноги из лучшей пробы
CLIPS['P3-B6']=(TELO,_ph.V['B5']['word']+', the near leg is lit and clearly in front of the dark far leg',12,None,_ph.poses('B5'))
CLIPS['P3-B7']=(TELO,_ph.V['B5']['word'],12,None,_ph.poses('B5'))
# ---------- Переходы итоговой походки (GK): вход в удар и остановка с четырёх точек шага, возобновление, старт из покоя ----------
GK='B5'
TOCH={0:('right',4),3:('right',3),6:('left',3),9:('left',3)}     # кадр шага (с нуля) → какая стопа остаётся на полу и сколько кадров в переходе
def perehod(i,cel,k=GK):
    """из кадра шага i в позу cel (отвод удара или стойка). Опорная стопа стоит на полу: тело проходит ровно столько, на сколько она должна уйти назад.
    Вторая стопа доходит до своего места в цели: с пола — коротким шагом, из воздуха — просто опускается."""
    W=_ph.poses(k);w=W[i];st,n=TOCH[i];sw='left' if st=='right' else 'right'
    s0=w[st+'_foot'][1];s1=cel[st+'_foot'][1];f0,l0=w[sw+'_foot'][1],w[sw+'_foot'][2];f1=cel[sw+'_foot'][1];o=[]
    for j in range(1,n):
        t=j/n;bump=(0.085 if abs(f1-f0)>0.12 else 0.05) if l0<0.01 else 0.015
        d=_mix(w,cel,min(1,t*1.15),j);d[st+'_foot']=[round(w[st+'_foot'][0]+(cel[st+'_foot'][0]-w[st+'_foot'][0])*t,4),round(s0+(s1-s0)*t,4),0]
        d[sw+'_foot']=[round(w[sw+'_foot'][0]+(cel[sw+'_foot'][0]-w[sw+'_foot'][0])*t,4),round(f0+(f1-f0)*t,4),round(l0*(1-t)+bump*4*t*(1-t),4)]
        if cel is ATAKA3[1]:d['right_elbow']=[1,-0.6+0.25*t,-0.3+0.4*t]
        o.append(d)
    o.append(dict(cel,frame=n));return o
def hod_px(i,P,k=GK):
    """на сколько единиц позы тело ушло вперёд к каждому кадру перехода (для расстановки на сцене)"""
    W=_ph.poses(k);st=TOCH[i][0];return [W[i][st+'_foot'][1]-p[st+'_foot'][1] for p in P]
def go(k=GK):
    """из боевой стойки в шаг: левая стопа на полу, правая отрывается; вливается в кадр 10 шага"""
    W=_ph.poses(k);w=W[9];s=ATAKA3[0];o=[]
    for j,t in ((1,0.3),(2,0.65)):
        d=_mix(s,w,t,j);d['left_foot']=[round(s['left_foot'][0]+(w['left_foot'][0]-s['left_foot'][0])*t,4),round(s['left_foot'][1]+(w['left_foot'][1]-s['left_foot'][1])*t,4),0]
        d['right_foot']=[round(s['right_foot'][0]+(w['right_foot'][0]-s['right_foot'][0])*t,4),round(s['right_foot'][1]+(w['right_foot'][1]-s['right_foot'][1])*t,4),round(w['right_foot'][2]*t,4)];o.append(d)
    o.append(dict(w,frame=3));return o
_RAGS=', a short ragged cloth hangs straight down behind the hips and stays the same in every frame'
for _i in TOCH:
    CLIPS['T2-udar-%d'%(_i+1)]=(TELO,'finishes a step, slows down and draws his right fist back over the shoulder'+_RAGS,TOCH[_i][1],None,perehod(_i,ATAKA3[1]))
    CLIPS['T2-stop-%d'%(_i+1)]=(TELO,'finishes a step and stops in a low guarded stance'+_RAGS,TOCH[_i][1],None,perehod(_i,ATAKA3[0]))
CLIPS['T2-go']=(TELO,'from a guarded stance starts to trudge forward with a heavy loose-jointed gait'+_RAGS,3,None,go())
CLIPS['T2-start']=(TELO,'standing hunched, lifts his head, notices something ahead and starts to trudge forward with a heavy loose-jointed gait'+_RAGS,5,None,start(GK))
