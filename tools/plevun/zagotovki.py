"""Заготовки движений Плевуна в PixelLab (ключ подставляет сеть среды). Запись способа; повторный прогон потратит около 500 генераций.
1. Ходьба, вздрагивание, хедшот, покой со спины — по скелету: позы суставов считаются здесь (heavy, bend), нейросеть только рисует. Стопа на земле закреплена.
2. Замах, дрожь, плевок, отскок, мешок наполняется, «заметил» — между двумя принятыми позами (poses.png) по описанию движения.
3. Падение — от позы покоя по описанию, без конечной позы.
Описания без слов «стрела», «брызги»: иначе их рисует. SEL — какие кадры взяты в игру."""
import json,subprocess,time,base64,os,io,math
from PIL import Image
from concurrent.futures import ThreadPoolExecutor as T
B='https://api.pixellab.ai/v2'; D=os.environ.get('CHERNOVIK','/tmp/plevun/')
def req(m,p,body=None,t=180):
  r=b''
  for i in range(6):
    a=['curl','-s','-m',str(t),'-X',m,B+p]
    if body is not None: a+=['-H','Content-Type: application/json','--data-binary','@-']
    r=subprocess.run(a,input=json.dumps(body).encode() if body is not None else None,capture_output=True).stdout
    try: d=json.loads(r)
    except Exception: time.sleep(5); continue
    if 'rate' in str(d.get('detail',''))[:200].lower() or 'concurrent' in str(d)[:300].lower(): time.sleep(20); continue
    return d
  return {'raw':r[:500].decode('utf8','replace')}
def get(url,f): subprocess.run(['curl','-sL','-m','180','-o',f,url if url.startswith('http') else B+url]); return f
def b64(i):
  if isinstance(i,str): i=Image.open(i).convert('RGBA')
  b=io.BytesIO(); i.save(b,'PNG'); return dict(type='base64',base64=base64.b64encode(b.getvalue()).decode(),format='png')
def ref(i,use=None):
  if isinstance(i,str): i=Image.open(i).convert('RGBA')
  r=dict(image=b64(i),size=dict(width=i.width,height=i.height))
  if use: r['usage_description']=use
  return r
def balance(): return req('GET','/balance')['subscription']['generations']
def jobs(): return json.load(open(D+'jobs.json')) if os.path.exists(D+'jobs.json') else {}
def keep(st):
  import fcntl
  with open(D+'lock','w') as L:
    fcntl.flock(L,fcntl.LOCK_EX); o=jobs(); o.update({k:v for k,v in st.items() if v.get('done') or not o.get(k,{}).get('done')}); json.dump(o,open(D+'jobs.tmp%d'%os.getpid(),'w'),indent=1,ensure_ascii=False); os.replace(D+'jobs.tmp%d'%os.getpid(),D+'jobs.json')
def submit(items,par=4): # {имя:(путь, тело)}
  st=jobs()
  def f(k): p,b=items[k]; return k,p,req('POST',p,b)
  for k,p,r in T(par).map(f,[k for k in items if k not in st]):
    st[k]=dict(path=p,resp={x:r[x] for x in r if x in('background_job_id','character_id','status','detail','raw','usage','object_id')}); print(k,str(st[k]['resp'])[:260])
  keep(st)
