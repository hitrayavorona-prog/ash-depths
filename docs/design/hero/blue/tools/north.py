# Широкий шаг спиной: тот же расчёт, что у диагоналей (diag.py), курс 270.
import sys;sys.path.insert(0,'.')
import json,diag as d,gait2 as h,gait3 as G3
from PIL import Image
d.A['n']=('north',270);d.R['n']={q['label']:(q['x']*96,q['y']*96,q['z_index']) for q in json.load(open('sk_north.json'))['keypoints']}
F=d.frames('n',G3.V2,12,3.0);h.draw(F,'k_n.png')
for k in('RIGHT LEG','LEFT LEG','RIGHT ARM','LEFT ARM'):print(k,[tuple(round(v) for v in P[k]) for P in F])
if len(sys.argv)>1:G3.send(F,'refn_n.png',d.R['n'],'north','nv'+sys.argv[1],int(sys.argv[1]),'heavy wide walk')
