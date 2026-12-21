# Stálin 2D (21/12): voz aprovada sem regravar = voz_encaixada_r8.wav (0..61,03 s) + cauda_cta.wav (a mesma cauda do
# CTA que entrou no mp4 aprovado). Grava trabalho\2d_stalin\voz_2d.wav, tempos_2d.json (frases) e palavras_2d.json
# (faster-whisper com word_timestamps, tempos casados com o texto aprovado).
import sys, os, json, re, wave, subprocess
import numpy as np
sys.path.insert(0, r'C:\Users\felip\OpenBot\Shared\voz')
from voz_sem_picote import SR, ler, gravar, inicio_fala, fim_fala, db

R = r'C:\Trabalho\producao-nullnuclear'
T = os.path.join(R, 'trabalho', '2d_stalin'); os.makedirs(T, exist_ok=True)
v = ler(os.path.join(R, 'audio', 'voz_encaixada_r8.wav'))
c = ler(os.path.join(R, 'trabalho', 'heroi_stalin', 'cta_sp', 'cauda_cta.wav'))
print(f'r8 {len(v)/SR:.3f} s, fim {db(v[-480:]):.0f} dB; cauda {len(c)/SR:.3f} s, começo {db(c[:480]):.0f} dB')
y = np.concatenate([v, c])
gravar(y, os.path.join(T, 'voz_2d.wav'))
F = json.load(open(os.path.join(R, 'audio', 'voz_encaixada_r8_tempos.json'), encoding='utf-8'))['frases']
off = len(v) / SR
cs, ce = inicio_fala(c), fim_fala(c)
F.append({'n': len(F) + 1, 'texto': 'Segue o perfil pra não perder o próximo.', 's': round(off + cs, 3), 'e': round(off + ce, 3)})
json.dump({'frases': F, 'duracao': round(len(y) / SR, 3)}, open(os.path.join(T, 'tempos_2d.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('CTA', F[-1]['s'], F[-1]['e'], 'duração', len(y) / SR)

# palavras: whisper só para o tempo; o texto vem do roteiro aprovado (frase a frase, palavra a palavra)
from faster_whisper import WhisperModel
tmp = os.path.join(T, 'voz16.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(T, 'voz_2d.wav'), '-ac', '1', '-ar', '16000', tmp], check=True)
m = WhisperModel('small', device='cpu', compute_type='int8')
seg, _ = m.transcribe(tmp, language='pt', word_timestamps=True, beam_size=5, vad_filter=False)
ws = [{'w': w.word.strip(), 's': w.start, 'e': w.end} for s in seg for w in s.words]
json.dump(ws, open(os.path.join(T, 'whisper_2d.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
norm = lambda s: re.sub(r'[^\wáéíóúâêôãõàç]', '', s.lower())
out = []
for f in F:
    pal = f['texto'].split()
    cand = [w for w in ws if f['s'] - 0.35 <= w['s'] <= f['e'] + 0.1]
    # casa por ordem; se o número bater usa o whisper, senão reparte o tempo da frase pelo tamanho das palavras
    if len(cand) == len(pal):
        tt = [(max(f['s'], w['s']) if i == 0 else w['s'], w['e']) for i, w in enumerate(cand)]
        modo = 'whisper'
    else:
        L = np.cumsum([0] + [len(p) + 1 for p in pal]); L = L / L[-1]
        tt = [(f['s'] + (f['e'] - f['s']) * L[i], f['s'] + (f['e'] - f['s']) * L[i + 1]) for i in range(len(pal))]
        modo = f'repartido ({len(cand)} do whisper x {len(pal)})'
    for p, (a, b) in zip(pal, tt):
        out.append({'w': p, 's': round(float(a), 3), 'e': round(float(b), 3), 'frase': f['n']})
    print(f"{f['n']:2d} {modo}: {f['texto']}")
json.dump(out, open(os.path.join(T, 'palavras_2d.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
nome = [w for w in ws if 'st' in norm(w['w'])[:3]][:1]
print('início do nome (whisper):', nome, ' energia:', round(inicio_fala(v, 4.0), 3))
