"""Nagrania lektorów: python3 tools/glosy.py <katalog z modelami vits-piper-pl_PL-*-medium> [lektor]
Modele: github.com/k2-fsa/sherpa-onnx, wydanie tts-models. Wymaga: pip install piper-tts, ffmpeg, node.
Wynik: glosy/<lektor>.bin (sklejone MP3) i glosy/<lektor>.json {klucz:[początek,długość]}."""
import sys,json,re,subprocess,os,numpy as np
from piper import PiperVoice,SynthesisConfig
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));D=sys.argv[1]
GL={'kuba':('mc_speech',1.1,1.04),'ola':('gosia',1.03,1.0),'adam':('darkman',.95,.95)}  # model, tempo, wysokość
WYM=[('Face pull','Fejs pul'),('Hollow body','Holou bady'),('L-sit','El sit'),('Superman','Superman'),('Savasana','Siawasana')]
K=json.loads(subprocess.check_output(['node',R+'/tools/kwestie.js']))
key=lambda t:re.sub(r'\s+',' ',re.sub(r'[.,!?:;„”]+',' ',t.lower())).strip()
os.makedirs(R+'/glosy',exist_ok=True)
for who in sys.argv[2:] or GL:
    m,sp,pi=GL[who];d=f'{D}/vits-piper-pl_PL-{m}-medium'
    t=PiperVoice.load(f'{d}/pl_PL-{m}-medium.onnx');sr=t.config.sample_rate;cf=SynthesisConfig(length_scale=pi/sp,noise_scale=.6,noise_w_scale=.75)
    def one(x):
        s=x
        for a,b in WYM:s=s.replace(a,b)
        if not re.search(r'[.!?:]$',s):s+='.'
        w=np.concatenate([c.audio_float_array for c in t.synthesize(s.replace(':',','),cf)]).astype(np.float32)
        on=np.where(np.abs(w)>.012)[0];w=w[max(0,on[0]-int(.02*sr)):on[-1]+int(.07*sr)] if len(on) else w
        w=w/max(1e-6,np.abs(w).max())*.89;f=int(.008*sr);w[:f]*=np.linspace(0,1,f);w[-f*3:]*=np.linspace(1,0,f*3)
        # wysokość: zmiana częstotliwości próbkowania (tempo wyrównane wyżej)
        return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(int(sr*pi)),'-ac','1','-i','-','-ar','22050','-b:a','32k','-write_xing','0','-id3v2_version','0','-f','mp3','-'],input=w.tobytes(),stdout=subprocess.PIPE,check=True).stdout
    # gotowe nagrania zostają, dogrywane są tylko brakujące
    old={};p=f'{R}/glosy/{who}'
    if os.path.exists(p+'.json'):
        q=open(p+'.bin','rb').read();old={k:q[a:a+n] for k,(a,n) in json.load(open(p+'.json')).items()}
    B=[old.get(key(x)) or one(x) for x in K[who]]
    ix={};o=0
    for x,b in zip(K[who],B):ix[key(x)]=[o,len(b)];o+=len(b)
    open(f'{R}/glosy/{who}.bin','wb').write(b''.join(B));json.dump(ix,open(f'{R}/glosy/{who}.json','w'),ensure_ascii=False,separators=(',',':'))
    print(who,len(B),o//1024,'KB')
