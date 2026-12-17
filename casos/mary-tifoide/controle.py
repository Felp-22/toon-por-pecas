"""Inspeção do vídeo pronto, sem abrir a referência."""
import cv2,json,numpy as np,subprocess
from pathlib import Path
cv2.setNumThreads(1)
p=Path('saida/filme')
cortes=json.loads(Path('dados.json').read_text(encoding='utf8'))['cuts']
for i,(a,b) in enumerate(zip(cortes,cortes[1:]),1):
 c=cv2.VideoCapture(str(p/f't{i:02}.mp4'),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,1])
 assert c.isOpened() and c.get(7)==b-a and c.get(5)==60,i
 c.release()
v=cv2.VideoCapture(str(p/'final.mp4'),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,2])
assert v.get(3)==1080 and v.get(4)==1920 and v.get(5)==60
def texto(x,y,s,esc=.55,cor=(142,206,255),g=1):
 cv2.putText(folha,s,(x,y),cv2.FONT_HERSHEY_DUPLEX,esc,cor,g,cv2.LINE_AA)
folha=np.full((6*422+20,6*228+12,3),(38,26,25),np.uint8)
amostras=[]
prev=None
iguais=[]
mud=[]
for i in range(3918):
 ok,im=v.read()
 assert ok,i
 if i%120==0:
  f=i//120
  x,y=12+228*(f%6),12+422*(f//6)
  folha[y:y+384,x:x+216]=cv2.resize(im,(216,384),interpolation=cv2.INTER_AREA)
  texto(x+3,y+408,f'{i//3600:02}:{i//60%60:02}')
 a=cv2.resize(im,(126,224),interpolation=cv2.INTER_LINEAR)
 if prev is not None:
  if np.array_equal(prev,a):iguais.append(i)
  mud.append((float(cv2.absdiff(prev,a).mean()),i))
 prev=a
 if i%15==0:
  b=a.copy()
  cv2.putText(b,'%05.2f'%(i/60),(3,14),0,.38,(0,255,255),1,cv2.LINE_AA)
  amostras.append(b)
assert not v.grab()
v.release()
print(len(amostras),'amostras, miniaturas consecutivas iguais',len(iguais),'cortes entre as 55 maiores mudanças',sum(i in cortes for _,i in sorted(mud,reverse=True)[:55]))
texto(738,2278,'MARY TIFOIDE',1.86,(173,218,255),3)
texto(740,2343,'A cozinheira de Nova York',.89,(237,238,255),1)
texto(740,2408,'65,30 s    /    56 planos    /    60 quadros por segundo',.55)
texto(740,2456,'Um quadro a cada dois segundos',.64,(237,238,255))
cv2.imwrite(str(p/'folha.jpg'),folha,[cv2.IMWRITE_JPEG_QUALITY,94])
while len(amostras)%48:amostras.append(np.zeros_like(prev))
for j in range(0,len(amostras),48):
 cv2.imwrite(str(p/f'rev{j//48}.jpg'),np.vstack([np.hstack(amostras[k:k+8]) for k in range(j,j+48,8)]))
for a in [0,22,44]:
 subprocess.run(['ffmpeg','-v','error','-threads','1','-ss',str(a),'-i',p/'final.mp4','-t','22','-vn','-ar','12000','-y',p/f'voz{a}.wav'],check=True)
