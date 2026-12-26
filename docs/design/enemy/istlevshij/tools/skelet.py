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
def main(specs,force=False):
    K=load();Q=[]
    for s in specs:
        st,name=s.split('/')[:2]
        for f in sorted(glob.glob(os.path.join(pl.R,'src',st,'anim',name,'east','*.png'))):
            k=f'{st}/{name}/{os.path.basename(f)[:-4]}'
            if k in K and not force:continue
            b='data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()
            r=pl.M.tool('estimate_skeleton',{'image':b}) if pl.M.SID else (pl.M.init(),pl.M.tool('estimate_skeleton',{'image':b}))[1]
            j=re.search(r'([0-9a-f]{8}-[0-9a-f-]{27})',r)
            if not j:print('не принят',k,r[:200]);continue
            Q.append((k,j.group(1)))
    print('в очереди',len(Q));t0=time.time();raw=None
    while Q and time.time()-t0<95:
        rest=[]
        for k,j in Q:
            r=pl.M.tool('estimate_skeleton',{'job_id':j});p=parse(r)
            if p and len(p)>=10:K[k]=p
            else:
                rest.append((k,j));raw=r
        Q=rest
        json.dump(K,open(SJ,'w',encoding='utf-8'),ensure_ascii=False)
        if Q:time.sleep(4)
    if Q:print('не дождался',len(Q),(raw or '')[:300]);json.dump(dict(Q),open(os.path.join(pl.R,'src','skelet_ochered.json'),'w'))
    print('всего кадров со скелетом',len(K))
if __name__=='__main__':
    a=[x for x in sys.argv[1:] if not x.startswith('--')];main(a,'--force' in sys.argv)
