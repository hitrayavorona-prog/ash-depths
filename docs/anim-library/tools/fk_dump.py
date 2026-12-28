#!/usr/bin/env python3
"""Печатает ход костей движения по времени (прямой расчёт скелета, без отрисовки): fk_dump.py файл.anim.glb [шаг ключей] [кости через запятую].
Оси файла: Y вверх. Нужен, чтобы найти в заказанном движении фазы: стойка, замах, удержание, удар, возврат."""
import json,struct,sys,math
def read(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=20+n;m=struct.unpack('<I',b[o:o+4])[0];return j,b[o+8:o+8+m]
def acc(j,bn,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];off=v.get('byteOffset',0)+a.get('byteOffset',0)
    f=struct.unpack_from('<%df'%(a['count']*n),bn,off);return [f[k*n:(k+1)*n] for k in range(a['count'])]
def qmul(a,b):
    ax,ay,az,aw=a;bx,by,bz,bw=b;return (aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz)
def qrot(q,v):
    x,y,z,w=q;vx,vy,vz=v;tx=2*(y*vz-z*vy);ty=2*(z*vx-x*vz);tz=2*(x*vy-y*vx);return (vx+w*tx+y*tz-z*ty,vy+w*ty+z*tx-x*tz,vz+w*tz+x*ty-y*tx)
def main():
    j,bn=read(sys.argv[1]);step=int(sys.argv[2]) if len(sys.argv)>2 else 6;want=(sys.argv[3] if len(sys.argv)>3 else 'Hips,Head,RightHand,LeftHand,LeftFoot,RightFoot').split(',')
    N=j['nodes'];par={}
    for i,n in enumerate(N):
        for c in n.get('children',[]):par[c]=i
    a=j['animations'][0];tr={};times=None
    for ch in a['channels']:
        s=a['samplers'][ch['sampler']];t=[x[0] for x in acc(j,bn,s['input'])];v=acc(j,bn,s['output']);tr[(ch['target']['node'],ch['target']['path'])]=(t,v)
        if times is None or len(t)>len(times):times=t
    def samp(key,t,d):
        if key not in tr:return d
        T,V=tr[key]
        if t<=T[0]:return V[0]
        if t>=T[-1]:return V[-1]
        k=max(i for i in range(len(T)) if T[i]<=t);u=(t-T[k])/((T[k+1]-T[k]) or 1);A,B=V[k],V[k+1]
        if len(A)==4:
            if sum(x*y for x,y in zip(A,B))<0:B=[-x for x in B]
            q=[x+(y-x)*u for x,y in zip(A,B)];l=math.sqrt(sum(x*x for x in q));return [x/l for x in q]
        return [x+(y-x)*u for x,y in zip(A,B)]
    def world(i,t,memo):
        if i in memo:return memo[i]
        n=N[i];T=samp((i,'translation'),t,n.get('translation',[0,0,0]));R=samp((i,'rotation'),t,n.get('rotation',[0,0,0,1]));S=n.get('scale',[1,1,1])
        if i in par:
            pp,pq,ps=world(par[i],t,memo);p=qrot(pq,[T[k]*ps[k] for k in range(3)]);r=(tuple(pp[k]+p[k] for k in range(3)),qmul(pq,R),[ps[k]*S[k] for k in range(3)])
        else:r=(tuple(T),tuple(R),S)
        memo[i]=r;return r
    idx={n.get('name','').replace('mixamorig:',''):i for i,n in enumerate(N)}
    print('длительность',round(times[-1],3),'ключей',len(times),'| столбцы: t, затем x y z каждой кости:',' '.join(want))
    for k in range(0,len(times),step):
        t=times[k];memo={};row=['%5.2f'%t]
        for w in want:
            p=world(idx[w],t,memo)[0];row.append('%5.2f %5.2f %5.2f'%p)
        print(' | '.join(row))
main()
