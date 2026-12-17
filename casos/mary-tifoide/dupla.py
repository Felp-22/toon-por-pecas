"""Conferência independente. Som padrão da nova prévia, referência selecionável."""
from pathlib import Path
import subprocess
import cv2
import numpy as np
cv2.setNumThreads(1)
from edicao import integral,pasta
p=pasta if integral else Path('saida/retomada')
titulo='VERSÃO EM PORTUGUÊS' if integral else 'PRÉVIA V4'
novo=p/'final.mp4' if integral else p/'previa_mary_v4.mp4'
dupla=p/'lado_a_lado.mp4' if integral else p/'lado_a_lado_v4.mp4'
fonte='../../node_modules/@fontsource/poppins/files/poppins-latin-800-normal.woff'
filtro=("[0:v]scale=540:960,setsar=1[a];[1:v]scale=540:960,setsar=1[b];"
 "[a][b]hstack=shortest=1,pad=1080:1016:0:56:color=0x201a20,"
 f"drawtext=fontfile='{fonte}':text='REFERÊNCIA':fontsize=22:x=270-tw/2:y=13:fontcolor=white,"
 f"drawtext=fontfile='{fonte}':text='{titulo}':fontsize=22:x=810-tw/2:y=13:fontcolor=0xffd48a[v]")
subprocess.run(['ffmpeg','-v','error','-y','-threads','2','-i','referencia/ref.mp4',
 '-threads','2','-i',novo,'-filter_complex_threads','2','-filter_complex',filtro,
 '-map','[v]','-map','1:a','-map','0:a','-t','65.30' if integral else '15.45','-threads','2','-vcodec','libx264',
 '-pix_fmt','yuv420p','-preset','veryfast','-crf','21','-c:a:0','copy','-c:a:1','aac','-b:a:1','128k',
 '-metadata:s:a:0','language=por','-metadata:s:a:1','language=eng','-disposition:a:0','default',
 '-disposition:a:1','0','-movflags','+faststart',dupla],check=True)
if integral:raise SystemExit(0)
def ler(nome,quadros,w,h):
 v=cv2.VideoCapture(str(nome),cv2.CAP_FFMPEG,[cv2.CAP_PROP_N_THREADS,1])
 assert v.get(cv2.CAP_PROP_FRAME_COUNT)==927 and v.get(cv2.CAP_PROP_FPS)==60
 imagens=[]
 for i in range(927):
  assert v.grab(),i
  if i in quadros:
   imagens.append(cv2.resize(v.retrieve()[1],(w,h),interpolation=cv2.INTER_AREA))
 v.release()
 return imagens
def grade(arq,imagens,n):
 assert cv2.imwrite(str(arq),np.vstack([np.hstack(imagens[i:i+n]) for i in range(0,len(imagens),n)]),[cv2.IMWRITE_JPEG_QUALITY,94])
def rotulo(img,txt):
 x=cv2.copyMakeBorder(img,4,29,4,4,cv2.BORDER_CONSTANT,value=(30,23,23))
 cv2.putText(x,txt,(10,len(x)-9),cv2.FONT_HERSHEY_SIMPLEX,.47,(152,211,255),1,cv2.LINE_AA)
 return x
grade(p/'folha_v4.jpg',[rotulo(img,f'00:{i:02d}') for i,img in enumerate(ler(novo,range(0,927,60),225,400))],4)
grade(p/'pares.jpg',ler(dupla,[38,122,240,305,391,477,526,582,647,687,764,910],360,339),3)
antes=Path('saida/previa.mp4')
if antes.exists():
 cortes=[52,140,220,361]
 grade('docs/luz.jpg',[rotulo(img,txt) for nome,txt in [(antes,'Antes'),(novo,'V4')] for img in ler(nome,cortes,153,272)],4)
