"""Mistura voz + trilha + efeitos da ElevenLabs e garante a regra:
fundo (trilha + efeitos) sempre >= 10 dB abaixo da voz em cada janela com fala (alvo 16 dB);
onde nao ha fala, fundo <= nivel medio da voz - 10 dB.
Uso: python mixar.py <pasta do caso> <duracao> <saida.wav> [inicio fim]"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
from scipy.ndimage import minimum_filter1d, uniform_filter1d
SR = 44100
caso, TOTAL, saida = sys.argv[1], float(sys.argv[2]), sys.argv[3]
N = int(TOTAL * SR)

def ler(p):
    if p.endswith('.mp3'):
        tmp = p + '.tmp.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ar', str(SR), '-ac', '2', tmp], check=True)
        x, _ = sf.read(tmp); os.remove(tmp); return x
    x, sr = sf.read(p); assert sr == SR
    return np.stack([x, x], 1) if x.ndim == 1 else x
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
def caber(x):
    y = np.zeros((N, 2)); y[:min(N, len(x))] = x[:N]; return y

voz = caber(ler(os.path.join(caso, 'narracao', 'voz_pt.wav')))
mus = caber(ler(os.path.join(caso, 'sons', 'musica.wav')))
E = json.load(open(os.path.join(caso, 'sons', 'eventos.json'), encoding='utf-8'))
sfx = np.zeros((N, 2))
fala = voz[np.abs(voz[:, 0]) > 1e-4]
v_med = rms_db(fala)                       # nivel medio da voz quando fala
GANHO_EXTRA = {'s07': 4, 's25': 4, 's34': 2, 's38': -3}
for e in E:
    x = ler(os.path.join(caso, 'sons', 'gerados', e['id'] + '.mp3'))
    ativo = x[np.abs(x).max(1) > np.abs(x).max() * 0.05]
    g = 10 ** ((v_med - 12 + GANHO_EXTRA.get(e['id'], 0) - rms_db(ativo)) / 20)
    x = x * g; n = len(x); f = min(int(0.01 * SR), n // 4)
    x[-f:] *= np.linspace(1, 0, f)[:, None]
    i = int(e['t'] * SR); m = min(n, N - i)
    if m > 0: sfx[i:i + m] += x[:m]
mus *= 10 ** ((v_med - 14 - rms_db(mus[np.abs(mus).max(1) > 1e-4])) / 20)
fundo = mus + sfx

# envelope de curto prazo (janela de 50 ms)
H = int(0.05 * SR); nb = N // H
def env_db(x):
    e = np.sqrt(np.mean(x[:nb * H].reshape(nb, H, 2) ** 2, axis=(1, 2)))
    return 20 * np.log10(e + 1e-9)
ev = env_db(voz); ef = env_db(fundo)
ev_s = 10 * np.log10(uniform_filter1d(10 ** (ev / 10), 6) + 1e-12)       # voz suavizada (300 ms)
ativa = ev_s > v_med - 22
ativa = minimum_filter1d(ativa.astype(int), 1) > 0
ativa_larga = uniform_filter1d(ativa.astype(float), 9) > 0              # segura 200 ms antes/depois
teto = np.where(ativa_larga, np.minimum(ev_s, v_med) - 12.0, v_med - 10.0)
ef_s = 10 * np.log10(uniform_filter1d(10 ** (ef / 10), 4) + 1e-12)
ganho_db = np.minimum(0, teto - ef_s)
ganho_db = minimum_filter1d(ganho_db, 7)                                  # ataque antecipado
ganho_db = uniform_filter1d(ganho_db, 5)
g = np.interp(np.arange(N), np.arange(nb) * H + H / 2, 10 ** (ganho_db / 20))
fundo *= g[:, None]
mix = voz + fundo
pico = np.abs(mix).max(); mix *= 0.89 / pico
sf.write(saida, mix, SR)

# conferencia em janelas de 0,5 s com fala
W = int(0.5 * SR); res = []
for k in range(N // W):
    v = voz[k * W:(k + 1) * W]; f = fundo[k * W:(k + 1) * W]
    if rms_db(v) > v_med - 12:
        res.append((k * 0.5, rms_db(v) - rms_db(f)))
m = np.array([r[1] for r in res])
rel = {'janelas_com_fala': len(m), 'margem_min_db': round(float(m.min()), 1), 'margem_p10_db': round(float(np.percentile(m, 10)), 1),
       'margem_mediana_db': round(float(np.median(m)), 1), 'janelas_abaixo_de_10db': [r for r in res if r[1] < 10],
       'fundo_sem_fala_max_db_abaixo_da_voz': round(float(v_med - max(ef_s[~ativa_larga] + ganho_db[~ativa_larga]) ), 1)}
json.dump(rel, open(saida.replace('.wav', '_margem.json'), 'w'), indent=1)
print(json.dumps(rel))
