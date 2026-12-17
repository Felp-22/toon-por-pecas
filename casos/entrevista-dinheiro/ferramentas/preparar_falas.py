"""Monta os pedidos de voz (um por fala) a partir de narracao/falas.json: texto em português + marcas de atuação.
Fala apertada (não cabe no tempo do original em ritmo normal) ganha [rushed]. Saída: narracao/pedido_R.json e pedido_C.json.
Uso: python -I preparar_falas.py <pasta do caso>"""
import sys, json, re, pathlib
caso = pathlib.Path(sys.argv[1]); F = json.loads((caso / 'narracao/falas.json').read_text(encoding='utf-8'))
ATUA = {  # tom de cada fala, igual ao da referência
 'F01': 'curious', 'F02': 'deadpan', 'F03': 'curious', 'F04': 'deadpan', 'F05': 'hopeful', 'F06': 'deadpan', 'F07': 'confident',
 'F08': 'polite', 'F09': 'smug', 'F10': 'hopeful', 'F11': 'deadpan', 'F12': 'matter-of-fact', 'F13': 'polite', 'F14': 'deadpan',
 'F15': 'confused', 'F16': 'annoyed', 'F17': 'curious', 'F18': 'deadpan', 'F19': 'cautious', 'F20': 'smug', 'F21': 'enthusiastic',
 'F22': 'eager', 'F23': 'matter-of-fact', 'F24': 'cheerful', 'F25': 'excited', 'F26': 'cheerful', 'F27': 'alarmed', 'F28': 'warm',
 'F29': 'pleased', 'F30': 'cheerful', 'F31': 'hopeful', 'F32': 'proud', 'F33': 'deadpan', 'F34': 'flustered', 'F35': 'suspicious',
 'F36': 'exasperated', 'F37': 'pointed', 'F38': 'pointed', 'F39': 'embarrassed', 'F40': 'indignant', 'F41': 'shouting, excited',
 'F42': 'serious', 'F43': 'proud', 'F44': 'sighs, defeated', 'F45': 'happy'}
def sil(t): return len(re.findall(r'[aeiouáéíóúâêôãõà]+', t.lower()))
out = {'R': [], 'C': []}
for i, f in enumerate(F):
    nx = F[i + 1]['inicio'] if i + 1 < len(F) else 60.75
    vaga = nx - f['inicio'] - 0.08; natural = sil(f['pt']) / 5.8 + 0.1
    tags = [ATUA[f['id']]] + (['rushed'] if natural / 1.05 > vaga else [])
    out[f['quem']].append({'id': f['id'], 'texto': ' '.join(f'[{t}]' for t in tags) + ' ' + f['pt']})
for q in out: (caso / f'narracao/pedido_{q}.json').write_text(json.dumps(out[q], ensure_ascii=False, indent=1), encoding='utf-8')
print({q: len(v) for q, v in out.items()}); [print(x['id'], x['texto']) for q in out for x in out[q]]
