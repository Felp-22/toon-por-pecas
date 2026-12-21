# Mix do heroi_vargas 2D: voz aprovada + efeitos refeitos por plano (só arquivos das nossas pastas).
# Uso: python mixar.py SAIDA_DIR
import json, subprocess, sys, os
import numpy as np, soundfile as sf

RAIZ = 'C:/Trabalho/producao-nullnuclear'
A = RAIZ + '/trabalho/heroi_vargas/audio/efeitos/'
B = RAIZ + '/audio/efeitos/'
VOZ = RAIZ + '/trabalho/2d_vargas/voz/voz_total.wav'
SR = 48000
TOTAL = 73.70
LOCK = 94 / 30
FX_ABAIXO = 16.0   # efeitos: pico (50 ms) 16 dB abaixo da fala
AMB_ABAIXO = 32.0  # ambiente: média 32 dB abaixo da fala
TETO = 10.0        # nenhuma janela de 50 ms de fundo a menos de 10 dB da voz

# (inicio, arquivo, tipo, fim opcional)
EV = [
  (0.55, A + 'roleta_longa.mp3', 'fx', LOCK + 0.06),
  (3.70, A + 'impacto.mp3', 'fx'),
  (4.38, A + 'sala.mp3', 'amb', 6.58), (4.42, A + 'liga_radio.mp3', 'fx'), (6.02, B + 'estalo.mp3', 'fx'),
  (6.58, A + 'cidade.mp3', 'amb', 10.27), (7.40, A + 'impacto.mp3', 'fx'),
  (9.07, B + 'botas.mp3', 'fx', 10.40),
  (10.28, A + 'impacto.mp3', 'fx'), (10.27, A + 'cidade.mp3', 'amb', 12.46),
  (11.55, A + 'portas.mp3', 'fx'), (12.03, A + 'impacto.mp3', 'fx'),
  (12.50, A + 'calendario.mp3', 'fx'), (13.28, A + 'impacto.mp3', 'fx'),
  (13.41, A + 'vento.mp3', 'amb', 14.97), (13.45, A + 'bandeira.mp3', 'fx'),
  (14.97, A + 'fogueira.mp3', 'fx', 15.80),
  (15.95, A + 'impacto.mp3', 'fx'),
  (17.89, A + 'noite.mp3', 'amb', 21.14), (18.77, A + 'carimbo.mp3', 'fx'),
  (19.40, A + 'discurso.mp3', 'fx', 21.10), (19.88, B + 'estalo.mp3', 'fx'),
  (21.15, A + 'letreiro.mp3', 'fx'), (21.58, A + 'carimbo.mp3', 'fx'),
  (22.28, A + 'sala.mp3', 'amb', 31.57), (22.60, A + 'samba.mp3', 'fx', 24.12), (23.58, B + 'estatica.mp3', 'fx'),
  (24.14, A + 'discurso.mp3', 'fx', 25.81), (24.48, B + 'estalo.mp3', 'fx'),
  (25.85, A + 'sintonia.mp3', 'fx', 27.34),
  (27.36, A + 'discurso.mp3', 'fx', 28.47), (27.74, B + 'estalo.mp3', 'fx'),
  (28.50, A + 'discurso.mp3', 'fx', 31.50), (30.29, A + 'carimbo.mp3', 'fx'),
  (31.57, A + 'cidade.mp3', 'amb', 33.75), (31.81, A + 'letreiro.mp3', 'fx'), (33.40, A + 'impacto.mp3', 'fx'),
  (33.75, A + 'escritorio.mp3', 'amb', 47.15), (34.82, A + 'impacto.mp3', 'fx'),
  (35.60, A + 'cola.mp3', 'fx', 35.90), (35.88, A + 'cola.mp3', 'fx', 36.16), (36.14, A + 'cola.mp3', 'fx'),
  (36.45, A + 'pano.mp3', 'fx'), (37.28, A + 'pano.mp3', 'fx'),
  (38.73, B + 'tesoura.mp3', 'fx'),
  (40.15, B + 'estalo.mp3', 'fx'), (40.48, B + 'estalo.mp3', 'fx'),
  (42.15, A + 'carimbo.mp3', 'fx'), (42.48, A + 'carimbo.mp3', 'fx'),
  (43.18, A + 'impacto.mp3', 'fx'), (45.05, B + 'botas.mp3', 'fx', 47.10), (47.84, A + 'impacto.mp3', 'fx'),
  (47.15, A + 'sala.mp3', 'amb', 48.79),
  (48.79, A + 'cidade.mp3', 'amb', 52.77), (49.53, A + 'pano.mp3', 'fx'),
  (51.38, A + 'calendario.mp3', 'fx'), (51.98, A + 'impacto.mp3', 'fx'),
  (52.77, A + 'sala.mp3', 'amb', 57.69), (54.34, A + 'batida.mp3', 'fx'),
  (56.10, A + 'corrente.mp3', 'fx'), (57.11, A + 'impacto.mp3', 'fx'),
  (57.69, A + 'vento.mp3', 'amb', 61.97), (57.88, B + 'botas.mp3', 'fx', 59.60), (59.61, A + 'impacto.mp3', 'fx'),
  (60.18, A + 'impacto.mp3', 'fx'), (61.10, A + 'pano.mp3', 'fx'),
  (61.97, A + 'sala.mp3', 'amb', 68.06), (62.00, A + 'liga_radio.mp3', 'fx'),
  (62.66, A + 'discurso.mp3', 'fx', 65.15), (64.22, A + 'letreiro.mp3', 'fx'),
  (65.20, B + 'estatica.mp3', 'fx'), (66.55, A + 'carimbo.mp3', 'fx'),
  (68.06, B + 'drone.mp3', 'amb', 70.56), (68.43, A + 'boom.mp3', 'fx', 70.50),
  (70.56, B + 'estalo.mp3', 'fx'),
]
# "vupt" nas trocas em chicote (uma a cada 2-3 planos), pico no corte
CHICOTE = [6.58, 11.33, 13.41, 17.89, 22.28, 25.81, 31.57, 35.58, 39.31, 42.96, 47.15, 52.77, 56.09, 61.97, 65.17]
for t in CHICOTE:
    EV.append((t - 0.16, B + 'whoosh_impacto.mp3', 'fx', t + 0.9))


