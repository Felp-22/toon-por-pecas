from pathlib import Path
import os,psutil,subprocess,time,json,hashlib,sys
psutil.Process().nice(psutil.IDLE_PRIORITY_CLASS)
def pausa():
 while any(p.name().lower()=='cs2.exe' for p in psutil.process_iter()):time.sleep(5)
def rodar(args):
 pausa()
 subprocess.run(args,check=True,creationflags=subprocess.IDLE_PRIORITY_CLASS)
base=Path.cwd()
lista=['../../package.json','../../node_modules','../../nucleo/core.js','../../nucleo/camera.js','../../nucleo/legenda.js','takes','estilo.js','narracao/tempos.js','pecas.js','previa.mjs','saida']
leitura=['--allow-fs-read='+str(Path(p).resolve()) for p in lista]
cmd=['node','--permission','--allow-addons','--allow-child-process',*leitura,'--allow-fs-write='+str(base/'saida'),'previa.mjs']
if 'teste' in sys.argv:rodar(cmd);quit()
rodar(cmd+['video']+sys.argv[1:2])
os.chdir('saida')
Path('lista.txt').write_text(''.join(f"file t{i:02}.mp4\n" for i in range(1,14)))
rodar(['ffmpeg','-v','error','-y','-f','concat','-i','lista.txt','-i','som.wav','-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','160k','-movflags','+faststart','previa.mp4'])
print(hashlib.sha256(Path('previa.mp4').read_bytes()).hexdigest())