import re,json,soundfile as sf
import os,sys
# usage: voice_timing.py [script.txt] [timing.json], run where the voiced lines/ folder is
P=os.path.dirname(os.path.abspath(__file__))+'/'; SC,TJ=(sys.argv[1:]+['script.txt','timing.json'])[:2] if len(sys.argv)>2 else ('script.txt','timing.json'); t=0; i=0; out=[]; sec=None
who={'N','ASTA','CORA','AUD','DELIA','MARCUS','HALE','GILES','SIV','EFFIE'}
for l in open(P+SC):
    l=l.strip()
    if l.startswith('## '): sec=l[3:]; t+=1.2 if out else 0; out.append({'section':sec,'t':round(t,2)}); continue
    m=re.match(r'([A-Z]+)( \(thought\))?: (.*)',l)
    if not m or not sec: continue
    if m[1]=='HOLD': t+=float(m[3]); continue
    if m[1] not in who: continue
    f=sf.info('lines/%03d.wav'%i); out.append({'i':i,'who':m[1],'thought':bool(m[2]),'t':round(t,2),'d':round(f.duration,2),'text':m[3]}); i+=1; t+=f.duration+.35
json.dump(out,open(P+TJ,'w'),ensure_ascii=False,indent=0)
w=sum(len(o['text'].split()) for o in out if 'text' in o); sp=sum(o['d'] for o in out if 'text' in o)
print('lines',i,'words',w,'speech',round(sp/60,2),'min',round(w/sp*60),'wpm total %d:%02d'%(t//60,t%60))
for o in out:
    if 'section' in o: print('%d:%02d'%(o['t']//60,o['t']%60),o['section'])
