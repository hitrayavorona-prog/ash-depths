# Пересчёт дуэли «герой — Истлевший» на общей модели docs/design/duel/tools/duel2d.py (комната 9×11, две колонны).
# НЕ КОД ИГРЫ. Числа Истлевшего — рабочие предположения до паспорта; здоровье 100 и урон 55 — заглушки от прежней модели рыцаря.
# Запуск: python3 duel_istl.py [боёв] [часть названия набора] [боты через запятую] [реакции]
import sys,os,json
sys.dont_write_bytecode=True
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','duel','tools'))
import duel2d as D
def chop(**k):
    # рубящий сверху: зона — узкая полоса перед собой. R: остриё 1,38 клетки от опоры + полширины героя 0,22.
    # Подготовка 0,73 сек.: последний шаг 0,18 (тело ещё идёт, +0,19 клетки) + замах 0,55; доворот первые 0,38 сек., потом направление закреплено.
    a=D.arc(name='chop',R=1.60,A=25.0,lunge=0.0,W=0.73,track=0.38,adv=0.5,turn=90.0,act=0.07,dmg=55,rec_hit=0.20,rec_miss=0.80,d_go=1.55);a.update(k);return a
def ist(**k):
    P=D.base(kv=1.0,d_stop=1.10,kb=0.22,kbmode='notatk',atks=[chop()]);P.update(k);return P
RULES={
 'И0 скорость 1,45 (как считали рыцаря)':ist(kv=1.45),
 'И1 скорость 1,0':ist(),
 'И1 скорость 0,8':ist(kv=0.8),
 'И2 1,0 без отброса':ist(kb=0.0),
 'И2 1,0 отброс и в замахе':ist(kbmode='always'),
 'И2 1,0 отброс 0,32':ist(kb=0.32,kbmode='always'),
 'И3 1,0 без доворота':ist(atks=[chop(track=0.0,adv=0.0,d_go=1.40)]),
 'И3 1,0 доворот до самого удара':ist(atks=[chop(track=0.73)]),
 'И4 1,0 зона 1,38 (по острию, без тела героя)':ist(atks=[chop(R=1.38,d_go=1.33)]),
 'И5 1,0 быстрый темп 0,34':ist(atks=[chop(W=0.52,track=0.28)]),
 'И5 1,0 тяжёлый темп 0,91':ist(atks=[chop(W=1.09,track=0.50)]),
 'И6 1,0 пауза после промаха 0,2-0,4':ist(pause_miss=(0.2,0.4)),
 'И7 1,0 герой 0,25 сек. стоит после удара':ist(hrec=0.25),
 'И8 1,0 шаг вперёд в ударе 0,35':ist(atks=[chop(lunge=0.35)]),
}
if __name__=='__main__':
    n=int(sys.argv[1]) if len(sys.argv)>1 else 100;sel=sys.argv[2] if len(sys.argv)>2 and sys.argv[2]!='-' else None
    bots=sys.argv[3].split(',') if len(sys.argv)>3 else ['STAND','HOLD','BACK','POKE','BAIT1','BAIT2','SIDE2'];trs=[float(x) for x in sys.argv[4].split(',')] if len(sys.argv)>4 else [0.25]
    for rn,P in RULES.items():
        if sel and sel not in rn:continue
        print('\n## '+rn);print('бот    реакц | победа пораж ничья | потеря здор. | ударов врага, попало | ударов героя | бой, сек.')
        for b in bots:
            for tr in trs:
                r=D.run(P,b,tr,n);print('%-6s %.2f | %5.1f %5.1f %5.1f | %6.1f%% | %5.2f  %5.1f%% | %5.2f | %5.1f'%(b,tr,r['win'],r['loss'],r['time'],r['lost'],r['katk'],r['khit'],r['hh'],r['t']));sys.stdout.flush()
