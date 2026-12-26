from mh import *
import base64,os
KD=.6   # odsuniecie koka od gumki (cm)
from PIL import Image,ImageEnhance
from scipy.spatial import cKDTree
S=10.4 if KOB else 9.694037; nrm=lambda a:a/np.linalg.norm(a)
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
    K=np.array(list(keys));p=P[K[:,0]];w=Wm[K[:,0]]
    if KOB:w=np.maximum(w-np.sort(w,1)[:,-5:-4],0)   # ciagle obciecie do 4 kosci, bez skokow wag
    o=np.argsort(-w,1)[:,:4];ww=np.take_along_axis(w,o,1);ww/=ww.sum(1,keepdims=True)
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
# ---- wersja kobieca: krojenie topu (d>0 = material), scinanie siatki po izolinii, kok
def kroj(p):
    x,y,z=abs(p[:,0]),p[:,1],p[:,2]
    a=np.interp(y,[24,30,34,38,43,53],[32,23,18.2,15.4,13.3,12.3])-x
    n=(np.sqrt((x/6.8)**2+((y-55)/np.where(z>-1.5,10.3,8.6))**2)-1)*5
    return np.minimum(np.minimum(y-24.5,a),np.where(y>55,-1,n))
nrw=lambda a:a/np.maximum(np.linalg.norm(a,axis=1,keepdims=True),1e-9)
def tnij(P,Wm,F,UV,d):
    P,Wm,UV,d=list(P),list(Wm),list(UV),list(d);cp={};ct={};o=[]
    for f in F:
        s=[d[c[0]]>0 for c in f]
        if all(s):o.append(f);continue
        if not any(s):continue
        q=[]
        for i in range(len(f)):
            a,b=f[i],f[(i+1)%len(f)]
            if s[i]:q.append(a)
            if s[i]!=s[(i+1)%len(f)]:
                t=d[a[0]]/(d[a[0]]-d[b[0]]);k=tuple(sorted((a[0],b[0])));kt=tuple(sorted((a[1],b[1])))
                if k not in cp:cp[k]=len(P);P.append(P[a[0]]*(1-t)+P[b[0]]*t);Wm.append(Wm[a[0]]*(1-t)+Wm[b[0]]*t);d.append(0.)
                if kt not in ct:ct[kt]=len(UV);UV.append(UV[a[1]]*(1-t)+UV[b[1]]*t)
                q.append((cp[k],ct[kt]))
        o+=[[q[0],q[i],q[i+1]] for i in range(1,len(q)-1)]
    return np.array(P),np.array(Wm),o,np.array(UV),np.array(d)
def rozszerz(m,F,n,k):
    # identyfikator miesnia rozlany na sasiadow i wygladzona sila: miekki brzeg podswietlenia
    A=np.array([[c[0] for c in (f if len(f)==4 else f+[f[2]])] for f in F]);i_,st=m[0].copy(),m[1].copy();a=np.r_[A.ravel(),np.roll(A,-1,1).ravel()];b=np.r_[np.roll(A,-1,1).ravel(),A.ravel()]
    for _ in range(n):
        k_=(i_[a]==255)&(i_[b]!=255);j=i_.copy();j[a[k_]]=i_[b[k_]];i_=j
    return i_,smooth(st,A,k)
def kok(c,ax,R=2.5,r=2.15,na=56,nb_=18):
    ax=nrm(ax);u=np.array([1.,0,0]);w=np.cross(ax,u);P=[];T_=[];F=[]
    for i in range(na+1):
        a=2*np.pi*i/na
        for j in range(nb_+1):
            b=2*np.pi*j/nb_;q=r*(1+.10*np.sin(3*b+4*a)+.035*np.sin(9*b+7*a));cd=np.cos(a)*u+np.sin(a)*w
            P.append(c+cd*max(R+q*np.cos(b),.05)+ax*q*np.sin(b)*.85);v_=abs((i/na*4)%2-1);T_.append([.468+.044*abs(2*j/nb_-1),.13+.22*v_])
    for i in range(na):
        for j in range(nb_):
            k=[i*(nb_+1)+j,(i+1)*(nb_+1)+j,(i+1)*(nb_+1)+j+1,i*(nb_+1)+j+1];F.append([(a,a) for a in k])
    Q=np.zeros((len(P),nb));Q[:,bi['hd']]=1;return np.array(P),Q,F,np.array(T_)
