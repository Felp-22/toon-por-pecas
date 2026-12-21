# Mixagem v2 (regra do Felipe, 13/12): voz sempre na frente; efeitos >= 10 dB abaixo da voz em todo instante (regra 16/12, alvo -16),
# nenhum efeito acima da voz no mesmo instante (RMS e picos conferidos janela a janela);
# trilha discreta embaixo; final -14 LUFS com ganho linear + limitador leve.
# Uso: python mix2.py <duracao_s> <saida.wav> [voz.wav] [cues.json]   -> grava tambem <saida>.medicao.txt
import json, subprocess, sys, re
import numpy as np
SR = 48000
dur = float(sys.argv[1]); saida = sys.argv[2]
voz_arq = sys.argv[3] if len(sys.argv) > 3 else '../audio/narracao_final.wav'
cues_arq = sys.argv[4] if len(sys.argv) > 4 else 'cues.json'
N = int(round(dur * SR))
ALVO_EF = -16.0     # efeito mais forte: 16 dB abaixo do nivel medio da voz
MARGEM = 10.5       # nenhum instante com efeito a menos de 10 dB da voz (0,5 de folga)
ALVO_AMB = -32.0    # ambiente (multidao, vento, vila...): 30-35 dB abaixo da voz (regra v6)
ALVO_TRILHA = -26.3 # Marcos 20/12: trilha ~32 dB abaixo da voz medida (regra 30-35; era -20 → -25,7)

def ler(arq):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', arq, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).astype(np.float64)

def caber(x):
    y = np.zeros((N, 2)); y[:min(N, len(x))] = x[:N]; return y

