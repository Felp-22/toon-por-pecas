"""Encurta so os silencios da fala (nunca a velocidade) e remapeia o tempo das palavras."""
import json,subprocess,wave,numpy as np
S='saida/'
subprocess.run(['ffmpeg','-v','error','-y','-i',S+'voz.mp3','-ar','48000','-ac','1',S+'voz48.wav'],check=True)
w=wave.open(S+'voz48.wav');x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768.;sr=48000
h=480;r=np.array([20*np.log10(np.sqrt(np.mean(x[i:i+h]**2))+1e-6) for i in range(0,len(x)-h,h)])
q=r<-40;sil=[];i=0
while i<len(q):
    if q[i]:
        j=i
        while j<len(q) and q[j]:j+=1
        if j-i>=12:sil.append((i/100,j/100))
        i=j
    else:i+=1
# 'Anos depois' sai da voz e vira texto na tela (o trecho tem de caber em 20 s)
CORTE=(18.62,20.41)
sil=[z for z in sil if z[1]<=CORTE[0] or z[0]>=CORTE[1]]+[CORTE];sil.sort()
sil=[z for z in sil if not (CORTE[0]<z[0]<CORTE[1])]
# quanto de cada pausa fica: (instante aproximado na gravacao original, segundos)
ALVO=json.load(open('audio/pausas.json'))
keep=[];pos=0.;mapa=[]
def alvo(a,b):
    m=[v for t,v in ALVO if a-.05<=t<=b+.05]
    return min(b-a,m[0]) if m else b-a
out=[];cur=0.;segs=[]
for a,b in sil+[(len(x)/sr,len(x)/sr)]:
    d=alvo(a,b); e=a+d/2
    segs.append((pos,min(e,b)));pos=b-d/2 if b>a else b
t=0;f=int(.006*sr)
for a,b in segs:
    y=x[int(a*sr):int(b*sr)].copy()
    if len(y)<2*f:continue
    y[:f]*=np.linspace(0,1,f);y[-f:]*=np.linspace(1,0,f)
    mapa.append((a,b,t));out.append(y);t+=len(y)/sr
y=np.concatenate(out)
def conv(s):
    for a,b,o in mapa:
        if s<=b:return round(o+max(0,s-a),3)
    return round(t,3)
W=[(p,conv(a),conv(b)) for p,a,b in json.load(open(S+'palavras.json',encoding='utf8')) if p not in('Anos','depois...')]
json.dump(W,open('audio/palavras.json','w',encoding='utf8'),ensure_ascii=False,indent=0)
o=wave.open(S+'voz_ritmo.wav','w');o.setnchannels(1);o.setsampwidth(2);o.setframerate(sr);o.writeframes((np.clip(y,-1,1)*32767).astype('<i2').tobytes())
print('silencios',[(a,b,round(b-a,2)) for a,b in sil]);print('dur',t)
print(ascii(' '.join(f'{p}[{a:.2f}-{b:.2f}]' for p,a,b in W)))
