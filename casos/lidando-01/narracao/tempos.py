# Monta tempos.json (frases, palavras, legenda). Uso: python tempos.py falso | python tempos.py <alinhamento.json da voz> <duracao>
import json,sys,os,re
A=os.path.dirname(os.path.abspath(__file__))
R=[l.strip() for l in open(A+'/roteiro.txt',encoding='utf-8') if l.strip()]
CENS={'merda':'m*rda','porra':'p*rra','caralho':'car*lho'}
T_REF=[0.1,2.55,4.9,6.3,7.7,9.7,11.05,12.2,14.2,16.95,18.9,20.3,23.1,24.65,26.6,28.35,30.2,31.35,33.95,36.2,37.55,39,40.65,42.25,44.6,49.25,51.55,53.15,57.2,60.5,61.3,62.45,65.9,68.05,70.5]
def leg(p): 
    s=re.sub(r'[.,:"“”]','',p); 
    for k,v in CENS.items(): s=re.sub(k,v,s,flags=re.I)
    return s.upper()
frases=[];pal=[]
if sys.argv[1]=='falso':
    dur=70.5
    for i,l in enumerate(R):
        ws=l.replace('|',' ').split(); a,b=T_REF[i],T_REF[i+1]-0.25; n=sum(len(w)+1 for w in ws); t=a
        for w in ws: d=(b-a)*(len(w)+1)/n; pal.append([w,t,t+d,i]); t+=d
else:
    J=json.load(open(sys.argv[1],encoding='utf-8')); al=J['alignment']; ch=al['characters']; ini=al['character_start_times_seconds']; fim=al['character_end_times_seconds']; dur=float(sys.argv[2])
    ws=[];cur=None;tag=False
    for c,a,b in zip(ch,ini,fim):
        if c=='[': tag=True
        if not tag and not c.isspace():
            if cur is None: cur=[c,a,b]
            else: cur[0]+=c; cur[2]=b
        elif cur: ws.append(cur); cur=None
        if c==']': tag=False
    if cur: ws.append(cur)
    ws=[w for w in ws if re.search(r'\w',w[0])]
    n=lambda s: re.sub(r'\W','',s).lower(); k=0
    for i,l in enumerate(R):
        for w in l.replace('|',' ').split():
            assert n(w)==n(ws[k][0]),(w,ws[k]); pal.append([w,ws[k][1],ws[k][2],i]); k+=1
    assert k==len(ws)
lg=[];k=0
for i,l in enumerate(R):
    fr=[p for p in pal if p[3]==i]; frases.append({'a':round(fr[0][1],3),'b':round(fr[-1][2],3)})
    for bl in l.split('|'):
        m=len(bl.split()); g=pal[k:k+m]; k+=m; lg.append({'txt':leg(bl),'a':round(g[0][1],3),'b':round(g[-1][2],3)})
for i,x in enumerate(lg): x['f']=round(min(x['b']+0.45,lg[i+1]['a'] if i+1<len(lg) else dur),3)
json.dump({'dur':dur,'frases':frases,'palavras':[[w,round(a,3),round(b,3),i] for w,a,b,i in pal],'legenda':lg},open(A+'/tempos.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('ok',dur,len(lg))
