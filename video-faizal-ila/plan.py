# Potong VO ikut babak + bina garis masa. python3 plan.py <workdir>
import json,sys,subprocess
S=sys.argv[1]
cuts=[(0,3.8),(3.95,10.7),(10.95,20.5),(20.6,27.6),(27.7,34.4),(34.7,41.3),(41.45,49.5),(49.6,61.5),(61.98,65.85),(65.95,72.56)]
T=0;sc=[];vo=[];ev=[]
for i,(a,b) in enumerate(cuts):
    if i==9:                       # selingan imbas kembali (muzik sahaja)
        sc.append(dict(id='recap',t=round(T,2),d=5.6)); ev+= [dict(t=round(T+k*1.4+.05,2),kind='paper') for k in range(4)]; T+=5.6
    off=1.8 if i==0 else (.7 if i==9 else .5); d=off+(b-a)+(3.4 if i==9 else 1.3 if i==8 else .6)
    f=f'{S}/v{i}.wav'; L=b-a
    subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-t',str(L),'-i','vo.mp3','-af',f'afade=t=in:d=0.03,afade=t=out:st={L-.05:.3f}:d=0.05',f],check=True)
    sid='end' if i==9 else f's{i+1}'; vo.append(f'{f}:{T+off:.2f}')
    sc.append(dict(id=sid,t=round(T,2),d=round(d,2)))
    if i and i<9: ev.append(dict(t=round(T,2),kind='paper'))
    if i<9:
        for l in json.load(open(f'{S}/L/{sid}.json')):
            if 'pop' in l: ev.append(dict(t=round(T+l['pop'],2),kind='pop'))
            if 'grow' in l and not l.get('slow'): ev.append(dict(t=round(T+l['grow'],2),kind='pop'))
    if i==9: ev.append(dict(t=round(T+.9,2),kind='chime'))
    T+=d
json.dump(ev,open(f'{S}/events.json','w')); json.dump(dict(dur=round(T,2),scenes=sc,ev=ev),open(f'{S}/timeline.json','w')); open(f'{S}/vo_args.txt','w').write(' '.join(vo)); print(round(T,2),sc)
