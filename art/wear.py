from parts import *
import os
def ringpt(u,a,off):
    tx,ty,bx,by,w=side(u); h=math.hypot(tx-bx,ty-by)/2; k=1+off/h; return np.array([(tx+bx)/2+(tx-bx)/2*math.cos(a)*k,(ty+by)/2+(ty-by)/2*math.cos(a)*k,(w+off)*math.sin(a)])
def collar(uf,r,off): return tube([[*ringpt(uf(a),a,off),r] for a in np.linspace(0,2*np.pi,41)],90,16)
def skin_z(x,y):
    best=(1e9,0)
    for i in range(50):
        tx,ty,bx,by,w=side(.55+i/49*.45)
        for j in range(40):
            c=math.cos(j/39*math.pi); px=(tx+bx)/2+(tx-bx)/2*c; py=(ty+by)/2+(ty-by)/2*c; d=(px-x)**2+(py-y)**2
            if d<best[0]: best=(d,w*math.sin(j/39*math.pi))
    return best[1] if best[0]<.0012 else 0
def band(x0,y0,y1,r,off=.03):
    x1=x0
    while x1>.2 and skin_z(x1-.01,y1)>0: x1-=.01
    h=[]
    for i in range(15):
        t=i/14; x=x0+(x1-x0)*math.sin(t*math.pi/2); y=y0+(y1-y0)*t; h.append([x-(off+r)*t**4,y,max(0,skin_z(x,y))+off*(1-t**6),r])
    h[-1][2]=0; return tube(h+[[a,b,-c,d] for a,b,c,d in h[:-1][::-1]],110,12)
def goggles(phi):
    ex,ey,ez=.78,2.17,.345; rims=[tube([list(turn_eye(np.array([[ex+math.cos(t)*.235,ey+math.sin(t)*.235,z*(ez+.035-.06*math.cos(t))]]),phi)[0])+[.04] for t in np.linspace(0,2*np.pi,33)],70,16) for z in(1,-1)]; P,F,X=join(rims); s=band(.60-.4*phi,2.17,2.17,.045,.05); out=[(P,F,np.repeat(lin('#7a4526')[None],len(P),0),0),(s[0],s[1],np.repeat(lin('#3d2a20')[None],len(s[0]),0),0)]
    e=turn_eye(np.array([[ex+.2,ey+.05,.30],[ex+.2,ey+.05,-.30]]),phi); b=tube([[*e[0],.03],[1.06,2.31,.11,.03],[1.085,2.325,0,.03],[1.06,2.31,-.11,.03],[*e[1],.03]],30,12); out.append((b[0],b[1],np.repeat(lin('#7a4526')[None],len(b[0]),0),0)); return out
