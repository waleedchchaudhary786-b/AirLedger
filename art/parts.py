# the bare parts of him: beak, eyes, feet
from plumage import *
def turn_eye(P,phi): # seen from the front his eyes are cheated forward, as animators do, so that he can look at you
    P=np.array(P,float); s=np.sign(P[:,2]); s[s==0]=1; x=P[:,0]-.62; z=np.abs(P[:,2])+.36*phi**1.5*.45; c,n=math.cos(phi),math.sin(phi); return np.stack([.62+x*c+z*n,P[:,1],s*(z*c-x*n)],1)
def noise(P,f,seed=0): # cheap smooth lumps
    r=np.random.default_rng(seed); o=0
    for k in range(5): d=r.normal(0,1,3); d/=np.linalg.norm(d); o=o+np.sin(P@d*f*(1+.35*k)+r.uniform(0,6.28))
    return o/5
def headparts(R,ph,blink=0,phi=0):
    f=lambda P: ph(swell(P,np.ones(len(P))),1.0)
    # beak: horn that darkens to the tip, with a ridge, a groove where it closes, and nostrils under the cere
    m=material('beak',.30,0,.55,.12); up=[[1.0,2.115,.12,.12],[1.12,2.095,.083,.084],[1.24,2.065,.062,.057],[1.33,2.01,.042,.035],[1.372,1.945,.006,.006]]; lo=[[1.0,2.03,.07,.09],[1.13,2.01,.036,.052],[1.24,1.985,.02,.028],[1.285,1.972,.004,.004]]
    for k,T in ((0,up),(1,lo)):
        P,F,X=grid(lambda u,a:(lambda q:np.array([q[0],q[1]+q[2]*(np.cos(a)+(.10*max(0,np.cos(a))**8 if not k else 0)),q[3]*np.sin(a)]))(through(T,u)),60,64); u=X[:,:1]; a=X[:,1:]*2*np.pi; c=lin('#dba092')*(1-S(.05,.85,u))+lin('#54444c')*S(.05,.85,u); c=c*(1+.05*np.sin(u*70+noise(P,20)[:,None]*2)); under=S(-.25,-.75,np.cos(a)) if not k else S(.2,.8,np.cos(a)); c=c*(1-.55*under); c=c+(lin('#f0cfc4')-c)*(np.maximum(0,np.cos(a))**10)*(1-S(.5,1,u))*(.35 if not k else 0)
        mesh('bk',f(P),F,c,m,parent=R)
    m=material('cere',.58,.25,.35,.3); nos=material('nostril',.7,0,.2)
    for z in (.036,-.036):
        P,F,X=ball([1.105,2.168,z],[.088,.049,.052],40,56); q=noise(P,75,3)+.6*noise(P,150,4); d=P-np.array([1.105,2.168,z]); P=P+d*(.075*q)[:,None]; mesh('cere',f(P),F,np.minimum(1,lin('#fffaf2')*1.05)*(1+.12*q)[:,None]*(1-.22*S(.0,-.045,d[:,1:2])),m,parent=R)
        P,F,X=ball([1.165,2.128,z*1.5],[.030,.0075,.012],10,14); mesh('nos',f(P),F,lin('#3a2a2c'),nos,parent=R)
    # eyes: a gold ring round the pupil, threads of orange, a dark rim; then a ring of bare skin set with tiny beads
    ex,ey,ez=.78,2.17,.345; r=.185
    for z in (1,-1):
        def eye(u,a):
            t=u*np.pi*.56; return np.array([ex+r*np.sin(t)*np.cos(a),ey+r*np.sin(t)*np.sin(a),z*(ez-.045+.105*np.cos(t)+.035-.05*np.sin(t)*np.cos(a))])
        P,F,X=grid(eye,90,240); q=np.sin(X[:,0]*np.pi*.56)[:,None]; an=X[:,1:]*2*np.pi; g=np.random.default_rng(9); th=sum(np.sin(an*n+g.uniform(0,6.28)) for n in (17,29,41,53,67))/2.6
        ir=lin('#ffc04a')*(1-S(.58,.74,q+.04*th))+lin('#ee7d22')*S(.58,.74,q+.04*th); ir=ir+(lin('#b83a14')-ir)*S(.74,.95,q+.05*th); ir=ir*(1+.22*th*S(.5,.62,q)*(1-S(.84,.92,q))); ir=ir+(lin('#1d1110')-ir)*S(.885,.94,q)
        mesh('eye',f(turn_eye(P,phi)),F,ir,material('eye',.30,0,.3),parent=R)
        if blink: # a lid of his own skin, with folds and a soft crease where it closes
            lid=lambda u,a: (lambda t: np.array([ex+r*1.03*np.sin(t)*np.cos(a),ey+r*1.03*np.sin(t)*np.sin(a),z*(ez+.004+.108*np.cos(t)-.05*np.sin(t)*np.cos(a))]))(u*np.pi*.55)
            P,F,X=grid(lid,60,90); yy=(P[:,1]-ey)/r; xx=(P[:,0]-ex)/r; ln=yy+(.02-.30*xx*xx); fold=.10*np.cos(ln*21)*S(1,.5,np.abs(ln)); mesh('lid',f(turn_eye(P,phi)),F,C5(lambda p:np.repeat((lin(p['h'])*1.10+.02)[None],len(P),0)*(1+fold)[:,None]*(1-.84*(1-S(.03,.085,np.abs(ln))))[:,None]),material('lid',.6,.3,.3,.1,five=True),parent=R)
        T=[[ex+np.cos(t)*r*1.0,ey+np.sin(t)*r*1.0,z*(ez-.012-.052*np.cos(t)-.012*np.sin(t)),.0215*(1+.08*np.cos(t*44))] for t in np.linspace(0,2*np.pi,241)]
        P,F,X=tube(T,480,14); t=X[:,:1]*2*np.pi; mesh('ring',f(turn_eye(P,phi)),F,lin('#d8c8c0')*(.90+.09*np.cos(t*44)),material('ring',.45,.3,.4,.2),parent=R)
