# Lê a narração exatamente como saiu (sem cortar, acelerar nem pôr pausa) e mede os tempos reais de cada frase e palavra.
# Gera voz_final.wav, palavras.txt (palavra|início|fim), encaixe.json (frases), tempo.json (mapa tempo novo -> tempo das cenas)
# e relatorio_voz.md. Uso (dentro de narracao/): python -I ../montar_voz.py
import json, subprocess, numpy as np, soundfile as sf
SR = 44100
audio, palavras, encaixe, off = [], [], [], 0.0
for nome in ('nassif_final',):
    al = json.load(open(f'{nome}_alinhamento.json', encoding='utf8'))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{nome}.mp3', '-ac', '1', '-ar', str(SR), '_tmp_in.wav'], check=True)
    y, _ = sf.read('_tmp_in.wav'); audio.append(y)
    txt, ch = al['texto'], al['alinhamento']['characters']; a0, b0 = al['alinhamento']['character_start_times_seconds'], al['alinhamento']['character_end_times_seconds']
    assert ''.join(ch) == txt
    pos = 0
    for f in al['frases']:
        ini = txt.index(f, pos); pos = ini + len(f); w = ''; ps = []
        for k in range(ini, pos + 1):
            c = txt[k] if k < pos else ' '
            if c.isspace():
                if w: ps.append((w, off + wa, off + wb)); w = ''
            else:
                if not w: wa = a0[k]
                w += c; wb = b0[k]
        palavras += ps; encaixe.append([round(ps[0][1], 3), round(ps[-1][2], 3), 1.0, f])
    off += len(y) / SR
voz = np.concatenate(audio); sf.write('voz_final.wav', voz, SR)
open('palavras.txt', 'w', encoding='utf8').write(';'.join(f'{w}|{a:.3f}|{b:.3f}' for w, a, b in palavras))
json.dump(encaixe, open('encaixe.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)

# Mapa de tempo: as cenas foram desenhadas sobre a narração antiga (will_antiga/). A ligação é por frase: começo e fim de cada
# frase nova puxam o mesmo ponto da frase antiga que ela substitui; nas frases sem mudança, as pontuações do meio também.
velho = json.load(open('will_antiga/encaixe.json', encoding='utf8'))
antigas = [(p.split('|')[0], float(p.split('|')[1]), float(p.split('|')[2])) for p in open('will_antiga/palavras.txt', encoding='utf8').read().split(';')]
grupos, n = [], 0
for v in velho: k = len(v[3].split()); grupos.append(antigas[n:n + k]); n += k
assert len(grupos) == 39 and len(encaixe) == 39, (len(grupos), len(encaixe))
pontos, n = [(0.0, 0.0)], 0
for j, e in enumerate(encaixe[:-1]):                      # a última (chamada de seguir) não existia na voz antiga
    k = len(e[3].split()); novas = palavras[n:n + k]; n += k
    if j < 25: og = grupos[j]
    elif j == 25: og = grupos[25] + grupos[26]            # frase nova 26 = antigas 26 e 27
    else: og = grupos[j + 1]
    pontos.append((novas[0][1], og[0][1]))
    if [w[0] for w in novas] == [w[0] for w in og]:
        for i in range(1, k):
            if novas[i - 1][0][-1] in '.,:': pontos += [(novas[i - 1][2], og[i - 1][2]), (novas[i][1], og[i][1])]
    pontos.append((novas[-1][2], og[-1][2]))
limpos = [pontos[0]]
for p in pontos[1:]:
    if p[0] - limpos[-1][0] > 0.12 and p[1] - limpos[-1][1] > 0.12: limpos.append(p)
i = 1                                                       # salto de cena (mais de 2,5x): espalha pelo trecho anterior
while i < len(limpos) - 1:
    if (limpos[i + 1][1] - limpos[i][1]) / (limpos[i + 1][0] - limpos[i][0]) > 2.5: del limpos[i]; i = max(1, i - 1)
    else: i += 1
dur = round(palavras[-1][2] + 0.8, 2)
u = limpos[-1]; limpos.append((dur + 5, u[1] + dur + 5 - u[0]))   # depois da última frase antiga, segue em tempo real
json.dump({'dur': dur, 'pontos': [[round(a, 3), round(b, 3)] for a, b in limpos]}, open('tempo.json', 'w'))
razoes = [(round((b1 - b0_) / (a1 - a0_), 2), round(a0_, 1), round(a1, 1)) for (a0_, b0_), (a1, b1) in zip(limpos, limpos[1:])]
rel = ['# Narração (Nassif, eleven_v4_turbo, velocidade 1.0, sem cortes nem pausas colocadas)', '', f'Duração do áudio: {len(voz)/SR:.2f} s. Vídeo: {dur:.2f} s.', '',
       '| # | Início | Fim | Frase |', '|---|---|---|---|'] + [f'| {i+1} | {a:.2f} | {b:.2f} | {f} |' for i, (a, b, _, f) in enumerate(encaixe)]
open('relatorio_voz.md', 'w', encoding='utf8').write('\n'.join(rel) + '\n')
print('audio', round(len(voz) / SR, 2), 'video', dur, 'pontos', len(limpos)); print('mais lentos', sorted(razoes)[:8]); print('mais rápidos', sorted(razoes)[-8:])
