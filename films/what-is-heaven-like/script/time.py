"""time.py: how long the script runs, at the pace these two voices really spoke in the first film (characters a second), a breath between lines, and every silence written in the notes"""
import re,sys
CPS=15.5;GAP=.55;tot=0;sec=None;res=[];words={}
for l in open(sys.argv[1] if len(sys.argv)>1 else 'script/SCRIPT.md'):
    if l.startswith('## '):res.append([l[3:].strip(),0,0]);continue
    if not res:continue
    r=res[-1]
    for n in re.findall(r'\((?:chuckle\)\*|([\d.]+) s\))',l):r[1]+=float(n) if n else .9
    m=re.match(r'\*\*(GHOST|ANGEL):\*\* (.*)',l)
    if m:
        t=re.sub(r'\*\(.*?\)\*|\[\w\d\]','',m[2]);t=re.sub(r'\s+',' ',t).strip();stops=len(re.findall(r'[.?!;](?= )|\.\.\.',t));r[1]+=len(t)/CPS+stops*.22+GAP;r[2]+=len(t.split())
s=0
for n,d,w in res:print(f'{int(s//60)}:{s%60:04.1f}  {d:5.1f} s  {w:3d} words  {n}');s+=d
print(f'total {int(s//60)}:{s%60:02.0f}')
