"""Roda DENTRO de uma vaga: blocos de 60 quadros, 3 de cada vez, abaixo do normal. Entre blocos, espera o cs2.exe fechar.
uso: python render.py [quadro inicial] [final]   (só refaz os blocos pedidos; o resto fica)"""
import importlib.util as iu,subprocess,sys,time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
s=iu.spec_from_file_location('vagas_render',r'C:\Users\felip\OpenBot\Shared\render\trava.py');V=iu.module_from_spec(s);s.loader.exec_module(V)
A=Path(__file__).resolve().parent;D=A.parents[1];S=A/'saida/blocos';S.mkdir(parents=True,exist_ok=True)
a,b=(int(sys.argv[i]) if len(sys.argv)>i else p for i,p in((1,0),(2,1200)))
def bloco(q):
    V.esperar_jogo();t=time.time();f=S/f'{q:04d}.mp4'
    n=subprocess.Popen(['node','--permission','--allow-addons',f'--allow-fs-read={A}\\',f'--allow-fs-read={D}\\node_modules\\',f'--allow-fs-read={D}\\package.json','render.mjs',str(q),str(q+60)],cwd=A,stdout=subprocess.PIPE,stderr=open(S/f'{q:04d}.log','w'),creationflags=V.BAIXA)
    r=subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','60','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','h264_nvenc','-preset','p6','-rc','vbr','-cq','17','-b:v','0','-g','60','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',str(f)],stdin=n.stdout,creationflags=V.BAIXA)
    n.stdout.close();c=n.wait();print(f'bloco {q} node={c} ffmpeg={r.returncode} {time.time()-t:.0f}s',flush=True);return c==0 and r.returncode==0
with ThreadPoolExecutor(3) as p:ok=all(p.map(bloco,range(a-a%60,b,60)))
if not ok:sys.exit(1)
(S/'lista.txt').write_text(''.join(f"file '{f.name}'\n" for f in sorted(S.glob('[0-9]*.mp4'))))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(S/'lista.txt'),'-c','copy',str(A/'saida/mudo.mp4')],check=True,creationflags=V.BAIXA)
subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets,width,height,r_frame_rate,duration','-of','csv=p=0',str(A/'saida/mudo.mp4')])
