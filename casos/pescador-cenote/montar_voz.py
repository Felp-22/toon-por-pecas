# Corta a narração bruta em frases (pelos tempos da ElevenLabs), põe cada frase no instante da frase original
# e acelera só a frase que não cabe na janela. Gera voz_final.wav, palavras.txt (palavra|início|fim) e relatorio_voz.md.
import json, subprocess, numpy as np, soundfile as sf
frases = json.load(open('frases.json', encoding='utf8'))
al = json.load(open('voz_bruta_alinhamento.json', encoding='utf8'))
txt, ch, a0, b0 = al['texto'], al['alinhamento']['characters'], al['alinhamento']['character_start_times_seconds'], al['alinhamento']['character_end_times_seconds']
assert ''.join(ch) == txt
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'voz_bruta.mp3', '-ac', '1', '-ar', '44100', 'voz_bruta.wav'], check=True)
y, sr = sf.read('voz_bruta.wav')
DUR = 117.0
saida = np.zeros(int(DUR * sr) + sr)
pos = 0; fim_ant = -1; encaixe = []; palavras = []; rel = ['| # | Início usado a fim da janela original | Fala PT (pausas internas encurtadas) | Aceleração | Fim real |', '|---|---|---|---|---|']
for i, (wa, wb, f) in enumerate(frases):
    ini = txt.index(f, pos); fim = ini + len(f); pos = fim
    idx = [k for k in range(ini, fim) if not ch[k].isspace()]
    s, e = a0[idx[0]], b0[idx[-1]]
    prox = frases[i + 1][0] if i + 1 < len(frases) else DUR
    janela = max(wb - wa, 0.3)
    wa = max(wa, fim_ant + 0.12)                     # nunca encavala na frase anterior
    fim_max = min(wb + 0.35, prox + 0.25 - 0.12)     # pode empurrar a próxima no máximo 0,25 s
    # pausas longas DENTRO da frase (reticências, vírgulas): se a frase não cabe, encurta a pausa para 0,22 s
    # antes de acelerar, para acelerar menos (acelerar muito deixa a voz robótica)
    pal = []; w0 = None
    for k in range(ini, fim + 1):
        c = txt[k] if k < fim else ' '
        if c.isspace():
            if w0 is not None: pal.append((a0[w0], b0[k - 1])); w0 = None
        elif w0 is None: w0 = k
    cortes = []                                      # (início do corte no áudio bruto, duração removida)
    if (e - s) / (fim_max - wa) > 1.08:
        for (pa, pb), (qa, qb) in zip(pal, pal[1:]):
            if qa - pb > 0.3: cortes.append((pb + 0.11, qa - pb - 0.22))
    m = lambda x: x - sum(d for c0, d in cortes if c0 < x)   # tempo bruto -> tempo depois dos cortes
    fala = m(e) - m(s)
    if fala / (fim_max - wa) > 1.15:                 # não cabe: adianta o começo, se houver pausa antes
        wa = max(fim_ant + 0.15, wa - 0.6, wa - (fala / 1.15 - (fim_max - wa)))
    if fala / (fim_max - wa) > 1.2:                  # ainda rápido demais: empurra a próxima frase até 0,5 s (no lugar de acelerar mais)
        fim_max = min(wb + 0.75, prox + 0.5 - 0.12, wa + fala / 1.2)
    fator = max(1.0, fala / (fim_max - wa))
    pedacos, x0 = [], s - 0.03
    for c0, d in cortes: pedacos.append(y[int(x0 * sr):int(c0 * sr)]); x0 = c0 + d
    pedacos.append(y[int(x0 * sr):int((e + 0.06) * sr)])
    trecho = np.concatenate(pedacos)
    sf.write('_tmp_in.wav', trecho, sr)
    filtros = f'atempo={fator:.4f}' if fator > 1.0001 else 'anull'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '_tmp_in.wav', '-af', filtros + ',afade=t=in:d=0.02,areverse,afade=t=in:d=0.04,areverse', '_tmp_out.wav'], check=True)
    t, _ = sf.read('_tmp_out.wav')
    p0 = int(wa * sr); saida[p0:p0 + len(t)] += t[:len(saida) - p0]
    # palavras
    w, wa_, wb_ = '', None, None
    for k in range(ini, fim + 1):
        c = txt[k] if k < fim else ' '
        if c.isspace():
            if w: palavras.append((w, wa + (m(wa_) - m(s) + 0.03) / fator, wa + (m(wb_) - m(s) + 0.03) / fator)); w = ''
        else:
            if not w: wa_ = a0[k]
            w += c; wb_ = b0[k]
    fim_ant = wa + (fala + 0.09) / fator
    encaixe.append([round(wa, 3), round(fim_ant, 3), round(fator, 3), f])
    rel.append(f'| {i+1} | {wa:.2f} a {wb:.2f} ({janela:.2f} s) | {fala:.2f} s | {fator:.3f} | {wa + (fala + 0.09) / fator:.2f} |')
saida = saida[:int(DUR * sr)]
sf.write('voz_final.wav', saida, sr)
open('palavras.txt', 'w', encoding='utf8').write(';'.join(f'{w}|{a:.3f}|{b:.3f}' for w, a, b in palavras))
open('relatorio_voz.md', 'w', encoding='utf8').write('# Encaixe da narração\n\nCada frase começa no mesmo instante da frase original. Aceleração só onde a fala não cabe.\n\n' + '\n'.join(rel) + '\n')
json.dump(encaixe, open('encaixe.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print('ok', len(encaixe))
