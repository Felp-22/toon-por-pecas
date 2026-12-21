# gera tempos.js (formato do motor) a partir dos tempos por palavra da voz aprovada do Vargas
import json, re, sys
base = 'C:/Trabalho/producao-nullnuclear/'
nar = open(base + 'tp-2d-vargas/casos/heroi_vargas/narracao.js', encoding='utf8').read()
pal = json.loads(re.search(r'PALAVRAS = (\[.*?\]);', nar, re.S).group(1))
cta = json.loads(re.search(r'CTA_PALAVRAS = (\[.*?\]);', open(base + 'trabalho/2d_vargas/voz/cta_palavras.js', encoding='utf8').read(), re.S).group(1))
fr = json.load(open(base + 'trabalho/2d_vargas/voz/tempos.json', encoding='utf8'))['frases']
todas = pal + cta
out = []
for f in fr:
    ws = [{'w': w, 's': s, 'e': e} for w, s, e in todas if f['s'] - .06 <= s <= f['e'] + .02]
    out.append({'n': f['n'], 'texto': f['texto'], 's': ws[0]['s'], 'e': ws[-1]['e'], 'palavras': ws})
usadas = sum(len(o['palavras']) for o in out)
assert usadas == len(todas), (usadas, len(todas))
for o in out: print(o['n'], o['s'], o['e'], ' '.join(w['w'] for w in o['palavras']))
open(base + '2d_vargas/tempos.js', 'w', encoding='utf8').write('window.TEMPOS = ' + json.dumps({'duracao': 73.70, 'frases': out}, ensure_ascii=False, indent=1) + ';\n')
