import numpy as np,json,re,sys
KOB=len(sys.argv)>1 and sys.argv[1]=='k'   # python3 build.py [m|k] [katalog wyniku]
D='makehuman/makehuman/data/'
def obj(p):
    V=[];T=[];G={};g='x'
    for l in open(p):
        s=l.split()
        if not s: continue
        if s[0]=='v':V.append([float(x) for x in s[1:4]])
        elif s[0]=='vt':T.append([float(x) for x in s[1:3]])
        elif s[0]=='g':g=s[1] if len(s)>1 else 'x'
        elif s[0]=='f':G.setdefault(g,[]).append([[int(a) if a else 0 for a in (q.split('/')+['0'])[:2]] for q in s[1:]])
    return np.array(V),np.array(T),{k:[[(a-1,b-1) for a,b in f] for f in v] for k,v in G.items()}
def tgt(V,name,w):
    for l in open(D+'targets/macrodetails/'+name+'.target'):
        if l[0]=='#' or not l.strip():continue
        s=l.split();V[int(s[0])]+=w*np.array([float(x) for x in s[1:4]])
V,T,G=obj(D+'3dobjs/base.obj')
if KOB:
    tgt(V,'caucasian-female-young',1)
    for m,w in(('average',.55),('max',.45)):
        tgt(V,f'universal-female-young-{m}muscle-averageweight',w)
        tgt(V,f'proportions/female-young-{m}muscle-averageweight-idealproportions',w*.6)
    for n,w in(('eyebrows/eyebrows-angle-up',.1),('eyes/l-eye-scale-incr',.05),('eyes/r-eye-scale-incr',.05),('mouth/mouth-lowerlip-volume-incr',.3),('mouth/mouth-upperlip-volume-incr',.2),('head/head-oval',.3),('nose/nose-scale-horiz-decr',.2),('expression/units/caucasian/eye-left-slit',.22),('expression/units/caucasian/eye-right-slit',.22),('expression/units/caucasian/mouth-corner-puller',.3)):tgt(V,'../'+n,w)
else:
    tgt(V,'caucasian-male-young',1)
    for m,w in(('average',-.1),('max',1.1)):
        tgt(V,f'universal-male-young-{m}muscle-averageweight',w)
        tgt(V,f'proportions/male-young-{m}muscle-averageweight-idealproportions',w*.6)
rig=json.load(open(D+'rigs/default.mhskel'));W=json.load(open(D+'rigs/default_weights.mhw'))['weights']
J=lambda n:V[rig['joints'][n]].mean(0)
H=lambda b:J(rig['bones'][b]['head']);E=lambda b:J(rig['bones'][b]['tail'])
