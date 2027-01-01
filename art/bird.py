import bpy, numpy as np, sys, json, time, math
from geo import *
lin=lambda h: np.array([ (c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in (1,3,5))])
PAL=[ # light, mid, dark, neck upper, neck lower, head
 dict(l='#ccd8e2',m='#93a7ba',d='#2c3947',s1='#0fa884',s2='#944a94',h='#8096ab'),
 dict(l='#f6f2ea',m='#e6ddd0',d='#c9b9a4',s1='#d7d9cc',s2='#e6cfc9',h='#f7f4ee'),
 dict(l='#d9a98a',m='#b97b5c',d='#6f3d2c',s1='#a45a3c',s2='#8a3f45',h='#b06f52'),
 dict(l='#7f8a94',m='#57626d',d='#232b33',s1='#1f8068',s2='#6f3f86',h='#4b5661'),
 dict(l='#e9e4da',m='#cfc6b8',d='#4a3a33',s1='#2f8a72',s2='#8a4a78',h='#5a4338')]
B=lambda P: np.stack([P[:,0],-P[:,2],P[:,1]],1)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear()
MATS=[]
def cols(me,nm,cc,n,dom='POINT'): # cc: one colour for every plumage, or a list of five
    cc=cc if isinstance(cc,list) else [cc]
    for k,c in enumerate(cc):
        a=me.color_attributes.new(f'{nm}{k}','FLOAT_COLOR',dom) if dom=='POINT' else me.attributes.new(f'{nm}{k}','FLOAT_COLOR',dom); q=np.ones((n,4),np.float32); q[:,:3]=np.clip(c,0,1); a.data.foreach_set('color',q.ravel())
def mesh(name,P,F,col,mat,col2=None,smooth=True,sub=0,parent=None):
    me=bpy.data.meshes.new(name); me.from_pydata(B(P).tolist(),[],F if isinstance(F,list) else F.tolist()); cols(me,'col',col,len(P))
    if col2 is not None: cols(me,'colb',col2,len(P))
    me.polygons.foreach_set('use_smooth',np.ones(len(me.polygons),bool))
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(mat); o['five']=isinstance(col,list)
    if sub: s=o.modifiers.new('s','SUBSURF'); s.levels=sub; s.render_levels=sub
    if parent: o.parent=parent
    return o
def hairs(name,root,tip,rad,col,mat,parent=None,bend=None):
    n=len(root); k=4; t=np.linspace(0,1,k)[None,:,None]; P=root[:,None]*(1-t)+tip[:,None]*t
    if bend is not None: P=P+bend[:,None]*(t*(1-t)*4)
    cu=bpy.data.hair_curves.new(name); cu.add_curves([k]*n); Q=B(P.reshape(-1,3)).astype(np.float32); cu.attributes['position'].data.foreach_set('vector',Q.ravel())
    r=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT'); r.data.foreach_set('value',(rad[:,None]*np.array([1,.8,.5,.08])[None]).astype(np.float32).ravel())
    cols(cu,'col',col,n,'CURVE'); o=bpy.data.objects.new(name,cu); bpy.context.collection.objects.link(o); cu.materials.append(mat); o['five']=True
    if parent: o.parent=parent
    return o
def material(name,rough=.6,sheen=.35,spec=.35,sss=.0,irid=False,coat=0,five=False,metal=0):
    """every material can be seen two ways: lit, or as its bare colour (glow). The second is how the other plumages are made."""
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; K=m.node_tree.links; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); out=next(n for n in N if n.type=='OUTPUT_MATERIAL')
    c=N.new('ShaderNodeAttribute'); c.attribute_name='col0'; src=c.outputs['Color']; m['five']=five; c.name='A'
    b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=spec; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.4; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.03; b.inputs['Metallic'].default_value=metal
    if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.12,.06,.04); b.inputs['Subsurface Scale'].default_value=.5
    if irid: # the neck slides from violet to green with the angle
        c2=N.new('ShaderNodeAttribute'); c2.name='B'; c2.attribute_name='colb0'; lw=N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value=.42; mx=N.new('ShaderNodeMix'); mx.data_type='RGBA'; K.new(lw.outputs['Facing'],mx.inputs[0]); K.new(c.outputs['Color'],mx.inputs[6]); K.new(c2.outputs['Color'],mx.inputs[7]); src=mx.outputs[2]
    K.new(src,b.inputs['Base Color']); e=N.new('ShaderNodeEmission'); e.name='E'; K.new(src,e.inputs[0]); m['out']=out.name; m['bsdf']=b.name; MATS.append(m); return m
