# Влево (слой меча версий 1.1/1.2): меч несётся как вправо, а не «из пояса». Было: кулак у пояса (y 51–53), клинок почти плашмя (198°, длина 26).
# Стало: кулак у бедра (зеркало правой стороны, на 5 точек выше — дальняя рука), угол 201°, длина как у всех — 28,62. Меч по-прежнему за телом (правая рука дальняя).
# Запуск после layer11.py: python3 left_carry.py — правит left в ../lay11.json. Стандарт 1.0 (впечатанные кадры left/walk) не меняется.
import json,sys;sys.path.insert(0,'.')
import hold
import math
P='../lay11.json';d=json.load(open(P));R=d['right']['h'];A=201;V=(math.cos(math.radians(A))*28.62,-math.sin(math.radians(A))*28.62);st=hold.ST[hold.KIND]
H=[[95-x,y-5] for x,y in R];S=hold.sword((H[0][0],H[0][1]),V,st) # 25m: кулак ещё на 3 точки выше, клинок положе (201° вместо 206,6°) — в 25l остриё шло у самых ступней, «меч волочится по полу» (владелец)
d['left']['h']=H;d['left']['sw']=[[x-H[0][0],y-H[0][1]]+list(c) for (x,y),c in S.items()];d['left']['frac']=[0,0];json.dump(d,open(P,'w'))
print('left h',H)
