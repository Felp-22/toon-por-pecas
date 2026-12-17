"""Medidor: acha os instantes em que a legenda da referência troca (faixa da legenda, 30 qps)
e mede a altura média da voz (F0) em cada trecho, para saber quem fala.
Uso: python -I medir_legendas_ref.py <ref.mp4> <vocals.wav> <saida.txt>"""
import sys, subprocess, numpy as np, soundfile as sf, librosa
ref, voz, saida = sys.argv[1:4]
W, H = 480, 40  # faixa da legenda reduzida (y 880..960 de 1080)
cmd = ['ffmpeg', '-v', 'error', '-i', ref, '-vf', 'crop=1200:80:360:880,scale=480:40,format=gray', '-f', 'rawvideo', '-']
raw = subprocess.run(cmd, capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)
mask = fr > 235  # texto branco
trocas = [0.0]
for i in range(1, len(fr)):
    a, b = mask[i - 1], mask[i]
    d = np.logical_xor(a, b).sum() / max(1, a.sum() + b.sum())
    if d > 0.35 and (i / 30 - trocas[-1]) > 0.2: trocas.append(i / 30)
trocas.append(len(fr) / 30)
y, sr = sf.read(voz); y = y.mean(1) if y.ndim > 1 else y
y = librosa.resample(y.astype(np.float32), orig_sr=sr, target_sr=16000)
lin = []
for a, b in zip(trocas[:-1], trocas[1:]):
    seg = y[int(a * 16000): int(b * 16000)]
    f0, vf, _ = librosa.pyin(seg, fmin=120, fmax=900, sr=16000)
    f = f0[vf] if vf is not None else []
    med = np.median(f) if len(f) > 5 else 0
    lin.append(f"{a:6.2f} -> {b:6.2f}  F0 mediana {med:5.0f} Hz  ({len(f)} quadros com voz)")
open(saida, 'w', encoding='utf-8').write("\n".join(lin)); print('ok', len(lin))
