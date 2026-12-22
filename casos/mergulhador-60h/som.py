# Efeitos do caso: sons da ElevenLabs presos às frases (narracao/encaixe.json). Uso (na pasta do caso): python som.py
import json
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
ef = [L('ambiente_subaquatico', 0, a(4) - 0.2), E('casco_metal', 0.3), E('bolhas', a(2) + 0.6), E('impacto_grave', a(3) + 2.4, sai=0.6),
      E('onda_tempestade', a(5) + 2.9, -16), E('mergulho', a(6) + 0.3), L('ambiente_subaquatico', a(6), a(9)), E('casco_metal', a(7) + 1.2), E('bolhas', a(7) + 2.2), E('impacto_grave', b(7) - 0.5, sai=0.6),
      E('impacto_grave', a(8) + 3.0, sai=0.6), E('mergulho', a(9) + 2.2), E('carimbo', a(10) + 1.9), E('respiracao_capacete', a(11) + 2.6),
      L('ambiente_subaquatico', a(12), DUR, -24), E('respiracao_capacete', a(12) + 0.4), E('respiracao_capacete', a(13)), E('nado_lento', a(14), -20, dur=3.0, sai=0.4), E('casco_metal', a(15) + 0.5),
      E('bolhas', a(16) + 0.4), E('gota_caverna', a(17) + 0.4), E('respiracao_capacete', a(18)),
      E('impacto_grave', a(19), sai=0.5), E('impacto_grave', a(19) + 1.15, sai=0.5), E('impacto_grave', a(19) + 2.3, sai=0.5),
      E('respiracao_capacete', a(20) + 0.5), E('tique_taque', a(22), -20, dur=round(a(24) - a(22), 2), sai=0.3), E('raspao_rocha', a(24) + 1.1, -20), E('impacto_grave', a(24) + 1.3, sai=0.6), E('bolhas', a(25))]
json.dump({'trilha_rel': -21, 'silencios_trilha': [[round(a(21) - 0.45, 2), round(a(21), 2)], [round(a(24) + 0.6, 2), round(a(24) + 1.2, 2)]], 'efeitos': ef}, open('som.json', 'w'), indent=1)
