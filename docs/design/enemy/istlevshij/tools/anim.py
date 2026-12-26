# Ставит движения из clips.py в очередь PixelLab. python3 anim.py <имя>[@сторона,сторона] [...]; номера заданий — src/zadaniya.json
import sys,json,os,re
import pl,clips
ZJ=os.path.join(pl.R,'src','zadaniya.json')
J=json.load(open(ZJ,encoding='utf-8')) if os.path.exists(ZJ) else {}
for n in sys.argv[1:]:
    n,_,dr=n.partition('@');dr=dr.split(',') if dr else ['east']          # ИМЯ@south,north — те же позы в другие стороны (позы заданы в координатах тела)
    cid,ad,fc,mv,ps=clips.CLIPS[n]
    a={'character_id':cid,'mode':'skeleton-v3','action_description':ad,'animation_name':n,'frame_count':fc,'directions':dr}
    if mv:a['move']=mv
    if ps:a['poses']=ps
    r=pl.call('animate_character',a,n)
    job=re.search(r'job ([0-9a-f-]{36})',r);grp=re.search(r'group: ([0-9a-f-]{36})',r);cost=re.search(r'cost: ([^\n]*)',r)
    J[n+('' if dr==['east'] else '@'+','.join(dr))]={'job':job and job.group(1),'group':grp and grp.group(1),'cost':cost and cost.group(1),'frames':fc}
    print(n,'::',(cost.group(1) if cost else r[:300].replace('\n',' | ')));
    ch=[l for l in r.splitlines() if 'chang' in l.lower() or 'clamp' in l.lower() or 'adjust' in l.lower()]
    if ch:print('   правки сервера:',' | '.join(ch)[:500])
    json.dump(J,open(ZJ,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(pl.bal())
