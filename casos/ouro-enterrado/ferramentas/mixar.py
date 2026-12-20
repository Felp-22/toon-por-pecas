"""Mixa voz + efeitos + música e junta ao vídeo.
Uso: python ferramentas/mixar.py video.mp4 saida.mp4 [inicio] [duracao]
Só lê saida/audio (gerado por nós). Nunca lê a pasta referencia."""
import json, subprocess, sys, pathlib
AQ = pathlib.Path(__file__).resolve().parent.parent
vid, out = sys.argv[1], sys.argv[2]
ini = float(sys.argv[3]) if len(sys.argv) > 3 else 0.0
dur = float(sys.argv[4]) if len(sys.argv) > 4 else None
S = json.loads((AQ / 'narracao/sons.json').read_text(encoding='utf-8'))
A = AQ / 'saida/audio'
ins = ['-i', vid, '-i', str(A / 'voz_pt.wav')]
fil = [f'[1:a]atrim=start={ini},asetpts=PTS-STARTPTS,aresample=48000[voz]']
mix = ['[voz]']
m = S['musica']; ins += ['-stream_loop', '-1', '-i', str(A / 'sons' / (m['arquivo'] + '.mp3'))]
expr = str(m['volume'])
for a, b, v in m.get('abaixar', []):
    expr = f"if(between(t+{ini},{a},{b}),{v},{expr})"
fil.append(f"[2:a]aresample=48000,volume='{expr}':eval=frame[mus]"); mix.append('[mus]')
k = 3
for e in S['efeitos']:
    t = e['t'] - ini
    if t < -0.5 or (dur and t > dur): continue
    ins += ['-i', str(A / 'sons' / (e['s'] + '.mp3'))]
    d = max(0, int(t * 1000))
    corte = f"atrim=start={-t}," if t < 0 else ''
    fil.append(f"[{k}:a]{corte}aresample=48000,volume={e['v']},adelay={d}|{d}[e{k}]"); mix.append(f'[e{k}]'); k += 1
fil.append(''.join(mix) + f"amix=inputs={len(mix)}:normalize=0:duration=first,alimiter=limit=0.95[a]")
fpath = AQ / 'saida/audio/mix_filtro.txt'; fpath.write_text(';\n'.join(fil), encoding='utf-8')
cmd = ['ffmpeg', '-y', '-v', 'error'] + ins + ['-/filter_complex', str(fpath), '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest']
if dur: cmd += ['-t', str(dur)]
subprocess.run(cmd + [out], check=True); print('ok', out)