def lacz(A,B):
    n,t=len(A[0]),len(A[3]);return np.vstack([A[0],B[0]]),np.vstack([A[1],B[1]]),A[2]+[[(a+n,b+t) for a,b in f] for f in B[2]],np.vstack([A[3],B[3]])
# cialo
hid=np.zeros(len(P0),bool);hid[[i for i in sd if i<len(P0)]]=1
Q=P0;inS=(Q[:,1]<top-3)&(Q[:,1]>bot+4)&(arm<.05)
BF=[f for f in G['body'] if len(f)==4 and not all(hid[c[0]] or (inS[c[0]] and not KOB) for c in f)]
used=np.unique([c[0] for f in BF for c in f]);re=-np.ones(len(P0),int);re[used]=np.arange(len(used));BF=[[(re[a],b) for a,b in f] for f in BF]
bP,bW,bF,bT=cc(P0[used],WM[used],BF,T)
AA=np.array([[c[0] for c in f] for f in bF])
ex=bW[:,[i for i,b in enumerate(bones) if b in('hd',) or b[0]=='g' or b[:2] in('ha','to','ft')]].sum(1);kk=np.clip(1-ex*1.6,0,1)[:,None]
w3=smooth(bW,AA,8);w3/=w3.sum(1,keepdims=True);bW=bW*(1-kk)+w3*kk
bs=smooth(bP,AA,4);d1=bP-bs;
bn0=vn(bP,bF);ar=bW[:,[i for i,b in enumerate(bones) if b[:2] in('u1','u2','f1','f2','ha','cl') or b[0]=='g']].sum(1)
tk=(ar<.3)*np.interp(bP[:,1],[bot,bot+3,top+.3,top+2.5],[0,.6,.6,0])*(not KOB);bP=bP-bn0*tk[:,None]
if KOB:
    # top i szorty na siatce pomocniczej, ciete gladka krzywa; wagi z ciala, wiec material nie przesuwa sie wzgledem skory
    B0=bs+d1;KT=cKDTree(np.hstack([B0,bn0*4]));ta=np.array([[c[0] for c in f] for f in tf]);cy=P0[ta].mean(1);am=arm[ta].max(1)
    ksz=lambda p:np.minimum(top-p[:,1],p[:,1]-bot)
    def szyj(ok,fd,o0,o1,wy):
        F=[tf[i] for i in np.where(ok)[0]];us=np.unique(ta[ok]);ri=-np.ones(len(P0),int);ri[us]=np.arange(len(us));F=[[(ri[a],b) for a,b in f] for f in F]
        P,Q,F,U=cc(P0[us],WM[us],F,T);A=np.array([[c[0] for c in f] for f in F]);N=vn(P,F);P_=P.copy()
        ds,ii=KT.query(np.hstack([P,N*4]),k=6);wi=1/(ds+.15)**2;wi/=wi.sum(1,keepdims=True);Q=smooth((bW[ii]*wi[...,None]).sum(1),A,2);Q/=Q.sum(1,keepdims=True)
        g_=(np.clip((-P[:,2]-2)/3,0,1)*np.clip((P[:,1]+8)/4,0,1))[:,None];s3=smooth(P,A,3);d=fd(P);P=P*.4+(s3 if wy==3 else s3+(smooth(P,A,wy)-s3)*g_)*.6+N*np.interp(d,[0,1.3,4],[o0,o1*.8,o1])[:,None]
        bp=(B0[ii]*wi[...,None]).sum(1);bn=(bn0[ii]*wi[...,None]).sum(1);bn/=np.linalg.norm(bn,axis=1,keepdims=True);hh=((P-bp)*bn).sum(1)
        P=P+bn*(np.interp(d,[0,2.5],[1,0])*(o0-hh)+np.interp(d,[0,2.5],[0,1])*np.clip(o1*.7-hh,0,1.5)*np.clip((bn*N).sum(1)*2-.6,0,1))[:,None]
        sx=np.where(abs(P_[:,0])<.02,0,np.sign(P_[:,0]));P[:,0]=sx*np.maximum(P[:,0]*sx,np.minimum(abs(P_[:,0]),.12))   # polowki nie przechodza przez srodek
        fn=lambda X:np.cross(X[A[:,2]]-X[A[:,0]],X[A[:,3]]-X[A[:,1]])
        for _ in range(12):
            zl=(nrw(fn(P))*nrw(fn(P_))).sum(1)<.35;print('odwrocone',zl.sum())
            if not zl.any():break
            vz=np.unique(A[zl]);P[vz]=.5*P[vz]+.5*smooth(P,A,1)[vz];P[vz]=.7*P[vz]+.3*(P_+N*o0)[vz]
        return tnij(P,Q,F,U,fd(P))
    tP,tW,tF,tT,td_=szyj((cy[:,1]>18)&(cy[:,1]<60)&(abs(cy[:,0])<26),kroj,.2,.6,3)
    pP,pW,pF,pT,pd_=szyj((cy[:,1]>bot-6)&(cy[:,1]<top+10)&(am<.05),ksz,.28,.8,14)
    bd_=kroj(bP);bar_=bW[:,[i for i,b in enumerate(bones) if b[:2] in('u1','u2')]].sum(1);bk_=np.where(ar<.05,ksz(bP),-9)
    bP=bP-bn0*np.maximum(np.interp(bd_,[-.1,1,3],[0,.35,.8])*(bar_<.6),np.interp(bk_,[0,1,3],[0,.45,1.1]))[:,None]
    BA=[f for f in bF if not all(bd_[c[0]]>2.2 for c in f) and not all(bk_[c[0]]>2.2 for c in f)]
