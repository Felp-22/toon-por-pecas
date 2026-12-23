# Efeitos presos às frases (narracao/encaixe.json). Uso (na pasta do caso): python som.py
import json
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
ef = [L('ambiente_gruta', 0, a(3), -23), E('impacto_grave', a(2) + 0.4, sai=0.6), L('chuva_forte', a(7), a(8), -20), L('ambiente_gruta', a(8), a(21), -25), E('gota_caverna', a(9) + 0.4), E('gota_caverna', a(9) + 2.0),
      E('mergulho', a(12) + 0.6), E('respirador', a(12) + 2.0), E('impacto_grave', a(15) + 0.2, sai=0.6), E('respirador', a(17) + 0.3), E('respirador', a(18) + 0.6), E('respirador', a(20) + 1.0), E('bolhas', a(21) + 0.6),
      L('grilos_noite', a(22), a(23), -26), E('comemoracao', a(22) + 1.2, -17), E('comemoracao', a(23) + 0.4, -18)]
json.dump({'trilha_rel': -21, 'silencios_trilha': [[round(a(14) + 0.1, 2), round(a(15), 2)], [round(a(18) - 0.3, 2), round(a(18), 2)]], 'efeitos': ef}, open('som.json', 'w'), indent=1)
