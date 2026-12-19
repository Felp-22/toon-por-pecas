"""Encaixa a leitura v4 (speed 1,15) no tempo do original sem nova geração.

Original: frase 1 de 0 a 2,48 s, frase 2 de 2,78 a 4,16 s.
Regra do Orquestrador: aceleração local até 1,15 e fim da fala no máximo 0,5 s depois de 4,16 s.
Só recorta silêncios entre frases e acelera cada trecho por igual. Nenhuma palavra sai.
"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.io.wavfile import write
from scipy.ndimage import uniform_filter1d

s = 44100
TEMPO = 1.15
p = Path('saida/sinc')
fonte = p / 'voz.mp3'
reg = json.loads((p / 'voz.json').read_text(encoding='utf8'))
assert reg['modelo'] == 'eleven_v4'


def ler(filtro):
    return np.frombuffer(subprocess.check_output(
        ['ffmpeg', '-v', 'error', '-threads', '1', '-i', str(fonte), '-af', filtro,
         '-ac', '1', '-ar', str(s), '-f', 'f32le', '-']), np.float32).astype(float)


def env_db(x):
    return 10 * np.log10(uniform_filter1d(x * x, 441) + 1e-12)


bruto = ler('anull')
e = env_db(bruto)
print('Início bruto (dB a cada 10 ms):', [round(float(v), 1) for v in e[:round(.16 * s):441]])

# Trechos brutos: [início, fim]. O primeiro pula a folga da etiqueta de estilo, que não tem fala.
inicio = float(sys.argv[1]) if len(sys.argv) > 1 else 0.0
trechos = [(inicio, 3.60), (3.70, 4.64), (4.735, 5.52)]
pausas = [float(sys.argv[2]) if len(sys.argv) > 2 else .10, .0]
# Ligação arrastada entre "matava" e "gente" soa como "matava a gente": encurta só esse respiro.
if len(sys.argv) > 3:
    a, b = map(float, sys.argv[3].split('-'))
    trechos[-1:] = [(4.735, a), (b, 5.52)]
    pausas.append(.0)


def trecho(a, b):
    x = ler(f'atrim=start={a}:end={b},asetpts=PTS-STARTPTS,rubberband=tempo={TEMPO}:transients=crisp:formant=preserved:pitchq=quality')
    r = round(.006 * s)
    x[:r] *= np.linspace(0, 1, r)
    x[-r:] *= np.linspace(1, 0, r)
    return x


partes = [trecho(a, b) for a, b in trechos]
saida, ofs, pos = [], [], 0
for k, x in enumerate(partes):
    ofs.append(pos / s)
    saida.append(x)
    pos += len(x)
    if k < len(pausas):
        n = round(pausas[k] * s)
        saida.append(np.zeros(n))
        pos += n
voz = np.concatenate(saida)

# Mapa de tempo bruto -> tempo no filme, pela razão real de cada trecho.
razoes = [len(x) / s / (b - a) for x, (a, b) in zip(partes, trechos)]


def mapa(t):
    for (a, b), o, r in zip(trechos, ofs, razoes):
        if t <= b + 1e-6:
            return o + max(0.0, t - a) * r
        if t < a:
            return o
    a, b = trechos[-1]
    return ofs[-1] + (b - a) * razoes[-1]


al = reg['alinhamento']
texto = ''.join(al['characters'])
corte = texto.index(']') + 2  # remove "[rushed] "
chars = al['characters'][corte:]
ini = [round(mapa(t), 4) for t in al['character_start_times_seconds'][corte:]]
fim = [round(mapa(t), 4) for t in al['character_end_times_seconds'][corte:]]
fala = ''.join(chars)
assert fala == 'Em 1907 uma cozinheira de Nova York espalhou uma febre. Sua comida matava gente.', fala

# Medidas de fala real pelo envelope (-40 dBFS).
ev = env_db(voz)
ativos = np.where(ev > -40)[0]
comeco, final = ativos[0] / s, ativos[-1] / s
palavras = [(m[0], ini[m.start()]) for m in re.finditer(r'\S+', fala)]
print('Razões reais', [round(r, 4) for r in razoes], 'aceleração', [round(1 / r, 4) for r in razoes])
print('Palavras', palavras)
print(f'Fala de {comeco:.3f} a {final:.3f} s; original termina em 4,160 s; diferença {final - 4.16:+.3f} s')
assert max(1 / r for r in razoes) <= TEMPO + .005
assert final - 4.16 <= .5, final
write(p / 'voz_ajustada.wav', s, voz.astype(np.float32))
(p / 'voz_ajustada.json').write_text(json.dumps(dict(
    modelo='eleven_v4', origem='saida/sinc/voz.mp3 (speed 1,15)', aceleracao=TEMPO,
    trechos=trechos, pausas=pausas, fim_da_fala=round(final, 3),
    alinhamento=dict(characters=chars, character_start_times_seconds=ini, character_end_times_seconds=fim)),
    ensure_ascii=False), encoding='utf8')
print('Gravado', len(voz) / s, 's')