bN=vn(bP,bF);cav=np.zeros(len(bP))
for n_,k in((6,1.6),(30,.75)):cav+=np.clip(((smooth(bP,AA,n_)-bP)*bN).sum(1)*k,-.35,1)
cav=smooth(cav,AA,1);ao=np.clip(1-.75*np.clip(cav,-.12,.8),.25,1.0)
mu=muscles(bP,bW);hdm=bW[:,[bi['hd'],bi['nk']]].sum(1)>.6;mu[0][hdm]=255;mu[1][hdm]=0
emit('body',bP,bW,BA if KOB else bF,bT,rozszerz(mu,bF,3,3) if KOB else (mu[0],smooth(mu[1],AA,1)),ao)
if KOB:
    def ubr(n,P,Q,F,U,d):
        m=muscles(P,Q);F4=[f if len(f)==4 else f+[f[2]] for f in F];A=np.array([[c[0] for c in f] for f in F4]);N=vn(P,F4)
        ao_=np.clip(1-smooth(np.clip(((smooth(P,A,8)-P)*N).sum(1),-.1,.6),A,1),.45,1)*np.interp(d,[0,.75,.95],[.35,.35,1]);emit(n,P,Q,F,U,rozszerz(m,F,4,4),ao_)
    ubr('shorts',pP,pW,pF,pT,pd_);ubr('top',tP,tW,tF,tT,td_)
else:
    pm=muscles(pP,pW);pm=(pm[0],smooth(pm[1],np.array([[c[0] for c in f] for f in pF]),4));emit('shorts',pP,pW,pF,np.clip(pP[:,[0,1]]*.0,0,1) if 0 else pT,pm,np.clip(1-smooth(np.clip(((smooth(pP,AA_:=np.array([[c[0] for c in f] for f in pF]),8)-pP)*pN).sum(1),-.1,.6),AA_,1),.4,1))
