"""Intercala as duas tomadas (uma por voz) nas divisas das frases, sem acelerar nem pôr/cortar pausa:
cada fala leva metade do respiro que já existia antes e depois dela na tomada.
Grava narracao/montadas/Fxx.wav, narracao/tempos.json e takes/legendas.json. Uso: python -I montar.py <pasta do caso>"""
import sys, json, pathlib, subprocess, numpy as np, soundfile as sf
caso = pathlib.Path(sys.argv[1]).resolve(); sys.path.insert(0, str(caso / 'narracao')); sys.dont_write_bytecode = True
from roteiro import FALAS
SR = 48000; INICIO, FIM_EXTRA = 0.10, 0.9
(caso / 'narracao/montadas').mkdir(exist_ok=True)

def carregar(q):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(caso / f'narracao/voz_{q}.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).copy()

def env(y, h=480):
    return np.array([20 * np.log10(np.sqrt(np.mean(y[i:i + h] ** 2)) + 1e-9) for i in range(0, len(y), h)])

def meio_do_silencio(e, a, b):
    """meio do maior trecho quieto entre os instantes a e b (10 ms por janela)"""
    i0, i1 = max(0, int((a - 0.12) * 100)), min(len(e), int((b + 0.12) * 100) + 1)
    lim = max(e[i0:i1].min() + 12, -48); melhor = (0, None); ini = None
    for i in range(i0, i1 + 1):
        q = i < i1 and e[i] < lim
        if q and ini is None: ini = i
        if not q and ini is not None:
            if i - ini > melhor[0]: melhor = (i - ini, (ini + i) / 2 / 100)
            ini = None
    return melhor[1] if melhor[1] is not None else (a + b) / 2

pedacos = {}
for q in 'RC':
    y = carregar(q); e = env(y)
    j = e[e > e.max() - 30]; y = y * 10 ** ((-20 - np.median(j)) / 20)   # um ganho só por voz
    d = json.loads((caso / f'narracao/voz_{q}.json').read_text(encoding='utf-8'))
    txt = d['texto']; al = d['alinhamento']; ci = al['character_start_times_seconds']; cf = al['character_end_times_seconds']
    linhas = []; p = 0
    for l in txt.split('\n'):
        idx = [k for k in range(p, p + len(l)) if txt[k].isalnum()]
        linhas.append((p, l, ci[idx[0]], cf[idx[-1]])); p += len(l) + 1
    cortes = [max(0.0, linhas[0][2] - 0.08)] + [meio_do_silencio(e, linhas[k][3], linhas[k + 1][2]) for k in range(len(linhas) - 1)]
    fim = len(y) / SR
    while fim > linhas[-1][3] and e[min(len(e) - 1, int(fim * 100) - 1)] < -45: fim -= 0.01
    cortes.append(min(len(y) / SR, fim + 0.2))
    seq = [k for k, (w, _) in enumerate(FALAS) if w == q]
    for n, k in enumerate(seq):
        p0, l, _, _ = linhas[n]; assert l == FALAS[k][1]
        a, b = cortes[n], cortes[n + 1]; s = y[int(a * SR):int(b * SR)].copy()
        f = int(0.006 * SR); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f)
        pedacos[k] = (q, l, s, [(ci[p0 + i] - a, cf[p0 + i] - a) for i in range(len(l))])

t = INICIO; falas = []; legendas = []
for k in range(len(FALAS)):
    q, l, s, chars = pedacos[k]; fid = f'F{k + 1:02d}'; dur = len(s) / SR
    sf.write(str(caso / f'narracao/montadas/{fid}.wav'), s, SR)
    ativos = [i for i in range(len(l)) if l[i].isalnum()]
    falas.append({'id': fid, 'quem': q, 'texto': l, 'inicio': round(t, 3), 'fim': round(t + dur, 3),
                  'voz_ini': round(t + chars[ativos[0]][0], 3), 'voz_fim': round(t + chars[ativos[-1]][1], 3)})
    # legenda: pedaços de até ~36 letras, quebrando na pontuação quando dá
    palavras = []; p = 0
    for w in l.split(' '): palavras.append((w, p, p + len(w) - 1)); p += len(w) + 1
    blocos = [[]]
    for i, (w, a, b) in enumerate(palavras):
        atual = ' '.join(x[0] for x in blocos[-1])
        if blocos[-1] and len(atual) + 1 + len(w) > 36: blocos.append([])
        blocos[-1].append((w, a, b))
        if w[-1] in '.?!:,' and len(' '.join(x[0] for x in blocos[-1])) >= 14 and i < len(palavras) - 1: blocos.append([])
    blocos = [x for x in blocos if x]
    if len(blocos) > 1 and len(' '.join(x[0] for x in blocos[-1])) < 9:
        ultimo = blocos.pop(); blocos[-1] += ultimo
    for x in blocos:
        legendas.append({'quem': q, 'texto': ' '.join(w[0] for w in x), 'inicio': round(t + chars[x[0][1]][0], 3), 'fim': round(t + chars[x[-1][2]][1], 3)})
    t += dur
DUR = round(np.ceil((t + FIM_EXTRA) * 30) / 30, 4)
(caso / 'narracao/tempos.json').write_text(json.dumps({'duracao': DUR, 'falas': falas}, ensure_ascii=False, indent=1), encoding='utf-8')
(caso / 'takes/legendas.json').write_text(json.dumps({'duracao': DUR, 'falas': falas, 'legendas': legendas}, ensure_ascii=False, indent=1), encoding='utf-8')
print('duracao', DUR)
for f in falas: print(f['id'], f['quem'], f['inicio'], f['voz_ini'], f['voz_fim'], f['fim'], f['texto'])