def ler(arq):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', arq, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)


def janelas(x, w=0.05, passo=0.01):
    n, p = int(w * SR), int(passo * SR)
    k = max(1, (len(x) - n) // p + 1)
    idx = np.arange(k) * p
    c = np.concatenate([[0], np.cumsum(x * x)])
    e = (c[np.minimum(idx + n, len(x))] - c[idx]) / n
    return 10 * np.log10(e + 1e-12)


def rampa(x, ent=0.02, sai=0.25):
    a, b = int(ent * SR), int(min(sai, len(x) / SR / 2) * SR)
    x = x.copy()
    x[:a] *= np.linspace(0, 1, a)
    if b > 0: x[-b:] *= np.linspace(1, 0, b)
    return x


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    N = int(TOTAL * SR)
    voz = ler(VOZ)[:N]
    voz = np.pad(voz, (0, N - len(voz)))
    jv = janelas(voz)
    fala = jv[jv > -50]
    Lv = float(np.mean(fala))  # nível médio de fala (janelas de 50 ms com fala)
    fundo = np.zeros(N)
    cache = {}
    usados = []
    for ev in EV:
        t0, arq, tipo = ev[0], ev[1], ev[2]
        fim = ev[3] if len(ev) > 3 else None
        if arq not in cache: cache[arq] = ler(arq)
        s = cache[arq]
        if fim is not None:
            n = int((fim - t0) * SR)
            if n > len(s): s = np.tile(s, n // len(s) + 1)
            s = s[:n]
        if tipo == 'amb':
            g = (Lv - AMB_ABAIXO) - 10 * np.log10(np.mean(s ** 2) + 1e-12)
            s = rampa(s * 10 ** (g / 20), 0.15, 0.3)
        else:
            g = (Lv - FX_ABAIXO) - np.max(janelas(s))
            s = rampa(s * 10 ** (g / 20), 0.02, 0.25 if fim is None else 0.12)
        i0 = int(t0 * SR)
        s = s[:max(0, N - i0)]
        fundo[i0:i0 + len(s)] += s
        usados.append(os.path.basename(arq))
    # teto: fundo pelo menos TETO dB abaixo da voz em cada janela (ref.: pico da voz em ±150 ms; pausa: Lv)
    p = int(0.01 * SR)
    jf = janelas(fundo)
    ref = np.array([max(jv[max(0, i - 15):i + 16].max(), Lv) for i in range(len(jv))])
    k = min(len(jf), len(ref))
    exc = np.maximum(0, jf[:k] - (ref[:k] - TETO - 0.5))
    # suaviza a redução (máximo em ±60 ms) e interpola por amostra
    exc = np.array([exc[max(0, i - 6):i + 7].max() for i in range(k)])
    t_j = np.arange(k) * p + int(0.025 * SR)
    ganho = 10 ** (-np.interp(np.arange(N), t_j, exc) / 20)
    fundo *= ganho
    mix = voz + fundo
    sf.write(out + '/mix_pre.wav', mix.astype(np.float32), SR)
    sf.write(out + '/fundo.wav', fundo.astype(np.float32), SR)
    # loudnorm em 2 passadas: -14 LUFS, pico real -1,5
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', out + '/mix_pre.wav', '-af',
                        'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    m = json.loads(r[r.rfind('{'):r.rfind('}') + 1])
    af = ('loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={input_i}:measured_TP={input_tp}:measured_LRA={input_lra}:'
          'measured_thresh={input_thresh}:offset={target_offset}:linear=true').format(**m)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out + '/mix_pre.wav', '-af', af, '-ar', '44100', '-ac', '2',
                    out + '/ln.wav'], check=True)
    # acerto fino de ganho para cravar -14,0 LUFS (o loudnorm linear pode ficar alguns décimos abaixo)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', out + '/ln.wav', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    I = float(r[r.rfind('I:'):].split()[1])
    tp = float(r[r.rfind('Peak:'):].split()[1])
    g = min(-14.0 - I, -1.5 - tp)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', out + '/ln.wav', '-af', 'volume=%.2fdB' % g,
                    '-c:a', 'pcm_s16le', out + '/final.wav'], check=True)
    os.remove(out + '/ln.wav')
    # medição
    jf2 = janelas(fundo)
    k = min(len(jf2), len(ref))
    dist = ref[:k] - jf2[:k]
    ativo = jf2[:k] > -70
    rel = {'Lv_fala_dB': round(Lv, 1), 'menor_dist_50ms_dB': round(float(dist[ativo].min()), 1),
           'pct_janelas_abaixo_10dB': round(100 * float(np.mean(dist[ativo] < 10)), 2), 'loudnorm_entrada': m,
           'efeitos': sorted(set(usados))}
    json.dump(rel, open(out + '/mix_relatorio.json', 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
    print(json.dumps({k2: v for k2, v in rel.items() if k2 != 'loudnorm_entrada'}, ensure_ascii=False))


main()
