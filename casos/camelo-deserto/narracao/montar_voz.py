"""Ajusta a voz bruta ao tempo do vídeo de referência SEM gerar de novo:
acelera tudo por igual (um fator só) e põe a última frase no instante da pausa final.
Sai: voz.wav (48 kHz) e palavras.json (cada palavra com início e fim já no tempo do vídeo).
Uso: python montar_voz.py"""
import os, json, subprocess
aqui = os.path.dirname(os.path.abspath(__file__))
rot = json.load(open(os.path.join(aqui, 'roteiro.json'), encoding='utf-8'))
v = json.load(open(os.path.join(aqui, 'voz_letras.json'), encoding='utf-8'))
txt, ini, fim = v['texto'], v['inicio'], v['fim']
DUR = 74.433          # duração do vídeo de referência
frases = rot['frases']; ult = frases[-1]; pen = frases[-2]
# onde cada frase fica no texto falado
pos = 0; faixa = []
for f in frases:
    i = txt.index(f['pt'], pos); j = i + len(f['pt']); faixa.append((i, j)); pos = j
i_ult = faixa[-1][0]
fim_pen, ini_ult = fim[faixa[-2][1] - 1], ini[i_ult]
corte = (fim_pen + ini_ult) / 2                      # ponto de corte, no silêncio antes da última frase
FATOR = round(fim_pen / pen['b'], 4)                  # um fator só: a penúltima frase termina onde termina no original
T_ULT = ult['a']                                      # a última frase entra no mesmo instante do original
def tempo(x): return x / FATOR if x < corte else T_ULT + (x - ini_ult) / FATOR
# palavras
pal = []; k = 0
for n, (i, j) in enumerate(faixa):
    chave = frases[n]['chave']
    p = i
    for w in txt[i:j].split(' '):
        a, b = ini[p], fim[p + len(w) - 1]
        limpa = w.strip('.,!?;:')
        pal.append({'w': limpa, 'a': round(tempo(a), 3), 'b': round(tempo(b), 3), 'frase': n + 1,
                    'chave': bool(chave) and limpa.lower() == chave.lower(), 'fimFrase': w[-1] in '.!?'})
        p += len(w) + 1
# quando a mesma palavra-chave aparece duas vezes na frase, vale só a última
for n in range(len(frases)):
    idx = [q for q, x in enumerate(pal) if x['frase'] == n + 1 and x['chave']]
    for q in idx[:-1]: pal[q]['chave'] = False
json.dump({'duracao': DUR, 'fator': FATOR, 'palavras': pal}, open(os.path.join(aqui, 'palavras.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
at = f'atempo={FATOR}'
filtro = (f"[0:a]atrim=0:{corte:.3f},asetpts=PTS-STARTPTS,{at},aresample=48000[a];"
          f"[0:a]atrim={corte:.3f},asetpts=PTS-STARTPTS,{at},aresample=48000,adelay={int(round((T_ULT - (ini_ult - corte) / FATOR) * 1000))}:all=1[b];"
          f"[a][b]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur={DUR},atrim=0:{DUR}[o]")
subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(aqui, 'voz_bruta.mp3'), '-filter_complex', filtro, '-map', '[o]', '-ac', '1', '-ar', '48000', os.path.join(aqui, 'voz.wav')])
print('fator', FATOR, '| corte', round(corte, 3), '| palavras', len(pal))
for n, (i, j) in enumerate(faixa):
    print(f"{n + 1:2d} {tempo(ini[i]):6.2f}-{tempo(fim[j - 1]):6.2f}  (orig {frases[n]['a']:5.2f}-{frases[n]['b']:5.2f})")
