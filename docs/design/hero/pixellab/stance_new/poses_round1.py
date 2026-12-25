import mcp,math,json,sys
CH='dbd0d6a9-f6ef-4f74-b2e3-30b2a8d17bf7'
def cyc(base,n=8,amp=.004):
    P=[]
    for i in range(n):
        b=math.sin(2*math.pi*i/n);p={'frame':i+1}
        for k,v in base.items():p[k]=list(v) if isinstance(v,list) else v
        p['pelvis']=[base['pelvis'][0],base['pelvis'][1],round(base['pelvis'][2]+amp*b,4)]
        for h in('right_hand','left_hand'):p[h]=[base[h][0],base[h][1],round(base[h][2]+amp*.6*b,4)]
        P.append(p)
    return P
V={
 'A':('standing ready, sword hand low',{'pelvis':[0,0,-.006],'hips':-10,'chest':-6,'lean':[2,0],'head':[0,0],'left_foot':[0,.05,0],'right_foot':[.015,-.03,0],
      'right_hand':[.175,.07,.035],'right_elbow':[.3,-.8,-.6],'left_hand':[-.17,.10,.05],'left_elbow':[-.3,-.3,-1]}),
 'B':('guard stance, leaning forward',{'pelvis':[0,.012,-.016],'hips':-14,'chest':-8,'lean':[8,0],'head':[0,-3],'left_foot':[0,.085,0],'right_foot':[.02,-.05,0],
      'right_hand':[.165,.09,.04],'right_elbow':[.3,-.8,-.6],'left_hand':[-.12,.17,.10],'left_elbow':[-.3,0,-1]}),
 'C':('wide fencing stance, sword hand forward',{'pelvis':[0,.02,-.022],'hips':-18,'chest':-12,'lean':[6,0],'head':[0,-2],'left_foot':[0,.13,0],'right_foot':[.03,-.085,0],
      'right_hand':[.14,.15,.06],'right_elbow':[.3,-.6,-.8],'left_hand':[-.14,.14,.08],'left_elbow':[-.3,-.1,-1]}),
}
if __name__=='__main__':
    mcp.init();R={}
    for k in sys.argv[1:]:
        d,b=V[k];r=mcp.tool('animate_character',{'character_id':CH,'mode':'skeleton-v3','action_description':d,'animation_name':'stance-new-'+k,'frame_count':8,'directions':['east'],'poses':cyc(b)})
        R[k]=r;print(k,r[:900],'\n---')
    json.dump(R,open('st_new_jobs.json','w'),ensure_ascii=False)
