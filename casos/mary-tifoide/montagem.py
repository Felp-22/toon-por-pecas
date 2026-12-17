"""Junta apenas os planos novos. Não usa o material de consulta."""
import json,subprocess
from pathlib import Path
raiz=Path('saida/filme')
cortes=json.loads(Path('dados.json').read_text(encoding='utf8'))['cuts']
def rodar(*args):
 subprocess.run(['ffmpeg','-v','error','-y','-filter_threads','2','-threads','2',*args],cwd=raiz,check=True)
lista=[]
for n,(a,b) in enumerate(zip(cortes,cortes[1:]),1):
 arq=f't{n:02}.mp4'
 assert (raiz/arq).is_file()
 lista.extend(['file '+arq,f'duration {(b-a)/60:.9f}'])
(raiz/'lista.txt').write_text('\n'.join(lista)+'\n')
rodar('-f','concat','-safe','1','-i','lista.txt','-i','som.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','final.mp4')
rodar('-i','final.mp4','-vf','fps=30,scale=540:960:flags=lanczos','-c:v','libx264','-crf','21','-preset','veryfast','-threads','3','-c:a','copy','-movflags','+faststart','leve.mp4')
for arq in ('final.mp4','leve.mp4'):
 subprocess.run(['ffprobe','-v','error','-show_entries','stream=duration,r_frame_rate,nb_frames,width,height','-of','csv',arq],cwd=raiz,check=True)
