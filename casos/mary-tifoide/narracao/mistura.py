"""Voz acelerada 1,15 (take speed 1,15 + rubberband 1,15), trilha contínua e duas pontuações."""
import subprocess, json, re, sys
integral = "--integral" in sys.argv
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
from scipy.ndimage import uniform_filter1d,maximum_filter1d,minimum_filter1d
p=Path('saida/retomada')
s=44100
def ler(arquivo,eq='anull',canais=1):
 return np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-threads','1','-i',arquivo,'-af',eq,'-ac',str(canais),'-ar',str(s),'-f','f32le','-']),np.float32).astype(float)
def db(x):return 10*np.log10(np.mean(x*x)+1e-16)
def normalizar(x,n):return x*10**((n-db(x))/20)
def adicionar(x,y,t):
 a=round(t*s)
 x[a:a+len(y)]+=y
ajuste=json.loads(Path('saida/sinc/voz_ajustada.json').read_text(encoding='utf8'))
assert ajuste['modelo']=='eleven_v4' and ajuste['aceleracao']<=1.155
a=ajuste['alinhamento']
fala=''.join(a['characters'])
assert fala==' '.join(l.split('|')[-2] for l in Path('ROTEIRO_PT.md').read_text(encoding='utf8').splitlines() if '|Voz e texto|' in l).replace('1907,','1907')
w=[(m[0],a['character_start_times_seconds'][m.start()]) for m in re.finditer(r'\S+',fala)]
print('Palavras',w)
voz=np.zeros(round(15.45*s))
v=ler('saida/sinc/voz_ajustada.wav','highpass=f=65,equalizer=f=145:t=q:w=1:g=1.3,equalizer=f=340:t=q:w=1:g=-1.7,acompressor=threshold=0.12:ratio=2:attack=5:release=80')
adicionar(voz,normalizar(v,-16),0)
fundo=ler(p/'musica.mp3','equalizer=f=85:t=q:w=1:g=-2,equalizer=f=1600:t=q:w=1.1:g=3,acompressor=threshold=0.115:ratio=2.8:attack=8:release=110',2).reshape(-1,2)
# A primeira batida começa em 5,75 s no arquivo, com 0,45 s de folga inicial.
fundo=fundo[round(.45*s):round(.45*s)+len(voz)]
assert len(fundo)==len(voz)
t=np.arange(len(voz))/s
# Frases: do início ao fim de "febre." e de "Sua" ao fim medido da fala.
fim=ajuste['fim_da_fala']
ponto=fala.index('.')
frases=[(0,a['character_end_times_seconds'][ponto]+.03),(a['character_start_times_seconds'][fala.index('Sua')]-.03,fim+.02)]
print('Frases',frases)
base=db(voz[:round(fim*s)])
fundo=normalizar(fundo,base-11)
fundo*=(10**(np.interp(t,[0,2.5,4.3,4.75,5.22,5.30,13.18,13.27,13.76,14.12],[3,4,4,9,9,7,7,3,3,7])/20))[:,None]
fx=np.zeros_like(voz)
for nome,seg in [('subida',4.22),('virada',13.28)]:
 x=ler(Path('saida')/(nome+'.mp3'))
 adicionar(fx,normalizar(x,base-19),seg)
def env(x):return np.sqrt(np.maximum(0,uniform_filter1d(x*x,441)))
def controlar(x,cap):
 pico=maximum_filter1d(env(x),1600)
 x*=uniform_filter1d(np.minimum(1,cap/(pico+1e-10)),780)
controlar(fx,10**((base-16.4)/20))
# Durante a fala, a música abre espaço para as palavras. Os efeitos seguem também as sílabas fracas.
for inicio,final in frases:
 i,j=round(inicio*s),round(final*s)
 limite=minimum_filter1d(env(voz[i:j]),780)*10**(-16.4/20)
 controlar(fx[i:j],limite)
 fx[i:j]*=np.minimum(1,limite/(env(fx[i:j])+1e-8))
 for borda in [fx[max(0,i-880):i],fx[j:j+880][::-1]]:borda*=np.linspace(1,0,len(borda))
if integral:
 from arranjo import estender
 fundo,fx,voz=estender(fundo,fx,voz,base,s,ler,normalizar,controlar)
else:
 fundo[-6615:]*=np.linspace(1,0,6615)[:,None]
 fx[-6615:]*=np.linspace(1,0,6615)
print(f'Voz até {fim:.2f}, música durante e depois, efeitos máximos 10 ms',base,db(fundo[:7*s]),db(fundo[7*s:]),20*np.log10(env(fx).max()))
for i,j in [(round(x*s),round(y*s)) for x,y in frases]:
 vv=env(voz[i:j]);ff=env(fx[i:j])
 ativos=vv>.001
 margem=20*np.log10(np.min(vv[ativos]/(ff[ativos]+1e-12)))
 print('Margem dos efeitos em janelas de 10 ms',margem)
 assert margem>10
mix=(voz+fx)[:,None]+fundo
mix*=min(1,.9/np.max(abs(mix)))
print('Pico, média',np.max(abs(mix)),db(mix))
destino=Path('saida/integral') if integral else p
if integral:
 margem=base-20*np.log10(env(fx).max())
 print("Menor margem dos efeitos em relação à voz média, filme inteiro",margem)
 assert margem>=16
write(destino/'som.wav',s,mix.astype(np.float32))
