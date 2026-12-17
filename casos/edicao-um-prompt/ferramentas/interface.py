"""Textos das telas e interfaces (balões, notas, abas, changelog) em português, presos ao mesmo lugar do texto em inglês.

Uso: python interface.py <video> <caixas.json> <interface_pt.json> <saida.json>

interface_pt.json: lista de {"en", "pt", "t0", "t1"} e, se precisar, "alinha" (left | center), "fonte" (serif),
"peso", "escala" e "cor". Para cada item, procura em caixas.json (o que limpar.py achou em cada quadro) o texto em
inglês dentro de [t0, t1], segue a caixa quadro a quadro (a tela pode voar, crescer, sair) e grava em saida.json a
caixa de cada quadro e a cor da letra original. A página (takes/real.js) escreve o português nessa caixa.
"""
import sys, json, re, difflib, cv2, numpy as np

video, arq_caixas, arq_pt, saida = sys.argv[1:5]
FPS, Y, H = 25, 558, 608
C = json.load(open(arq_caixas, encoding='utf-8'))
itens = json.load(open(arq_pt, encoding='utf-8'))
cap = cv2.VideoCapture(video)


def norm(s):
    return re.sub('[^a-z0-9]', '', s.lower())


def parecido(txt, en):
    a, b = norm(txt), norm(en)
    if not a:
        return 0
    if len(a) >= 3 and a in b:  # o texto ainda entrando (só o começo) ou cortado
        return 0.6 + 0.4 * len(a) / len(b)
    return difflib.SequenceMatcher(None, a, b).ratio()


def cor_da_letra(i, x, y, w, h):
    cap.set(cv2.CAP_PROP_POS_FRAMES, i); ok, f = cap.read()
    r = f[Y:Y + H][max(0, int(y)):int(y + h), max(0, int(x)):int(x + w)].reshape(-1, 3).astype(np.float32)
    if len(r) < 10:
        return '#ffffff'
    lum = r @ np.array([0.11, 0.59, 0.3], np.float32)
    ordem = np.argsort(lum); n = max(3, len(r) // 7)
    escuro, claro = np.median(r[ordem[:n]], 0), np.median(r[ordem[-n:]], 0)
    fundo = np.median(r, 0)  # o fundo é a maior parte da caixa
    letra = escuro if np.abs(escuro - fundo).sum() > np.abs(claro - fundo).sum() else claro
    b, g, rr = [int(v) for v in letra]
    return f'#{rr:02x}{g:02x}{b:02x}'


out = []
for it in itens:
    i0, i1 = round(it['t0'] * FPS), round(it['t1'] * FPS)
    q, ant = {}, None
    for i in range(i0, i1 + 1):
        cand = [(parecido(c['txt'], it['en']), c) for c in C.get(str(i), [])]
        cand = [(s, c) for s, c in cand if s >= it.get('min', 0.55)]
        if not cand:
            continue
        if ant:  # a mais perto da caixa do quadro anterior
            s, c = min(cand, key=lambda sc: abs(sc[1]['x'] - ant['x']) + abs(sc[1]['y'] - ant['y']) - 60 * sc[0])
        else:
            s, c = max(cand, key=lambda sc: sc[0])
        q[i] = [c['x'], c['y'], c['w'], c['h']]; ant = c
    if not q:
        print('não achei:', it['en'], it['t0'], it['t1']); continue
    ks = sorted(q)
    # buracos de até 4 quadros: interpola
    for a, b in zip(ks, ks[1:]):
        if 1 < b - a <= 5:
            for i in range(a + 1, b):
                u = (i - a) / (b - a); q[i] = [q[a][j] * (1 - u) + q[b][j] * u for j in range(4)]
    ks = sorted(q)
    # tamanho da letra estável: a altura mediana; a posição segue a caixa (média de 3 quadros)
    hm = float(np.median([q[i][3] for i in ks]))
    wm = float(np.max([q[i][2] for i in ks]))
    suave = {}
    for i in ks:
        viz = [q[j] for j in (i - 1, i, i + 1) if j in q]
        suave[i] = [round(float(np.mean([v[j] for v in viz])), 1) for j in range(4)]
    meio = ks[len(ks) // 2]
    item = {'pt': it['pt'], 'en': it['en'], 'h': round(hm, 1), 'w': round(wm, 1), 'alinha': it.get('alinha', 'left'),
            'cor': it.get('cor') or cor_da_letra(meio, *q[meio]), 'q': suave}
    for k in ('fonte', 'peso', 'escala', 'fundo'):
        if k in it:
            item[k] = it[k]
    out.append(item)
    print(f"{it['en'][:30]!r:34} -> {it['pt'][:30]!r:34} {ks[0] / FPS:6.2f}-{ks[-1] / FPS:6.2f} {len(ks):4d} quadros  cor {item['cor']}")
json.dump(out, open(saida, 'w', encoding='utf-8'), ensure_ascii=False)
print('itens', len(out))
