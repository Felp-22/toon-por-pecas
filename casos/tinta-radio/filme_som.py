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
# ---- efeitos: um som próprio por ação. 'p' = o pico do som cai no instante; 'i' = o som começa no instante
import re
def som(n,tom=1.0):return le(S+f'efeitos/{n}.mp3','highpass=f=60'+(f',asetrate={int(44100*tom)},aresample=48000' if tom!=1 else ''))
def apara(x,d=None,fo=.05):
    r=rms(x,480);q=np.where(r>r.max()*db(-38))[0];x=x[max(0,q[0]-96):q[-1]+1].copy()
    if d:x=x[:int(d*SR)]
    k=min(len(x)//2,int(fo*SR));x[-k:]*=np.linspace(1,0,k)[:,None];x[:48]*=np.linspace(0,1,48)[:,None];return x
def passos(n,q):
    x=som(n);r=rms(x,960);o=[]
    for _ in range(q):
        i=int(r.argmax())
        if r[i]<=0:break
        y=x[max(0,i-1200):i+9600].copy();k=3000;y[-k:]*=np.linspace(1,0,k)[:,None];y[:200]*=np.linspace(0,1,200)[:,None];o.append((i,y));r[max(0,i-9600):i+9600]=0
    return [y for _,y in sorted(o,key=lambda v:v[0])]
sobe=le(M+'subida.mp3');deg=passos('escada',3)
E=[('corrente do abajur','p',som('corrente'),1.30,0),('caveira','i',sobe,3.50,0),('pincel no 1917','i',apara(som('pincel_mostrador')),5.74,0),('passos na rua','i',apara(som('passos_rua'),1.8,.2),6.88,-1),
 ('pincel no relógio','i',apara(som('pincel_mostrador',1.08)),10.45,0),('ponta aberta borra','i',apara(som('borra')),12.82,0),('pincel sai da boca','p',som('pincel_boca'),14.93,0),('pincel no pote','p',som('pincel_pote'),15.66,0),
 ('ponta fina pinta','i',apara(som('pincel_mostrador',.94)),16.34,0),('chefe prova','p',som('pincel_boca',.8),17.95,0),('dente 1','p',som('dente'),21.87,0),('dente 2','p',som('dente',1.12),22.32,0),
 ('osso sai','p',som('osso'),27.30,0),('bandeja','i',apara(som('bandeja')),27.58,0),('carimbo','p',som('carimbo'),32.34,2),('interruptor da oficina','p',som('interruptor'),35.34,1),
 ('folha sai','i',apara(som('folha_sai')),38.42,0),('folha entra','i',apara(som('folha_entra')),38.86,0)]
E+=[(f'degrau {i+1}','p',deg[i%len(deg)],40.66+.4*i,-1) for i in range(4)]
E+=[('porta 1','p',som('porta_bate',.94),42.20,2),('porta 2','p',som('porta_bate'),42.46,1),('porta 3','p',som('porta_bate',1.07),42.72,1),('porta abre','i',apara(som('porta_abre')),42.94,0),
 ('tampa cede','i',apara(som('tampa_fresta')),44.32,0),('tampa forçada','i',apara(som('tampa_fresta',.92)),45.72,-3),('tampa sobe','i',apara(som('tampa'),None,.2),47.22,0),('pincel risca','i',apara(som('risco')),49.44,0),
 ('murmúrio da sala','i',apara(som('murmurio'),None,.5),51.14,-7),('caneta assina','i',apara(som('caneta')),54.92,0),('corrente no fim','p',som('corrente',.95),64.12,0)]
fx=np.zeros((N,2));marg={}
for n,modo,x,t,g0 in E:
    r=rms(np.vstack([np.zeros((2400,2)),x,np.zeros((2400,2))]));g=nv*db(-18.5+g0)/r.max();i=int(t*SR)-(int(np.abs(x).max(1).argmax()) if modo=='p' else 0);y=x*g
    if i<0:y=y[-i:];i=0
    y=y[:N-i];fx[i:i+len(y)]+=y;marg[n]=(t,i,len(y))
for n,(t,i,q) in marg.items():
    j=rms(fx)[i:i+q].max() if n not in('x',) else 0;d=20*np.log10(nv/j);marg[n]=round(float(d),1)
print('menor distância da voz',min(marg.values()),'dB;',marg);assert min(marg.values())>=16
json.dump(marg,open('audio/medidas_completa.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
k=int(.25*SR);m[-k:]*=np.linspace(1,0,k)[:,None]
mix=voz+m+fx;w=wave.open(S+'mix_cru.wav','wb');w.setnchannels(2);w.setsampwidth(3);w.setframerate(SR);w.writeframes((np.clip(mix,-1,1)*8388607).astype('<i4').view('u1').reshape(-1,4)[:,:3].tobytes());w.close()
subprocess.run(['ffmpeg','-v','error','-y','-i',S+'mix_cru.wav','-af','alimiter=limit=0.84:attack=3:release=60:level=false','-ar','48000',S+'som.wav'],check=True)
print('musica abaixo da voz',round(20*np.log10(nv/np.sqrt((m[p1:]**2).mean())),1),'dB; pico cru',round(20*np.log10(abs(mix).max()),1))