emit('shoes',sP,sW,sF,sT)
HAIR=os.path.abspath('portrety/w/data/wardrobe/hair/ponytail01')+'/ponytail01'
if KOB:
    # czepiec CC0 z ponytail01 bez kucyka + wlasny kok
    hP,hW,hF,hT,_=clo(HAIR);n=len(hP);p=np.arange(n)
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    ea=np.array([[f[i%len(f)][0],f[(i+1)%len(f)][0]] for f in hF for i in range(4)]);_,lb=connected_components(coo_matrix((np.ones(len(ea)),(ea[:,0],ea[:,1])),shape=(n,n)))
    front=np.array([hP[lb==l][:,2].max() for l in range(lb.max()+1)]);hd_=h('head');big=np.bincount(lb).argmax();q=hP[lb==big];kc=q[q[:,1]>q[:,1].max()-2.5].mean(0);kc[0]=0
    print('kok',kc,'glowa',hd_,'czubek',P0[:13380,1].max())
    keep_=front>hd_[2]-1;hF=[f for f in hF if keep_[lb[f[0][0]]]];ax_=np.array([0,.62,-.78])
    cap=(hP,hW,hF,hT);emit('hair',*lacz(cap,kok(kc+nrm(ax_)*KD,ax_)))
for n_ in() if KOB else('short02',):
    a=clo('cc/'+n_);emit(n_,*a[:4])
a=clo('cc/eyebrow001')
if KOB:
    # rzesy: wlasne paski miedzy krawedzia powieki a pomocniczymi punktami siatki bazowej (CC0)
    a=(*a[:3],a[3]*[.5,1])
    for ro,ti,lw,v0 in(([14763,14762,14761,14760,14743,14742,14744,14745,14746,14747,14748],[14805,14807,14806,14809,14816,14817,14815,14814,14813,14812,14811,14810],.8,.5),([14759,14758,14757,14756,14755,14754,14753,14752,14751],[14833,14834,14835,14836,14837,14838,14839,14840,14841],.5,0)):
        for sd in(1,-1):
            at=lambda ii:np.array([np.interp(np.linspace(0,1,16),np.linspace(0,1,len(ii)),P0[ii][:,k]) for k in range(3)]).T*[sd,1,1]
            A_,B_=at(ro),at(ti);B_=A_+(B_-A_)*lw;pp=np.vstack([A_,B_]);u_=np.linspace(.51,.99,16);t_=np.vstack([np.c_[u_,np.full(16,v0+.02)],np.c_[u_,np.full(16,v0+.48)]])
            w_=np.zeros((32,nb));w_[:,bi['hd']]=1;a=lacz(a,(pp,w_,[[(q,q) for q in(i,i+1,i+17,i+16)] for i in range(15)],t_))
emit('brow',*a[:4])
MN='MODEL_K' if KOB else 'MODEL'
a=clo('makehuman/makehuman/data/eyes/low-poly/low-poly');emit('eyes',*a[:4])
info.update(bones=bones,rest=[[round(float(x),5) for x in M.T.ravel()] for M in rest],parts=out,mus=MU)
O_=os.path.join(sys.argv[2] if len(sys.argv)>2 else '/home/user/trening/'+('kobieta' if KOB else ''),'');os.makedirs(O_,exist_ok=True);open(O_+'model.js','w').write('window.'+MN+'='+json.dumps(info,separators=(',',':'))+';\nwindow.'+MN+'.bin="'+base64.b64encode(blob).decode()+'";\n')
if KOB:
    im=Image.open('portrety/skins/young_caucasian_female.jpg').convert('RGB').resize((1536,1536),Image.LANCZOS)
    from PIL import ImageFilter,ImageDraw
    # pod topem i szortami gladka skora bez detali
    mk=Image.new('L',im.size,0);dr=ImageDraw.Draw(mk)
    for b in((.29,.265,.475,.335),(.345,.575,.42,.625),(.25,.635,.44,.835)):dr.rectangle([int(q*1536) for q in b],fill=255)
    sm_=np.asarray(im.resize((1536,1536)).crop((420,320,730,400)).resize((1,1),Image.BOX)).ravel();fl=Image.new('RGB',im.size,tuple(int(q) for q in sm_))
    im=Image.composite(fl,im,mk.filter(ImageFilter.GaussianBlur(9)));Image.fromarray(np.clip(np.asarray(ImageEnhance.Color(im).enhance(1.02))*np.array([.90,.86,.83]),0,255).astype('uint8')).save(O_+'skin.jpg',quality=84)
