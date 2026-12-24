import math
E=math.radians(35);L=28.8
D=[('вправо',0),('вниз-вправо',45),('лицом',90),('вниз-влево',135),('влево',180),('вверх-влево',225),('спиной',270),('вверх-вправо',315)]
def pr(th,psi,face): # psi>0 — наружу, вправо от героя; курс по экрану по часовой (вниз = на зрителя)
    t,a=math.radians(th),math.radians(face+psi)
    return L*math.cos(t)*math.cos(a),L*(math.cos(t)*math.sin(a)*math.sin(E)+math.sin(t)*math.cos(E))
def desc(v):
    x,y=v;return math.hypot(x,y),math.degrees(math.atan2(abs(x),y)) # длина, отклонение от отвесной
if __name__=='__main__':
    cur={'вправо':(23.5,5),'вниз-вправо':(26,11.5),'лицом':(20,19.6),'вниз-влево':(-17.5,23),'вверх-вправо':(18,3)}
    print('сейчас: какая поза в пространстве даёт такой рисунок')
    for n,f in D:
        if n in cur:
            b=min((math.dist(pr(t,p,f),cur[n]),t,p) for t in range(-20,81) for p in range(-120,121));print(' %-13s длина %.0f, наклон %d°, наружу %d°, невязка %.1f'%(n,math.hypot(*cur[n]),b[1],b[2],b[0]))
    for th,ps in((33,0),(35,20),(35,-20),(45,0),(45,20),(25,0),(40,30)):
        print('поза наклон',th,'наружу',ps);print('  '+' | '.join('%s %d,%d дл%.0f откл%.0f'%((n,)+tuple(round(q) for q in pr(th,ps,f))+desc(pr(th,ps,f))) for n,f in D))
    H=[]
    for th in range(10,66,1):
        for ps in range(-45,46,1):
            v=[desc(pr(th,ps,f))+(pr(th,ps,f)[1],) for n,f in D]
            H.append((min(q[0] for q in v),min(q[1] for q in v),max(q[2] for q in v),th,ps))
    print('лучшая наименьшая длина',max(H));print('наименьшее отклонение от отвесной',max(H,key=lambda q:q[1]))
