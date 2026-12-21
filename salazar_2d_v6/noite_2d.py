"""Render noturno do Salazar 2D (janela 01:00-08:00, vagas 2/3; a vaga 1 é do Stálin 01:00-06:30).
Espera dar 01:00, renderiza o vídeo, mixa, junta (h264_nvenc -cq 21), mede e confere.
Uso: python noite_2d.py [--agora]   (log em saida/noite.log)"""
import datetime as dt, hashlib, importlib.util as iu, subprocess, sys, time
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SAI = AQUI / 'saida'; SAI.mkdir(exist_ok=True)
ENT = AQUI.parent / 'entrega' / '2d'; ENT.mkdir(parents=True, exist_ok=True)
VOZ = AQUI.parent / 'trabalho' / '2d_salazar' / 'audio' / 'voz_2d.wav'
TEMPOS = AQUI.parent / 'trabalho' / '2d_salazar' / 'audio' / 'tempos.json'
PICOTE = r'C:\Users\felip\OpenBot\Shared\voz\medir_picote.py'
FINAL = ENT / 'heroi_salazar_2d.mp4'
DUR = '69.92'
LOG = open(SAI / 'noite.log', 'a', encoding='utf-8', buffering=1)
def log(*a): LOG.write(dt.datetime.now().strftime('%d/%m %H:%M:%S ') + ' '.join(map(str, a)) + '\n')

s = iu.spec_from_file_location('vagas_render', r'C:\Users\felip\OpenBot\Shared\render\trava.py')
V = iu.module_from_spec(s); s.loader.exec_module(V)
V.VEZ = Path(sys.executable)  # existe sempre: os auxiliares pulam a vaga 1 (prioridade do Stálin)

def pesado(*cmd):
    log('vaga ->', ' '.join(map(str, cmd)))
    with V.vaga('salazar-2d'):
        r = subprocess.run(list(map(str, cmd)), cwd=AQUI, stdout=LOG, stderr=LOG, creationflags=0x4000)  # prioridade baixa
    log('fim', r.returncode)
    if r.returncode: raise SystemExit(f'falhou: {cmd}')

def leve(*cmd, env=None):
    import os
    e = dict(os.environ, PYTHONIOENCODING='utf-8')
    r = subprocess.run(list(map(str, cmd)), cwd=AQUI, capture_output=True, text=True, encoding='utf-8', errors='replace', env=e)
    log(' '.join(map(str, cmd)), '\n', r.stdout[-3000:], r.stderr[-1500:]); return r.stdout

if '--agora' not in sys.argv:
    agora = dt.datetime.now(); alvo = agora.replace(hour=1, minute=0, second=30, microsecond=0)
    if not (1 <= agora.hour < 8):
        if agora >= alvo: alvo += dt.timedelta(days=1)
        log('esperando até', alvo); time.sleep((alvo - agora).total_seconds())

log('começo')
pesado('node', 'render.js', 'escala=1', 'fps=30', 'ini=0', f'fim={DUR}', 'saida=saida/video.mp4', 'cq=19')
if dt.datetime.now().hour >= 8: log('AVISO: passou das 08:00 depois do render; mix e junção seguem (leves)')
pesado(sys.executable, 'mix2.py', DUR, 'saida/mix.wav', VOZ, 'cues.json', '--trilha-ini=4.6333')
pesado('ffmpeg', '-v', 'error', '-y', '-i', 'saida/video.mp4', '-i', 'saida/mix.wav', '-map', '0:v', '-map', '1:a',
       '-c:v', 'h264_nvenc', '-preset', 'p6', '-cq', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
       '-t', DUR, '-movflags', '+faststart', FINAL)
md5 = hashlib.md5(FINAL.read_bytes()).hexdigest().upper()
(ENT / 'heroi_salazar_2d.md5.txt').write_text(f'{md5}  heroi_salazar_2d.mp4\n', encoding='utf-8')
log('md5', md5)
(SAI / 'picote_voz.txt').write_text(leve(sys.executable, PICOTE, VOZ, TEMPOS), encoding='utf-8')
(SAI / 'picote_mix.txt').write_text(leve(sys.executable, PICOTE, FINAL, TEMPOS, '--mix'), encoding='utf-8')
leve(sys.executable, 'conferir_2d.py', FINAL)
log('PRONTO')
