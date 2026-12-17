"""Medidor, segunda passada: rótulos AST com limiar baixo no resto (efeitos/trilha) e
rótulos não-fala dentro da faixa de voz (efeitos que o separador pôs junto da voz).
Uso: python -I medir_som_ref2.py <vocals.wav> <no_vocals.wav> <saida.txt>"""
import sys, numpy as np, soundfile as sf, librosa
from transformers import pipeline
voz, resto, saida = sys.argv[1:4]
def carrega(p):
    x, sr = sf.read(p); x = x.mean(1) if x.ndim > 1 else x
    return librosa.resample(x.astype(np.float32), orig_sr=sr, target_sr=16000)
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
v, r = carrega(voz), carrega(resto)
clf = pipeline('audio-classification', model='MIT/ast-finetuned-audioset-10-10-0.4593')
FALA = {'Speech', 'Child speech, kid speaking', 'Narration, monologue', 'Conversation', 'Female speech, woman speaking', 'Male speech, man speaking', 'Speech synthesizer', 'Babbling'}
out = ['# resto (limiar -66 dB)']
for s in np.arange(0, len(r) / 16000 - 0.5, 0.5):
    seg = r[int(s * 16000): int((s + 1.0) * 16000)]
    if db(seg) < -66: continue
    o = clf({'raw': seg, 'sampling_rate': 16000}, top_k=5)
    out.append(f"{s:5.1f} {db(seg):5.0f} dB  " + ", ".join(f"{x['label']} {x['score']:.2f}" for x in o))
out.append('# voz: rótulos que não são fala, com nota >= 0,08')
for s in np.arange(0, len(v) / 16000 - 0.5, 0.5):
    seg = v[int(s * 16000): int((s + 1.0) * 16000)]
    if db(seg) < -50: continue
    o = clf({'raw': seg, 'sampling_rate': 16000}, top_k=8)
    extra = [f"{x['label']} {x['score']:.2f}" for x in o if x['label'] not in FALA and x['score'] >= 0.08]
    if extra: out.append(f"{s:5.1f} {db(seg):5.0f} dB  " + ", ".join(extra))
open(saida, 'w', encoding='utf-8').write("\n".join(out))
print('ok')
