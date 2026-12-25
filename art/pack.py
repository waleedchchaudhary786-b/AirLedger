# pack.py: trims every baked picture and packs them into sheets, with their places kept in meta.json
import sys,glob,os,json,numpy as np
from PIL import Image,ImageFilter
PX=int(os.environ.get('PX',118)); SC=4.4; CY=1.35; HERE=os.path.dirname(os.path.abspath(__file__))+'/'; ART=os.environ.get('ART',HERE+'out/'); OUT=HERE+'../src/me/art/'; os.makedirs(OUT,exist_ok=True); QPX=130
def prem(i,sz,tint=(1,1,1)):
    a=np.asarray(i.convert('RGBA')).astype(np.float32)/255; a[...,:3]*=np.array(tint,np.float32); a[...,:3]*=a[...,3:]; ch=[np.asarray(Image.fromarray(a[...,k],mode='F').resize(sz,Image.LANCZOS)) for k in range(4)]; b=np.clip(np.stack(ch,-1),0,1); al=b[...,3:]; b[...,:3]=np.where(al>1e-3,b[...,:3]/np.maximum(al,1e-3),0); i=Image.fromarray((np.clip(b,0,1)*255+.5).astype(np.uint8))
    c=i.convert('RGB').filter(ImageFilter.UnsharpMask(1.0,55,1)); c.putalpha(i.getchannel('A')); return c # shrinking softens the edges of the feathers; this gives them back
BOX={}
MPX=50; NECK=1.66
def load(f,quill=False,PX=PX):
    i=Image.open(f); 
    if quill: # 1.2 units over 480 px, feather from x=0 to 1, centre line in the middle
        s=round(1.2*QPX); j=prem(i,(s,s)); bb=j.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox(); return j.crop(bb),(bb[0]-.1*QPX,bb[1]-.6*QPX)
    s=round(SC*PX)
    if '/body' in f or '/fly' in f: # the top of the neck is always inside the head; left in, it peeps out behind when he bows
        a=np.asarray(i.convert('RGBA')).copy(); y=CY+(a.shape[0]/2-np.arange(a.shape[0]))/(a.shape[0]/SC); a[...,3]=(a[...,3]*np.clip((NECK+.05-y)/.1,0,1)[:,None]).astype(np.uint8); i=Image.fromarray(a)
    j=prem(i,(s,s),(.70,.88,.95) if '/mask' in f else (1,1,1)); bb=j.getchannel('A').point(lambda v:255 if v>6 else 0).getbbox()
    if f.endswith('k.png') and f[:-5] in BOX: bb=BOX[f[:-5]]
    if not bb: return None
    BOX[f[:-5]]=bb
    return j.crop(bb),(bb[0]-s/2,bb[1]-s/2-CY*PX)
def sheet(name,files,q=82,PX=PX):
    it=[(os.path.basename(f)[:-4]+(f"_{f.split('/')[-2][1:]}" if name=='mini' else ''),load(f,'/q_' in f,PX)) for f in files]; it=[(n,*x) for n,x in it if x]; it.sort(key=lambda t:-t[1].height); W=1024 if sum(i.width*i.height for _,i,_ in it)>300000 else 640; x=y=h=0; M={}; pos=[]
    for n,i,o in it:
        if x+i.width+2>W: x=0; y+=h+2; h=0
        pos.append((n,i,o,x,y)); x+=i.width+2; h=max(h,i.height)
    A=Image.new('RGBA',(W,y+h))
    for n,i,o,x,y in pos: A.paste(i,(x,y)); n=n.rstrip('wk') if name[-1] in 'wk' and name!='mask' else n; M[n]=[x,y,i.width,i.height,round(o[0],1),round(o[1],1)]
    f=f'{name}.webp'; A.save(OUT+f,quality=q,method=6,alpha_quality=90); print(name,A.size,len(it),os.path.getsize(OUT+f)//1024,'KB'); return M,f
meta={'px':PX,'qpx':QPX,'files':{}}
def add(name,files,key=None,**k):
    if not files: return
    M,f=sheet(name,files,**k); meta[key or name]=M; meta['files'][name]=f
g=lambda p:sorted(glob.glob(ART+p))
for k in range(5):
    fs=[f for f in g(f's{k}/*.png') if 'legs' not in f]
    if len(fs)>95: add(f'p{k}',fs,'p')
meta['mpx']=MPX; add('mini',sum([g(f's{k}/body2.png')+g(f's{k}/head21.png') for k in range(5)],[]),PX=MPX)
add('legs',g('s0/legs*.png'))
for w in ('mask','goggles','garland'): add(w,g(f'w0/{w}*.png'))
for w in ('topi','muffler','letter'):
    a,b=g(f'w0/{w}*w.png'),g(f'w0/{w}*k.png')
    if a and len(a)==len(b):
        add(w+'w',a); add(w+'k',b)
json.dump(meta,open(OUT+'meta.json','w')); print(list(meta['files']))
