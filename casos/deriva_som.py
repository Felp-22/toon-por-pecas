# Efeitos dos casos de deriva, só sons já gravados, presos às frases. Uso (na pasta do caso): python ../deriva_som.py micronesia|alvarenga
import json, sys
S = json.load(open('narracao/encaixe.json', encoding='utf8')); DUR = json.load(open('narracao/tempo.json'))['dur']
a = lambda n: S[n - 1][0]; b = lambda n: S[n - 1][1]
E = lambda arq, t, rel=-17, **k: dict(arq=arq, t=round(t, 2), rel=rel, **k)
L = lambda arq, t0, t1, rel=-23: E(arq, t0, rel, dur=round(t1 - t0, 2), entra=0.3, sai=0.4)
if sys.argv[1] == 'micronesia':
    ef = [L('riacho', 0, a(7), -24), E('impacto_grave', a(2) + 1.5, sai=0.6), E('onda_tempestade', a(7) + 0.2, -16), E('trovao', a(7) + 1.2, -18), E('onda_tempestade', a(9), -18), E('impacto_grave', a(6) + 0.2, sai=0.6),
          E('tique_taque', a(12), -20, dur=1.8, sai=0.3), E('carimbo', a(14) + 1.2), L('grilos_noite', a(15), b(15) + 0.4, -24), L('riacho', a(16), a(21), -24), E('impacto_grave', a(19) + 5.0, sai=0.6), L('riacho', a(25), DUR, -24)]
    sil = [[round(a(13) - 0.1, 2), round(a(13) + 0.6, 2)], [round(a(23) - 0.3, 2), round(a(23), 2)]]
else:
    ef = [L('riacho', 0, a(6), -24), E('onda_tempestade', a(6), -16), E('trovao', a(6) + 0.9, -18), E('raspao_rocha', a(7) + 0.1, -20), E('clique_lanterna', a(8) + 1.4), E('bolhas', a(12) + 2.4), E('mergulho', a(12) + 0.4, -19),
          L('riacho', a(11), a(13), -24), E('onda_tempestade', a(13), -20), L('grilos_noite', a(16), b(17), -24), E('casco_metal', a(18) + 0.2), L('grilos_noite', a(20), b(20), -24),
          E('nado_rapido', a(22) + 0.3, -20), E('mergulho', a(22) + 0.2), E('impacto_grave', a(25) + 1.0, sai=0.6), E('carimbo', a(26) + 2.3), L('riacho', a(27), DUR, -24)]
    sil = [[round(a(16) - 0.3, 2), round(a(16), 2)], [round(a(19) - 0.2, 2), round(a(19), 2)]]
json.dump({'trilha_rel': -21, 'silencios_trilha': sil, 'efeitos': ef}, open('som.json', 'w'), indent=1)
