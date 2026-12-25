# Ghutroo's coat: every feather laid by hand (well, by number), then the fine down that breaks up his outline
from bird import *
C5=lambda f:[f(p) for p in PAL]
def tables(p,nu=300,na=48):
    """his colours over the body, worked out once: [u, angle] -> face on, edge on"""
    q=[body_col(p,u,a) for u in np.linspace(0,1,nu) for a in np.arange(na)/na*2*np.pi]; return np.array([np.concatenate([x[0],x[1]]) for x in q]).reshape(nu,na,6),np.array([x[2] for x in q]).reshape(nu,na)
TAB=C5(tables)
def look(k,u,a): i=np.clip((np.asarray(u)*299).round().astype(int),0,299); j=(np.asarray(a)/(2*np.pi)*48).round().astype(int)%48; return TAB[k][0][i,j],TAB[0][1][i,j]
SIZE=lambda u: float(np.interp(u,[0,.15,.3,.40,.47,.56,.64,.75,.9,1],[.17,.215,.20,.165,.13,.105,.085,.07,.055,.04]))
def sow(rng,urange=(.02,.985),n=30000):
    placed=[];cell={}; Us=np.linspace(*urange,140); As=np.linspace(0,2*np.pi,120,endpoint=False); A=np.array([[body_frame(u,a)[3] for a in As] for u in Us])
    W=A/np.array([SIZE(u)**2 for u in Us])[:,None]; W/=W.sum(); g=.05
    for q in rng.choice(W.size,size=n,p=W.ravel()):
        u=float(np.clip(Us[q//120]+rng.uniform(-.5,.5)*(Us[1]-Us[0]),*urange)); a=As[q%120]+rng.uniform(-.5,.5)*(As[1]-As[0]); P,nn,du,_=body_frame(u,a); s=SIZE(u); r=s*.40; key=tuple((P/g).astype(int)); R=int(np.ceil(r/g)); O=range(-R,R+1)
        if any(((o-P)**2).sum()<r*r for i in O for j in O for k in O for o in cell.get((key[0]+i,key[1]+j,key[2]+k),())): continue
        cell.setdefault(key,[]).append(P); placed.append((u,a,P,nn,du,s))
    return placed
def coat(rng):
    V=[];U=[];A=[];J=[]
    for u,a,P,n,du,s in sow(rng):
        flow=-du+np.array([0,-.35,0])*(u<.6); flow-=n*np.dot(flow,n); flow/=np.linalg.norm(flow)+1e-9; nk=float(S(.36,.44,u)*(1-S(.60,.66,u)))
        L=s*rng.uniform(1.05,1.3); V.append(card(P,n,flow,L,s*(.46-.05*nk),.10+.03*nk,.10,rng.normal(0,.10),notch=.16*nk)); U.append(u);A.append(a%(2*np.pi));J.append(rng.normal(0,1,3))
    U=np.array(U);A=np.array(A);J=np.array(J); m=len(U); e=CE[None,:,None]; uu=CU[None,:,None]; av=np.abs(CV)[None,:,None]; c1=[];c2=[]
    for k in range(5):
        c,ne=look(k,U,A); ne=ne[:,None,None]; a,b=c[:,None,:3],c[:,None,3:]; L=lin(PAL[k]['l']); hd=S(.60,.68,U)[:,None,None]; t=np.clip(.04+.12*J[:,0],0,.35)[:,None,None]; a,b=a+(b-a)*t*ne,b+(a-b)*t*ne
        v=(1+.055*J[:,1])[:,None,None]; base=.50+.50*S(0,.62,uu); rim=S(.62,1,e)*S(.25,.7,uu); sub=S(.30,.62,e)*(1-S(.62,.80,e))*S(.35,.7,uu); shaft=(1-S(0,.30,av))*S(.05,.3,uu)*(1-S(.72,.95,uu))
        def dress(x,o):
            body=x*v*base*(1-.17*sub*(1-.6*hd)); body=body+(np.minimum(1,x*1.12+L*.16)-body)*rim*(.62-.30*hd); body=body+(x*1.22+.02-body)*shaft*.35*(1-hd)
            g=x.mean(-1,keepdims=True); y=np.clip(g+(x-g)*1.18,0,1); q=x*.62+o*.38; g=q.mean(-1,keepdims=True); q=np.clip(g+(q-g)*1.4,0,1); neck=y*.86*v*base*(1-.22*sub); neck=neck+(np.minimum(1,q*1.35+.01)-neck)*rim*.70 # each feather of the neck is edged with the other colour
            return body+(neck-body)*ne
        c1.append(dress(a,b).reshape(-1,3)); c2.append(dress(b,a).reshape(-1,3))
    w=np.repeat([headw(u) for u in U],NV); return np.concatenate(V),(CF[None]+np.arange(m)[:,None,None]*NV).reshape(-1,4),c1,c2,w,np.repeat(U,NV)
def down(rng,N,urange=(.02,.99)):
    Us=np.linspace(*urange,160); As=np.linspace(0,2*np.pi,120,endpoint=False); T=[[body_frame(u,a) for a in As] for u in Us]; A=np.array([[t[3] for t in r] for r in T])
    L=np.interp(Us,[0,.1,.3,.42,.55,.64,.75,.9,.97,1],[.08,.10,.105,.10,.075,.06,.05,.042,.03,.015]); keep=np.interp(Us,[0,.2,.36,.46,.60,.68,1],[.30,.24,.18,.08,.10,.55,.7])
    W=A*keep[:,None]/(L[:,None]**1.35); W/=W.sum(); ix=rng.choice(W.size,size=N,p=W.ravel()); i,j=ix//120,ix%120; u=np.clip(Us[i]+rng.uniform(-.5,.5,N)*(Us[1]-Us[0]),*urange); a=As[j]+rng.uniform(-.5,.5,N)*(As[1]-As[0])
    PT,NT,DT=[np.array([[t[q] for t in r] for r in T]) for q in (0,1,2)]; fi=(u-Us[0])/(Us[1]-Us[0]); i0=np.clip(fi.astype(int),0,158); tu=(fi-i0)[:,None]; fj=(a/(2*np.pi)*120)%120; j0=fj.astype(int)%120; j1=(j0+1)%120; tv=(fj-np.floor(fj))[:,None]
    bl=lambda M:(M[i0,j0]*(1-tu)+M[i0+1,j0]*tu)*(1-tv)+(M[i0,j1]*(1-tu)+M[i0+1,j1]*tu)*tv
    P,n,d=bl(PT),bl(NT),bl(DT); n/=np.linalg.norm(n,axis=1)[:,None]; l=np.interp(u,Us,L)*rng.uniform(.7,1.25,N)
    fl=-d+np.array([0,-.3,0])*(u<.6)[:,None]+rng.normal(0,.16,(N,3)); fl-=n*(fl*n).sum(1)[:,None]; fl/=np.linalg.norm(fl,axis=1)[:,None]
    tip=P+fl*l[:,None]+n*(l*rng.uniform(.12,.42,N))[:,None]; w=np.interp(u,np.linspace(0,1,400),[headw(x) for x in np.linspace(0,1,400)])
    k=np.clip(.2+.14*rng.normal(0,1,N),0,1)[:,None]; g=(1.04+rng.normal(0,.10,N))[:,None]; C=[]
    for q in range(5): c=look(q,u,a)[0]; C.append((c[:,:3]*(1-k)+c[:,3:]*k)*g)
    return P,tip,n*(l*.10)[:,None],np.full(N,.0036)*np.interp(u,[0,.6,1],[1.1,.9,.7]),C,w,u
def quill_col5(p,X,s,t,row=0): # a flight feather: shaft, combed barbs, a pale outer edge, and the dark band
    L,M,D=[lin(p[k]) for k in 'lmd']; u,v=X[:,0:1],X[:,1:2]; av=np.abs(v); c=np.repeat((M*.96+L*.04)[None],len(X),0)
    if s: c=c+(D-c)*(S(.57,.63,u+av*.03)*(1-S(.80,.85,u+av*.03)))
    else: c=c+(D*.92-c)*S(.18,.7,u+t*.2+av*.06)
    c=c*(1-.20*S(-.2,-1,v)); c=c*(1+.018*np.sin((u*15-av*3)*6.283)); c=c+(np.minimum(1,L*1.15+.05)-c)*S(.80,.93,av)*S(.06,.3,u)*np.where(v>0,.85,.35); c=c+(np.minimum(1,L*.8+M*.2)-c)*S(.86,1,u)*S(.3,1,av)*.25
    c=c*(1-.45*S(.16,.06,np.abs(v-.12))*(1-u*.5)); c=c+(L*.92-c)*S(.055,.02,np.abs(v-.12))*(1-u*.55)*.9; return np.clip(c,0,1)
def wings(R):
    rng=np.random.default_rng(5); mq=material('quill',.42,.25,.45,five=True); mc=material('covert',.52,.3,.4,five=True); VV=[];FF=[];XX=[];n=0
    for k in range(17):
        q,s,t=wing_fold(k); P,F,X=quill_geo(q,.02,44,21); VV.append(P); XX.append((X,s,t)); FF.append(np.array(F)+n); n+=len(P)
    P=np.concatenate(VV);F=np.concatenate(FF);C=C5(lambda p:np.concatenate([quill_col5(p,X,s,t) for X,s,t in XX]))
    for z in (1,-1): mesh('q',P if z>0 else flank_mirror(P),F,C,mq,parent=R)
    Pp,Fp,_=grid(lambda u,a: plate(u*.98+.01,.5-.5*np.cos(a)) if a<np.pi else plate(u*.98+.01,.5-.5*np.cos(a))-np.array([0,0,.16*(1-u*.7)*np.sin(np.pi*(.5-.5*np.cos(a)))]),30,24)
    V=[];U=[];J=[];VR=[]; rows=8
    for r in range(rows):
        v=.03+.90*(rows-1-r)/(rows-1); N=11; size=mix(.23,.33,v)
        for j in range(N):
            u=(j+.5*(r%2)+.25)/N
            if u>1: continue
            e=1e-2; P0=plate(u,v); du=plate(min(1,u+e),v)-plate(max(0,u-e),v); dv=plate(u,min(1,v+e))-plate(u,max(0,v-e)); nn=np.cross(dv,du); nn/=np.linalg.norm(nn); nn=nn if nn[2]>0 else -nn
            flow=np.array([-1.,-.16+.25*v,-.12]); flow-=nn*np.dot(flow,nn); flow/=np.linalg.norm(flow)
            V.append(card(P0+nn*(.02+.035*(1-v)),nn,flow,size*rng.uniform(.97,1.07),size*.40,.075,.085,rng.normal(0,.035))); U.append(u);VR.append(size);J.append(rng.normal(0,1))
    U=np.array(U)[:,None,None];J=np.array(J)[:,None,None];SZ=np.array(VR)[:,None,None];m=len(V);e=CE[None,:,None];uu=CU[None,:,None];av=np.abs(CV)[None,:,None]
    def cc(p):
        L,M,D=[lin(p[k]) for k in 'lmd']; ub=U+(uu-.25)*SZ/1.25-.05*(1-av)*uu; bar=np.clip(S(.53,.56,ub)*(1-S(.655,.685,ub))+S(.86,.89,ub)*(1-S(.985,1.0,ub)),0,1); c=(M*.80+L*.20)*(1+.045*J); c=c+(D-c)*bar
        c=c*(.66+.36*S(0,.6,uu))*(1-.10*S(.35,.65,e)*(1-S(.65,.82,e))); c=c+(np.minimum(1,L*1.04+.03)-c)*S(.66,1,e)*S(.3,.65,uu)*(.66-.40*bar)
        c=c*(1-.18*(1-S(.1,.45,av))*S(.1,.3,uu)); c=c+(L*.95-c)*(1-S(0,.2,av))*S(.05,.2,uu)*(1-S(.6,.95,uu))*.45; return c.reshape(-1,3)
    P=np.concatenate(V);F=(CF[None]+np.arange(m)[:,None,None]*NV).reshape(-1,4);C=C5(cc)
    for z in (1,-1): mesh('cv',P if z>0 else flank_mirror(P),F,C,mc,sub=1,parent=R); mesh('pl',Pp if z>0 else flank_mirror(Pp),Fp,C5(lambda p:lin(p['m'])*.45),mc,parent=R)
def tail(R,fan=0):
    m=material('tail',.48,.25,.4,five=True)
    for k in sorted(range(9),key=lambda k:-abs(k-4)):
        t=(k-4)/4; y=.72-abs(t)*.05; g=mix(t*.09,t*.8,fan); Ln=mix(.98-abs(t)*.04,1.04,fan); z=mix(.06,.1,fan); P,F,X=quill_geo(([-.66,y,t*.08],[-.66-np.cos(g)*Ln,y-.3*Ln,t*z+np.sin(g)*Ln],.105,[0,1,0]),.03,44,21); mesh('t',P,F,C5(lambda p:tail_col(p,X)),m,parent=R)
def tail_col(p,X):
    L,M,D=[lin(p[k]) for k in 'lmd']; u,v=X[:,:1],X[:,1:2]; av=np.abs(v); c=M+(D-M)*(S(.64,.71,u)*(1-S(.915,.945,u))); c=c*(1-.12*S(.4,1,av))*(1+.018*np.sin((u*15-av*3)*6.283)); c=c+(np.minimum(1,L*1.1+.03)-c)*S(.82,.95,av)*S(.05,.3,u)*.7
    c=c*(1-.4*S(.15,.06,av)); return np.clip(c+(L*.9-c)*S(.055,.02,av)*.85,0,1)
