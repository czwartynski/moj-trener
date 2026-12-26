from mh import *
import base64,os
from PIL import Image,ImageEnhance
from scipy.spatial import cKDTree
S=9.694037; nrm=lambda a:a/np.linalg.norm(a)
hy=H('upperleg01.L')[1]*S; hz=H('upperleg01.L')[2]*S
O=np.array([0,hy,hz]); P0=V*S-O     # srodek bioder = 0
h=lambda b:H(b)*S-O; e=lambda b:E(b)*S-O
m=lambda v:v*np.array([-1,1,1])
# ---- kosci i ramki spoczynkowe
bones=[];rest=[];bi={}
def add(n,o,X=None,Y=None,Z=None,sy=1):
    M=np.eye(4)
    if X is not None: M[:3,0],M[:3,1],M[:3,2]=X,Y,Z
    M[:3,3]=o; I=np.linalg.inv(M); I[1]*=sy
    bi[n]=len(bones);bones.append(n);rest.append(I)
piv={}
for n,b in(('pel',None),('s5','spine05'),('s4','spine04'),('s3','spine03'),('s2','spine02'),('che','spine01'),('nk','neck01'),('hd','head')):
    o=np.zeros(3) if b is None else h(b); o[0]=0; piv[n]=o.tolist(); add(n,o)
info={'piv':piv,'fing':{}}
for s in 'LR':
    g=lambda b:h(b+'.'+s); sg=1 if s=='L' else -1
    c=g('clavicle');add('cl'+s,c)
    sh,el,wr=g('upperarm01'),g('lowerarm01'),g('wrist')
    d=nrm(wr-sh);p=el-sh;p=nrm(p-d*p.dot(d));hx=nrm(np.cross(-d,-p))
    def fr(dn,x):
        Y=-nrm(dn);X=nrm(x-Y*x.dot(Y));return X,Y,np.cross(X,Y)
    f=fr(el-sh,hx);l=np.linalg.norm(el-sh);add('u1'+s,sh,*f,sy=29/l);add('u2'+s,sh,*f,sy=29/l)
    f=fr(wr-el,hx);l=np.linalg.norm(wr-el);add('f1'+s,el,*f,sy=26/l);add('f2'+s,el,*f,sy=26/l);FA=f
    kn=(g('finger5-1')-g('finger2-1'))*sg; hf=fr(g('finger3-1')-wr,kn);add('ha'+s,wr,*hf)
    info['tw'+s]=float(np.arctan2(hf[0].dot(FA[2]),hf[0].dot(FA[0])))
    HM=np.array(hf).T
    for i in range(1,6):
        for j in(1,2,3):
            n=f'g{i}{j}{s}';o=g(f'finger{i}-{j}');add(n,o,*hf);info['fing'][n]=(HM.T@(o-wr)).tolist()
    hp,kn_,an=g('upperleg01'),g('lowerleg01'),g('foot')
    F=np.array([0,0,1.]);x=nrm(np.cross(hp-an,F)); 
    a=fr(kn_-hp,x);add('t1'+s,hp,*a,sy=43/np.linalg.norm(kn_-hp));add('t2'+s,hp,*a,sy=43/np.linalg.norm(kn_-hp))
    a=fr(an-kn_,x);add('sh'+s,kn_,*a,sy=42/np.linalg.norm(an-kn_))
    td=g('toe1-1')*.4+g('toe3-1')*.6-an;Z=nrm(np.array([td[0],0,td[2]]));Y=np.array([0,1.,0]);X=np.cross(Y,Z)
    add('ft'+s,an,X,Y,Z);tb=np.array([an[0],0,an[2]])+Z*13.0;tb[1]=g('toe1-1')[1];add('to'+s,tb,X,Y,Z);info['toe']=[0,float(tb[1]-an[1]),13.0]
    info['shoulder'+s]=sh.tolist();info['clav'+s]=c.tolist()
info['hip']=h('upperleg01.L').tolist()
def mp(b):
    s=b[-1] if b[-2:] in('.L','.R') else '';k=b[:-2] if s else b
    t={'root':'pel','pelvis':'pel','spine05':'s5','spine04':'s4','spine03':'s3','spine02':'s2','spine01':'che','breast':'che','neck01':'nk','neck02':'nk','neck03':'hd','clavicle':'cl'+s,'shoulder01':'cl'+s,'upperarm01':'u1'+s,'upperarm02':'u2'+s,'lowerarm01':'f1'+s,'lowerarm02':'f2'+s,'wrist':'ha'+s,'upperleg01':'t1'+s,'upperleg02':'t2'+s,'lowerleg01':'sh'+s,'lowerleg02':'sh'+s,'foot':'ft'+s}
    if k in t:return t[k]
    if k.startswith('metac'):return'ha'+s
    if k.startswith('finger'):return'g'+k[6]+k[8]+s
    if k.startswith('toe'):return'to'+s
    return'hd'
