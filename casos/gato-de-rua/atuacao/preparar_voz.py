"""Prepara qualquer gravação da ElevenLabs com tempos para a boca por som.
Uso: python preparar_voz.py voz.json voz.mp3 PASTA_SAIDA [cortes.json]
cortes.json (opcional): [{"a": 28.5, "b": 29.3, "pausa": 0.4}, ...]  = pedaços do mp3 e silêncio ANTES de cada um.
Saída: voz.wav (48 kHz) e voz_boca.json { duracao, fps, v, letras, palavras }. Não chama serviço nenhum."""
import json, sys, subprocess, os
import numpy as np
vj, mp3, sai = sys.argv[1:4]; cortes = json.load(open(sys.argv[4], encoding='utf8')) if len(sys.argv) > 4 else None; os.makedirs(sai, exist_ok=True); SR = 48000
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
al = json.load(open(vj, encoding='utf8'))['alignment']; L = list(zip(al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']))
if not cortes: cortes = [{'a': 0, 'b': len(x) / SR, 'pausa': 0}]
y, letras, t = [], [], 0.0
for c in cortes:
    n = int(c.get('pausa', 0) * SR); y.append(np.zeros(n, np.float32)); t += n / SR; s = x[int(c['a'] * SR):int(c['b'] * SR)].copy(); f = min(int(.012 * SR), len(s) // 4); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); y.append(s)
    letras += [[ch, round(a - c['a'] + t, 4), round(b - c['a'] + t, 4)] for ch, a, b in L if c['a'] - .02 <= (a + b) / 2 < c['b']]; letras.append([' ', round(t + len(s) / SR, 4), round(t + len(s) / SR, 4)]); t += len(s) / SR
y.append(np.zeros(int(cortes[-1].get('depois', 0) * SR), np.float32)); y = np.concatenate(y); FPS = 60; h = SR // FPS; q = len(y) // h
v = np.sqrt((y[:q * h].reshape(q, h) ** 2).mean(1)); v = v / max(1e-6, v.max()); v[v < .02] = 0
pal, w = [], None
for ch, a, b in letras:
    if ch.strip():
        if w is None: w = [ch, a, b]
        else: w[0] += ch; w[2] = b
    elif w: pal.append(w); w = None
if w: pal.append(w)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', os.path.join(sai, 'voz.wav')], input=y.astype(np.float32).tobytes(), check=True)
json.dump({'duracao': round(len(y) / SR, 3), 'fps': FPS, 'v': [round(float(k), 3) for k in v], 'letras': letras, 'palavras': pal}, open(os.path.join(sai, 'voz_boca.json'), 'w', encoding='utf8'), ensure_ascii=False)
print('duração', round(len(y) / SR, 2), 's,', len(letras), 'letras,', len(pal), 'palavras')
