"""levels.py film.wav: what can be measured of the mix without ears"""
import sys,wave,numpy as np
w=wave.open(sys.argv[1]);a=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2)/32768;sr=w.getframerate();m=a.mean(1)
db=lambda s,e:round(20*np.log10(np.sqrt((m[int(s*sr):int(e*sr)]**2).mean())+1e-9),1)
for n,s,e in(('heaven alone',2.2,2.9),('book lands',4.7,4.9),('pages',14.3,15.8),('street, idling',21,23.2),('bus pulls off',26,27),('sun, before the wave',27.6,28),('the kid',28.75,29.6),('hold',30.2,31),('spirit still',31.8,32.6),('book shuts',36.35,36.55),('tail',37.7,38.1)):print(f'{n:22}{db(s,e)}')
print('peak',np.abs(a).max().round(3),'dc',a.mean(0).round(5),'last',a[-1])
