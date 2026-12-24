import sys;sys.path.insert(0,'.')
import arms3 as a
OP=lambda c:c[3]>40
def sh(A,Bm,box,R=6):
    pa,pb=A.load(),Bm.load();best=None
    for dx in range(-R,R+1):
        for dy in range(-R,R+1):
            e=0
            for x in range(box[0],box[2]):
                for y in range(box[1],box[3]):
                    u,v=pa[x,y],pb[x+dx,y+dy];e+=250 if OP(u)!=OP(v) else sum(abs(u[k]-v[k]) for k in(0,1,2)) if OP(u) else 0
            e+=.1*(abs(dx)+abs(dy))
            if best is None or e<best[0]:best=(e,dx,dy)
    return best
BOX={'se':(33,47,39,54),'right':(43,47,50,55),'front':(27,44,34,53)}
for d in (BOX if __name__=="__main__" else ()):
    B=a.bare(d);g=[q[2] for q in B][1:];im=[q[1] for q in B][1:]
    r=[sh(im[0],m,BOX[d]) for m in im];fa=[(q[1],q[2]) for q in r]
    old=[(q[0]-g[0][0],q[1]-g[0][1]) for q in g];new=list(zip(*a.PATH[d]))
    dif=lambda P:[(p[0]-f[0],p[1]-f[1]) for p,f in zip(P,fa)]
    print(d,'\n предплечье   ',fa,'ошибка',[round(q[0]) for q in r],'\n до правки    ',old,'\n кисть−предпл. до ',dif(old),'\n кисть−предпл. сейчас',dif(new))
