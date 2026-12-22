"""Mistura: voz, música da Mary reaproveitada e efeitos recortados de sons já gravados. Nada é sintetizado."""
import subprocess,json,wave,numpy as np
SR=48000;M='../mary-tifoide/saida/';N=20*SR
def le(f,af=None):
    c=['ffmpeg','-v','error','-i',f]+(['-af',af] if af else [])+['-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float).copy()
db=lambda v:10**(v/20)
def rms(x,j=2400):
    p=(x**2).mean(1);return np.sqrt(np.maximum(1e-12,np.convolve(p,np.ones(j)/j,'same')))
voz=le('saida/voz_ritmo.wav','highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1')[:N]
voz=np.vstack([voz,np.zeros((max(0,N-len(voz)),2))])
rv=rms(voz);ativa=rv>rv.max()*db(-24);nv=np.sqrt((voz[ativa]**2).mean());voz*=db(-17)/nv;nv=db(-17)
# música: a batida entra em 5,30 s; aqui ela cai no corte de 1917. Dois compassos repetidos no tempo certo.
mus=le(M+'retomada/musica.mp3');C=4*60/136;a=int((5.3+6*C)*SR);b=int((5.3+4*C)*SR);f=int(.012*SR);r=np.linspace(0,1,f)[:,None]
junta=mus[a:a+f]*(1-r)+mus[b:b+f]*r;m=np.vstack([mus[:a],junta,mus[b+f:]]);m=np.vstack([np.zeros((int(.15*SR),2)),m])[:N];m=np.vstack([m,np.zeros((N-len(m),2))])
p1=int(5.45*SR);
for s,alvo in((slice(0,p1),-29),(slice(p1,N),-28.5)):m[s]*=db(alvo)/np.sqrt((m[s]**2).mean())
env=np.convolve(rv>rv.max()*db(-26),np.ones(9600)/9600,'same')[:,None];m*=1+.35*(1-env)
def corta(x,i,d,fi=.002,fo=.02):
    y=x[int(i*SR):int((i+d)*SR)].copy();n=int(fi*SR);k=int(fo*SR);y[:n]*=np.linspace(0,1,n)[:,None];y[-k:]*=np.linspace(1,0,k)[:,None];return y
V=M+'virada.mp3';S=M+'subida.mp3'
estalo=corta(le(V,'highpass=f=1400,asetrate=44100*1.25,aresample=48000'),.0,.055)
batida=corta(le(V,'highpass=f=1800,asetrate=44100*1.7,aresample=48000'),.0,.04)
gota=corta(le(V,'asetrate=44100*1.5,aresample=48000,lowpass=f=900,highpass=f=180'),.50,.06,.004,.035)
sopro=le(S);pinc=corta(le(S,'highpass=f=2500,lowpass=f=7000'),.45,.42,.06,.12)
E=[('interruptor',estalo,1.30),('subida',sopro,3.50),('pincel no 3',pinc,9.45),('pincel no 4',pinc,10.05),('luz apaga',estalo,10.85),('pincel na tinta',gota,13.90),('pingo',gota,14.47),('pincel no 8',pinc,14.68),('dente 1',batida,19.12),('dente 2',batida,19.56)]
MARG=16.8;fx=np.zeros((N,2));rel=[]
for nome,x,t in E:
    pico=rms(np.vstack([np.zeros((2400,2)),x,np.zeros((2400,2))])).max();g=nv*db(-MARG)/pico;i=int(t*SR);y=(x*g)[:N-i];fx[i:i+len(y)]+=y
    d=slice(max(0,i-600),min(N,i+len(y)+1500));m[d]*=db(-4) if len(y)<9600 else 1
    rel.append((nome,t))
m[-int(.05*SR):]*=np.linspace(1,0,int(.05*SR))[:,None];voz[-int(.03*SR):]*=np.linspace(1,0,int(.03*SR))[:,None]
mix=voz+m+fx;w=wave.open('saida/mix_cru.wav','wb');w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);v=np.clip(mix,-1,1);w.writeframes((v*8388607).astype('<i4').view('u1').reshape(-1,4)[:,:3].tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i','saida/mix_cru.wav','-af','alimiter=limit=0.84:attack=3:release=60:level=false','-ar','48000','saida/som.wav'],check=True)
margens={}
for (nome,t),(n2,x,_) in zip(rel,E):
    i=int(t*SR);j=min(N,i+len(x));margens[nome]=round(20*np.log10(nv/rms(fx)[i:j].max()),1)
o=dict(voz_dbfs=round(20*np.log10(nv),1),musica_abaixo_da_voz=round(20*np.log10(nv/np.sqrt((m[p1:]**2).mean())),1),efeitos_abaixo_da_voz=margens,pico_cru=round(20*np.log10(abs(mix).max()),1))
json.dump(o,open('audio/medidas.json','w',encoding='utf8'),ensure_ascii=False,indent=1);print(ascii(json.dumps(o,ensure_ascii=False)))
