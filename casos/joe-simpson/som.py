# Efeitos presos às frases (narracao/encaixe.json). Uso (na pasta do caso): python som.py
import json
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
ef = [L('vento_montanha', 0, a(9), -25), E('corda_corta', 1.7, -16), E('impacto_grave', 3.9, sai=0.6), E('impacto_grave', a(5) + 1.5, sai=0.6), L('vento_montanha', a(9), a(17), -20),
      E('raspao_rocha', a(8) + 1.0, -20), E('raspao_rocha', a(11) + 0.4, -20), E('corda_corta', b(16) - 0.7, -16), E('impacto_grave', b(16) + 0.9, sai=0.8), L('vento_montanha', a(17), a(22), -25),
      E('gota_caverna', a(18) + 1.0), E('raspao_rocha', a(20) + 0.6, -20), E('raspao_rocha', a(21) + 1.0, -20), L('grilos_noite', a(22), a(25), -26), E('passos_terra', a(22) + 1.5, -20, dur=1.6, sai=0.3), L('vento_montanha', a(25) - 0.1, DUR, -26)]
json.dump({'trilha_rel': -21, 'silencios_trilha': [[round(b(16) - 0.9, 2), round(b(16) + 0.1, 2)], [round(a(19) - 0.3, 2), round(a(19), 2)]], 'efeitos': ef}, open('som.json', 'w'), indent=1)
