# Efeitos da história da Juliane, presos às frases. Uso (na pasta do caso): python ../juliane_som.py 1|2
import json, sys
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
if sys.argv[1] == '1':
    ef = [E('corrente_forte', 0.2, -18), E('impacto_grave', a(1) + 3.2, sai=0.6), L('selva_passaros', a(2), a(4)), E('tique_taque', a(6) + 0.3, -20, dur=2.0, sai=0.3),
          E('trovao', a(6) + 3.4, -16), E('trovao', a(7) + 0.3, -16), E('impacto_grave', a(8) + 0.6, sai=0.6), E('corrente_forte', a(9) + 0.2, -18), E('impacto_grave', a(10) - 0.2, sai=0.6),
          L('selva_passaros', a(10), a(20) - 0.2), E('passos_terra', a(16) + 0.2, -20, dur=2.4, sai=0.4), L('ambiente_mata', a(20), a(23), -25), L('riacho', a(23), DUR, -22), E('impacto_grave', a(24) + 2.0, sai=0.6)]
    sil = [[round(a(8) - 0.3, 2), round(a(8), 2)], [round(a(10) - 0.1, 2), round(a(10) + 0.5, 2)]]
else:
    ef = [L('selva_passaros', 0, a(3)), L('riacho', a(3), a(5)), E('mergulho', a(4) + 0.2, -19), L('ambiente_mata', a(5), a(10), -24), E('impacto_grave', a(7) + 0.3, sai=0.6),
          L('riacho', a(10), a(11)), E('passos_terra', a(10) + 0.2, -20, dur=1.6, sai=0.3), L('selva_passaros', a(11), a(13)), L('riacho', a(13), a(15), -22), E('impacto_grave', a(13) + 2.4, sai=0.6),
          E('gota_caverna', a(16) + 3.0), L('grilos_noite', a(18), b(18) + 0.3, -23), L('selva_passaros', a(19), a(21)), E('passos_terra', a(20) + 0.3, -20, dur=1.8, sai=0.3),
          E('nado_lento', a(22) + 0.2, -20, dur=3.0, sai=0.4), L('grilos_noite', a(25) + 3.0, b(25) + 0.2, -24), L('selva_passaros', a(26), DUR)]
    sil = [[round(a(9) - 0.3, 2), round(a(9), 2)], [round(a(24) - 0.2, 2), round(a(24) + 1.6, 2)]]
json.dump({'trilha_rel': -21, 'silencios_trilha': sil, 'efeitos': ef}, open('som.json', 'w'), indent=1)
