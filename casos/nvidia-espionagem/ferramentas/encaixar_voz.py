"""Corta a narracao gerada frase por frase (pelos tempos por letra da ElevenLabs) e coloca
cada frase no instante em que a frase original comeca, acelerando so o necessario para caber.
Saida: voz_pt.wav (duracao total da referencia), palavras_pt.json (tempo de cada palavra no video)
e encaixe.json (fator de aceleracao por frase).
Uso: python encaixar_voz.py <pasta narracao> <duracao_total>"""
import sys, os, json, subprocess, re
import numpy as np, soundfile as sf
pasta, total = sys.argv[1], float(sys.argv[2])
R = json.load(open(os.path.join(pasta, 'roteiro.json'), encoding='utf-8'))
A = json.load(open(os.path.join(pasta, 'voz_alinhamento.json'), encoding='utf-8'))
al = A['alinhamento']; txt = A['texto']
ch, t0s, t1s = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
assert ''.join(ch) == txt, 'alinhamento nao bate com o texto'
SR = 44100
tmp = os.path.join(pasta, '_voz_bruta.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(pasta, 'voz_bruta.mp3'), '-ac', '1', '-ar', str(SR), tmp], check=True)
bruta, _ = sf.read(tmp)
saida = np.zeros(int(total * SR) + SR)
palavras, encaixe, pos = [], [], 0
for i, r in enumerate(R):
    k = txt.index(r['pt'], pos); fim = k + len(r['pt']); pos = fim
    letras = [j for j in range(k, fim) if ch[j].isalnum()]   # pontuacao final pode carregar a pausa
    ini_g, fim_g = t0s[letras[0]], t1s[letras[-1]]
    a, b = max(0, ini_g - 0.03), fim_g + 0.08
    prox = R[i + 1]['a'] if i + 1 < len(R) else total - 0.3
    janela = max(r['b'] - r['a'], prox - r['a'] - 0.06)   # pode usar a pausa antes da proxima frase
    dur = b - a
    fator = max(1.0, dur / janela)
    trecho = bruta[int(a * SR):int(b * SR)]
    if fator > 1.001:
        sf.write(tmp + '.in.wav', trecho, SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp + '.in.wav', '-af', f'atempo={fator:.4f}', tmp + '.out.wav'], check=True)
        trecho, _ = sf.read(tmp + '.out.wav')
    n = len(trecho); f = min(int(0.006 * SR), n // 4)
    trecho = trecho.copy(); trecho[:f] *= np.linspace(0, 1, f); trecho[-f:] *= np.linspace(1, 0, f)
    s = int(r['a'] * SR); saida[s:s + n] += trecho
    encaixe.append({'n': r['n'], 'inicio': r['a'], 'fim_original': r['b'], 'dur_gerada': round(dur, 3),
                    'janela': round(janela, 3), 'fator': round(fator, 3), 'fim_pt': round(r['a'] + n / SR, 3)})
    # palavras com tempo no video
    for m in re.finditer(r'\S+', r['pt']):
        j0, j1 = k + m.start(), k + m.end() - 1
        palavras.append({'f': r['n'], 'w': m.group(), 'a': round(r['a'] + (t0s[j0] - a) / fator, 3),
                         'b': round(r['a'] + (t1s[j1] - a) / fator, 3)})
saida = saida[:int(total * SR)]
pico = np.abs(saida).max()
if pico > 0.98: saida *= 0.98 / pico
sf.write(os.path.join(pasta, 'voz_pt.wav'), saida, SR)
json.dump(palavras, open(os.path.join(pasta, 'palavras_pt.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
json.dump(encaixe, open(os.path.join(pasta, 'encaixe.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for x in (tmp, tmp + '.in.wav', tmp + '.out.wav'):
    if os.path.exists(x): os.remove(x)
for e in encaixe:
    print(e['n'], e['dur_gerada'], e['janela'], e['fator'], e['fim_pt'], e['fim_original'])
print('duracao bruta', round(len(bruta) / SR, 2))
