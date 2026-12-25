# Ghutroo's shape, in numbers: x forward, y up, z to his side. Blender gets (x, -z, y).
import numpy as np
rng=np.random.default_rng(7)
def through(rows,u):
    rows=np.asarray(rows,float); n=len(rows)-1; x=min(n-1e-6,max(0,u*n)); k=int(x); t=x-k
    p=lambda i: rows[max(0,min(n,i))]; a,b,c,d=p(k-1),p(k),p(k+1),p(k+2)
    return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)
S=lambda a,b,x: (lambda t: t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
# back x,y  belly x,y  half width
SIDE=[[-1.0,.72,-.98,.63,.05],[-.84,.88,-.82,.5,.23],[-.52,1.09,-.5,.35,.44],[-.14,1.27,-.12,.29,.58],[.14,1.4,.3,.32,.64],[.27,1.52,.68,.5,.61],[.31,1.64,.9,.82,.52],[.33,1.76,.93,1.17,.42],[.33,1.88,.87,1.46,.355],[.32,2.02,.84,1.64,.345],[.34,2.2,.88,1.73,.365],[.44,2.38,.97,1.79,.38],[.63,2.49,1.05,1.86,.36],[.86,2.45,1.12,1.94,.285],[1.02,2.3,1.16,2.02,.17],[1.12,2.18,1.15,2.1,.04]]
HW=[0,0,0,0,0,.02,.1,.3,.58,.84,.97,1,1,1,1,1]
def headw(u): return float(np.clip(through(np.array(HW)[:,None],u)[0],0,1))
HC=np.array([.64,2.0,0]); BIG=.3
def swell(p,w): # the head is drawn larger than life
    k=BIG*S(.5,1,w); return p+(p-HC)*np.asarray(k)[...,None] if np.ndim(p)>1 else p+(p-HC)*k
def side(u): return through(SIDE,u)
def body_pt(u,a,off=0):
    tx,ty,bx,by,w=side(u); w=max(.004,w); A=np.array([(tx-bx)/2,(ty-by)/2,0]); B=np.array([0,0,w]); c=np.array([(tx+bx)/2,(ty+by)/2,0])
    return c+A*np.cos(a)+B*np.sin(a)
def body_frame(u,a):
    e=1e-3; w=headw(u); P=swell(body_pt(u,a),w)
    du=swell(body_pt(min(1,u+e),a),headw(min(1,u+e)))-swell(body_pt(max(0,u-e),a),headw(max(0,u-e))); da=swell(body_pt(u,a+e),w)-swell(body_pt(u,a-e),w)
    n=np.cross(da,du); l=np.linalg.norm(n); n=n/(l+1e-12); c=side(u); c=np.array([(c[0]+c[2])/2,(c[1]+c[3])/2,0]);
    if np.dot(n,body_pt(u,a)-c)<0: n=-n
    return P,n,du/(np.linalg.norm(du)+1e-12),l
def grid(f,U,V,close=True):
    P=np.array([[f(i/U,j/V*2*np.pi) for j in range(V if close else V+1)] for i in range(U+1)]); W=P.shape[1]; F=[]
    for i in range(U):
        for j in range(V):
            j2=(j+1)%W if close else j+1; F.append((i*W+j,(i+1)*W+j,(i+1)*W+j2,i*W+j2))
    uv=np.array([[(i/U,j/V) for j in range(W)] for i in range(U+1)]); return P.reshape(-1,3),F,uv.reshape(-1,2)
def tube(pts,U,V):
    def f(u,a):
        p=through(pts,u); q=through(pts,min(1,u+.02)); o=through(pts,max(0,u-.02)); t=q[:3]-o[:3]; t/=np.linalg.norm(t)+1e-9
        up=np.array([1.,0,0]) if abs(t[1])>.9 else np.array([0,1.,0]); A=np.cross(t,up); A/=np.linalg.norm(A)+1e-9; B=np.cross(t,A); return p[:3]+(A*np.cos(a)+B*np.sin(a))*p[3]
    return grid(f,U,V)
def ball(c,r,U=20,V=28):
    return grid(lambda u,a:np.array([c[0]+r[0]*np.cos(a)*np.sin(u*np.pi),c[1]-np.cos(u*np.pi)*r[1],c[2]+r[2]*np.sin(a)*np.sin(u*np.pi)]),U,V)
def join(parts):
    P=[];F=[];X=[];n=0
    for p,f,x in parts: P.append(p); F+= [tuple(i+n for i in q) for q in f]; X.append(x); n+=len(p)
    return np.concatenate(P),F,np.concatenate(X)
# one feather: a cupped card with a round end, 9 x 7 points
UU=np.array([0,.2,.4,.58,.72,.83,.91,.97,1.]); NV,NF=63,48
CU=np.repeat(UU,7); CV=np.tile(np.linspace(-1,1,7),9); _k=np.clip((CU-.62)/.38,0,1)
CE=np.sqrt((CV*np.sqrt(1-_k*_k))**2+_k*_k) # how near its edge a point is, 0 to 1
CF=np.array([(i*7+j,i*7+j+1,(i+1)*7+j+1,(i+1)*7+j) for i in range(8) for j in range(6)])
def card(P,n,flow,L,W,lift,curl,twist=0,notch=0):
    s=np.cross(n,flow); s/=np.linalg.norm(s)+1e-9; flow=np.cross(s,n)
    if twist: flow,s=flow*np.cos(twist)+s*np.sin(twist),s*np.cos(twist)-flow*np.sin(twist)
    u,v=CU,CV; k=np.clip((u-.62)/.385,0,1); w=W*np.where(u>.62,np.sqrt(np.maximum(0,1-k*k)),.62+.38*np.sin(np.minimum(1,u/.62)*np.pi/2)); h=L*(lift*u-curl*u*u)
    x=(u-.25)*L-notch*L*S(.55,1,u)*(1-np.abs(v))**1.5
    return P+flow*x[:,None]+s*(v*w)[:,None]+n*(h-.16*W*v*v+.06*W*np.maximum(0,1-np.abs(v)*3)+.012)[:,None]
