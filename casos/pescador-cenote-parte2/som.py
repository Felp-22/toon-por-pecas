# Efeitos da parte 2: só sons já gravados da parte 1, presos às frases (narracao/encaixe.json).
import json
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
ef = [L('ambiente_gruta', 0, a(7), -25), E('gota_caverna', 0.6), E('impacto_grave', 3.6, sai=0.6), E('gota_caverna', a(4) + 1.2), E('mergulho', a(5) + 2.4), E('bolhas', a(5) + 3.4),
      L('ambiente_subaquatico', a(7), a(7) + 3.6), E('nado_rapido', a(7) + 0.2), E('respiracao_emergir', a(7) + 3.5), L('ambiente_gruta', a(8) - 0.3, a(18), -25),
      E('gota_caverna', a(8) + 1.0), L('grilos_noite', a(9), b(9), -24), E('gota_caverna', a(10) + 1.0), E('tique_taque', a(12), rel=-20, dur=round(b(13) - a(12), 2), sai=0.3),
      E('impacto_grave', a(13), sai=0.6), E('bolhas', a(14) + 2.3), E('bolhas', a(14) + 3.3), E('respiracao_emergir', a(15) + 1.6), E('passos_terra', a(16) + 0.4, -20, dur=1.6, sai=0.3),
      E('passos_terra', a(16) + 2.8, -20, dur=1.8, sai=0.3), E('bolhas', a(17) + 0.4), E('mergulho', a(18)), L('ambiente_subaquatico', a(18), b(18) + 0.3), E('nado_lento', a(18) + 0.3, -20, dur=2.6, sai=0.4),
      L('ambiente_mata', a(19) - 0.3, b(19) + 0.2, -24), E('passos_terra', a(19) + 0.6, -20, dur=1.5, sai=0.3), L('ambiente_mata', a(21) - 0.1, DUR, -25)]
json.dump({'trilha_rel': -21, 'silencios_trilha': [[round(b(1) - 1.1, 2), round(b(1) - 0.7, 2)], [round(a(13) - 0.35, 2), round(a(13), 2)]], 'efeitos': ef}, open('som.json', 'w'), indent=1)
