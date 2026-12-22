# Efeitos da parte 2: só sons já gravados (parte 1 e caso do cenote), presos às frases. Uso (na pasta do caso): python som.py
import json
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
ef = [L('ambiente_subaquatico', 0, a(5) - 0.2), E('casco_metal', 0.3), E('impacto_grave', a(2) + 0.5, sai=0.6), E('bolhas', a(4) + 0.4),
      E('onda_tempestade', a(5) + 3.6, -16), E('raspao_rocha', a(6) + 0.5), E('mergulho', a(8)), E('bolhas', a(8) + 0.8), L('ambiente_subaquatico', a(8), a(17) - 0.2),
      E('casco_metal', a(10) + 0.4), E('gota_caverna', a(11) + 0.3), E('tique_taque', a(12), -20, dur=2.2, sai=0.3), E('clique_lanterna', a(12) + 3.2), E('nado_lento', a(13), -20, dur=2.4, sai=0.4),
      E('impacto_grave', a(13) + 2.4, sai=0.6), E('respiracao_capacete', a(15) + 0.5), E('respiracao_capacete', a(15) + 3.4), E('bolhas', a(15) + 2.0), E('carimbo', a(16) + 3.0),
      E('casco_metal', a(17) + 0.3), E('tique_taque', a(17) + 0.4, -20, dur=3.6, sai=0.4), E('impacto_grave', a(19), sai=0.6), L('ambiente_mata', a(20), b(20) + 0.2, -25), E('passos_terra', a(20) + 0.3, -20, dur=1.8, sai=0.3),
      E('carimbo', a(22) + 2.4, -18), L('ambiente_subaquatico', a(23) - 0.1, DUR, -24)]
json.dump({'trilha_rel': -21, 'silencios_trilha': [[round(a(12) + 3.3, 2), round(a(12) + 3.9, 2)], [round(a(19) - 0.4, 2), round(a(19), 2)]], 'efeitos': ef}, open('som.json', 'w'), indent=1)