else:
    im=Image.open('cc/young_caucasian_male.jpg').convert('RGB');im=ImageEnhance.Color(im).enhance(.92);im.resize((1536,1536),Image.LANCZOS).save(O_+'skin.jpg',quality=84)
def tex(p,n,sz,f):
    i=Image.open(p).convert('RGBA');q=np.array(i).astype(float);q=f(q);i=Image.fromarray(np.clip(q,0,255).astype('uint8')).resize((sz,sz),Image.LANCZOS);i.save(O_+n)
def dk(q):
    g=q[...,:3].mean(-1,keepdims=True);q[...,:3]=np.clip((g-20)*.8,8,255)*np.array([.62,.46,.36]);q[-40:,:,3]=0;q[...,:3]=np.where(q[...,3:]<200,np.array([22,16,13.]),q[...,:3]);return q
def bk(q):
    yy_=np.arange(len(q))[:,None,None]/len(q);g=q[...,:3].mean(-1,keepdims=True);g=np.where((yy_>.5)&(abs(np.arange(q.shape[1])/q.shape[1]-.49)[None,:,None]<.04),g*.55,g);g=(g-60)*.75+58
    q[...,:3]=np.clip(g,14,200)*np.array([1.12,.80,.58]);q[:26,int(q.shape[1]*.8):,3]=0;q[...,:3]=np.where(q[...,3:]<120,np.array([44,30,21.]),q[...,:3]);return q
if KOB:
    tex(HAIR+'_diffuse.webp','hair.png',768,bk);b_=Image.new('RGBA',(768,384),(40,26,18,0))
    b_.paste(Image.open('cc/eyebrow001.webp').convert('RGBA').resize((384,384),Image.LANCZOS),(0,0))
    from PIL import ImageDraw;rg=np.random.default_rng(3);L_=Image.new('L',(1536,1536),0);dr=ImageDraw.Draw(L_)
    for y0,n_ in((768,75),(1536,34)):
        dr.rectangle([0,y0-40,1536,y0],fill=170 if y0==768 else 0)
        for x_ in np.linspace(20,1510,n_)+rg.normal(0,6,n_):
            l_=rg.uniform(470,690);dx=(x_/768-1)*60+rg.normal(0,22);t_=np.linspace(0,1,9);px=x_+dx*t_**1.6;py=y0-l_*t_;wd=9*(1-t_)+1.5
            dr.polygon([*zip(px-wd,py),*zip((px+wd)[::-1],py[::-1])],fill=235 if y0==768 else 70)
    L_=L_.resize((384,384),Image.LANCZOS);k_=Image.new('RGBA',(384,384),(22,14,11,0));k_.putalpha(L_);b_.paste(k_,(384,0))
    b_.save(O_+'brow.png',optimize=True)
else:tex('cc/short02_diffuse.webp','hair.png',768,dk);tex('cc/eyebrow001.webp','brow.png',384,lambda q:q)
def sh(q):
    g=q[...,:3].mean(-1,keepdims=True);q[...,:3]=np.where(g>95,g*.95+8,g*.75+12);q[...,3]=255;return q
if not KOB:i=Image.open('cc/shoes05_diffuse.webp').convert('RGBA');Image.fromarray(np.clip(sh(np.array(i).astype(float)),0,255).astype('uint8')).convert('RGB').resize((768,768)).save(O_+'shoe.jpg',quality=82)
ey=Image.open('makehuman/makehuman/data/eyes/materials/brown_eye.png').convert('RGB').resize((256,256),Image.LANCZOS)
if KOB:ey=Image.fromarray(np.clip(np.asarray(ImageEnhance.Color(ey).enhance(.55))*np.array([.95,1.02,.95])*1.05,0,255).astype('uint8'))
ey.save(O_+'eye.jpg',quality=88)
os.system('ls -la '+O_)
