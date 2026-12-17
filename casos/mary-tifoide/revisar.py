from pathlib import Path
import subprocess,json,psutil,sys,time
import numpy as np,cv2
psutil.Process().nice(psutil.IDLE_PRIORITY_CLASS)
def pausa():
 while any(p.name().lower()=='cs2.exe' for p in psutil.process_iter()):time.sleep(5)
pausa()
cv2.setNumThreads(1)
cuts=json.load(open('dados.json'))['cuts'][:14]
def grade(nome,orig=False):
 cap=cv2.VideoCapture(nome,cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,2])
 amostras=[[round(a+(b-a)*(k+.4)/8) for k in range(8)] for a,b in zip(cuts,cuts[1:])]
 ids={i for f in amostras for i in f}
 dados={};rev=[];mini=[];ant=None;difs=[]
 for i in range(927):
  if i%90==0:pausa()
  assert cap.grab()
  if orig and i not in ids:continue
  fr=cap.retrieve()[1]
  if i in ids:dados[i]=cv2.resize(fr,(540,960),interpolation=cv2.INTER_AREA)
  if orig:continue
  if i%6==0:mini.append(cv2.resize(fr,(108,192),interpolation=cv2.INTER_AREA))
  if i%15==5:rev.append(cv2.resize(fr,(180,320),interpolation=cv2.INTER_AREA))
  if ant is not None:difs.append((round(float(cv2.absdiff(fr,ant).mean()),2),i))
  ant=fr
 cap.release()
 if not orig:
  print('Maiores diferenças',sorted(difs,reverse=True)[:13],'iguais',sum(d[0]==0 for d in difs))
  for a,n,m in [(rev,8,'revisao'),(mini,10,'mov')]:
   a.extend([np.zeros_like(a[0]) for i in range(-len(a)%n)])
   for j in range(0,len(a),n*5):
    cv2.imwrite(f'saida/{m}{j//(n*5)}.jpg',np.vstack([np.hstack(a[k:k+n]) for k in range(j,min(j+5*n,len(a)),n)]))
 for i,ids in enumerate(amostras,1):
  f=np.hstack([dados[k] for k in ids])
  if orig:
   f=np.vstack([f,cv2.imread(f'saida/solo{i}.jpg')])
  cv2.imwrite(('saida/par' if orig else 'saida/solo')+str(i)+'.jpg',f)
if len(sys.argv)==1:
 grade('saida/previa.mp4')
 subprocess.run(['ffmpeg','-v','error','-i','saida/previa.mp4','-ar','12000','-y','saida/avaliar.wav'],check=True)
else:
 grade('referencia/ref.mp4',True)
 for j in [1,6,11]:
  cv2.imwrite(f'saida/pares{j}.jpg',np.vstack([cv2.resize(cv2.imread(f'saida/par{i}.jpg'),(1296,576),interpolation=cv2.INTER_AREA) for i in range(j,min(j+5,14))]))
 pausa()
 subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i','referencia/ref.mp4','-threads','2','-i','saida/previa.mp4','-filter_complex_threads','2','-filter_complex',"[0:v]scale=540:960,setsar=1[a];[1:v]setsar=1[b];[a][b]hstack=shortest=1,pad=1080:1016:0:56:color=0x221e2b,drawtext=fontfile='../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff':text='REFERÊNCIA':fontsize=22:x=270-tw/2:y=13:fontcolor=white,drawtext=fontfile='../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff':text='VERSÃO EM PORTUGUÊS':fontsize=22:x=810-tw/2:y=13:fontcolor=0xffd48a[v]",'-map','[v]','-map','1:a','-t','15.45','-threads','2','-vcodec','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','18','-c:a','copy','-movflags','+faststart','saida/lado_a_lado.mp4'],check=True)