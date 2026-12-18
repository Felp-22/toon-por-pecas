"""Mixa o heroi_saddam v6 (0-65,414 s): voz v6 + efeitos da ElevenLabs (efeitos/).
Uso: python mixar.py <saida.wav>
Cópia adaptada de ferramentas/mixar_filme.py (aquela é fixa no Stálin): aqui não há original para copiar,
então cada camada tem uma distância-alvo abaixo da fala (ambiente ~28 dB, efeitos ~14-18 dB) e depois vale
a regra do Felipe: o fundo fica pelo menos 10 dB abaixo da voz em TODA janela de 50 ms (teto instantâneo)."""
import json, re, subprocess, sys, tempfile
import numpy as np
from pathlib import Path

AQUI = Path(__file__).resolve().parent
EF = AQUI / 'efeitos'
VOZ = AQUI / 'audio' / 'voz_v6.wav'  # v6: gancho fixo + voz antiga empurrada D
D = 1.65
DUR = 65.414
SR = 44100
CORTES_ANTIGOS = [6.75, 9.58, 11.57, 14.18, 15.75, 17.52, 19.69, 22.48, 24.87, 26.03, 29.20, 31.00, 32.62,
          34.21, 36.18, 38.47, 40.78, 43.20, 45.44, 47.10, 48.78, 50.80, 52.85, 54.60, 57.13, 59.03, 60.75]
CORTES = [0, 4.45, 6.35] + [round(c + D, 3) for c in CORTES_ANTIGOS] + [DUR]
NP = len(CORTES) - 1
MIN_DIST = 10.0
JAN, PASSO = 2205, 441

# (arquivo, início, duração, fade in, fade out, distância-alvo abaixo da fala em dB, trecho do arquivo)
GANCHO = [
    ('roleta', 0.0, 4.45, 0.02, 0.15, 12, 0.0),            # roleta das cápsulas desacelerando (para em 4,3)
    ('whoosh_impacto', 4.15, 1.2, 0.0, 0.2, 12, 0.0),      # passa para o título
    ('boom', 4.45, 1.90, 0.0, 0.9, 13, 0.0),               # impacto grave no "Saddam."
]
CAMADAS_ANTIGAS = [
    ('canteiro_dia', 4.70, 15.0, 0.25, 0.4, 28, 0.0),      # ar do canteiro ao sol
    ('canteiro_dia', 19.70, 16.48, 0.4, 0.4, 28, 2.0),
    ('passos_tabua', 9.62, 1.90, 0.02, 0.2, 16, 0.0),      # você anda na tábua
    ('prensa', 13.05, 1.1, 0.0, 0.3, 14, 0.0),             # o carimbo desce (bate em 13,3)
    ('tijolo', 20.85, 0.9, 0.0, 0.2, 15, 0.0),             # assenta o tijolo (21,0)
    ('cha', 29.20, 1.80, 0.05, 0.4, 18, 0.0),              # copos de chá na bandeja
    ('risada', 32.75, 1.30, 0.02, 0.3, 16, 0.0),           # você ri baixinho
    ('canteiro_tarde', 36.18, 9.26, 0.3, 0.4, 28, 0.0),    # fim do dia: vento, grilos, holofotes
    ('carro_chega', 36.18, 2.30, 0.2, 0.3, 14, 0.0),       # o carro preto chega e para (37,9)
    ('porta_carro', 38.30, 1.1, 0.0, 0.2, 15, 0.0),        # abrem a porta
    ('porta_carro', 40.55, 1.1, 0.0, 0.2, 15, 0.0),        # fecham com o colega dentro
    ('carro_sai', 40.80, 2.60, 0.05, 0.6, 15, 0.0),        # vai embora
    ('drone', 40.90, 4.54, 0.8, 0.6, 20, 0.0),             # frase 19, dita séria
    ('canteiro_manha', 45.44, 7.41, 0.3, 0.4, 28, 0.0),    # manhã seguinte
    ('tijolo', 49.85, 0.9, 0.0, 0.2, 15, 0.0),             # o próximo tijolo (50,0)
    ('deserto_antigo', 52.85, 4.28, 0.25, 0.3, 26, 0.0),   # Babilônia antiga
    ('risco', 54.70, 1.90, 0.05, 0.3, 16, 0.0),            # o graveto risca o nome
    ('museu', 57.13, 1.90, 0.2, 0.25, 27, 0.0),            # sala do museu
    ('canteiro_manha', 59.03, 4.755, 0.25, 1.2, 28, 3.0),  # de volta ao canteiro
    ('drone', 60.75, 3.035, 0.6, 1.0, 20, 0.0),            # pergunta final
    ('boom', 62.25, 1.53, 0.0, 1.0, 13, 0.0),              # corte final
]
CAMADAS = GANCHO + [(a, t0 + D, *r) for a, t0, *r in CAMADAS_ANTIGAS]  # tempos antigos + D
# ESTILO_V6 regra 11: efeitos 16 dB abaixo da voz, ambiente 30-35 dB abaixo
CAMADAS = [(a, t0, d, fi, fo, 31 if dist >= 26 else max(dist, 16), o) for a, t0, d, fi, fo, dist, o in CAMADAS]


def ler(arq, canais=2):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(arq), '-f', 'f32le', '-ac', str(canais), '-ar', str(SR), '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, canais).copy()
    n = int(round(DUR * SR))
    return np.pad(x, ((0, max(0, n - len(x))), (0, 0)))[:n]


