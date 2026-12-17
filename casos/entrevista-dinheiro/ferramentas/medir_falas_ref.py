"""Acha os trechos com voz na faixa de vozes separada (análise da referência, não entra no vídeo).
Uso: python -I medir_falas_ref.py <vocals.wav> [limiar_db=-40] [pausa_min=0.12]"""
import sys, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); x = x.mean(1) if x.ndim > 1 else x
lim = float(sys.argv[2]) if len(sys.argv) > 2 else -40; pausa = float(sys.argv[3]) if len(sys.argv) > 3 else 0.12
h = int(sr * 0.01); n = len(x) // h
db = np.array([20 * np.log10(np.sqrt(np.mean(x[i*h:(i+1)*h]**2)) + 1e-9) for i in range(n)])
voz = db > lim; trechos = []; i = 0
while i < n:
    if voz[i]:
        j = i
        while j < n and (voz[j] or (j + int(pausa*100) < n and voz[j:j+int(pausa*100)].any())): j += 1
        if j - i >= 8: trechos.append((i/100, j/100, db[i:j].max()))
        i = j
    else: i += 1
for a, b, m in trechos: print(f'{a:6.2f} -> {b:6.2f}  ({b-a:4.2f} s, pico {m:5.1f} dB)')
