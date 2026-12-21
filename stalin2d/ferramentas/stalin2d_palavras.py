# Casa o texto aprovado (tempos_2d.json) com as palavras do whisper (whisper_2d.json) por alinhamento de sequência.
# Palavra casada: tempo do whisper, preso aos limites da frase. Sem par: repartida entre as vizinhas casadas.
import json, os, re, difflib
T = r'C:\Trabalho\producao-nullnuclear\trabalho\2d_stalin'
F = json.load(open(os.path.join(T, 'tempos_2d.json'), encoding='utf-8'))['frases']
W = json.load(open(os.path.join(T, 'whisper_2d.json'), encoding='utf-8'))
n = lambda s: re.sub(r'[^0-9a-záéíóúâêôãõàç]', '', s.lower()).replace('1937', 'milnovecentosetrintaesete')
A = [(p, f) for f in F for p in f['texto'].split()]
sa, sw = [n(p) for p, _ in A], [n(w['w']) for w in W]
tt = [None] * len(A)
for blk in difflib.SequenceMatcher(None, sa, sw, autojunk=False).get_matching_blocks():
    for k in range(blk.size):
        i, j = blk.a + k, blk.b + k; f = A[i][1]
        s, e = max(f['s'], W[j]['s']), min(f['e'], W[j]['e'])
        if e - s > 0.04 and f['s'] - 0.05 <= W[j]['s'] <= f['e']: tt[i] = (s, e)
# primeira e última palavra da frase presas ao começo e ao fim da fala
for i, (p, f) in enumerate(A):
    if i == 0 or A[i - 1][1] is not f: tt[i] = (f['s'], tt[i][1] if tt[i] else None)
    if i == len(A) - 1 or A[i + 1][1] is not f: tt[i] = (tt[i][0] if tt[i] else None, f['e'])
# preencher buracos frase a frase pelo tamanho das letras
i = 0
while i < len(A):
    if tt[i] and tt[i][0] is not None and tt[i][1] is not None: i += 1; continue
    j = i
    while j < len(A) and not (tt[j] and tt[j][0] is not None and tt[j][1] is not None and j > i): j += 1
    j = min(j, len(A) - 1)
    # trecho i..j-1 sem tempo completo; limites: fim da anterior e começo da seguinte (mesma frase)
    f = A[i][1]
    a = tt[i][0] if tt[i] and tt[i][0] is not None else (tt[i - 1][1] if i and A[i - 1][1] is f else f['s'])
    k = i
    while k < len(A) and A[k][1] is f and not (tt[k] and tt[k][0] is not None and tt[k][1] is not None and k > i): k += 1
    fim = tt[k - 1][1] if tt[k - 1] and tt[k - 1][1] is not None else (tt[k][0] if k < len(A) and A[k][1] is f else f['e'])
    L = [len(A[q][0]) + 1 for q in range(i, k)]; tot = sum(L); acc = a
    for q, l in zip(range(i, k), L):
        b = acc + (fim - a) * l / tot; tt[q] = (acc, b); acc = b
    i = k
out = [{'w': p, 's': round(s, 3), 'e': round(e, 3), 'frase': f['n']} for (p, f), (s, e) in zip(A, tt)]
for a, b in zip(out, out[1:]):
    assert a['s'] < a['e'] + 1e-6 and a['s'] <= b['s'] + 1e-6, (a, b)
json.dump(out, open(os.path.join(T, 'palavras_2d.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
# também em js para a página
open(os.path.join(T, 'palavras_2d.js'), 'w', encoding='utf-8').write('export const PALAVRAS = ' + json.dumps(out, ensure_ascii=False) + ';\n')
for f in F:
    print(f"{f['n']:2d} " + ' '.join(f"{o['w']}@{o['s']:.2f}" for o in out if o['frase'] == f['n']))
