"""Medidor: mede o som da referência (só análise; nada disso entra no vídeo).
Uso: python -I medir_som_ref.py <vocals.wav> <no_vocals.wav> <saida.txt>
- energia por 0,1 s da voz e do resto (efeitos + trilha)
- rótulos do AudioSet (modelo AST) em janelas de 1 s do resto, para achar efeitos sonoros."""
import sys, numpy as np, soundfile as sf
voz, resto, saida = sys.argv[1:4]
v, sr = sf.read(voz); r, _ = sf.read(resto)
if v.ndim > 1: v = v.mean(1)
if r.ndim > 1: r = r.mean(1)
h = int(sr * 0.1)
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
linhas = []
for i in range(0, len(v) - h, h):
    linhas.append(f"{i/sr:6.1f} voz {db(v[i:i+h]):6.1f}  resto {db(r[i:i+h]):6.1f}")
from transformers import pipeline
import librosa
r16 = librosa.resample(r.astype(np.float32), orig_sr=sr, target_sr=16000)
clf = pipeline('audio-classification', model='MIT/ast-finetuned-audioset-10-10-0.4593')
tags = []
for s in np.arange(0, len(r16) / 16000 - 0.5, 0.5):
    seg = r16[int(s * 16000): int((s + 1.0) * 16000)]
    if db(seg) < -45: tags.append(f"{s:5.1f} (silencio {db(seg):.0f} dB)"); continue
    out = clf({'raw': seg, 'sampling_rate': 16000}, top_k=4)
    tags.append(f"{s:5.1f} {db(seg):5.0f} dB  " + ", ".join(f"{o['label']} {o['score']:.2f}" for o in out))
open(saida, 'w', encoding='utf-8').write("\n".join(tags) + "\n\n" + "\n".join(linhas))
print('ok')
