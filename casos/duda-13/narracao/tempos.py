# Monta tempos.json (frases, palavras, legenda) do alinhamento da voz. Uso: python tempos.py <voz.json> <duracao>
# roteiro.txt: uma frase por linha; | separa blocos de legenda; * = bloco amarelo; ! = bloco vermelho (palavrão)
import json,sys,os,re
A=os.path.dirname(os.path.abspath(__file__)); R=[l.strip() for l in open(A+'/roteiro.txt',encoding='utf-8') if l.strip()]
CENS={'porra':'p*rra','merda':'m*rda','caralho':'c*ralho'}; limpo=lambda s:re.sub(r'(?<!\S)[*!]+','',s)
def leg(p):
    s=limpo(p).strip().replace('...','…'); s=re.sub(r'(^|\s)"',r'\1“',s).replace('"','”')
    for k,v in CENS.items(): s=re.sub(k,v,s,flags=re.I)
    return s.upper()
J=json.load(open(sys.argv[1],encoding='utf-8')); al=J['alignment']; dur=float(sys.argv[2]); ws=[];cur=None
for c,a,b in zip(al['characters'],al['character_start_times_seconds'],al['character_end_times_seconds']):
    if not c.isspace():
        if cur is None: cur=[c,a,b]
        else:
            cur[0]+=c
            if re.match(r'\w',c): cur[2]=b
    elif cur: ws.append(cur); cur=None
if cur: ws.append(cur)
n=lambda s: re.sub(r'\W','',s).lower(); k=0; pal=[]; frases=[]; lg=[]
for i,l in enumerate(R):
    for w in limpo(l).replace('|',' ').split(): assert n(w)==n(ws[k][0]),(w,ws[k]); pal.append([w,ws[k][1],ws[k][2],i]); k+=1
assert k==len(ws); k=0
for i,l in enumerate(R):
    fr=[p for p in pal if p[3]==i]; frases.append({'a':round(fr[0][1],3),'b':round(fr[-1][2],3)})
    for bl in l.split('|'): m=len(bl.split()); g=pal[k:k+m]; k+=m; lg.append({'txt':leg(bl),'cor':2 if re.search(r'(?<!\S)!',bl) else 1 if '*' in bl else 0,'a':round(g[0][1],3),'b':round(g[-1][2],3)})
for i,x in enumerate(lg): x['f']=round(min(x['b']+0.6,lg[i+1]['a'] if i+1<len(lg) else dur),3)
letras=[[c.lower(),round(a,3),round(b,3)] for c,a,b in zip(al['characters'],al['character_start_times_seconds'],al['character_end_times_seconds']) if c.isalpha()]
json.dump({'letras':letras,'dur':dur,'frases':frases,'palavras':[[w,round(a,3),round(b,3),i] for w,a,b,i in pal],'legenda':lg},open(A+'/tempos.json','w',encoding='utf-8'),ensure_ascii=False,indent=0)
print('ok',dur,len(lg)); print('\n'.join(f"{i+1} {f['a']} {f['b']} {limpo(R[i]).replace('|',' ')}" for i,f in enumerate(frases))); print([x['txt'] for x in lg])