nb=len(bones);WM=np.zeros((len(V),nb))
for b,l in W.items():
    for i,w in l: WM[int(i),bi[mp(b)]]+=w
bad=WM.sum(1)<1e-6; tr=cKDTree(P0[:13380]); 
WM[bad]=WM[tr.query(P0[bad])[1]]; WM/=WM.sum(1,keepdims=True)
# ---- miesnie: (id, y, kat, h, w, skos)
MU=['quads','hams','glutes','calves','add','pecs','lats','traps','mid','low','abs','obl','df','ds','dr','bi','tri','fore']
TOR=[['abs',5,9,6,12],['abs',11,12,6.5,19],['abs',19,12,6,20],['abs',27,12,5,19],['obl',12,60,14,32],['obl',24,66,7,18],['pecs',36.5,33,8.8,36,6],
 ['traps',46,160,11,30],['traps',50,118,6,46],['mid',38,146,8.5,27],['lats',25,134,15.5,38,-10],['low',9,168,17,17],['glutes',-4,140,13,48],['glutes',7,105,7,32]]
TH=[['quads',-20,3,20,30],['quads',-22,48,20,34],['quads',-33,-32,10,30],['hams',-25,158,18,30],['hams',-25,-152,18,30],['add',-13,-88,15,40]]
SH=[['calves',-12,150,13,42],['calves',-13,-148,14,42],['calves',-25,120,9,30],['calves',-25,-120,9,30]]
UA=[['df',-3,30,12,38],['ds',-2,90,13,36],['dr',-3,152,12,38],['bi',-18,-2,11.5,50],['tri',-15,160,13,46],['tri',-14,-145,13,44]]
FAp=[['fore',-9,60,13,62],['fore',-9,-60,13,62],['fore',-9,180,13,60]]
grp=lambda n:WM[:, [bi[x] for x in n]].sum(1)
def muscles(P,Wm):
    n=len(P);bid=np.full(n,255,np.uint8);bst=np.zeros(n)
    def ev(L,mask,th,y):
        for q in L:
            u=(y-q[1])/q[3];c=q[2]+(q[5] if len(q)>5 else 0)*u;d=((th-c+180)%360-180)/q[4];v=np.where(mask&(abs(u)<1),1-u*u-d*d,0)
            k=v>bst;bst[k]=v[k];bid[k]=MU.index(q[0])
    I=lambda names:Wm[:,[bi[x] for x in names]].sum(1)
    t=I(['pel','s5','s4','s3','s2','che','nk','clL','clR'])
    yy=P[:,1];cz=np.interp(yy,[-12,0,10,20,30,40,48,55],[-1.5,-1.5,-.5,0,-.5,-1.5,-2.5,-1]);rx=np.interp(yy,[-12,0,10,20,30,40,50],[17,17,14.5,14.5,17,19,12]);rz=np.interp(yy,[-12,0,10,20,30,40,50],[12,12,10,10.5,12,12,8])
    th=np.degrees(np.arctan2(abs(P[:,0])/rx,(P[:,2]-cz)/rz))
    legs=I(['t1L','t2L','t1R','t2R'])
    ev([q for q in TOR if q[0]!='glutes'],t>.45,th,yy); ev([q for q in TOR if q[0]=='glutes'],(t+legs)>.6,th,yy)
    for s in'LR':
        for L,bn,ref in((TH,['t1','t2'],'t1'),(SH,['sh'],'sh'),(UA,['u1','u2','cl'],'u1'),(FAp,['f1','f2'],'f1')):
            M=rest[bi[ref+s]];Q=P@M[:3,:3].T+M[:3,3];w=I([x+s for x in bn]);a=np.degrees(np.arctan2(Q[:,0]*(1 if s=='L' else -1),Q[:,2]))
            mk=w>.4
            if ref=='u1':mk=(I(['u1'+s,'u2'+s])>.25)
            if ref=='t1':mk=(w>.5)&(yy<2)
            ev(L,mk,a,Q[:,1])
    return bid,np.clip(bst/.38,0,1)
