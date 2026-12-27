# how far each spoken line stands above everything else in the mix, 300-4000 Hz: python3 film/voicemix.py out/film.wav
import json,subprocess,sys,numpy as np
SR=44100;D=__file__.rsplit('/',1)[0]
def wav(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'<f4').astype(float)
def band(x):F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/SR);F[(f<300)|(f>4000)]=0;return np.fft.irfft(F,len(x))
T=json.loads(subprocess.run(['node','--input-type=module','-e',f"import {{T,VOICES}} from '{D}/script.js';console.log(JSON.stringify(Object.keys(VOICES).map(k=>[k,T[k].a])))"],capture_output=True,text=True).stdout)
m=wav(sys.argv[1]);r=lambda x:np.sqrt((x*x).mean())+1e-9;low=[]
for k,a in sorted(T,key=lambda v:v[1]):
    v=band(wav(f'{D}/voices/{k}.wav'));i=int(a*SR);x=band(m[i:i+len(v)]);v=v[:len(x)];g=(x@v)/(v@v);d=20*np.log10(r(v*g)/r(x-v*g));low.append((round(d,1),k))
print('voice over the rest, dB:',' '.join(f'{k} {d}' for d,k in low));print('lowest:',sorted(low)[:4])
