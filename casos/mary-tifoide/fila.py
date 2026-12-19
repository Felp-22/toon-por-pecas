from pathlib import Path
from subprocess import Popen, IDLE_PRIORITY_CLASS
import sys, time, os, psutil
psutil.Process().nice(psutil.IDLE_PRIORITY_CLASS)
trava=Path(r'C:\Trabalho\render-trava.txt')
nome='História Bizarra | Mary Tifoide | '+str(os.getpid())
def jogo():
 return any(p.info['name'] and p.info['name'].lower()=='cs2.exe' for p in psutil.process_iter(['name']))
def rodar(*cmd):
 while jogo():time.sleep(4)
 with Popen(cmd,creationflags=IDLE_PRIORITY_CLASS) as proc:
  while proc.poll() is None:
   if jogo():
    pausados=[]
    try:
     raiz=psutil.Process(proc.pid)
     for p in [raiz,*raiz.children(recursive=True)]:
      try:p.suspend();pausados.append(p)
      except psutil.NoSuchProcess:pass
     while jogo():time.sleep(5)
    finally:
     for p in reversed(pausados):
      try:p.resume()
      except psutil.NoSuchProcess:pass
   time.sleep(.45)
  if proc.returncode:raise RuntimeError((cmd[0],proc.returncode))
def desenhar(*args):
 lista=['../../package.json','../../node_modules','../../nucleo/core.js','../../nucleo/camera.js','../../nucleo/legenda.js','takes','estilo.js','narracao/tempos.js','pecas.js','filme.mjs','saida/filme']
 pasta='saida/filme'
 if args[0] in ('integral','amostra'):
  pasta='saida/integral'
  lista.remove('saida/filme')
  lista.extend(['saida/integral','saida/sinc/voz_ajustada.json'])
 leitura=['--allow-fs-read='+str(Path(x).resolve()) for x in lista]
 rodar('node','--permission','--allow-addons','--allow-child-process',*leitura,'--allow-fs-write='+str(Path(pasta).resolve()),'filme.mjs',*args)
if __name__=='__main__':
 Path('saida/filme').mkdir(exist_ok=True)
 while True:
  if jogo():time.sleep(5);continue
  try:
   with trava.open('x',encoding='utf8') as arq:arq.write(nome)
   break
  except FileExistsError:time.sleep(6)
 print('Trava obtida',nome,flush=True)
 try:
  modo=sys.argv[1]
  if modo=='abertura':
   permitidos=['../../package.json','../../node_modules','../../nucleo/core.js','../../nucleo/camera.js','../../nucleo/legenda.js','takes','estilo.js','narracao/tempos.js','pecas.js','abertura.mjs','saida/sinc/voz_ajustada.json','saida/retomada/previa.tmp.mp4']
   ler=['--allow-fs-read='+str(Path(p).resolve()) for p in permitidos]
   rodar('node','--permission','--allow-addons','--allow-child-process',*ler,'--allow-fs-write='+str(Path('saida/retomada').resolve()),'abertura.mjs',*sys.argv[2:])
  elif modo=='dupla':rodar(sys.executable,'dupla.py')
  elif modo in ('integral','amostra'):
   Path('saida/integral').mkdir(exist_ok=True)
   desenhar(modo,*sys.argv[2:])
  elif modo=='fechar':
   for script in ('narracao/mistura.py','montagem.py','controle.py'):
    rodar(sys.executable,'-B',script,'--integral')
  elif modo=='conferir':
   rodar(sys.executable,'-B','dupla.py','--integral')
   rodar(sys.executable,'-B','validar.py','--integral')
  elif modo=='teste':desenhar('teste')
  elif modo=='final':desenhar('final',*sys.argv[2:])
  elif modo=='montar':rodar(sys.executable,'montagem.py')
  elif modo=='revisar':rodar(sys.executable,'controle.py')
  elif modo=='comparar':rodar(sys.executable,'comparar.py')
  else:raise ValueError(modo)
 finally:
  if trava.read_text(encoding='utf8')==nome:trava.unlink()
  print('Fila liberada',flush=True)
