"""Corta a gravação única nas pausas, acelera por igual e põe cada frase no lugar. Saída: narracao.wav, palavras.json, legenda.txt, envelope.json, tempos.txt"""
import json, subprocess, os, numpy as np, soundfile as sf
DUR = 27.05; SR = 44100
# (primeira palavra, última, início desejado, aceleração)
PECAS = [('Sabia', 'telefone,', 0.0, 1.18), ('o', 'rindo', 4.10, 1.10), ('e', 'centímetros,', 7.16, 1.18), ('três', 'quilos,', 0, 1.18), ('revestimento', 'titânio,', 0, 1.18), ('fundo', 'camada,', 0, 1.18), ('rebites', 'cirúrgico,', 0, 1.18), ('cabo', 'carvalho', 0, 1.18), ('e', 'graus', 0, 1.18), ('e', 'frigideirada?', 0, 1.18), ('Porque,', 'namorado.', 22.34, 1.12), ('Manda', 'isso.', 24.60, 1.08)]
w, sr = sf.read('voz_unica.wav'); assert sr == SR; P = json.load(open('palavras_voz.json', encoding='utf-8')); h = int(0.01 * SR); lim = np.max(np.abs(w)) * 10 ** (-42 / 20)
def silencio(t, raio=0.07):
    c = range(max(0, int((t - raio) * SR)), min(len(w) - h, int((t + raio) * SR)), h // 2); i = min(c, key=lambda i: float(np.mean(w[i:i + h] ** 2))); return (i + h / 2) / SR
out = np.zeros(int(DUR * SR)); pal = []; k = 0; fim = -1; rel = []
for n, (pa, pb, ini, v) in enumerate(PECAS):
    i = next(q for q in range(k, len(P)) if P[q]['w'] == pa); j = next(q for q in range(i, len(P)) if P[q]['w'] == pb); assert i == k, (n, i, k); k = j + 1
    a = 0.0 if i == 0 else silencio((P[i - 1]['b'] + P[i]['a']) / 2); b = len(w) / SR if j == len(P) - 1 else silencio((P[j]['b'] + P[j + 1]['a']) / 2)
    s = w[int(a * SR):int(b * SR)]; e = np.array([np.sqrt(np.mean(s[q:q + h] ** 2)) for q in range(0, len(s) - h, h)]); vivo = np.where(e > lim)[0]; b = min(b, a + (vivo[-1] + 1) * h / SR + 0.03); a += max(0, vivo[0] * h / SR - 0.015)
    s = w[int(a * SR):int(b * SR)].copy(); f = int(0.006 * SR); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
    sf.write('_in.wav', s, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '_in.wav', '-af', f'rubberband=tempo={v}:formant=preserved:pitchq=quality', '_out.wav'], check=True); s, _ = sf.read('_out.wav')
    ini = max(ini, fim + 0.03) if n else 0.0; q = int(ini * SR); s = s[:len(out) - q]; out[q:q + len(s)] += s; fim = ini + len(s) / SR; rel.append(f'F{n + 1}: {ini:.2f} a {fim:.2f} s, x{v}')
    pal += [{'w': p['w'], 'a': round(max(ini, ini + (p['a'] - a) / v), 3), 'b': round(ini + (p['b'] - a) / v, 3)} for p in P[i:j + 1]]
for t in ('_in.wav', '_out.wav'): os.remove(t)
sf.write('narracao.wav', out, SR); json.dump(pal, open('palavras.json', 'w', encoding='utf-8'), ensure_ascii=False)
J = [(['trinta', 'e', 'dois'], '32'), (['três', 'vírgula', 'seis'], '3,6'), (['trezentos'], '300')]; L = []; i = 0
while i < len(pal):
    for s, r in J:
        if [p['w'] for p in pal[i:i + len(s)]] == s: L.append((r, pal[i]['a'], pal[i + len(s) - 1]['b'])); i += len(s); break
    else: L.append((pal[i]['w'], pal[i]['a'], pal[i]['b'])); i += 1
L = [(x + ',' if x in ('rindo', 'graus', 'carvalho', 'fundido') else x, a, b) for x, a, b in L]  # quebra de bloco onde a ideia muda
open('legenda.txt', 'w', encoding='utf-8').write(';'.join(f'{x}|{a:.3f}|{b:.3f}' for x, a, b in L))
N = int(DUR * 30); env = np.array([np.sqrt(np.mean(out[int(q / 30 * SR):int((q + 1) / 30 * SR)] ** 2) + 1e-12) for q in range(N)]); json.dump({'fps': 30, 'env': [round(float(x), 3) for x in np.minimum(1, env / env.max() * 1.6)]}, open('envelope.json', 'w'))
open('tempos.txt', 'w', encoding='utf-8').write('\n'.join(rel)); print('\n'.join(rel)); print(' '.join(f"{p['w']}@{p['a']:.2f}" for p in pal).encode('ascii', 'replace').decode())
