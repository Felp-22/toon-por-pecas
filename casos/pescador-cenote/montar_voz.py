# Junta as partes da narração exatamente como saíram (sem cortar, acelerar nem pôr pausa) e mede os tempos reais de cada frase e palavra.
# Gera voz_final.wav, palavras.txt (palavra|início|fim), encaixe.json (frases), tempo.json (mapa tempo novo -> tempo das cenas)
# e relatorio_voz.md. Uso (dentro de narracao/): python -I ../montar_voz.py
import json, subprocess, numpy as np, soundfile as sf
SR = 44100
audio, palavras, encaixe, off = [], [], [], 0.0
for i in (1, 2):
    al = json.load(open(f'nassif_parte{i}_alinhamento.json', encoding='utf8'))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'nassif_parte{i}.mp3', '-ac', '1', '-ar', str(SR), '_tmp_in.wav'], check=True)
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

# Mapa de tempo: as cenas foram desenhadas sobre a narração antiga (will_antiga/). O texto é o mesmo, palavra por palavra,
# então cada começo e fim de frase (e cada pontuação no meio) da voz nova puxa o mesmo ponto da cena.
antigas = [(p.split('|')[0], float(p.split('|')[1]), float(p.split('|')[2])) for p in open('will_antiga/palavras.txt', encoding='utf8').read().split(';')]
assert [a[0] for a in antigas] == [p[0] for p in palavras[:len(antigas)]], 'palavras não batem'
ini_frase, n = set(), 0
for e in encaixe: ini_frase.add(n); n += len(e[3].split())
pontos = [(0.0, 0.0)]
for i, ((w, a, b), (_, oa, ob)) in enumerate(zip(palavras, antigas)):
    if i in ini_frase or (i and antigas[i - 1][0][-1] in '.,:'): pontos.append((a, oa))
    if i + 1 in ini_frase or w[-1] in '.,:': pontos.append((b, ob))
limpos = [pontos[0]]
for p in pontos[1:]:
    if p[0] - limpos[-1][0] > 0.12 and p[1] - limpos[-1][1] > 0.12: limpos.append(p)
dur = round(palavras[-1][2] + 0.8, 2)
u = limpos[-1]; limpos.append((dur + 5, u[1] + dur + 5 - u[0]))   # depois da última frase antiga, segue em tempo real
json.dump({'dur': dur, 'pontos': [[round(a, 3), round(b, 3)] for a, b in limpos]}, open('tempo.json', 'w'))
razoes = [(round((b1 - b0_) / (a1 - a0_), 2), round(a0_, 1), round(a1, 1)) for (a0_, b0_), (a1, b1) in zip(limpos, limpos[1:])]
rel = ['# Narração (Nassif, eleven_v4_turbo, velocidade 1.0, sem cortes nem pausas colocadas)', '', f'Duração do áudio: {len(voz)/SR:.2f} s. Vídeo: {dur:.2f} s.', '',
       '| # | Início | Fim | Frase |', '|---|---|---|---|'] + [f'| {i+1} | {a:.2f} | {b:.2f} | {f} |' for i, (a, b, _, f) in enumerate(encaixe)]
open('relatorio_voz.md', 'w', encoding='utf8').write('\n'.join(rel) + '\n')
print('audio', round(len(voz) / SR, 2), 'video', dur, 'pontos', len(limpos)); print('mais lentos', sorted(razoes)[:8]); print('mais rápidos', sorted(razoes)[-8:])
