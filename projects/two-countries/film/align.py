"""Finds every spoken word in every voiced line, offline, and so checks that the words are all there.
usage: align.py <folder of voiced lines> [script.txt]  -> words.json in that folder; needs pocketsphinx"""
import re,sys,os,json,subprocess,numpy as np
from multiprocessing import Pool
D=sys.argv[1]; S=sys.argv[2] if len(sys.argv)>2 and sys.argv[2].endswith('.txt') else 'script.txt'; H=os.path.dirname(os.path.abspath(__file__))+'/'
NAMES=dict(unluckiest='AH N L AH K IY AH S T',ostrel='AO S T R AH L',calder='K AA L D ER',aasen='AO S AH N',torvund='T AO R V AH N D',isdal='IH Z D AA L',ekholt='EH K HH OW L T',aud='AO D',brekke='B R EH K AH',granlund='G R AE N L AH N D',vesterby='V EH S T ER B IY',nesheim='N EH S HH AY M',siv='S IH V',sandvik='S AE N D V IH K',jens='Y EH N Z',nils='N IH L Z',birla='B ER L AH',pella='P EH L AH',elna='EH L N AH',ivar='AY V AA R',cora='K AO R AH',asta='AE S T AH',tove='T OW V',minna='M IH N AH',ragna='R AE G N AH',dorte='D AO R T AH',torvunds='T AO R V AH N D Z',merrick='M EH R IH K',fairburn='F EH R B ER N',fairburns='F EH R B ER N Z',conrad='K AA N R AE D',cyrus='S AY R AH S',hobbs='HH AA B Z',langley='L AE NG L IY',winnie='W IH N IY',prue='P R UW',harker='HH AA R K ER',jessop='JH EH S AH P',cartwell='K AA R T W EH L',effie='EH F IY',delia='D IY L Y AH',per='P ER',memorise='M EH M ER AY Z',plough='P L AW',ploughs='P L AW Z',ploughing='P L AW IH NG',neighbour='N EY B ER',neighbours='N EY B ER Z',galls='G AO L Z')
O='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(); TT='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def num(n):
    if n<20: return O[n]
    if n<100: return TT[n//10]+('' if n%10==0 else ' '+O[n%10])
    if n<1000: return O[n//100]+' hundred'+('' if n%100==0 else ' '+num(n%100))
    return num(n//1000)+' thousand'+('' if n%1000==0 else ' '+num(n%1000))
def words(x):
    x=x.lower().replace('’',"'").replace('2,055','2055').replace('1,874','1874'); x=re.sub(r'\d+',lambda m:num(int(m[0])),x); return re.sub(r"[^a-z' ]",' ',x.replace('-',' ')).split()
def go(a):
    from pocketsphinx import Decoder
    i,text=a; f=f'{D}/{i:03d}.wav'
    if not os.path.exists(f): return i,None,'missing'
    raw=subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ar','16000','-ac','1','-f','s16le','-'],capture_output=True).stdout
    d=Decoder(lm=None,loglevel='FATAL'); g=None; w=words(text)
    for q in set(w):
        if q in NAMES: 
            if d.lookup_word(q) is None: d.add_word(q,NAMES[q],True)
        elif q.endswith("'s") and q[:-2] in NAMES:
            if d.lookup_word(q) is None: d.add_word(q,NAMES[q[:-2]]+' Z',True)
        elif d.lookup_word(q) is None:
            b=d.lookup_word(re.sub(r"'(d|s|ve|ll|re)$",'',q)); 
            if b: d.add_word(q,b+' '+{'d':'D','s':'Z','ve':'V','ll':'L','re':'R'}[q.rsplit("'",1)[1]],True)
            else: return i,None,'no word '+q
    d.set_align_text(' '.join(w)); d.start_utt(); d.process_raw(raw,full_utt=True); d.end_utt()
    s=[(x.word,x.start_frame/100,x.end_frame/100+.01,x.ascore) for x in d.seg() or [] if x.word not in('<s>','</s>','<sil>','[NOISE]')] if d.hyp() else []
    if len(s)!=len(w): return i,None,f'aligned {len(s)} of {len(w)}'
    return i,[(re.sub(r'\(\d+\)','',a),b,c) for a,b,c,_ in s],None
if __name__=='__main__':
    L=[m[3] for l in open(H+S) if (m:=re.match(r'(N|ASTA|CORA|AUD|DELIA|MARCUS|HALE|GILES|SIV|EFFIE)( \(thought\))?: (.*)',l.strip()))]
    with Pool(4) as p: R=p.map(go,list(enumerate(L)),chunksize=2)
    json.dump({i:s for i,s,e in R if s},open(D+'/words.json','w'))
    for i,s,e in R:
        if e: print(i,e); continue
        n=sum(len(a) for a,_,_ in s); r=[(a,round(c-b,2)) for a,b,c in s if (c-b)<.04+.012*len(a) or (c-b)>.35+.12*len(a)]
        if len(r)>1: print(i,'odd lengths',r[:8])
    print(sum(1 for r in R if r[1]),'aligned')