def decode(x):
  raw=base64.b64decode(x['base64'].split(',')[-1])
  try: return Image.open(io.BytesIO(raw)).convert('RGBA')
  except Exception: return Image.frombytes('RGBA',(x['width'],len(raw)//4//x['width']),raw)
def fetch(names=None,wait=True,every=8,limit=900):
  st=jobs(); t0=time.time(); todo=[k for k in (names or st) if k in st and not st[k].get('done') and st[k]['resp'].get('background_job_id')]
  while todo:
    for k in list(todo):
      r=req('GET','/background-jobs/'+st[k]['resp']['background_job_id']); s=r.get('status')
      if s in('completed','failed','review'):
        st[k]['done']=s; st[k]['usage']=r.get('usage') or (r.get('last_response') or {}).get('usage'); todo.remove(k)
        lr=r.get('last_response') or {}
        if s!='completed': st[k]['err']=str(r)[:600]; print(k,s,str(r)[:300]); continue
        ims=lr.get('images') or ([lr['image']] if lr.get('image') else [])
        d=D+'raw/'+k; os.makedirs(d,exist_ok=True)
        for n,x in enumerate(ims): decode(x).save(f'{d}/{n:02}.png')
        st[k]['n']=len(ims); st[k]['keys']=[x for x in lr if x not in('images','image')][:20]
        print(k,'ok',len(ims),'usage',st[k]['usage'])
    keep(st)
    if not wait or not todo or time.time()-t0>limit: break
    time.sleep(every)
  return todo
def sheet(files,cols,zoom=4,bg=(46,48,58,255),pad=2,label=None):
  ims=[Image.open(f).convert('RGBA') if isinstance(f,str) else f for f in files]; w=max(i.width for i in ims); h=max(i.height for i in ims); rows=-(-len(ims)//cols)
  W=Image.new('RGBA',(cols*(w+pad)*zoom,rows*(h+pad)*zoom),bg)
  for n,i in enumerate(ims):
    W.alpha_composite(i.resize((i.width*zoom,i.height*zoom),0),((n%cols)*(w+pad)*zoom+pad*zoom//2,(n//cols)*(h+pad)*zoom+pad*zoom//2))
  return W

HERE=os.path.dirname(os.path.abspath(__file__)); sh=Image.open(HERE+'/poses.png').convert('RGBA'); os.makedirs(D+'an',exist_ok=True)
ROW=dict(rest=0,alert=1,wind=2,ready=3,spit=4,recoil=5,spent=6); COL=dict(s=0,se=1,e=2,ne=3,n=4,nw=5,w=6,sw=7); FULL=dict(s='south',se='south-east',e='east',ne='north-east',n='north',nw='north-west',w='west',sw='south-west')
cell=lambda r,d: sh.crop((COL[d]*80,ROW[r]*80,COL[d]*80+80,ROW[r]*80+80))
WHO='a hunched emaciated undead man with a pale human skull face, a black ragged hood-like hump over his back with amber growths, clutching a swollen amber sack at his belly with both bony hands, torn dark loincloth, bare bony legs'
D8=['s','se','e','ne','n','nw','w','sw']; ANG=dict(e=0,se=45,s=90,sw=135,w=180,nw=225,n=270,ne=315); FS=.42
def skel(d,r='rest'):
    f=D+f'an/sk_{r}_{d}.json'
    if not os.path.exists(f): json.dump(req('POST','/estimate-skeleton',dict(image=b64(cell(r,d)))),open(f,'w'))
    K=[dict(k,z_index=int(round(k['z_index']))) for k in json.load(open(f))['keypoints']]; Q={k['label']:k for k in K}; _,l=vec(d) # таз и ноги: левая — слева от взгляда, иначе ноги перекрещены
    m=lambda a,b,c:(Q[a][c]+Q[b][c])/2
    hx,hy=.5*m('LEFT HIP','RIGHT HIP','x')+.5*m('LEFT LEG','RIGHT LEG','x'),m('LEFT HIP','RIGHT HIP','y')
    for s_,sg in (('LEFT',1),('RIGHT',-1)): Q[s_+' HIP'].update(x=hx+sg*l[0]*4.5/80,y=hy+sg*l[1]*4.5/80)
    for j in ('KNEE','LEG'):
        a,b=Q['LEFT '+j],Q['RIGHT '+j]
        if abs(l[0])>.5 and (a['x']-b['x'])*l[0]<0: a['x'],b['x'],a['y'],b['y']=b['x'],a['x'],b['y'],a['y']
    return K
def vec(d): a=math.radians(ANG[d]); return (math.cos(a),math.sin(a)*FS),(math.sin(a),-math.cos(a)*FS)
def heavy(d,N=12,cyc=40,duty=.64,lift=5,wide=6.5,sway=3.2,drop=4.2):
    """Тяжёлый шаг: нога встала — корпус резко проседает, потом медленно выжимается вверх; вес переваливается на опорную ногу, череп клюёт вперёд с опозданием."""
    K={k['label']:(k['x']*80,k['y']*80) for k in skel(d)}; Z={k['label']:k['z_index'] for k in skel(d)}; f,l=vec(d); G=((K['LEFT LEG'][0]+K['RIGHT LEG'][0])/2,(K['LEFT LEG'][1]+K['RIGHT LEG'][1])/2); out=[]
    sink=lambda u:(lambda u:(math.sin(math.pi/2*min(1,(u+.12)/.3)) if u<.18 else math.cos(math.pi/2*min(1,(u-.18)/.55))**1.3 if u<.73 else 0 if u<.88 else math.sin(math.pi/2*(u-.88)/.3)))(u%1)
    for n in range(N):
        t=n/N; P={}; A={}; u=t*2
        for s,o in (('LEFT',0),('RIGHT',.5)):
            p=(t+o)%1
            if p<duty: x=cyc*duty*(.5-p/duty); h=0
            else: q=(p-duty)/(1-duty); e=q*q*(3-2*q); x=cyc*duty*(e-.5); h=lift*math.sin(math.pi*q)**.8
            sg=1 if s=='LEFT' else -1; A[s]=(G[0]+f[0]*x+l[0]*sg*wide,G[1]+f[1]*x+l[1]*sg*wide-h,h)
        sw=sway*math.sin(2*math.pi*(t+.25-duty/2)); dn=drop*sink(u)-1.2; late=sink(u-.17)
        for k,(x,y) in K.items():
            if 'KNEE' in k or k.endswith('LEG'): continue
            hd=k in('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'); w=.55 if 'HIP' in k else 1.25 if hd else 1; fw=(0 if 'HIP' in k else 1.2+1.4*late if not hd else 1.5+3*late)
            P[k]=(x+l[0]*sw*w+f[0]*fw,y+l[1]*sw*w+f[1]*fw*.7+dn*(.75 if 'HIP' in k else 1)+(1.2*late if hd else 0))
        for s in ('LEFT','RIGHT'):
            h0=P[s+' HIP']; a=A[s]; b=3+a[2]*.75+max(0,dn)*.5; P[s+' LEG']=a[:2]; P[s+' KNEE']=((h0[0]+a[0])/2+f[0]*b+l[0]*(1 if s=='LEFT' else -1)*1.6,(h0[1]+a[1])/2+f[1]*b-.3*a[2])
        out.append([dict(label=k,x=max(0,min(1,P[k][0]/80)),y=max(0,min(1,P[k][1]/80)),z_index=int(round(Z[k]))) for k in K])
    return out
def pad(im): W=Image.new('RGBA',(128,128)); W.alpha_composite(im,(24,22)); return W   # ступни 40,74 -> 64,96
SACK='the swollen amber sack on his belly'
ACT=dict( # имя: (первый, последний, кадров, текст)
 idle=('rest','rest',8,f'The hunched man stands still and breathes heavily. His humped back slowly rises and falls, {SACK} swells a little and sinks back, his skull bobs gently. His feet do not move. Seamless loop.'),
 notice=('rest','alert',6,f'The hunched man suddenly notices someone. His skull jerks up and forward, his shoulders rise and his back straightens a little. His feet stay in place, mouth closed, both hands keep holding {SACK}.'),
 wind=('rest','ready',8,f'The hunched man squeezes {SACK} with both hands, his elbows flare out, his back straightens, his head tilts far back and his jaw drops wide open as amber fluid wells up in his throat.'),
 hold=('ready','ready',4,f'The man strains and trembles with his jaw wide open, amber fluid bubbles and swells in his throat, his hands press deeper into the bulging sack. His feet do not move. Seamless loop.'),
 strike=('ready','spit',6,'The man violently folds his whole body forward and crushes the sack, spitting out a thick gob of amber fluid from the wide open jaw.'),
 back=('spit','spent',6,'After spitting, the man recoils: his skull and shoulders jerk back up from the jolt, then he sags, exhausted, mouth hanging open, holding the empty wrinkled sack.'),
 fill=('spent','rest',6,'The exhausted man slowly closes his jaw and settles into a hunch while the empty sack on his belly fills up and swells again in his hands. His feet do not move.'),
 hit=('rest','rest',6,f'An arrow hits the man in the chest. His torso jolts back sharply, shoulders and elbows jerk, {SACK} wobbles, then he sways forward and returns to his hunched stance. His feet stay in place.'),
 headhit=('rest','rest',8,f'An arrow hits the man in the skull. His skull snaps far back, his body staggers after it, one hand lets go of the sack for a moment, then he shakes his skull and returns to his hunched stance. His feet stay in place.'),
 die=('rest',None,16,'The man is mortally wounded. He jerks, his knees buckle, he sinks down, then he collapses forward and falls flat onto the ground, the sack bursts under him into a small amber puddle. He lies completely motionless, dead, face down on the floor, arms limp.'))
def items(ds,acts,tag='b',seed=11,over={}):
    I={}
    for d in ds:
        for a in acts:
            f,l,n,t=ACT[a]; q=pad if a=='die' else (lambda x:x)
            b=dict(first_frame=b64(q(cell(f,d))),action=t,frame_count=n,no_background=True,seed=seed)
            if l: b['last_frame']=b64(q(cell(l,d)))
            I[f'{tag}_{a}_{d}']=('/animate-with-text-v3',b)
    return I
CALM=dict(
 back=('spit','spent',6,'The exhausted man slowly raises his hunched shoulders and hanging skull a little after a hard effort, then sags again with his mouth hanging open. Slow small movement, feet do not move.'),
 fill=('spent','rest',6,'The hunched man closes his jaw and lifts his skull back up while the small sack in his hands gradually grows round and full. Slow small smooth movement, feet do not move.'),
 hit=('rest','rest',6,'The hunched man flinches: his shoulders and skull jolt backwards, then he sways back to the same stance. Both hands stay on the sack, feet do not move.'),
 headhit=('rest','rest',8,'The hunched man\'s skull tips sharply back and up, then slowly comes forward and down again to the same stance. Both hands stay on the sack, feet do not move.'),
 die=('rest',None,16,'The man dies. He jerks, his knees buckle, he sinks down and topples over sideways, falling flat onto the ground. He ends lying completely flat on his side on the floor, full length, motionless, limp arms and legs stretched out, the sack deflated.'))
ACT.update(CALM) # спокойные описания — без лишних брызг
ACT["die_n"]=("rest",None,16,"The man, seen from behind, staggers, then falls over sideways to the right like a cut tree and lies flat on the floor on his side, head at the right, legs at the left, dead and motionless. His hooded back with amber growths stays visible.")
def bend(d,fr,base='rest'): # отдача по скелету: fr — список (корпус назад, голова назад, присед) в точках
    f,l=vec(d); out=[]
    for b,h,c in fr:
        K=[]
        for k in skel(d,base):
            k=dict(k); n=k['label']; x,y=k['x']*80,k['y']*80
            if n in('NOSE','LEFT EYE','RIGHT EYE','LEFT EAR','RIGHT EAR'): x-=f[0]*(b+h); y-=f[1]*(b+h)*.9+h*.45; y+=c
            elif 'SHOULDER' in n or n=='NECK': x-=f[0]*b; y+=-f[1]*b*.9+c
            elif 'ELBOW' in n or 'ARM' in n: x-=f[0]*b*.6; y+=-f[1]*b*.6+c*.8
            elif 'HIP' in n: x-=f[0]*b*.35; y+=c*.7
            elif 'KNEE' in n: x+=f[0]*c*.7; y+=c*.4
            k['x'],k['y']=x/80,y/80; K.append(k)
        out.append(K)
    return out
FR=dict(hit=[(3,2.5,0),(6,4,1.5),(4,0,2.5),(1,-2.5,2),(-.5,-1.5,1),(0,0,0)],headhit=[(1,6,0),(3,9,1),(4.5,8,2),(4,5,3),(2,1,3),(.5,-2.5,2),(0,-1.5,1),(0,0,0)])
def sk(ds,acts,tag,seed=7):
    return {f'{tag}_{a}_{d}':('/animate-with-skeleton-v3',dict(description=WHO,action=dict(hit='flinch',headhit='head snaps back')[a],direction=FULL[d],view='low top-down',first_frame=b64(cell('rest',d)),first_frame_keypoints=skel(d),keypoints=bend(d,FR[a]),seed=seed)) for d in ds for a in acts}
def wk(ds,tag,seed=7): return {f'{tag}_walk_{d}':('/animate-with-skeleton-v3',dict(description=WHO,action='very heavy waddling walk, body weight sinks onto each foot',direction=FULL[d],view='low top-down',first_frame=b64(cell('rest',d)),first_frame_keypoints=skel(d),keypoints=heavy(d),seed=seed)) for d in ds}

r=lambda a,b:list(range(a,b+1)); all_=lambda t,i:{d:(t,i) for d in D8}
SEL=dict(
 idle={**all_('b',r(1,8)),'n':('k',r(0,7)),'ne':('k',r(0,7))},
 notice={**all_('b',r(1,6)),'n':('k',r(0,5)),'sw':('s2',r(1,6)),'w':('s1',r(1,6))},
 walk=all_('k',r(0,11)),
 wind={**all_('b',r(1,8)),'w':('s1',r(1,8))},
 hold=all_('b',r(1,4)),
 strike={**all_('s1',r(3,6)),'se':('b',r(3,6)),'ne':('s1',[2,4,5,6]),'n':('s2',r(3,6))},
 back=dict(s=('c',[1,2,5,6]),se=('c',[1,1,2,6]),e=('c',[1,2,4,6]),ne=('c',[1,2,3,6]),n=('c',[1,2,2,6]),nw=('c',[1,2,2,6]),w=('c',[1,2,2,6]),sw=('c',[1,2,4,6])),
 fill=dict(s=('s1',[1,2,3,5,6]),se=('s2',[1,2,3,4,6]),e=('s2',[1,3,4,5,6]),ne=[('s2',1),('s2',2),('s1',2),('s2',6),('s2',6)],n=('s1',[1,3,4,5,6]),nw=('s1',[1,3,4,5,6]),w=('s1',[1,2,3,4,6]),sw=('s1',[1,2,3,4,6])),
 hit=all_('k',r(0,5)),headhit=all_('k',r(0,7)),
 die={d:(t,[2,4,6,7,8,9,10,11,12,13,14,16]) for d,t in dict(s='d2',se='c',e='d2',ne='d2',n='d2',nw='d2',w='d2',sw='c').items()})
SEL['die']['n']=('n117',[2,5,6,7,8,9,10,11,12,13,14,16])
def est(im):
    for _ in range(4):
        q=req('POST','/estimate-skeleton',dict(image=b64(im)))
        if 'keypoints' in q: return {k['label']:[round(k['x']*im.width-64,1),round(k['y']*im.height-96,1)] for k in q['keypoints']}
