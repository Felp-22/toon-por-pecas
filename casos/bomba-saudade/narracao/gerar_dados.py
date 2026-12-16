"""Gera dados da página a partir da NOSSA narração: legenda (palavra|início|fim) e envelope da voz (boca)."""
import json, numpy as np, soundfile as sf
P = json.load(open('palavras.json', encoding='utf-8'))
W = [(p['w'] if 'w' in p else p['palavra'], max(0.0, p['a'] if 'a' in p else p['inicio']), p['b'] if 'b' in p else p['fim']) for p in P]
# números escritos como na tela da referência
JUNTAR = [(['vinte', 'e', 'sete'], '27'), (['oito'], '8'), (['cinquenta'], '50'), (['três', 'estágios,'], '3 estágios,'),
          (['doze', 'mil'], '12.000'), (['três', 'mil'], '3.000')]
out = []; i = 0
while i < len(W):
    feito = False
    for seq, rep in JUNTAR:
        n = len(seq)
        if [w.lower() for w, _, _ in W[i:i + n]] == seq:
            out.append((rep, W[i][1], W[i + n - 1][2])); i += n; feito = True; break
    if not feito: out.append(W[i]); i += 1
open('legenda.txt', 'w', encoding='utf-8').write(';'.join(f'{w}|{a:.3f}|{b:.3f}' for w, a, b in out))
y, sr = sf.read('narracao.wav'); y = y if y.ndim == 1 else y.mean(1)
fps = 30; n = int(len(y) / sr * fps); env = []
for k in range(n):
    s = y[int(k / fps * sr):int((k + 1) / fps * sr)]; env.append(float(np.sqrt((s ** 2).mean() + 1e-12)))
m = max(env); env = [round(min(1, e / m * 1.6), 3) for e in env]
json.dump({'fps': fps, 'env': env}, open('envelope.json', 'w'))
print(open('legenda.txt', encoding='utf-8').read()[:400]); print(len(env))
