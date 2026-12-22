"""Abertura da boca de cada personagem, 30 vezes por segundo, tirada do volume da própria fala montada.
Grava takes/boca.json {fps, R: [...], C: [...]} com valores de 0 (fechada) a 1 (bem aberta).
Uso: python -I boca.py <pasta do caso>"""
import sys, json, pathlib, numpy as np, soundfile as sf
caso = pathlib.Path(sys.argv[1]); FPS = 30
T = json.loads((caso / 'narracao/tempos.json').read_text(encoding='utf-8')); N = int(np.ceil(T['duracao'] * FPS)) + 1
boca = {'R': np.zeros(N), 'C': np.zeros(N)}
for r in T['falas']:
    y, sr = sf.read(str(caso / 'narracao/montadas' / f"{r['id']}.wav"))
    if y.ndim > 1: y = y.mean(1)
    h = sr // FPS; e = np.array([np.sqrt(np.mean(y[i:i + h] ** 2)) for i in range(0, len(y) - h + 1, h)])
    db = 20 * np.log10(e + 1e-9); v = np.clip((db - (db.max() - 30)) / 24, 0, 1)
    a = int(round(r['inicio'] * FPS)); v = v[:N - a]
    boca[r['quem']][a:a + len(v)] = np.maximum(boca[r['quem']][a:a + len(v)], v)
for k in boca:  # suaviza: abre rápido, fecha um pouco mais devagar
    x = boca[k]; s = np.zeros_like(x)
    for i in range(len(x)): s[i] = x[i] if i == 0 or x[i] > s[i - 1] else s[i - 1] * 0.55 + x[i] * 0.45
    boca[k] = [round(float(v), 2) for v in s]
(caso / 'takes/boca.json').write_text(json.dumps({'fps': FPS, **boca}), encoding='utf-8')
print('quadros', N)