W, H = int(.1 * SR), int(.01 * SR)  # janela 100 ms, passo 10 ms
def janelas(x):
    m = np.abs(x).max(1); q = (x ** 2).mean(1)
    nw = max(1, (len(x) - W) // H + 1)
    cs = np.concatenate([[0], np.cumsum(q)])
    rms = np.sqrt(np.maximum((cs[np.arange(nw) * H + W] - cs[np.arange(nw) * H]) / W, 1e-20))
    pk = np.array([m[i * H:i * H + W].max() for i in range(nw)])
    return 20 * np.log10(rms), 20 * np.log10(np.maximum(pk, 1e-10))

def suav_max(a, r):  # maximo movel (raio r janelas)
    from numpy.lib.stride_tricks import sliding_window_view as sw
    p = np.pad(a, r, mode='edge'); return sw(p, 2 * r + 1).max(1)
def suav_min(a, r):
    from numpy.lib.stride_tricks import sliding_window_view as sw
    p = np.pad(a, r, mode='edge'); return sw(p, 2 * r + 1).min(1)
def media(a, r):
    from numpy.lib.stride_tricks import sliding_window_view as sw
    p = np.pad(a, r, mode='edge'); return sw(p, 2 * r + 1).mean(1)
def envelope(g_db_jan):  # ganho por janela (dB) -> ganho por amostra (linear)
    t = np.arange(len(g_db_jan)) * H + W / 2
    return (10 ** (np.interp(np.arange(N), t, g_db_jan) / 20))[:, None]

voz = caber(ler(voz_arq))
vr, vp = janelas(voz)
ativo = vr > vr.max() - 30
V = 10 * np.log10(np.mean(10 ** (vr[ativo] / 10)))   # nivel medio da fala (RMS 100 ms)
VP = float(np.median(vp[ativo]))                       # pico tipico da fala
vr_s = media(vr, 15); vp_s = suav_max(vp, 15)          # voz suavizada 300 ms
fala = vr_s > V - 20
lim_r = np.where(fala, vr_s, V) - MARGEM               # teto de RMS do efeito em cada instante
lim_p = np.where(fala, np.maximum(vp_s, VP), VP) - MARGEM  # teto de pico

info = json.load(open(cues_arq, encoding='utf-8'))
cache = {}; ef = np.zeros((N, 2)); rel = []
for c in info['cues']:
    if c['t'] >= dur: continue
    if c['nome'] not in cache: cache[c['nome']] = ler(f"sons/{c['nome']}.mp3")
    s = cache[c['nome']].copy()
    if c.get('dur'):
        n = int(c['dur'] * SR); laco = n > len(s)
        if laco:  # som curto para a duracao pedida (roleta do gancho): repete com emenda de 120 ms, sem buraco
            vivo = np.nonzero(np.abs(s).max(1) > 10 ** (-45 / 20))[0]; s = s[:vivo[-1] + 1] if len(vivo) else s  # tira o silencio do fim do arquivo
            x = int(.12 * SR); r = np.linspace(0, 1, x)[:, None]; b = s.copy()
            while len(s) < n: s = np.concatenate([s[:-x], s[-x:] * (1 - r) + b[:x] * r, b[x:]])
        f_ = .06 if laco else .25
        s = s[:n]; f = min(len(s), int(f_ * SR)); s[len(s) - f:] *= np.linspace(1, 0, f)[:, None]
    sr_, sp_ = janelas(s)
    alvo = (V + ALVO_AMB) if c.get('amb') else V + ALVO_EF + 0.5 * 20 * np.log10(min(1.0, c['vol'] / 0.9))  # ambiente 32 dB abaixo; efeito respeita a intencao (vol) de forma comprimida
    g = min(alvo - sr_.max(), (VP - MARGEM) - sp_.max())
    s *= 10 ** (g / 20)
    i0 = int(round(c['t'] * SR)); i1 = min(N, i0 + len(s)); ef[i0:i1] += s[:i1 - i0]
    rel.append((c['nome'] + ('*' if c.get('amb') else ''), c['t']))

# ducking do barramento de efeitos: garante RMS e pico abaixo da voz - 10 dB em toda janela
er, ep = janelas(ef)
red = np.minimum(0, np.minimum(lim_r - er, lim_p - ep)); red[er < -80] = 0
red = media(suav_min(red, 10), 5)  # min 10 + media 5: toda amostra da janela fica com ganho <= o exigido
ef *= envelope(red)

trilha_bruta = ler('sons/trilha.mp3'); rep = int(np.ceil(N / len(trilha_bruta)))
mus = np.tile(trilha_bruta, (rep, 1))[:N]
mr, _ = janelas(mus); mus *= 10 ** ((V + ALVO_TRILHA - 10 * np.log10(np.mean(10 ** (mr / 10)))) / 20)
duck = media(np.where(fala, -3.0, 0.0), 20); mus *= envelope(duck)
fi, fo = int(.4 * SR), int(.8 * SR)
TRI = [float(a.split('=')[1]) for a in sys.argv if a.startswith('--trilha-ini=')]
i_tri = int(round((TRI[0] if TRI else 0) * SR))  # gancho: a roleta gira so com o som da roleta; trilha entra na trava
mus[:i_tri] = 0; mus[i_tri:i_tri + fi] *= np.linspace(0, 1, fi)[:, None]; mus[-fo:] *= np.linspace(1, 0, fo)[:, None]

def grava(x, arq): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', arq], input=x.astype(np.float32).tobytes(), check=True)
def lufs(arq, extra=''):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', arq, '-af', (extra + ',' if extra else '') + 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    j = json.loads(r.stderr[r.stderr.rfind('{'):r.stderr.rfind('}') + 1]); return float(j['input_i']), float(j['input_tp'])

mix = voz + ef + mus
tmp = saida + '.bruto.wav'; grava(mix, tmp)
I, _ = lufs(tmp); ganho = -14 - I
for _ in range(4):
    cad = f'volume={ganho:.3f}dB,alimiter=limit=0.89:level=0:attack=5:release=60'
    I2, tp = lufs(tmp, cad)
    if abs(I2 + 14) < 0.15: break
    ganho += -14 - I2
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', cad, '-ar', str(SR), saida], check=True)
I_fin, tp_fin = lufs(saida)

# medicao final (efeitos ja com o ganho de saida, mesma escala da voz)
G = 10 ** (ganho / 20); est = {}
for nome, x in (('voz', voz), ('efeitos', ef), ('trilha', mus)):
    a = f'{saida}.{nome}.wav'; grava(x * G, a); est[nome] = lufs(a)[0]
    import os; os.remove(a)
er2, ep2 = janelas(ef)
pior_r = float((er2 - np.where(fala, vr_s, V))[er2 > -80].max())
pior_p = float((ep2 - np.where(fala, np.maximum(vp_s, VP), VP))[er2 > -80].max())
linhas = [f'Final: {I_fin:.1f} LUFS integrado, pico real {tp_fin:.1f} dBTP',
          f"Voz {est['voz']:.1f} LUFS | efeitos (todos juntos) {est['efeitos']:.1f} LUFS ({est['efeitos'] - est['voz']:+.1f} dB) | trilha {est['trilha']:.1f} LUFS ({est['trilha'] - est['voz']:+.1f} dB)",
          f'Pior instante (janela 100 ms) efeito x voz: RMS {pior_r:+.1f} dB, pico {pior_p:+.1f} dB (regra: <= -10)',
          'Por efeito (RMS max 100 ms em relacao ao nivel medio da fala | pico em relacao ao pico tipico da fala; * = ambiente):']
for k, (nome, t) in enumerate(rel):
    i0 = int(round(t * SR)) // H; seg = slice(i0, i0 + 300)
    r_, p_ = er2[seg], ep2[seg]
    if len(r_) == 0: continue
    linhas.append(f'  {t:6.2f}s {nome:9s} RMS {r_.max() - V:+.1f} dB | pico {p_.max() - VP:+.1f} dB')
open(saida + '.medicao.txt', 'w', encoding='utf-8').write('\n'.join(linhas) + '\n')
import os; os.remove(tmp)
print('\n'.join(linhas[:3]))
if '--debug' in sys.argv:
    d = (er2 - np.where(fala, vr_s, V)); d[er2 <= -80] = -99
    for i in np.argsort(d)[::-1][:8]: print(f'{i*H/SR+.05:.2f}s dif {d[i]:+.1f} fala {fala[i]} vr_s {vr_s[i]-V:+.1f} red {red[i]:+.1f} er_antes {er[i]-V:+.1f}')
