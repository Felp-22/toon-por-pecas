# Efeitos presos às frases (narracao/encaixe.json). Uso (na pasta do caso): python som.py
import json
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
ef = [L('vento_montanha', 0, a(4), -25), E('gelo_range', 0.6), E('impacto_grave', a(2) + 0.4, sai=0.6), L('mar_bravo', a(4), a(7), -27), E('gelo_range', a(7) + 1.6), L('vento_montanha', a(7), a(10), -26),
      E('gelo_range', a(10) + 0.2, -16), E('gelo_range', a(10) + 2.4), E('passos_terra', a(11) + 1.0, -20, dur=2.0, sai=0.3), E('mergulho', a(12) + 1.0), E('impacto_grave', a(12) + 1.6, sai=0.8), L('vento_montanha', a(13), a(15), -23),
      E('gelo_range', a(15) + 1.4), E('mar_bravo', a(15) + 4.0), L('mar_bravo', a(17), a(19), -20), L('vento_montanha', a(20), a(21), -23), E('passos_terra', a(20) + 0.8, -20, dur=3.0, sai=0.4),
      E('impacto_grave', a(21) + 1.2, sai=0.6), E('comemoracao', a(22) + 2.0, -18), E('comemoracao', a(24) + 0.3, -17), L('mar_bravo', a(25) - 0.1, DUR, -27)]
json.dump({'trilha_rel': -21, 'silencios_trilha': [[round(a(12) + 0.5, 2), round(a(12) + 1.4, 2)], [round(a(24) - 0.35, 2), round(a(24), 2)]], 'efeitos': ef}, open('som.json', 'w'), indent=1)
