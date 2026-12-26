# Оценка скелета PixelLab для каждого кадра движения (0,1 генерации за кадр): 18 суставов в точках кадра.
# Результат копится в src/skelet.json: {"<состояние>/<движение>/NN": {"NOSE":[x,y], ...}} — исходные данные для слоя оружия и для будущих повреждений.
# python3 skelet.py <состояние>/<движение> [...]   (уже оценённые кадры пропускаются; --force — заново)
import sys,os,glob,json,base64,re,time
import pl
SJ=os.path.join(pl.R,'src','skelet.json')
def load():return json.load(open(SJ,encoding='utf-8')) if os.path.exists(SJ) else {}
def parse(r,w=96,h=96):
    m=re.search(r'\[\s*\{.*\}\s*\]',r,re.S)
    if not m:return None
    try:L=json.loads(m.group(0))
    except Exception:return None
    return {p['label']:[round(p['x']*w,2),round(p['y']*h,2)] for p in L if 'label' in p}
def main(specs,force=False,chunk=14,limit=95):
    """PixelLab держит не больше 20 заданий разом — оцениваем пачками по chunk кадров; limit — сколько секунд работать за запуск"""
    K=load();F=[];t0=time.time()
    for s in specs:
        st,name=s.split('/')[:2];nm,_,dr=name.partition('@')                 # telo/<движение>@south — другая сторона; ключ тогда telo/<движение>@south/NN
        for f in sorted(glob.glob(os.path.join(pl.R,'src',st,'anim',nm,dr or 'east','*.png'))):
            k=f'{st}/{name}/{os.path.basename(f)[:-4]}'
            if k not in K or force:F.append((k,f))
    print('к оценке',len(F));
    if pl.M.SID is None:pl.M.init()
    while F and time.time()-t0<limit:
        part,F=F[:chunk],F[chunk:];Q=[]
        for k,f in part:
            b='data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
            r=pl.M.tool('estimate_skeleton',{'image':b});j=re.search(r'([0-9a-f]{8}-[0-9a-f-]{27})',r)
            if j:Q.append((k,j.group(1)))
            else:F.append((k,f));time.sleep(3)                               # очередь занята — этот кадр позже
        t1=time.time()
        while Q and time.time()-t1<80:
            rest=[]
            for k,j in Q:
                p=parse(pl.M.tool('estimate_skeleton',{'job_id':j}))
                if p and len(p)>=10:K[k]=p
                else:rest.append((k,j))
            Q=rest
            if Q:time.sleep(3)
        json.dump(K,open(SJ,'w',encoding='utf-8'),ensure_ascii=False)
    print('осталось',len(F),'всего кадров со скелетом',len(K))
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('--')];main(a,'--force' in sys.argv,limit=int(os.environ.get('SK_LIMIT','95')))
