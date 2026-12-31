# rough guide track: every line voiced once, to get true timings. usage: guide.py <part> <parts>
import re,sys,json,os,hashlib,numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
part,parts=int(sys.argv[1]),int(sys.argv[2]); k=Kokoro('kokoro.onnx','voices.bin'); os.makedirs('lines',exist_ok=True)
V={'N':('am_michael','en-us',.88),'ASTA':('bf_emma','en-gb',.92),'CORA':('af_sarah','en-us',.92),'AUD':('bf_isabella','en-gb',1.0),'DELIA':('af_heart','en-us',.92),'MARCUS':('bm_george','en-gb',.9),'HALE':('bm_lewis','en-gb',.88),'GILES':('bm_fable','en-gb',.95),'SIV':('af_kore','en-us',.9),'EFFIE':('af_bella','en-us',.95)}
L=[m.groups() for l in open(sys.argv[3]) if (m:=re.match(r'([A-Z]+)( \(thought\))?: (.*)',l.strip())) and m[1] in V]
for i,(w,t,x) in enumerate(L):
    if i%parts!=part: continue
    v,l,s=V[w]; f='lines/%03d.wav'%i; tag=hashlib.md5(f'{v}{s}{x}'.encode()).hexdigest()
    if os.path.exists(f) and os.path.exists(f+'.'+tag): continue
    a,sr=k.create(x,voice=v,speed=s,lang=l); sf.write(f,a,sr); open(f+'.'+tag,'w').close()
print('part',part,'done')
