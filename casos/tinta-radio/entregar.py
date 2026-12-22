"""Junta som e imagem, faz a folha e o lado a lado. Só este passo lê a referência; o render não lê."""
import subprocess
from pathlib import Path
A=Path(__file__).resolve().parent;S=A/'saida';E=Path(r'C:\Trabalho\producao-historia-bizarra\teste_2112');E.mkdir(exist_ok=True)
REF=r'C:\Trabalho\producao-historia-bizarra\referencia_2112\7717812599592635670\7717812599592635670.mp4';F=str(A/'fontes/BarlowCondensed-Bold.ttf').replace('\\','/').replace(':','\\:')
ff=lambda *a:subprocess.run(['ffmpeg','-v','error','-y',*map(str,a)],check=True,creationflags=0x4000)
ff('-i',S/'mudo.mp4','-i',S/'som.wav','-c:v','h264_nvenc','-preset','p7','-rc','vbr','-cq','21','-b:v','0','-g','120','-c:a','aac','-b:a','256k','-t','20','-movflags','+faststart',E/'trecho_tinta_radio.mp4')
t=lambda s:f"drawtext=fontfile='{F}':text='{s}':fontsize=40:fontcolor=white:x=(w-tw)/2:y=20"
ff('-t','20','-i',REF,'-i',E/'trecho_tinta_radio.mp4','-filter_complex',f"[0:v]scale=720:1280,pad=720:1360:0:80:black,{t('REFERENCIA')}[a];[1:v]scale=720:1280,pad=720:1360:0:80:black,{t('NOSSO')}[b];[a][b]hstack,format=yuv420p[v]",'-map','[v]','-map','1:a','-map','0:a','-c:v','h264_nvenc','-preset','p6','-cq','21','-b:v','0','-c:a','aac','-b:a','192k','-disposition:a:0','default','-disposition:a:1','0','-metadata:s:a:0','title=Nosso','-metadata:s:a:1','title=Referencia','-t','20','-movflags','+faststart',E/'lado_a_lado.mp4')
ff('-i',E/'trecho_tinta_radio.mp4','-vf',"select='eq(mod(n-30,60),0)+eq(n,1196)',scale=360:-1,tile=7x3",'-fps_mode','vfr','-frames:v','1','-q:v','3',E/'folha.jpg')