# ---- Catmull-Clark
def cc(P,Wm,F,UV):
    n=len(P);Fv=np.array([[c[0] for c in f] for f in F]);Ft=np.array([[c[1] for c in f] for f in F])
    fp=P[Fv].mean(1);fw=Wm[Fv].mean(1);ft=UV[Ft].mean(1)
    a=Fv.ravel();b=np.roll(Fv,-1,1).ravel();k=np.sort(np.stack([a,b],1),1);u,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel()
    cnt=np.bincount(inv);fi=np.repeat(np.arange(len(F)),4);es=np.zeros((len(u),3));np.add.at(es,inv,fp[fi])
    mid=P[u].mean(1);ep=np.where((cnt==2)[:,None],(mid*2+es)/4,mid);ew=Wm[u].mean(1)
    val=np.zeros(n);Fs=np.zeros((n,3));np.add.at(Fs,a,fp[fi]);np.add.at(val,a,1)
    R=np.zeros((n,3));ec=np.zeros(n);[np.add.at(R,u[:,i],mid) for i in(0,1)];[np.add.at(ec,u[:,i],1) for i in(0,1)]
    v=np.maximum(val,1)[:,None];ecn=np.maximum(ec,1)[:,None];NP=(Fs/v+2*R/ecn+(v-3)*P)/v
    bd=np.zeros(n,bool);be=u[cnt==1];bd[be.ravel()]=1;B=np.zeros((n,3));[np.add.at(B,be[:,i],mid[cnt==1]) for i in(0,1)]
    NP[bd]=P[bd]*.5+B[bd]*.25
    PP=np.vstack([NP,ep,fp]);WW=np.vstack([Wm,ew,fw]);nu=len(UV);uvm=(UV[Ft]+UV[np.roll(Ft,-1,1)])/2;UU=np.vstack([UV,uvm.reshape(-1,2),ft]);out=[]
    ei=inv.reshape(-1,4)+n
    for q in range(len(F)):
        c=n+len(u)+q;ct=nu+4*len(F)+q
        for i in range(4):out.append([(Fv[q,i],Ft[q,i]),(ei[q,i],nu+4*q+i),(c,ct),(ei[q,i-1],nu+4*q+(i-1)%4)])
    return PP,WW,out,UU
def vn(P,F):
    N=np.zeros_like(P);A=np.array([[c[0] for c in f] for f in F]);x=np.cross(P[A[:,2]]-P[A[:,0]],P[A[:,3]]-P[A[:,1]]);[np.add.at(N,A[:,i],x) for i in range(4)];return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def smooth(x,A,n):
    a=A.ravel();b=np.roll(A,-1,1).ravel();c=np.bincount(np.r_[a,b],minlength=len(x)).astype(float)+1e-9
    for _ in range(n):
        s=np.zeros_like(x);np.add.at(s,a,x[b]);np.add.at(s,b,x[a]);x=.5*x+.5*s/(c[:,None] if x.ndim>1 else c)
    return x
