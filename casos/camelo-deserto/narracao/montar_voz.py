"""Prepara a voz do vídeo inteiro SEM mexer nela: não acelera, não corta e não põe pausa.
Só converte o mp3 gravado para wav 48 kHz e tira o tempo de cada palavra dos tempos por letra que o serviço devolveu.
Sai: voz.wav e palavras.json (cada palavra com início e fim, frase e destaque). Uso (na pasta narracao): python montar_voz.py"""
import os, json, subprocess
aqui = os.path.dirname(os.path.abspath(__file__))
rot = json.load(open(os.path.join(aqui, 'roteiro.json'), encoding='utf-8'))
v = json.load(open(os.path.join(aqui, 'voz_letras_1.json'), encoding='utf-8'))
txt, ini, fim = v['texto'], v['inicio'], v['fim']
assert ''.join(v['letras']) == txt, 'os tempos por letra não batem com o texto'
frases = rot['frases']; pos = 0; pal = []; linhas = []
for n, f in enumerate(frases):
    i = txt.index(f['pt'], pos); j = i + len(f['pt']); pos = j; p = i
    for w in txt[i:j].split(' '):
        limpa = w.strip('.,!?;:')
        pal.append({'w': limpa, 'a': round(ini[p], 3), 'b': round(fim[p + len(w) - 1], 3), 'frase': n + 1,
                    'chave': bool(f['chave']) and limpa.lower() == f['chave'].lower(), 'fimFrase': w[-1] in '.!?'})
        p += len(w) + 1
    linhas.append((n + 1, ini[i], fim[j - 1]))
for n in range(len(frases)):                                   # palavra-chave repetida na frase: vale só a última
    idx = [q for q, x in enumerate(pal) if x['frase'] == n + 1 and x['chave']]
    for q in idx[:-1]: pal[q]['chave'] = False
dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(aqui, 'voz_bruta_1.mp3')]).strip())
json.dump({'duracao': round(dur, 3), 'fator': 1, 'modelo': 'eleven_v4_turbo', 'palavras': pal}, open(os.path.join(aqui, 'palavras.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', os.path.join(aqui, 'voz_bruta_1.mp3'), '-ac', '1', '-ar', '48000', os.path.join(aqui, 'voz.wav')])
json.dump([{'n': n, 'a': round(a, 2), 'b': round(b, 2)} for n, a, b in linhas], open(os.path.join(aqui, 'tempos_frases.json'), 'w'), indent=0)
ant = 0
for n, a, b in linhas: print(f'{n:2d} {a:6.2f}-{b:6.2f}  pausa antes {a - ant:5.2f}'); ant = b
print('palavras', len(pal), '| duração', dur)
