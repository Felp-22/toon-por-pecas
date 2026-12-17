import subprocess
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
s=44100
def db(x):return 20*np.log10(np.linalg.norm(x)/np.sqrt(len(x))+1e-12)
def ler(nome,vol,f='anull'):
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-loglevel','error','-threads','1','-i','saida/'+nome+'.mp3','-af',f,'-ar',str(s),'-ac','1','-f','f32le','-']),np.float32)
 return x*10**((vol-db(x))/20)
def somar(a,b,t):
 i=round(t*s);n=min(len(a)-i,len(b))
 a[i:i+n]+=b[:n]
voz=np.zeros(round(65.30*s))
# Ajustes independentes na pausa da única gravação.
v1=2.844/2.48
v2=(4.505-3.111)/1.38
somar(voz,ler('voz',-15.7,f'atrim=end=2.97,atempo={v1}'),0)
somar(voz,ler('voz',-15.7,f'atrim=start=2.97,atempo={v2}'),2.78-(3.111-2.97)/v2)
fx=voz*0
# Apenas recortes e tratamento das cinco gravações já feitas para a abertura.
def trecho(x,a,b,inicio=0,ganho=0,rampa=.015,cauda=.08):
 y=x[round(inicio*s):round(inicio*s)+round((b-a)*s)].copy()*10**(ganho/20)
 i=min(len(y),round(s*rampa))
 j=min(len(y),round(s*cauda))
 y[:i]*=np.linspace(0,1,i)
 y[-j:]*=np.linspace(1,0,j)
 somar(fx,y,a)
teclas=ler('teclas',-34)
subida=ler('subida',-35)
batida=ler('pulso',-34,'atempo=0.992')
virada=ler('virada',-36)
agudo=ler('motivo',-35)
grave=ler('pulso',-34,'asetrate=27000,aresample=44100')
baixo=ler('motivo',-35,'asetrate=33037,aresample=44100,atempo=1.334')
trecho(teclas,0,5.32)
for a,b in [(4.22,5.3),(34.417,35.3),(48.533,49.417)]:
 trecho(subida,a,b)
for k,(a,b) in enumerate([(5.3,12.367),(12.367,19.417),(19.417,26.483),(26.483,33.533),(35.3,42.367),(42.367,47.65),(49.417,56.483),(56.483,63.533)]):
 trecho(batida,a,b+.04,.007,0,.004,.045)
 trecho(baixo if k in (4,5) else agudo,a,b+.02,.115,-3 if k==1 else 0,.01,.15)
 if k in (2,3,6,7):trecho(baixo,a+.22,b,.115,-8,.07,.23)
for a in (13.28,26.49,44.99,57.8):trecho(virada,a,a+.55)
for a in (19.417,32.217,41.483,57.8,64.417):trecho(grave,a,a+.49,0,2,.004,.15)
for a in (33.533,47.65,63.533):
 trecho(baixo,a,a+.69,.11,0,.005,.29)
 trecho(teclas,a,a+1.767,.02,-1,.04,.43)
fx[-17640:]*=np.linspace(1,0,17640)
# Limite medido em todas as janelas móveis, inclusive entre duas batidas.
def maximo(x,n):
 soma=np.cumsum(np.r_[0.,x*x])
 return 10*np.log10(np.max(soma[n:]-soma[:-n])/n)
r=db(voz[:round(4.16*s)])
def pico(x):return 20*np.log10(np.max(np.abs(x)))
# Atenuar picos da percussão e acompanhar pausas dentro da fala.
from scipy.ndimage import maximum_filter1d,uniform_filter1d
env=np.sqrt(np.maximum(0,uniform_filter1d(fx**2,441)))
lim=10**((r-16.15)/20)
ganho=lim/np.maximum(maximum_filter1d(env,5300),lim/2.4)
fx*=uniform_filter1d(ganho,3000)
for a,b in [(0,2.48),(2.78,4.16)]:
 i,j=round(a*s),round(b*s)
 # Janela curta sobre os trechos falados, com atenuação antecipada.
 e=np.sqrt(np.maximum(0,uniform_filter1d(voz[i:j]**2,441)))
 import scipy.ndimage as nd
 ctrl=np.minimum(1,nd.minimum_filter1d(e,661)/10**(r/20))
 fx[i:j]*=uniform_filter1d(ctrl,220)
 for amostra in [fx[max(0,i-882):i],fx[j:j+882][::-1]]:
  amostra*=np.linspace(1,0,len(amostra))
fx*=10**(min(0,r-16.15-maximo(fx,441),pico(voz)-16.15-pico(fx))/20)
for a,b in [(0,2.48),(2.78,4.16)]:
 i,j=round(a*s),round(b*s)
 def energia(x):
  t=np.cumsum(np.r_[0.,x[i:j]**2])
  return t[441:]-t[:-441]
 v,f=energia(voz),energia(fx)
 ativos=v>441e-6
 margem=10*np.log10(np.min(v[ativos]/np.maximum(f[ativos],1e-16)))
 print('Menor margem com fala em 10 ms',margem)
 assert margem>=16
y=voz+fx
print('Voz média, fundo 10 ms, fundo 100 ms, picos voz e fundo, pico total')
print(*[round(x,3) for x in [r,maximo(fx,441),maximo(fx,4410),pico(voz),pico(fx),pico(y)]])
assert r-maximo(fx,441)>=16 and pico(voz)-pico(fx)>=16
write('saida/filme/som.wav',s,np.where(np.abs(y)<.78,y,np.sign(y)*(.78+.17*np.tanh((np.abs(y)-.78)/.17))).astype(np.float32))
