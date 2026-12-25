# bake.py part...   body fly head lids legs quill topi goggles mask muffler garland letter. He is lit once, in his first plumage; the other four are made from the same light.
from parts import *
from scene import setup,root
import os,time,OpenEXR
from PIL import Image
SRC=160; SC=4.4; RES=int(SRC*SC); CY=1.35
YAW=[-.4,-.65,-.9,-1.15,-1.36,-math.pi/2]; YAW=[YAW[i//2] if i%2==0 else (YAW[i//2]+YAW[i//2+1])/2 for i in range(11)]; PIT=[-.55,-.1,.35]; PHI=[0,0,0,.05,.10,.17,.24,.32,.40,.43,.46]
ONLY=[int(x) for x in os.environ['VIEWS'].split(',')] if 'VIEWS' in os.environ else range(11); PALS=range(int(os.environ.get('PALS',5))); OUT=os.environ.get('OUT','out')
T0=time.time(); G={}
def make():
    P,F,X=grid(lambda u,a: swell(body_pt(u,a),headw(u)),70,56); U=X[:,0]; w=np.array([headw(u) for u in U]); c=[look(k,U,X[:,1]*2*np.pi)[0]*.62 for k in range(5)]; G['skin']=(P,F,[q[:,:3] for q in c],[q[:,3:] for q in c],w); G['coat']=coat(np.random.default_rng(3)); G['down']=down(np.random.default_rng(11),26000); print('made',len(G['coat'][0])//NV,'feathers',round(time.time()-T0),flush=True)
dith=np.random.default_rng(5).random(200000)
def plumage(R,ph,lo=None,hi=None): # the plumage of one piece; its edge is thinned out at random so that pieces melt into each other
    def keep(u,j,a,b): k=np.ones(len(u),bool); k=k&(u+(dith[:len(u)]-.5)*j<hi+b) if hi else k; return k&(u+(dith[:len(u)]-.5)*j>lo+a) if lo else k
    P,F,c1,c2,w=G['skin']; U=np.repeat(np.linspace(0,1,71),56); fu=U[np.array(F)[:,0]]; k=np.ones(len(F),bool); k=k&(fu<hi-.02) if hi else k; k=k&(fu>lo+.04) if lo else k
    mesh('skin',ph(P,w),np.array(F)[k],c1,material('skin',.7,.2,.2,irid=True,five=True),c2,parent=R)
    P,F,c1,c2,w,u=G['coat']; cu=u[::NV]; ok=keep(cu,.07,.02,0); neck=(cu>.40)&(cu<.63)
    for sel,mt in ((ok&~neck,material('coat',.46,.35,.4,irid=True,five=True)),(ok&neck,material('neck',.38,.08,.5,irid=True,five=True))): # the neck shines like silk
        ix=np.repeat(sel,NV); new=np.cumsum(ix)-1
        if sel.any(): mesh('coat',ph(P[ix],w[ix]),new[F[np.repeat(sel,NF)]],[c[ix] for c in c1],mt,[c[ix] for c in c2],sub=1,parent=R)
    a,b,bd,r,c,w,u=G['down']; k=keep(u,.09,0,.01); hairs('down',ph(a[k],w[k]),ph(b[k],w[k]),r[k],[q[k] for q in c],hairmat('down'),R,bd[k])
def exr(path):
    return {k.split('.',1)[-1]:v.pixels for q in OpenEXR.File(path,separate_channels=False).parts for k,v in q.channels.items()}
def render(tmp,samples,many,light=False):
    sc=bpy.context.scene; r=sc.render; sc.cycles.samples=samples; im=r.image_settings
    if light: im.media_type='MULTI_LAYER_IMAGE'; im.file_format='OPEN_EXR_MULTILAYER'
    else: im.media_type='IMAGE'; im.file_format='OPEN_EXR'
    im.color_mode='RGBA' ; im.color_depth='32' if light else '16'; r.filepath=tmp; bpy.ops.render.render(write_still=True); return exr(tmp)
enc=lambda x: np.where(x<=.0031308,x*12.92,1.055*np.maximum(x,1e-6)**(1/2.4)-.055)
def save(rgb,a,path): q=np.where(a>1e-4,rgb/np.maximum(a,1e-4),0); os.makedirs(os.path.dirname(path),exist_ok=True); Image.fromarray((np.clip(np.concatenate([enc(np.clip(q,0,1)),a],-1),0,1)*255+.5).astype(np.uint8)).save(path)
def soft(x,w,r=1): # a small blur that ignores what is outside him
    from numpy import roll
    s=0;t=0
    for i in range(-r,r+1):
        for j in range(-r,r+1): k=math.exp(-(i*i+j*j)/1.6); s=s+k*roll(roll(x*w,i,0),j,1); t=t+k*roll(roll(w,i,0),j,1)
    return s/np.maximum(t,1e-5)
def shot(name,samples=36,border=None,five=True,to='s0'):
    sc=bpy.context.scene; r=sc.render; v=sc.view_layers[0]; pals=PALS if five else [0]
    if border: r.use_border=True; r.use_crop_to_border=False; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=border
    v.use_pass_diffuse_direct=v.use_pass_diffuse_indirect=True; bare(False); wear_plumage(0); q=render('/tmp/bk/a.exr',samples,True,True); get=lambda *n: next(q[k] for k in q for m in n if k.endswith(m)); C=get('Combined'); a=np.clip(C[...,3:],0,1); C=C[...,:3]; save(C,a,f'{OUT}/{to}/{name}.png')
    if len(pals)>1:
        L=get('Diffuse Direct','DiffDir')[...,:3]+get('Diffuse Indirect','DiffInd')[...,:3]; L=soft(L,a); sc.cycles.use_denoising=False; b=sc.cycles.max_bounces; sc.cycles.max_bounces=0; bare(True); A=[]
        for k in pals: wear_plumage(k); z=render('/tmp/bk/b.exr',12,True); z=next(iter(z.values())) if len(z)==1 else z['RGBA']; A.append(z[...,:3])
        for k in pals[1:]: save(np.maximum(0,C+(A[k]-A[0])*L),a,f'{OUT}/s{k}/{name}.png')
        sc.cycles.use_denoising=True; sc.cycles.max_bounces=b
    print(name,round(time.time()-T0),flush=True)
def fresh(yaw): reset(); setup(RES,40,SC,(0,CY)); return root(yaw)
I=lambda P,w:P
os.makedirs('/tmp/bk',exist_ok=True)
if __name__=='__main__':
    parts=sys.argv[1:]
    if set(parts)-{'legs','quill'}: make()
    for part in parts:
        for i in ONLY:
            y=YAW[i]
            if part in('body','fly'):
                R=fresh(y); plumage(R,I,hi=.47); P,F,X=ball([.60,1.60,0],[.24,.20,.29]); mesh('plug',P,F,C5(lambda p:lin(p['s1'])*.40),material('plug',.8,five=True),parent=R)
                if part=='body': tail(R); wings(R)
                shot(f'{part}{i}')
            if part=='legs': R=fresh(y); legs(R); shot(f'legs{i}',36,five=False)
            if part in('head','lids'):
                for j,h in enumerate(PIT):
                    if os.environ.get('PIT') and str(j) not in os.environ['PIT']: continue
                    R=fresh(y); ph=lambda P,w: pose_head(P,w,0,h,0)
                    if part=='head': plumage(R,ph,lo=.345); headparts(R,ph,0,PHI[i]); shot(f'head{i}{j}')
                    else:
                        plumage(R,ph,lo=.62); headparts(R,ph,1,PHI[i]); q=ph(swell(turn_eye(np.array([[.78,2.17,.40]]),PHI[i]),np.ones(1)),1.)[0]; sx=q[0]*math.cos(y)+q[2]*math.sin(y); r=.36
                        shot(f'lid{i}{j}',28,tuple(float(np.clip(v,0,1)) for v in ((sx-r)/SC+.5,(sx+r)/SC+.5,(q[1]-r-CY)/SC+.5,(q[1]+r-CY)/SC+.5)))
    for part in parts:
        if part in('topi','goggles','mask','muffler','garland','letter'): from wear import wear; wear(part,globals())
    if 'quill' in parts: # single feathers for the open wing, lying flat to the camera, length along x
        BK=dict(s=.14,p=.083,t=.10,c=.33)
        def one(name,col,W,under):
            reset(); setup(480,48,1.2,(.5,0)); U=96; V=49; uu=1-(1-np.linspace(0,1,U+1))**1.6; u=np.repeat(uu,V); v=np.tile(np.linspace(-1,1,V),U+1); r=np.random.default_rng(len(name)+ord(name[2]))
            w=W*np.where(u<.3,.30+.70*np.sin(np.minimum(1,u/.3)*np.pi/2),np.where(u>.72,np.sqrt(np.maximum(0,1-((u-.72)/.28)**2)),1)); big=name[2]=='c'
            comb=np.cos((u*30-np.abs(v)*(3.6 if not big else 5))*6.283); z=-.24*W*v*v-.10*u*u+.010*comb*W*np.minimum(1,np.abs(v)*5)
            if under: z=-.35*W*(1-v*v)+z*.2
            nick=np.zeros_like(u) # here and there the barbs part
            for q,sd in ((r.uniform(.35,.5),1),(r.uniform(.6,.75),-1),(r.uniform(.78,.88),1)): nick=nick+np.exp(-((u-q-np.abs(v)*.07)/.012)**2)*(v*sd>.3)*S(.3,1,v*sd)
            P=np.stack([u,v*w,z-.02*W*nick],1); F=np.array([(i*V+j,i*V+j+1,(i+1)*V+j+1,(i+1)*V+j) for i in range(U) for j in range(V-1)]); X=np.stack([u,v],1); C=[c*(1-.6*nick[:,None])*(1+.045*comb[:,None]) for c in C5(lambda p:col(p,X))]
            if under: C=[np.clip(c+(lin(p['l'])-c)*.55,0,1)*.8 for c,p in zip(C,PAL)]
            mesh('q',P,F,C,material('q',.40,.3,.5,five=True))
            if not big:
                T=np.linspace(-.06,.97,40); A=np.linspace(0,2*np.pi,9)[:-1]; mesh('sh',np.array([[x,.011*(1-x*.85)*math.cos(a)+.008,-.10*x*x+.02+.011*(1-x*.85)*math.sin(a)] for x in T for a in A]),[(i*8+j,i*8+(j+1)%8,(i+1)*8+(j+1)%8,(i+1)*8+j) for i in range(39) for j in range(8)],lin('#e8e2d6'),material('sh',.35,.1,.5))
            shot(name,40)
        def small(p,X,band):
            L,M,D=[lin(p[k]) for k in 'lmd']; u,v=X[:,:1],X[:,1:2]; k=np.clip((u-.72)/.28,0,1); e=np.sqrt(v*v*(1-k*k)+k*k); c=np.repeat((D*.9 if band else M*.78+L*.22)[None],len(X),0); c=c*(.62+.40*S(0,.55,u))*(1-.12*S(.5,.75,e)*(1-S(.75,.88,e))); c=c+(np.minimum(1,L*1.25+.08)-c)*S(.82,.94,e)*S(.3,.6,u)*(.25 if band else .9)
            return np.clip(c*(1-.2*S(.12,.05,np.abs(v)))+(L*.95-c)*S(.045,.015,np.abs(v))*(1-S(.6,.9,u))*.6,0,1)
        for n,s,t in (('s',True,.5),('p0',False,.1),('p1',False,.5),('p2',False,.9)):
            for un in (0,1): one('q_'+n+'u'*un,lambda p,X:quill_col5(p,X,s,t),.14 if s else .083,un)
        for un in (0,1): one('q_t'+'u'*un,tail_col,.10,un); one('q_c'+'u'*un,lambda p,X:small(p,X,False),.33,un)
        one('q_cb',lambda p,X:small(p,X,True),.33,0)
    print('ALL',round(time.time()-T0))
