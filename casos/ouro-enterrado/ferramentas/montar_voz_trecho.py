"""Encaixa a voz do trecho (Cassio Cruz, saida/audio/voz_trecho.mp3) nos MESMOS instantes de frase
que o trecho já usa (narracao/frases.json), para que cortes, efeitos e imagem fiquem iguais.
Cada frase é cortada pelos tempos por letra e só acelera (rubberband, sem mudar o tom) se não couber.
Grava saida/audio/voz_pt.wav (16,3 s) e narracao/palavras.txt. Guarda a versão anterior uma vez."""
import json, re, pathlib, subprocess, shutil

CASO = pathlib.Path(__file__).resolve().parent.parent
DUR = 16.3
A = CASO / 'saida' / 'audio'
a = json.load(open(CASO / 'narracao' / 'alinhamento_trecho.json', encoding='utf-8'))
fr, S, E, L = a['frases'], a['inicio'], a['fim'], a['letras']
antes = json.load(open(CASO / 'narracao' / 'frases.json', encoding='utf-8'))
inicios = [f['inicio'] for f in antes[:len(fr)]] + [DUR - 0.05]

# guarda a voz anterior (Cicero) uma vez
velho = A / 'cicero'; velho.mkdir(exist_ok=True)
for p in (A / 'voz_pt.wav', CASO / 'narracao' / 'palavras.txt'):
    if not (velho / p.name).exists():
        shutil.copy2(p, velho / p.name)

chaves = []
for linha in (CASO / 'ROTEIRO_PT.md').read_text(encoding='utf-8').splitlines():
    m = re.match(r'^\|\s*(\d+)\s*\|\s*([\d,]+)\s*\|[^|]*\|\s*([^|]+?)\s*\|', linha)
    if m:
        chaves.append([('**' in w) for w in m.group(3).split(' ')])

palavras, filtros, entradas, rel = [], [], [], []
for i, f in enumerate(fr):
    d, t = f['de'], f['ate'] - 1
    while L[t] == ' ': t -= 1
    a0, a1 = max(0, S[d] - 0.03), E[t] + 0.06
    dur = a1 - a0
    st = inicios[i]
    fat = max(1.0, dur / (inicios[i + 1] - 0.06 - st))
    rel.append({'n': f['n'], 'inicio': round(st, 3), 'fim': round(st + dur / fat, 3), 'fator': round(fat, 3)})
    w0, wi = None, 0
    for j in range(d, t + 2):
        ch = L[j] if j <= t else ' '
        if ch != ' ' and w0 is None: w0 = j
        if ch == ' ' and w0 is not None:
            w = ''.join(L[w0:j])
            wa = st + (S[w0] - a0) / fat; wb = st + (E[j - 1] - a0) / fat
            marca = chaves[i][wi] if wi < len(chaves[i]) else False
            palavras.append(f"{'*' if marca else ''}{w}|{wa:.3f}|{wb:.3f}")
            w0 = None; wi += 1
    entradas += ['-ss', f'{a0:.3f}', '-t', f'{dur:.3f}', '-i', str(A / 'voz_trecho.mp3')]
    filtros.append(f'[{i}:a]aresample=48000,rubberband=tempo={fat:.4f}:pitchq=quality,adelay={int(st*1000)}|{int(st*1000)}[v{i}]')

fc = ';'.join(filtros) + ';' + ''.join(f'[v{i}]' for i in range(len(fr))) + f'amix=inputs={len(fr)}:normalize=0,apad,atrim=0:{DUR},aformat=channel_layouts=stereo[out]'
(A / 'voz_trecho.fc').write_text(fc)
subprocess.run(['ffmpeg', '-y', '-v', 'error', *entradas, '-/filter_complex', str(A / 'voz_trecho.fc'),
                '-map', '[out]', '-ar', '48000', str(A / 'voz_pt.wav')], check=True)
(CASO / 'narracao' / 'palavras.txt').write_text(';'.join(palavras), encoding='utf-8')
json.dump(rel, open(CASO / 'narracao' / 'frases_trecho.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for r in rel: print(r)