def gravar(x, arq):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_f32le', str(arq)],
                   input=x.astype(np.float32).tobytes(), check=True)


def media_db(arq, ini=None, fim=None):
    af = (f'atrim={ini}:{fim},' if ini is not None else '') + 'volumedetect'
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', str(arq), '-af', af, '-f', 'null', '-'], capture_output=True, text=True)
    m = re.search(r'mean_volume: (-?[\d.]+) dB', r.stderr)
    return float(m.group(1)) if m else -91.0


def rms_quadros(x):
    e = np.mean(x.astype(np.float64) ** 2, axis=1)
    c = np.concatenate([[0], np.cumsum(e)])
    ini = np.arange(0, len(e) - JAN, PASSO)
    return 10 * np.log10((c[ini + JAN] - c[ini]) / JAN + 1e-12), (ini + JAN // 2) / SR


def envelope(tempos, ganhos_db, n):
    return 10 ** (np.interp(np.arange(n) / SR, tempos, ganhos_db) / 20)


def plano_de(t):
    for i in range(NP):
        if CORTES[i] <= t < CORTES[i + 1]:
            return i
    return NP - 1


def fala_planos(vr, t):
    out = []
    for i in range(NP):
        m = (t >= CORTES[i]) & (t < CORTES[i + 1]) & (vr > -45)
        out.append(10 * np.log10(np.mean(10 ** (vr[m] / 10))) if m.any() else nivel_fala(vr, t))
    return out


def nivel_fala(vr, t):
    m = vr > -45
    return 10 * np.log10(np.mean(10 ** (vr[m] / 10)))


def teto_instantaneo(vz, bd):
    """Em cada janela de 50 ms o fundo fica pelo menos 10 dB (+1,5 de folga) abaixo da voz.
    Referência: a voz na própria janela; em pausa (mais de 13 dB abaixo da fala do plano) vale a fala do plano."""
    from scipy.ndimage import maximum_filter1d, minimum_filter1d
    vr, t = rms_quadros(vz)
    falap = []
    for i in range(NP):
        m = (t >= CORTES[i]) & (t < CORTES[i + 1]) & (vr > -45)
        falap.append(10 * np.log10(np.mean(10 ** (vr[m] / 10))) if m.any() else nivel_fala(vr, t))
    perto = maximum_filter1d(vr, 31)
    fp = np.array([falap[plano_de(x)] for x in t])
    ref = np.where(vr > fp - 13, np.minimum(vr, perto), fp)  # com fala: a própria janela (regra vale em todo instante)
    total = np.zeros_like(t)
    for _ in range(14):
        br, _t = rms_quadros(bd * envelope(t, total, len(bd))[:, None])
        precisa = np.minimum(0, ref - MIN_DIST - 1.5 - br)
        precisa = minimum_filter1d(precisa, 7)
        g = precisa.copy()
        for k in range(1, len(g)):
            g[k] = min(precisa[k], g[k - 1] + 0.4)
        total = total + g
    return bd * envelope(t, total, len(bd))[:, None], 100 * np.mean(total < -0.5)


def fundo(ganhos, saida):
    entradas, filtros, rot = [], [], []
    for n, ((arq, t0, d, fi, fo, _dist, o), g) in enumerate(zip(CAMADAS, ganhos)):
        entradas += ['-stream_loop', '-1', '-i', str(EF / f'{arq}.mp3')]
        at = int(round(t0 * 1000))
        fi, fo = max(fi, 0.004), max(fo, 0.01)  # rampa mínima contra estalo no começo e no fim da camada
        filtros.append(f'[{n}:a]atrim={o}:{o + d},asetpts=PTS-STARTPTS,afade=t=in:d={fi},afade=t=out:st={max(0, d - fo):.3f}:d={fo},'
                       f'volume={g:.2f}dB,aformat=sample_rates=44100:channel_layouts=stereo,adelay={at}|{at}[c{n}]')
        rot.append(f'[c{n}]')
    filtros.append(f'{"".join(rot)}amix=inputs={len(rot)}:normalize=0:duration=longest,apad,atrim=0:{DUR}[s]')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *entradas, '-filter_complex', ';'.join(filtros), '-map', '[s]', str(saida)], check=True)


def main():
    saida = sys.argv[1]
    vz = ler(VOZ)
    vr, t = rms_quadros(vz)
    fala = nivel_fala(vr, t)
    ganhos = [fala - dist - media_db(EF / f'{arq}.mp3', o, o + d) for arq, t0, d, fi, fo, dist, o in CAMADAS]
    with tempfile.TemporaryDirectory() as tmp:
        bed = Path(tmp) / 'fundo.wav'
        fundo(ganhos, bed)
        bd = ler(bed)
        bd, reduzido = teto_instantaneo(vz, bd)
        gravar(bd, AQUI / 'audio' / 'fundo.wav')
        gravar(vz, AQUI / 'audio' / 'voz_estereo.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(AQUI / 'audio' / 'voz_estereo.wav'), '-i', str(AQUI / 'audio' / 'fundo.wav'), '-filter_complex',
                        f'[0:a][1:a]amix=inputs=2:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=44100,atrim=0:{DUR}[s]', '-map', '[s]', saida], check=True)
    print(f'fala {fala:.1f} dB; teto de 10 dB baixou o fundo em {reduzido:.1f}% do tempo')
    json.dump({'fala_db': fala, 'ganhos': dict(zip([f'{c[0]}@{c[1]}' for c in CAMADAS], ganhos)), 'teto_pct': reduzido},
              open(AQUI / 'audio' / 'mix_info.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
