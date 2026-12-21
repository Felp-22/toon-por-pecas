# Gera stalin2d/tempos.js (formato do motor) a partir de tempos_2d.json + palavras_2d.json (voz aprovada r8 + cauda do CTA).
import json, sys
B = r'C:\Trabalho\producao-nullnuclear\trabalho\2d_stalin'
T = json.load(open(B + r'\tempos_2d.json', encoding='utf-8'))
P = json.load(open(B + r'\palavras_2d.json', encoding='utf-8'))
fr = []
for f in T['frases']:
    ws = [{'w': p['w'], 's': round(p['s'], 3), 'e': round(p['e'], 3)} for p in P if p['frase'] == f['n']]
    n_txt = len(f['texto'].split())
    if len(ws) != n_txt: print('AVISO frase', f['n'], len(ws), n_txt, f['texto'])
    fr.append({'n': f['n'], 'texto': f['texto'], 's': f['s'], 'e': f['e'], 'palavras': ws})
saida = r'C:\Trabalho\producao-nullnuclear\tp-2d-stalin\stalin2d\tempos.js'
open(saida, 'w', encoding='utf-8').write('window.TEMPOS = ' + json.dumps({'duracao': T['duracao'], 'frases': fr}, ensure_ascii=False, indent=1) + ';\n')
print('ok', len(fr), T['duracao'])
