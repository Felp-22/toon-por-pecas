# Mede os tempos reais da narração (sem cortar, acelerar nem pausar): voz_final.wav, palavras.txt, encaixe.json. Uso (em narracao/): python -I ../montar_voz.py
import json, subprocess, soundfile as sf
al = json.load(open('nassif_parte_2_alinhamento.json', encoding='utf8'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'nassif_parte_2.mp3', '-ac', '1', '-ar', '44100', 'voz_final.wav'], check=True)
txt, ch = al['texto'], al['alinhamento']['characters']; a0, b0 = al['alinhamento']['character_start_times_seconds'], al['alinhamento']['character_end_times_seconds']
assert ''.join(ch) == txt
palavras, encaixe, pos = [], [], 0
for f in al['frases']:
    ini = txt.index(f, pos); pos = ini + len(f); w = ''; ps = []
    for k in range(ini, pos + 1):
        c = txt[k] if k < pos else ' '
        if c.isspace():
            if w: ps.append((w, wa, wb)); w = ''
        else:
            if not w: wa = a0[k]
            w += c; wb = b0[k]
    palavras += ps; encaixe.append([round(ps[0][1], 3), round(ps[-1][2], 3), 1.0, f])
open('palavras.txt', 'w', encoding='utf8').write(';'.join(f'{w.strip(chr(34))}|{a:.3f}|{b:.3f}' for w, a, b in palavras))
json.dump(encaixe, open('encaixe.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
dur = round(sf.info('voz_final.wav').duration + 0.8, 2); json.dump({'dur': dur}, open('tempo.json', 'w'))
for i, (a, b, _, f) in enumerate(encaixe): print(i + 1, a, b, f)
print('dur', dur)