out=[];blob=b''
def emit(name,P,Wm,F,UV,mus=None,ao=None):
    global blob
    keys={};idx=[]
    for f in F:
        q=[keys.setdefault((c[0],c[1]),len(keys)) for c in f];idx+=[q[0],q[1],q[2]]+([q[0],q[2],q[3]] if len(q)==4 else [])
    K=np.array(list(keys));p=P[K[:,0]];w=Wm[K[:,0]];o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True)
    N=vn(P,[f if len(f)==4 else f+[f[2]] for f in F])[K[:,0]]
    n=len(p);uv=UV[K[:,1]];r={'n':name,'v':n,'i':len(idx),'o':len(blob),'m':mus is not None}
    parts=[np.round(p*200).astype('<i2').tobytes(),np.round(np.clip(uv,0,1)*65535).astype('<u2').tobytes(),np.array(idx,'<u2').tobytes()]
    assert n<65536,n
    parts+=[np.round(N*127).astype('i1').tobytes(),o.astype('u1').tobytes(),np.round(ww*255).astype('u1').tobytes()]
    if mus is not None:parts+=[mus[0][K[:,0]].tobytes(),np.round(mus[1][K[:,0]]*255).astype('u1').tobytes(),np.round(ao[K[:,0]]*255).astype('u1').tobytes()]
    b=b''.join(parts);b+=b'\0'*(-len(b)%4);blob+=b;out.append(r);print(name,n,len(idx)//3,len(b))
def clo(p):
    f=open(p+'.mhclo');sc={};R=[];dele=set();md=''
    for l in f:
        s=l.split()
        if not s or l[0]=='#':continue
        if s[0] in('x_scale','y_scale','z_scale'):sc[s[0][0]]=(int(s[1]),int(s[2]),float(s[3]))
        elif s[0]=='verts':md='v'
        elif s[0]=='delete_verts':md='d'
        elif md=='v' and s[0].isdigit():R.append([float(x) for x in s])
        elif md=='d':
            t=l.split();i=0
            while i<len(t):
                if i+1<len(t) and t[i+1]=='-':dele|=set(range(int(t[i]),int(t[i+2])+1));i+=3
                else:dele.add(int(t[i]));i+=1
    k=np.array([abs(P0[sc[a][0]][i]-P0[sc[a][1]][i])/sc[a][2] if a in sc else S for i,a in enumerate('xyz')])
    P=[];Q=[]
    for r in R:
        if len(r)==1:P.append(P0[int(r[0])]);Q.append(WM[int(r[0])]);continue
        i=[int(x) for x in r[:3]];b=np.array(r[3:6]);P.append(b@P0[i]+np.array(r[6:9] if len(r)>8 else [0,0,0])*k);Q.append(b@WM[i])
    _,T2,G2=obj(p+'.obj');Q=np.clip(np.array(Q),0,None);return np.array(P),Q/Q.sum(1,keepdims=True),[f for v in G2.values() for f in v],T2,dele
# buty
sP,sW,sF,sT,sd=clo('cc/shoes05')
# spodenki z pomocniczej siatki
tf=G['helper-tights'];N0=np.zeros_like(P0)
A=np.array([[c[0] for c in f] for f in tf]);x=np.cross(P0[A[:,2]]-P0[A[:,0]],P0[A[:,3]]-P0[A[:,1]]);[np.add.at(N0,A[:,i],x) for i in range(4)];N0/=np.maximum(np.linalg.norm(N0,axis=1,keepdims=True),1e-9)
top,bot=9.5,-25
arm=WM[:,[i for i,b in enumerate(bones) if b[:2] in('u1','u2','f1','f2','ha','cl') or b[0]=='g']].sum(1)
c=P0[A].mean(1);sel=(c[:,1]<top)&(c[:,1]>bot)&(arm[A].max(1)<.05);SF=[tf[i] for i in np.where(sel)[0]]
off=np.interp(P0[:,1],[bot,-10,0,top-2,top],[1.7,1.1,.8,.65,.6])[:,None];CP=P0+N0*off

ed={}
for q in A[sel]:
    for i in range(4):
        k=tuple(sorted((q[i],q[(i+1)%4])));ed[k]=ed.get(k,0)+1
for k,c_ in ed.items():
    if c_==1:
        for i in k: CP[i,1]=top if CP[i,1]>top-9 else bot
used=np.unique(A[sel]);re=-np.ones(len(P0),int);re[used]=np.arange(len(used));SF=[[(re[a],b) for a,b in f] for f in SF]
pP,pW,pF,pT=cc(CP[used],WM[used],SF,T)
AA=np.array([[c[0] for c in f] for f in pF]);w2=smooth(pW,AA,4);keep=pP.copy();ps=smooth(pP,AA,3)*.6+keep*.4;ed=(keep[:,1]>top-1.2)|(keep[:,1]<bot+1.2);pP=np.where(ed[:,None],keep,ps);pW=w2/w2.sum(1,keepdims=True)
pN=vn(pP,pF);yy=pP[:,1];ang=np.arctan2(pP[:,0]-np.sign(pP[:,0])*10,pP[:,2]);pP=pP+pN*(np.sin(ang*7+yy*.25)*.28*np.interp(yy,[bot,-5,5],[1,.5,0]))[:,None]
# cialo
hid=np.zeros(len(P0),bool);hid[[i for i in sd if i<len(P0)]]=1
Q=P0;inS=(Q[:,1]<top-3)&(Q[:,1]>bot+4)&(arm<.05)
BF=[f for f in G['body'] if len(f)==4 and not all(hid[c[0]] or inS[c[0]] for c in f)]
used=np.unique([c[0] for f in BF for c in f]);re=-np.ones(len(P0),int);re[used]=np.arange(len(used));BF=[[(re[a],b) for a,b in f] for f in BF]
bP,bW,bF,bT=cc(P0[used],WM[used],BF,T)
AA=np.array([[c[0] for c in f] for f in bF])
ex=bW[:,[i for i,b in enumerate(bones) if b in('hd',) or b[0]=='g' or b[:2] in('ha','to','ft')]].sum(1);kk=np.clip(1-ex*1.6,0,1)[:,None]
w3=smooth(bW,AA,8);w3/=w3.sum(1,keepdims=True);bW=bW*(1-kk)+w3*kk
bs=smooth(bP,AA,4);d1=bP-bs;
bn0=vn(bP,bF);ar=bW[:,[i for i,b in enumerate(bones) if b[:2] in('u1','u2','f1','f2','ha','cl') or b[0]=='g']].sum(1)
tk=(ar<.3)*np.interp(bP[:,1],[bot,bot+3,top+.3,top+2.5],[0,.6,.6,0]);bP=bP-bn0*tk[:,None]
bN=vn(bP,bF);cav=np.zeros(len(bP))
for n_,k in((6,1.6),(30,.75)):cav+=np.clip(((smooth(bP,AA,n_)-bP)*bN).sum(1)*k,-.35,1)
cav=smooth(cav,AA,1);ao=np.clip(1-.75*np.clip(cav,-.12,.8),.25,1.0)
mu=muscles(bP,bW);hdm=bW[:,[bi['hd'],bi['nk']]].sum(1)>.6;mu[0][hdm]=255;mu[1][hdm]=0
emit('body',bP,bW,bF,bT,(mu[0],smooth(mu[1],AA,1)),ao)
pm=muscles(pP,pW);pm=(pm[0],smooth(pm[1],np.array([[c[0] for c in f] for f in pF]),4));emit('shorts',pP,pW,pF,np.clip(pP[:,[0,1]]*.0,0,1) if 0 else pT,pm,np.clip(1-smooth(np.clip(((smooth(pP,AA_:=np.array([[c[0] for c in f] for f in pF]),8)-pP)*pN).sum(1),-.1,.6),AA_,1),.4,1))
emit('shoes',sP,sW,sF,sT)
for n_ in('short02',):
    a=clo('cc/'+n_);emit(n_,*a[:4])
a=clo('cc/eyebrow001');emit('brow',*a[:4])
import shutil
a=clo('makehuman/makehuman/data/eyes/low-poly/low-poly');emit('eyes',*a[:4])
info.update(bones=bones,rest=[[round(float(x),5) for x in M.T.ravel()] for M in rest],parts=out,mus=MU)
O_='/home/user/trening/';open(O_+'model.js','w').write('window.MODEL='+json.dumps(info,separators=(',',':'))+';\nwindow.MODEL.bin="'+base64.b64encode(blob).decode()+'";\n')
im=Image.open('cc/young_caucasian_male.jpg').convert('RGB');im=ImageEnhance.Color(im).enhance(.92);im.resize((1536,1536),Image.LANCZOS).save(O_+'skin.jpg',quality=84)
def tex(p,n,sz,f):
    i=Image.open(p).convert('RGBA');q=np.array(i).astype(float);q=f(q);i=Image.fromarray(np.clip(q,0,255).astype('uint8')).resize((sz,sz),Image.LANCZOS);i.save(O_+n)
def dk(q):
    g=q[...,:3].mean(-1,keepdims=True);q[...,:3]=np.clip((g-20)*.8,8,255)*np.array([.62,.46,.36]);q[-40:,:,3]=0;q[...,:3]=np.where(q[...,3:]<200,np.array([22,16,13.]),q[...,:3]);return q
tex('cc/short02_diffuse.webp','hair.png',768,dk);tex('cc/eyebrow001.webp','brow.png',384,lambda q:q)
def sh(q):
    g=q[...,:3].mean(-1,keepdims=True);q[...,:3]=np.where(g>95,g*.95+8,g*.75+12);q[...,3]=255;return q
i=Image.open('cc/shoes05_diffuse.webp').convert('RGBA');Image.fromarray(np.clip(sh(np.array(i).astype(float)),0,255).astype('uint8')).convert('RGB').resize((768,768)).save(O_+'shoe.jpg',quality=82)
Image.open('makehuman/makehuman/data/eyes/materials/brown_eye.png').convert('RGB').resize((256,256),Image.LANCZOS).save(O_+'eye.jpg',quality=88)
os.system('ls -la '+O_)
