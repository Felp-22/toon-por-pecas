import json,subprocess,re,pathlib
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
s=44100
def db(x):return 20*np.log10(np.linalg.norm(x)/np.sqrt(len(x))+1e-12)
def ler(nome,vol,f='anull'):
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-i','saida/'+nome+'.mp3','-af',f,'-ar',str(s),'-ac','1','-f','f32le','-']),np.float32)
 return x*10**((vol-db(x))/20)
def somar(a,b,t):
 i=round(t*s);n=min(len(a)-i,len(b))
 a[i:i+n]+=b[:n]
voz=np.zeros(round(15.45*s))
# Ajustes independentes na pausa da única gravação.
v1=2.844/2.48
v2=(4.505-3.111)/1.38
somar(voz,ler('voz',-15.7,f'atrim=end=2.97,atempo={v1}'),0)
somar(voz,ler('voz',-15.7,f'atrim=start=2.97,atempo={v2}'),2.78-(3.111-2.97)/v2)
fx=voz*0
somar(fx,ler('teclas',-34),0)
somar(fx,ler('subida',-34),4.22)
somar(fx,ler('pulso',-35,'atempo=0.992'),5.3)
somar(fx,ler('motivo',-36.8),5.3)
somar(fx,ler('virada',-35),13.28)
def pico(x):return max(db(x[k:k+4410]) for k in range(0,len(x)-4409,1102))
r=db(voz[:int(4.16*s)])
fx*=10**(min(0,r-16.1-pico(fx))/20)
print('Voz média, fundo máximo em 100ms',r,pico(fx))
y=voz+fx
y[-4410:]*=np.linspace(1,0,4410)
print('pico',np.max(np.abs(y)))
write('saida/som.wav',s,np.where(np.abs(y)<.78,y,np.sign(y)*(.78+.17*np.tanh((np.abs(y)-.78)/.17))).astype(np.float32))
d=json.load(open('saida/alinhamento.json'))
words=[]
for m in re.finditer(r'\S+',''.join(d['characters'])):
 def t(k):return round(k/v1 if k<2.97 else 2.78+(k-3.111)/v2,3)
 words.append(dict(w=m.group(),a=t(d['character_start_times_seconds'][m.start()]),b=t(d['character_end_times_seconds'][m.end()-1])))
for p in Path('fichas').glob('t*.json'):
 j=json.loads(p.read_text(encoding='utf8'));a,b=j['referencia'].values()
 if a>=5.3:continue
 j['palavras']=[dict(w=v['w'],a=round(max(v['a']-a,0),3),b=round(min(v['b'],b)-a,3)) for v in words if v['a']<b and v['b']>a]
 p.write_text(json.dumps(j,ensure_ascii=False,indent=2),encoding='utf8')
Path('narracao/tempos.js').write_text('export const palavras='+json.dumps(words,ensure_ascii=False),encoding='utf8')
print(words)
