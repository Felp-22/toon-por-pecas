"""Abertura da boca do boneco: volume da voz em português (narracao/voz.wav) a 50 valores por segundo, de 0 a 1."""
import json, os, numpy as np, soundfile as sf
base = os.path.join(os.path.dirname(__file__), '..', 'narracao')
y, sr = sf.read(os.path.join(base, 'voz.wav')); w = sr // 50
e = np.array([np.sqrt((y[i:i + w] ** 2).mean()) for i in range(0, len(y) - w, w)])
d = 20 * np.log10(e + 1e-9); ref = np.percentile(d[d > -60], 95)
v = np.clip((d - (ref - 30)) / 30, 0, 1)
json.dump({'fps': 50, 'v': [round(float(x), 2) for x in v]}, open(os.path.join(base, 'boca.json'), 'w'), separators=(',', ':'))
print(len(v), float(v.mean()))
