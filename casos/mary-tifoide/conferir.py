"""Verifica o caso local, sem criar vídeos nem fazer chamadas pagas."""
from pathlib import Path
import hashlib, json, subprocess, time
import psutil

psutil.Process().nice(psutil.IDLE_PRIORITY_CLASS)
def executar(*cmd):
    while any(p.name().lower() == 'cs2.exe' for p in psutil.process_iter()):
        time.sleep(5)
    return subprocess.check_output(cmd, creationflags=subprocess.IDLE_PRIORITY_CLASS)
def dados(path):
    return json.loads(executar('ffprobe','-v','error','-show_streams','-of','json',path))['streams']
def resumo(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()
def audio(path):
    return executar('ffmpeg','-v','error','-i',path,'-map','0:a','-c','copy','-f','hash','-')

cortes = json.loads(Path('dados.json').read_text(encoding='utf8'))['cuts']
assert len(cortes)==57 and cortes[-1]==3918 and cortes[13]==927
arquivos = [Path('saida')/f't{i:02}.mp4' for i in range(1,14)]
assert Path('saida/lista.txt').read_text().splitlines()==['file '+p.name for p in arquivos]
for i,p in enumerate(arquivos):
    v=dados(p)[0]
    assert int(v['nb_frames']) == cortes[i+1]-cortes[i] and v['r_frame_rate']=='60/1'
print('13 planos com os comprimentos previstos')
for lang in ['ORIGINAL','PT']:
    linhas=[l.split('|') for l in Path('ROTEIRO_'+lang+'.md').read_text(encoding='utf8').splitlines() if l.startswith('|') and l[1].isdigit()]
    assert len(linhas)==32 and sum(l[3]=='Voz e texto' for l in linhas)==2
    tempos = [l[1:4] for l in linhas]
    if lang=='ORIGINAL': base=tempos
    else: assert tempos==base
print('32 entradas com os mesmos tempos e meios')
for nome,w,h in [('previa',540,960),('lado_a_lado',1080,1016)]:
    arq=Path('saida')/(nome+'.mp4')
    v,a=dados(arq)
    assert (v['width'],v['height'],int(v['nb_frames']),v['r_frame_rate'])==(w,h,927,'60/1')
    assert float(v['duration'])==float(a['duration'])==15.45
    print(nome, resumo(arq))
assert audio('saida/previa.mp4')==audio('saida/lado_a_lado.mp4')
print('Áudio idêntico nas duas entregas')
# Faz apenas a consulta de permissões. A lista é a mesma do produtor.
import ast
nome=Path('produzir.py')
lista=next(ast.literal_eval(no.value) for no in ast.parse(nome.read_text(encoding='utf8')).body if isinstance(no,ast.Assign) and getattr(no.targets[0],'id',None)=='lista')
for pasta in ['referencia','../../../referencia']:
    assert not any(Path(pasta).resolve().is_relative_to(Path(d).resolve()) for d in lista)
    teste="const p=process.argv[1]; if(process.permission.has('fs.read',p))process.exit(1); console.log('leitura vedada',p)"
    arq='ref.mp4' if pasta=='referencia' else '7719667328815959318.mp4'
    print(executar('node','--permission',*['--allow-fs-read='+str(Path(x).resolve()) for x in lista],'-e',teste,pasta+'/'+arq).decode().strip())
