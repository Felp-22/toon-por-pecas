"""Mistura do vídeo inteiro: voz como veio (sem cortar nem acelerar), música que já temos em laço no compasso e efeitos recortados de sons já gravados."""
import subprocess,json,wave,numpy as np
SR=48000;DUR=67.0;N=int(DUR*SR);M='../mary-tifoide/saida/';S='saida/completo/'
def le(f,af=None):
    c=['ffmpeg','-v','error','-i',f]+(['-af',af] if af else [])+['-ac','2','-ar',str(SR),'-f','f32le','-'];return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,'<f4').reshape(-1,2).astype(float).copy()
db=lambda v:10**(v/20)
def rms(x,j=2400):return np.sqrt(np.maximum(1e-12,np.convolve((x**2).mean(1),np.ones(j)/j,'same')))
fit=lambda y:np.vstack([y[:N],np.zeros((max(0,N-len(y)),2))])
voz=fit(le(S+'voz.mp3','highpass=f=70,equalizer=f=220:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1.2:g=1.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=1'))
rv=rms(voz);nv=np.sqrt((voz[rv>rv.max()*db(-24)]**2).mean());voz*=db(-17)/nv;nv=db(-17)
# música: abertura até 5,30 s; depois a batida (136 bpm) repete de 6 em 6 compassos com emenda cruzada
mus=le(M+'retomada/musica.mp3');C=4*60/136;ini=int(5.3*SR);comp=int(6*C*SR);f=int(.02*SR);r=np.linspace(0,1,f)[:,None];m=mus[:ini+comp+f].copy();laco=mus[ini:ini+comp+f]
while len(m)<N+f:m=np.vstack([m[:-f],m[-f:]*(1-r)+laco[:f]*r,laco[f:]])
m=np.vstack([np.zeros((int(.15*SR),2)),m])[:N];p1=int(5.6*SR)
for s,a in((slice(0,p1),-29),(slice(p1,N),-30)):m[s]*=db(a)/np.sqrt((m[s]**2).mean())
env=np.convolve(rv>rv.max()*db(-26),np.ones(9600)/9600,'same')[:,None];m*=1+.35*(1-env)
def vol(t0,t1,g,ra=.25):
    i=np.arange(N)/SR;k=np.clip(np.minimum((i-t0)/ra+1,(t1-i)/ra+1),0,1);m[:]*=(1+(db(g)-1)*k)[:,None]
vol(29.0,31.0,-5);vol(59.1,64.1,-4);vol(64.2,67,-7)
def corta(x,i,d,fi=.002,fo=.02):
    y=x[int(i*SR):int((i+d)*SR)].copy();n=int(fi*SR);k=int(fo*SR);y[:n]*=np.linspace(0,1,n)[:,None];y[-k:]*=np.linspace(1,0,k)[:,None];return y
V=M+'virada.mp3';U=M+'subida.mp3'
estalo=corta(le(V,'highpass=f=1400,asetrate=44100*1.25,aresample=48000'),.0,.055);seco=corta(le(V,'highpass=f=1800,asetrate=44100*1.7,aresample=48000'),.0,.04)
gota=corta(le(V,'asetrate=44100*1.5,aresample=48000,lowpass=f=900,highpass=f=180'),.50,.06,.004,.035);baque=corta(le(V,'asetrate=44100*.8,aresample=48000,lowpass=f=1500'),.0,.16,.002,.08)
sopro=le(U);pinc=corta(le(U,'highpass=f=2500,lowpass=f=7000'),.45,.42,.06,.12);folha=corta(le(U,'highpass=f=3200'),.3,.3,.05,.1)
E=[('interruptor',estalo,1.30),('subida',sopro,3.50),('pincel 1917',pinc,5.78),('pincel relógio',pinc,10.45),('luz apaga',estalo,11.62),('pincel borra',pinc,12.85),('tinta',gota,15.62),('pincel fino',pinc,16.34),
 ('dente 1',seco,21.87),('dente 2',seco,22.32),('osso',estalo,27.28),('carimbo',baque,32.34),('interruptor da oficina',estalo,35.34),('folha sai',folha,38.46),('folha entra',folha,38.84),
 ('porta 1',baque,42.20),('porta 2',baque,42.46),('porta 3',baque,42.72),('fresta',gota,44.32),('tampa sobe',sopro,46.75),('pincel risca',pinc,49.46),('luz apaga 2',estalo,50.18),('caneta',pinc,54.95),('corrente final',estalo,64.12)]
fx=np.zeros((N,2));marg={}
for n,x,t in E:
    g=nv*db(-15 if x is baque else -16.8)/rms(np.vstack([np.zeros((2400,2)),x,np.zeros((2400,2))])).max();i=int(t*SR);y=(x*g)[:N-i];fx[i:i+len(y)]+=y
k=int(.25*SR);m[-k:]*=np.linspace(1,0,k)[:,None]
mix=voz+m+fx;w=wave.open(S+'mix_cru.wav','wb');w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);w.writeframes((np.clip(mix,-1,1)*8388607).astype('<i4').view('u1').reshape(-1,4)[:,:3].tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',S+'mix_cru.wav','-af','alimiter=limit=0.84:attack=3:release=60:level=false','-ar','48000',S+'som.wav'],check=True)
print('musica abaixo da voz',round(20*np.log10(nv/np.sqrt((m[p1:]**2).mean())),1),'dB; pico cru',round(20*np.log10(abs(mix).max()),1))
