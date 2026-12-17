"""Corta um bloco de fala (várias frases do mesmo personagem geradas numa chamada só) em uma fala por arquivo.
Usa os tempos por letra que a ElevenLabs devolve. Cada frase vai do meio da pausa anterior ao meio da pausa seguinte (no máximo 0,15 s de folga).
Uso: python -I cortar_blocos.py <bloco.mp3> <bloco.json> <saida_dir> F34 F36 ...   (os ids na ordem das frases do bloco)"""
import sys, json, re, pathlib, subprocess
mp3, js, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]), pathlib.Path(sys.argv[3]); ids = sys.argv[4:]
d = json.loads(js.read_text(encoding='utf-8')); al = d['alinhamento']; txt = ''.join(al['characters'])
s, e = al['character_start_times_seconds'], al['character_end_times_seconds']
frases = []
for m in re.finditer(r'\]\s*([^\[]+)', txt):
    for n in re.finditer(r'[^.?!]+[.?!]*', m.group(1)):  # uma frase termina em . ? ou !
        a, b = m.start(1) + n.start(), m.start(1) + n.end() - 1
        while a < b and txt[a] == ' ': a += 1
        while b > a and txt[b] == ' ': b -= 1
        if b > a: frases.append((txt[a:b + 1], s[a], e[b]))
assert len(frases) == len(ids), (len(frases), ids, [f[0] for f in frases])
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(mp3)], capture_output=True, text=True).stdout)
for k, (fid, (texto, a, b)) in enumerate(zip(ids, frases)):
    ini = max(0, a - 0.15) if k == 0 else max(a - 0.15, (frases[k - 1][2] + a) / 2)
    fim = min(dur, b + 0.15) if k == len(frases) - 1 else min(b + 0.15, (b + frases[k + 1][1]) / 2)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{ini:.3f}', '-to', f'{fim:.3f}', '-i', str(mp3), '-c:a', 'libmp3lame', '-b:a', '128k', str(out / f'{fid}.mp3')], check=True)
    (out / f'{fid}.json').write_text(json.dumps({'texto': texto, 'bloco': mp3.name, 'inicio_no_bloco': round(ini, 3), 'fim_no_bloco': round(fim, 3)}, ensure_ascii=False), encoding='utf-8')
    print(fid, f'{ini:.2f}-{fim:.2f}', texto.encode('ascii', 'replace').decode())
