"""Mixa o som do trecho: voz (narracao/voz_linha.wav), um efeito ElevenLabs por arquivo no instante de takes/trecho_planos.js,
trilha própria com a pausa de 2,05 a 4,25 s, e normaliza em -14 LUFS (loudnorm em duas passadas). Junta com o vídeo mudo.
Entradas: só arquivos deste caso. Uso: python mixar_trecho.py  (o ffmpeg pesado roda por uma vaga de render)."""
import sys, json, re, subprocess, pathlib, importlib.util as iu, shutil
CASO = pathlib.Path(__file__).resolve().parent.parent
s = iu.spec_from_file_location('vagas_render', str(pathlib.Path.home() / 'OpenBot' / 'Shared' / 'render' / 'trava.py')); V = iu.module_from_spec(s); s.loader.exec_module(V)
DUR = 15.75
VOZ = CASO / 'narracao' / 'voz_linha.wav'; EF = CASO / 'som' / 'efeitos'; VID = CASO / 'saida' / 'trecho_video.mp4'
# 'v2' no argumento: usa o vídeo v2 e grava som e vídeo com sufixo _v2, sem tocar no v1
SUF = '_v2' if 'v2' in sys.argv[1:] else ''
if SUF: VID = CASO / 'saida' / 'trecho_video_v2.mp4'
efeitos = [(m[0], float(m[1])) for m in re.findall(r"\['(e\d\d)', ([\d.]+)\]", (CASO / 'takes' / 'trecho_planos.js').read_text(encoding='utf-8'))]
GANHO = {'e01': 0.8, 'e02': 0.7, 'e08': 0.8, 'e03': 0.45, 'e05': 0.5, 'e06': 0.5, 'e13': 0.45, 'e14': 0.45, 'e15': 0.45}
ent = ['-i', str(VOZ), '-i', str(EF / 'trilha_trecho.mp3')] + sum([['-i', str(EF / f'{e}.mp3')] for e, _ in efeitos], [])
fil = [f'[0:a]atrim=0:{DUR},aresample=48000,pan=stereo|c0=c0|c1=c0,volume=1.0[v]',
       f"[1:a]atrim=0:{DUR},aresample=48000,volume='0.20*clip(max((2.05-t)/0.12,(t-4.25)/0.2),0,1)':eval=frame,afade=t=out:st={DUR-0.35}:d=0.35[m]"]
for i, (e, t) in enumerate(efeitos):
    ms = int(round(t * 1000)); fil.append(f'[{i+2}:a]aresample=48000,volume={GANHO.get(e, 0.6)},adelay={ms}|{ms}[x{i}]')
fil.append('[v][m]' + ''.join(f'[x{i}]' for i in range(len(efeitos))) + f'amix=inputs={len(efeitos)+2}:normalize=0:duration=first,atrim=0:{DUR}[mix]')
bruto = CASO / 'saida' / f'trecho_mix_bruto{SUF}.wav'
cmd = ['ffmpeg', '-y', '-v', 'error'] + ent + ['-filter_complex', ';'.join(fil), '-map', '[mix]', '-c:a', 'pcm_s16le', str(bruto)]
with V.vaga('segredo-ninja'):
    subprocess.run(cmd, check=True)
    med = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(bruto), '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
    j = json.loads(med[med.rindex('{'):med.rindex('}') + 1])
    final = CASO / 'saida' / f'trecho_som{SUF}.wav'
    ln = f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(bruto), '-af', ln + ',aresample=48000', '-c:a', 'pcm_s16le', str(final)], check=True)
    if VID.exists():
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', str(VID), '-i', str(final), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', str(CASO / 'saida' / f'trecho_segredo_jiraiya{SUF}.mp4')], check=True)
    conf = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(final), '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
print(conf[conf.rindex('Summary'):])
json.dump({'efeitos': efeitos, 'entradas': [str(VOZ), str(EF)]}, open(CASO / 'som' / f'mix_trecho{SUF}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