def legs(R):
    m=material('leg',.36,.0,.5,.22); mc=material('claw',.28,0,.6)
    def horn(pts,U,rings,big=1.): # a limb with overlapping scales
        P,F,X=tube(pts,U,28); u=X[:,0]; saw=(u*rings)%1; r=np.array([through(pts,x)[:3] for x in np.linspace(0,1,U+1)])[np.round(u*U).astype(int)]; fr=S(-.2,.6,np.cos((X[:,1])*2*np.pi)*0+1); k=.075*big*(1-saw)-.03; P=P+(P-r)*k[:,None]; return P,F,(1-.42*(S(.80,.98,saw)+S(.10,0,saw)*.4))[:,None]*(1+.05*noise(P,40,2))[:,None]
    for z in (.24,-.24):
        x=.12; tt=lambda dx,dz:[[x+.02,.09,z,.05],[x+dx*.35,.088,z+dz*.35,.041],[x+dx*.68,.066,z+dz*.68,.042],[x+dx*.93,.036,z+dz*.93,.030]]
        for pts,U,n in [([[x-.06,.6,z,.075],[x-.04,.36,z,.058],[x,.19,z,.049],[x+.02,.075,z,.056]],140,15)]+[(tt(*q),100,n) for q,n in (((.35,.02),8),((.28,.18),7),((.28,-.16),7),((-.22,0),6))]:
            P,F,g=horn(pts,U,n); c=lin('#dc5a45')*g; c=c+(lin('#f08a72')-c)*S(.0,.9,(P[:,1:2]-.03)*4)*.25*(P[:,1:2]<.2); mesh('leg',P,F,c,m,parent=R)
        for dx,dz in ((.35,.02),(.28,.18),(.28,-.16),(-.22,0)):
            P,F,X=tube([[x+dx*.88,.044,z+dz*.88,.024],[x+dx*1.02,.040,z+dz*1.02,.019],[x+dx*1.14,.016,z+dz*1.14,.004]],20,16); mesh('claw',P,F,lin('#3b2b2e')*(1+.5*(1-X[:,:1])),mc,parent=R)
