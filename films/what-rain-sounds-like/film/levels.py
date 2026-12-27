"""levels.py film.wav: what can be measured of the mix without ears"""
import sys,wave,numpy as np,json,subprocess
w=wave.open(sys.argv[1]);a=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768;sr=w.getframerate();m=a.mean(1)
T=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import {T,LINES,NOTE,BLINK,END} from './film/script.js';console.log(JSON.stringify({T,LINES,NOTE,BLINK,END}))"]))
db=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); seg=lambda s,e:m[int(s*sr):int(e*sr)]
def hp(x,lo,hi):
    F=np.fft.rfft(x);f=np.fft.rfftfreq(len(x),1/sr);F[(f<lo)|(f>hi)]=0;return np.fft.irfft(F,len(x))
for who,lo,hi in(('ghost',560,2600),('angel',180,300)):
    on=[];off=[]
    for L in T['LINES']:
        if L['who']!=who: continue
        if L['b']-L['typed']<.3:continue
        x=hp(seg(L['a'],L['typed']+.1),lo,hi);y=hp(seg(L['typed']+.25,L['b']),lo,hi);on.append(np.percentile(np.abs(x),97));off.append(np.percentile(np.abs(y),97))
    print(who,'blip peaks over the hold after them, dB:',np.round(20*np.log10(np.array(on)/np.array(off)),1))
N=T['NOTE'];t=T['T'];print('dBFS rms: closed eye %.1f | open %.1f | note alone %.1f | blink dark %.1f | before the break %.1f | the breath %.1f | rain full %.1f | black %.1f'%(db(seg(.1,.4)),db(seg(3,4.6)),db(seg(N['on']+.2,N['on']+1.2)),db(seg(T['BLINK']+.28,T['BLINK']+.5)),db(seg(N['off']-1,N['off'])),db(seg(N['off']+.46,N['off']+.68)),db(seg(t['smell']['a']+1.8,t['black']['a'])),db(seg(t['black']['a']+.2,T['END']-.6))))
print('peak',np.abs(a).max().round(3),'dc',a.mean(0).round(5),'last sample',a[-1])
