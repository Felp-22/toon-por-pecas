# Leva os efeitos (som_will.json, marcados no tempo das cenas) para o tempo da narração nova (narracao/tempo.json). Gera som.json.
import json
p = json.load(open('narracao/tempo.json'))['pontos']; DUR = json.load(open('narracao/tempo.json'))['dur']
def inv(t):
    i = 0
    while i < len(p) - 2 and t >= p[i + 1][1]: i += 1
    (a0, b0), (a1, b1) = p[i], p[i + 1]; return round(a0 + (t - b0) * (a1 - a0) / (b1 - b0), 3)
s = json.load(open('som_will.json', encoding='utf8'))
s['silencios_trilha'] = [[inv(a), inv(b)] for a, b in s['silencios_trilha']]
for e in s['efeitos']:
    t0 = e['t']
    if 'dur' in e: e['dur'] = round(min(inv(t0 + e['dur']), DUR) - inv(t0), 3)
    if 'abaixa' in e: e['abaixa'] = [[inv(a), inv(b), db] for a, b, db in e['abaixa']]
    e['t'] = inv(t0)
json.dump(s, open('som.json', 'w', encoding='utf8'), indent=1)
print('ok', len(s['efeitos']))
