"""Junta vídeo mudo e som, e confere: tamanho, 30 fps, quadros, saltos fora de corte, quadros parados, volume. uso: python filme_fecha.py 540|1080"""
import subprocess,sys,json,re,numpy as np
from pathlib import Path
A=Path(__file__).resolve().parent;L=sys.argv[1];S=A/f'saida/filme{L}';o=S/f'tinta_radio_{L}.mp4'
subprocess.run(['ffmpeg','-v','error','-y','-i',str(S/'mudo.mp4'),'-i',str(A/'saida/completo/som.wav'),'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',str(o)],check=True)
print(subprocess.run(['ffprobe','-v','error','-count_packets','-show_entries','stream=codec_name,width,height,r_frame_rate,nb_read_packets,duration','-of','csv=p=0',str(o)],capture_output=True,text=True).stdout)
pl=json.loads(subprocess.run(['node','-e',"import('./filme.mjs').then(m=>console.log(JSON.stringify(m.PLANOS.map(p=>[p[0],Math.ceil(p[1]*30-1e-4)]))))"],cwd=A,capture_output=True,text=True,check=True).stdout)
w,h=135,240;r=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(o),'-vf',f'scale={w}:{h},format=gray','-f','rawvideo','-'],capture_output=True,check=True).stdout,'u1').reshape(-1,h,w).astype(float)
d=np.abs(np.diff(r,axis=0)).mean((1,2));c={q for _,q in pl};print('quadros',len(r),'| cortes',len(pl)-1)
for i,v in enumerate(d):
    q=i+1;viz=np.median(np.r_[d[max(0,i-4):i],d[i+1:i+5]])
    if q not in c and v>9 and v>4*viz:print(f'salto fora de corte: {q/30:.2f}s ({v:.1f} contra {viz:.1f})')
par=[(n,a) for (n,a),z in zip(pl,[p[1] for p in pl[1:]]+[len(r)]) if d[a:z-1].mean()<.25];print('planos quase parados:',par or 'nenhum')
v=subprocess.run(['ffmpeg','-hide_banner','-i',str(o),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;print(re.findall(r'I:\s+(-?[\d.]+) LUFS',v)[-1],'LUFS; pico',re.findall(r'Peak:\s+(-?[\d.]+)',v)[-1],'dBFS')
