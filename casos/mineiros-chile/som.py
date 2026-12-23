# Efeitos presos às frases (narracao/encaixe.json). Uso (na pasta do caso): python som.py
import json
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
ef = [E('mergulho', 0.7, -20), E('impacto_grave', 3.9, sai=0.6), L('ambiente_gruta', 3.9, a(3), -25), E('gota_caverna', a(2) + 1.0), E('desabamento', a(4) + 0.3, -16), E('passos_terra', a(5) + 0.2, -20, dur=2.2, sai=0.3),
      L('ambiente_gruta', a(5), a(10), -25), E('impacto_grave', a(7) + 2.6, sai=0.6), E('clique_lanterna', a(9) + 2.6), E('clique_lanterna', a(9) + 4.2), E('clique_lanterna', a(9) + 5.4), L('grilos_noite', a(10), a(11), -24),
      L('perfuratriz', a(11), a(12) + 1.6, -20), E('impacto_grave', a(12) + 1.6, sai=0.6), E('perfuratriz', a(13) + 0.4, -19, corte=1.6, sai=0.3), E('raspao_rocha', a(13) + 3.0, -20), E('impacto_grave', a(15) + 2.2, sai=0.6),
      E('comemoracao', a(16), -17), L('ambiente_gruta', a(18), a(21), -25), E('raspao_rocha', a(19) + 2.2, -20), E('nado_lento', a(20) + 0.6, -22, dur=2.0, sai=0.4), E('comemoracao', a(21) + 0.6, -18), E('comemoracao', a(23), -17)]
json.dump({'trilha_rel': -21, 'silencios_trilha': [[round(a(4) - 0.1, 2), round(a(4) + 0.5, 2)], [round(a(13) - 0.3, 2), round(a(13), 2)], [round(a(16) - 0.35, 2), round(a(16), 2)]], 'efeitos': ef}, open('som.json', 'w'), indent=1)