def wear(part,g):
    yaws,pits,fresh,shot,G,out=g['YAW'],g['PIT'],g['fresh'],g['shot'],g['G'],g['OUT']+'/w0'; onhead=part in('topi','goggles','mask'); T={'topi':1,'muffler':1,'letter':1}.get(part)
    white=lin('#fff8ea'); geo=[]
    if part=='topi':
        def cap(lo,hi,gg): 
            def f(u,a): t=mix(lo,hi,u); r=math.sqrt(max(0,1-max(0,t)**2.3)); return np.array([.665-t*.05+(.405+gg)*r*math.cos(a),2.30+t*.27+(.405+gg)*r*math.cos(a)*.13,(.40+gg)*r*math.sin(a)])
            return grid(f,40,96)
        P,F,X=cap(0,.999,.02); u,v=X[:,0],X[:,1]; d=np.hypot(((v*20)%1)-.5,((u*4.2+np.floor(v*20)%2*.5)%1)-.5); k=S(.17,.24,d); geo.append((P,F,k)); P,F,X=cap(-.10,.24,.05); u,v=X[:,0],X[:,1]; z=np.abs(((v*22)%1)-.5)*2; geo.append((P,F,1-S(.10,.16,np.abs(u-.27-z*.42))))
        mats=[material('topi',.85,.5,.15)]*2
    if part=='muffler':
        P,F,X=join([collar(lambda a:.535,.135,.09),collar(lambda a:.475,.125,.11)]); P2,F2,X2=grid(lambda u,a:(lambda q:np.array([q[0]+q[3]*.9*math.cos(a)+.03*math.sin(a),q[1],q[2]-q[3]*.5*math.cos(a)+.05*math.sin(a)]))(through([[.70,1.52,.46,.13],[.88,1.25,.58,.155],[.91,.98,.67,.16],[.86,.72,.69,.17]],u)),40,24)
        geo=[(P,F,(((X[:,0]*24)%1)<.72)*1.),(P2,F2,(((X2[:,0]*7)%1)<.7)*1.)]; mats=[material('wool',.95,.9,.1)]*2
    if part=='letter':
        P,F,X=collar(lambda a:.42,.030,.095); geo.append((P,F,np.ones(len(P)),None)); 
        def card(u,a): y=1.10-.40*u; e=min(1,min(u,1-u)*14+.02); c,s=math.cos(a),math.sin(a); q=lambda t:math.copysign(abs(t)**.25,t); return np.array([1.045-(1.1-y)*.10+.035*e*q(s),y,.31*e*q(c)])
        P2,F2,X2=grid(card,40,60); yy=(1.10-P2[:,1])/.40; ln=np.abs(yy-(1-np.abs(P2[:,2])/.31)*.52); seal=1-S(.045,.055,np.hypot(P2[:,2],P2[:,1]-.90)); geo.append((P2,F2,seal,1-.38*(1-S(.0,.035,ln))*(1-seal))); mats=[material('rib',.6,.4,.3),material('paper',.7,.1,.2)]
    if part=='garland':
        A=[];C=[];n=0;FF=[]
        for i in range(26):
            a=i/26*2*np.pi; c=ringpt(.40+.05*math.cos(a),a,.115); rr=np.random.default_rng(i); 
            for k in range(26): # a marigold is a ball of petals
                d=rr.normal(0,1,3); d/=np.linalg.norm(d); P,F,X=ball(c+d*.052,[.034,.034,.034],6,8); A.append(P); FF+=[tuple(q+n for q in f) for f in F]; n+=len(P); col=(lin('#f08a16') if i%2 else lin('#ffc93a')); C.append(np.repeat((col*(.72+.4*max(0,d[1]*.5+.5))*rr.uniform(.9,1.1))[None],len(P),0))
        fixed=[(np.concatenate(A),FF,np.concatenate(C),material('petal',.7,.5,.2,.2))]
    if part=='goggles':
        fixed=[]
    if part=='mask':
        T3=[[.97,2.03,.25,.272],[1.08,2.03,.262,.252],[1.20,2.022,.245,.205],[1.31,2.01,.19,.14],[1.385,1.998,.115,.07],[1.41,1.993,.02,.01]]
        def cup(u,a): q=through(T3,u); c,s=math.cos(a),math.sin(a); return np.array([q[0]-.03*c,q[1]+q[2]*c,q[3]*math.copysign(abs(s)**.9,s)])
        P,F,X=grid(cup,70,120); u=X[:,0]; y=(P[:,1]-2.03)/.25; f=np.minimum(np.abs(y-.42),np.abs(y+.46)); c=np.repeat(lin('#fdfaf3')[None],len(P),0); k=1-.30*(1-S(.012,.04,f))*S(.09,.13,u); k*=1-.45*(1-S(.006,.016,np.abs(u-.075)))*(((X[:,1]*46)%1)<.6); k*=1-.25*(1-S(0,.02,np.abs(P[:,2])))*S(.5,.7,u); c=c*k[:,None]; clip=(y>.82)&(u>.10)&(u<.44); c[clip]=lin('#aab4b8')
        fixed=[(P,F,c,material('paper',.85,.35,.15,.1))]; 
        for q in ((.99,1.93,1.90),): b=band(*q,.017,.028); fixed.append((b[0],b[1],np.repeat(lin('#efe4cc')[None],len(b[0]),0),material('elastic',.7,.3,.2)))
    frames=[(i,j) for i in g['ONLY'] for j in (range(3) if onhead else [0])]
    for i,j in frames:
        if os.path.exists(f"{out}/{part}{i}{j}{"w" if T else ""}.png") and os.environ.get("SKIP"): continue
        for variant in (('w','k') if T else ('',)):
            R=fresh(yaws[i]); h=pits[j]; ph=(lambda P,w: pose_head(P,w,0,h,0)) if onhead else (lambda P,w:P)
            P,F,c1,c2,w=G['skin'][:5]; o=mesh('hold',ph(P,w),F,c1,material('h')); o.parent=R; o.is_holdout=True;
            if onhead: P,F,c1,c2,w,_=G['coat']; o=mesh('hold2',ph(P,w),F,c1,material('h2')); o.parent=R; o.is_holdout=True
            f=(lambda P: ph(swell(P,np.ones(len(P))),1.)) if onhead else (lambda P:P)
            if T:
                for q,m in zip(geo,[None]*9):
                    P,F,k=q[:3]; m=material('m',.85 if part!='letter' else .65,.5,.15); base=np.repeat(white[None],len(P),0)*(q[3][:,None] if len(q)>3 and q[3] is not None else 1); c=base*(1-k[:,None])+(1. if variant=='w' else 0.)*k[:,None]; mesh('w',f(P),F,c,m,parent=R)
            else:
                for P,F,c,m in (goggles(g['PHI'][i]) if part=='goggles' else fixed): 
                    q=m; mm=material('m',q.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value if q.users>=0 else .5,.3,.4,.05) if False else None
                    mesh('w',f(P),F,c,remat(part,len(P)),parent=R)
            shot(f'{part}{i}{j}{variant}',32,five=False,to='w0')
def remat(part,n):
    return {'goggles':lambda:material('m',.3,0,.6,0,coat=.5),'mask':lambda:material('m',.85,.35,.15),'garland':lambda:material('m',.7,.5,.2,.15)}[part]()