def hairmat(name,rough=.55,sheen=.2): return material(name,rough,sheen,.25,five=True)
def wear_plumage(k): # which of the five colours the scene shows
    for m in MATS:
        if m['five']:
            N=m.node_tree.nodes; N['A'].attribute_name=f'col{k}'
            if 'B' in N: N['B'].attribute_name=f'colb{k}'
def bare(on):
    for m in MATS: T=m.node_tree; T.links.new(T.nodes['E' if on else m['bsdf']].outputs[0],T.nodes[m['out']].inputs['Surface'])
def pose_head(P,w,hy=0,hp=0,hr=0,hx=0):
    o=np.array([.52,1.5,0]); q=P-o; w=np.broadcast_to(w,(len(P),)); a=hr*w; c,s=np.cos(a),np.sin(a); q=np.stack([q[:,0],q[:,1]*c-q[:,2]*s,q[:,1]*s+q[:,2]*c],1)
    a=hp*w; c,s=np.cos(a),np.sin(a); q=np.stack([q[:,0]*c-q[:,1]*s,q[:,0]*s+q[:,1]*c,q[:,2]],1)
    a=hy*w; c,s=np.cos(a),np.sin(a); q=np.stack([q[:,0]*c+q[:,2]*s,q[:,1],-q[:,0]*s+q[:,2]*c],1); q[:,0]+=hx*w; return q+o
def body_col(p,u,a,cam=None):
    L,M,D,S1,S2,H=[lin(p[k]) for k in ('l','m','d','s1','s2','h')]
    c=np.cos(a); back=S(-.45,.75,c); x=M*back+(L*.92+M*.08)*(1-back)
    x=x*(1-.0)+0; rump=S(.03,.1,u)*(1-S(.17,.27,u))*back; x=x+(np.minimum(1,L*1.25)-x)*rump*.75
    n=S(.33,.45,u)*(1-S(.585,.65,u)); hd=S(.585,.66,u); x=x+(H-x)*hd
    k=S(.44,.53,u); g=S2+(S1-S2)*k; x1=x+(g-x)*n; x2=x+((S2*(k)+S1*(1-k))-x)*n
    return x1,x2,n
def quill_geo(q,sag,U=22,V=9):
    root,tip,W,flat=[np.array(t,float) if np.ndim(t) else t for t in q]; ax=(tip-root)/np.linalg.norm(tip-root); wd=np.cross(ax,flat); wd/=np.linalg.norm(wd); n=np.cross(wd,ax); P=[];X=[]
    for i in range(U+1):
        u=i/U; w=W*((.42+.58*np.sin(u/.3*np.pi/2)) if u<.3 else np.sqrt(max(.0,1-((u-.76)/.24)**2)) if u>.76 else 1)
        for j in range(V):
            v=j/(V-1)*2-1; P.append(root+(tip-root)*u+wd*v*w+n*(-sag*u*u-.10*W*v*v)); X.append((u,v))
    F=[(i*V+j,i*V+j+1,(i+1)*V+j+1,(i+1)*V+j) for i in range(U) for j in range(V-1)]
    return np.array(P),F,np.array(X)
mix=lambda a,b,t:a+(b-a)*t
FL=[.02,.3,.95]
def wing_fold(k):
    s=k<8; t=k/7 if s else (k-8)/8
    r,e,w=([mix(.05,0,t),mix(1.24,.82,t),mix(.49,.60,t)],[mix(-.78,-.98,t),mix(.98,.66,t),mix(.33,.32,t)],.13) if s else ([mix(-.12,-.2,t),mix(.8,.68,t),mix(.57,.56,t)],[mix(-1.02,-1.5,t),mix(.7,.6,t),mix(.29,.15,t)],.09)
    r[2]-=k*.006; e[2]-=k*.005; return (r,e,w,FL),s,t
FOLD=[[.5,.98,.53,.36,1.42,.40],[.32,.7,.66,.12,1.44,.43],[.02,.55,.68,-.2,1.33,.44],[-.26,.53,.63,-.42,1.16,.42],[-.46,.61,.55,-.52,.95,.4]]
def plate(u,v): # v 0 front edge .. 1 back edge
    e=through(FOLD,u); f=np.array(e[:3]); b=np.array(e[3:]); return f*(1-v)+b*v+np.array([0,0,1.])*.12*(1-(2*v-1)**2)*(1-u*.7)
def flank_mirror(P): Q=P.copy(); Q[:,2]*=-1; return Q
