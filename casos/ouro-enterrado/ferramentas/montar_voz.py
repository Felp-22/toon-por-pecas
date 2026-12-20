"""Encaixa a narração única (saida/audio/voz.mp3) nos instantes das frases originais.
Cada frase é cortada pelos tempos por letra, acelerada (rubberband, sem mudar o tom) e posta
no instante da frase original (pode adiantar até 0,3 s ou atrasar se a anterior ainda fala).
Grava saida/audio/voz_pt.wav (76,75 s), narracao/palavras.txt (palavra|inicio|fim;...) e narracao/frases.json."""
import json, re, pathlib, subprocess

CASO = pathlib.Path(__file__).resolve().parent.parent
DUR = 76.75
a = json.load(open(CASO / 'narracao' / 'alinhamento.json', encoding='utf-8'))
fr, S, E, L = a['frases'], a['inicio'], a['fim'], a['letras']

# palavras-chave (negrito) por frase, na ordem
chaves = []
for linha in (CASO / 'ROTEIRO_PT.md').read_text(encoding='utf-8').splitlines():
    m = re.match(r'^\|\s*(\d+)\s*\|\s*([\d,]+)\s*\|[^|]*\|\s*([^|]+?)\s*\|', linha)
    if m:
        ws = m.group(3).split(' ')
        chaves.append([('**' in w) for w in ws])

orig = [f['inicio'] for f in fr] + [DUR - 0.15]
cur, saida, palavras, filtros, entradas = 0.0, [], [], [], []
for i, f in enumerate(fr):
    d, t = f['de'], f['ate'] - 1
    while L[t] == ' ': t -= 1
    a0, a1 = max(0, S[d] - 0.03), E[t] + 0.06
    dur = a1 - a0
    st = 0.0 if i == 0 else max(orig[i] - 0.3, cur + 0.06)
    precisa = dur / (orig[i + 1] + 0.3 - st - 0.06)
    fat = min(1.42, max(1.2, precisa))
    cur = st + dur / fat
    saida.append({'n': f['n'], 'inicio': round(st, 3), 'fim': round(cur, 3), 'fator': round(fat, 3), 'original': f['inicio']})
    # palavras
    k, w0, wi = d, None, 0
    texto = f['texto']
    for j in range(d, t + 2):
        ch = L[j] if j <= t else ' '
        if ch != ' ' and w0 is None: w0 = j
        if ch == ' ' and w0 is not None:
            w = ''.join(L[w0:j])
            wa = st + (S[w0] - a0) / fat; wb = st + (E[j - 1] - a0) / fat
            marca = chaves[i][wi] if wi < len(chaves[i]) else False
            palavras.append(f"{'*' if marca else ''}{w}|{wa:.3f}|{wb:.3f}")
            w0 = None; wi += 1
    entradas += ['-ss', f'{a0:.3f}', '-t', f'{dur:.3f}', '-i', str(CASO / 'saida' / 'audio' / 'voz.mp3')]
    filtros.append(f'[{i}:a]aresample=48000,rubberband=tempo={fat:.4f}:pitchq=quality,adelay={int(st*1000)}|{int(st*1000)}[v{i}]')

fc = ';'.join(filtros) + ';' + ''.join(f'[v{i}]' for i in range(len(fr))) + f'amix=inputs={len(fr)}:normalize=0,apad,atrim=0:{DUR},aformat=channel_layouts=stereo[out]'
(CASO / 'saida' / 'audio' / 'voz_pt.fc').write_text(fc)
subprocess.run(['ffmpeg', '-y', '-v', 'error', *entradas, '-/filter_complex', str(CASO / 'saida' / 'audio' / 'voz_pt.fc'),
                '-map', '[out]', '-ar', '48000', str(CASO / 'saida' / 'audio' / 'voz_pt.wav')], check=True)
(CASO / 'narracao' / 'palavras.txt').write_text(';'.join(palavras), encoding='utf-8')
json.dump(saida, open(CASO / 'narracao' / 'frases.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for s in saida: print(s)
