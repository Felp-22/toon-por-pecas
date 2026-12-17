"""Gera ROTEIRO_ORIGINAL.md e ROTEIRO_PT.md a partir de narracao/roteiro.json
e mostra quantas silabas por segundo cada frase em portugues vai precisar.
Uso: python roteiros_md.py <pasta narracao>"""
import json, re, sys, os
pasta = sys.argv[1]
R = json.load(open(os.path.join(pasta, 'roteiro.json'), encoding='utf-8'))

def silabas(t):
    t = t.lower().replace('eua', 'e u a').replace('ceo', 'ci e o').replace('ia ', 'i a ').replace('jd', 'jei di')
    return len(re.findall(r'[aeiouáéíóúâêôãõà]+', t))

def ss(x):
    return f'{int(x // 60)}:{x % 60:05.2f}'

o = ['# Roteiro original (fala da referência, com tempos)', '',
     'Transcrito da referência com marcação de tempo palavra por palavra (Whisper large-v3).',
     'Duração total da referência: 80,17 s. Sem fala entre 8,32 s e 10,96 s (logo da Nvidia).', '',
     '| # | Início | Fim | Fala original |', '|---|---|---|---|']
p = ['# Roteiro em português (1 para 1)', '',
     'Regra: cada frase original vira exatamente uma frase em português, na mesma ordem e na mesma janela de tempo.',
     'Nada foi inventado, cortado, juntado ou reescrito. Só adaptei palavras que não fazem sentido ao pé da letra (marcadas em "Nota").',
     'Quando a frase em português é mais longa, a voz é acelerada só naquela frase para caber na janela original.', '',
     '| # | Início | Fim | Original | Português | Sílabas/s necessárias | Nota |', '|---|---|---|---|---|---|---|']
for r in R:
    janela = r['b'] - r['a']
    o.append(f"| {r['n']} | {ss(r['a'])} | {ss(r['b'])} | {r['en']} |")
    p.append(f"| {r['n']} | {ss(r['a'])} | {ss(r['b'])} | {r['en']} | {r['pt']} | {silabas(r['pt']) / janela:.1f} | {r.get('nota', '')} |")
    print(r['n'], round(janela, 2), silabas(r['en']), silabas(r['pt']), round(silabas(r['pt']) / janela, 1))
o += ['', 'Texto corrido:', '', ' '.join(r['en'] for r in R)]
p += ['', 'Texto corrido (é exatamente o texto enviado uma única vez para a voz):', '', ' '.join(r['pt'] for r in R)]
open(os.path.join(pasta, 'ROTEIRO_ORIGINAL.md'), 'w', encoding='utf-8').write('\n'.join(o) + '\n')
open(os.path.join(pasta, 'ROTEIRO_PT.md'), 'w', encoding='utf-8').write('\n'.join(p) + '\n')
