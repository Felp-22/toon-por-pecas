"""Roda DENTRO de uma vaga. Blocos de 1 plano, 3 de cada vez, abaixo do normal; entre blocos espera o jogo fechar.
uso: python clipe_render.py 540|1080 [compasso ...]   (sem planos: todos; com planos: refaz só esses)"""
import importlib.util as iu,subprocess,sys,time,json,shutil
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
s=iu.spec_from_file_location('vagas_render',r'C:\Users\felip\OpenBot\Shared\render\trava.py');V=iu.module_from_spec(s);s.loader.exec_module(V)
A=Path(__file__).resolve().parent;D=A.parents[1];L=int(sys.argv[1]);S=A/f'saida/clipe{L}';S.mkdir(parents=True,exist_ok=True)
# cópia congelada: posso editar as cenas enquanto este render anda, sem misturar versões
R=A/f'saida/congelado_clipe{L}';shutil.rmtree(R,ignore_errors=True);R.mkdir(parents=True)
for f in[*A.glob('*.mjs'),A/'textos.json']:shutil.copy2(f,R)
for d in('audio','fontes'):shutil.copytree(A/d,R/d)
P=json.loads(subprocess.run(['node','-e',"import('./clipe.mjs').then(async m=>{const g=await import('./grade.mjs');console.log(JSON.stringify([m.TOTAL,Array.from({length:g.COMPASSOS},(_,i)=>[String(i+1),Math.ceil(g.inicio(i+1)*m.FPS-1e-4)])]))})"],cwd=R,capture_output=True,text=True,check=True).stdout)
T,pl=P;B=[(f'{i:02d}_{n}',a,(pl[i+1][1] if i+1<len(pl) else T),n) for i,(n,a) in enumerate(pl)];quer=set(sys.argv[2:])
C=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709']
def bloco(b):
    k,a,z,n=b
    if quer and n not in quer:return True
    V.esperar_jogo();t=time.time()
    e=subprocess.Popen(['node','--expose-gc','--permission','--allow-addons',f'--allow-fs-read={A}\\',f'--allow-fs-read={D}\\node_modules\\',f'--allow-fs-read={D}\\package.json','clipe_render.mjs',str(a),str(z)],cwd=R,stdout=subprocess.PIPE,stderr=open(S/f'{k}.log','w'),creationflags=V.BAIXA)
    r=subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgba','-s','1080x1920','-r','30','-i','-','-vf',f'scale={L}:-2:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','h264_nvenc','-preset','p6','-rc','vbr','-cq','19','-b:v','0','-g','30',*C,str(S/f'{k}.mp4')],stdin=e.stdout,creationflags=V.BAIXA)
    e.stdout.close();c=e.wait();print(f'{k} {z-a}q node={c} ffmpeg={r.returncode} {time.time()-t:.0f}s',flush=True);return c==0 and r.returncode==0
def tenta(b):
    for i in range(3):
        try:
            if bloco(b):return True
        except OSError as e:print('de novo',b[0],e,flush=True)
        time.sleep(4)
    return False
with ThreadPoolExecutor(3) as p:ok=all(list(p.map(tenta,sorted(B,key=lambda b:b[1]-b[2]))))
if not ok:sys.exit(1)
(S/'lista.txt').write_text(''.join(f"file '{k}.mp4'\n" for k,*_ in B))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(S/'lista.txt'),'-c','copy',str(S/'mudo.mp4')],check=True)
print(subprocess.run(['ffprobe','-v','error','-count_packets','-select_streams','v','-show_entries','stream=nb_read_packets,width,height,r_frame_rate,duration','-of','csv=p=0',str(S/'mudo.mp4')],capture_output=True,text=True).stdout)
