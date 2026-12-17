"""Trilha propria do caso (composta aqui, nota por nota). Duas partes:
A (0 a 56,5 s): batida escura de 123 bpm em Fa menor (bumbo, palmas, chimbal em colcheias, grave 808, sino).
B (56,5 s ao fim): parte harmonica de 108 bpm em Sol maior (acordeao, cordas em pizzicato, colchao), ironica.
Pausas da batida nos momentos do roteiro (logo, antes do terremoto). Efeitos sonoros NAO sao feitos aqui.
Uso: python musica.py <saida.wav> <duracao>"""
import sys, numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt
SR = 44100
saida, TOTAL = sys.argv[1], float(sys.argv[2])
L = np.zeros((int(TOTAL * SR) + SR * 3, 2))
rng = np.random.default_rng(7)

def hz(n): return 440 * 2 ** ((n - 69) / 12)
def env(n, a, d): t = np.arange(n) / SR; return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
def filt(x, f, tipo): return sosfilt(butter(2, f, tipo, fs=SR, output='sos'), x)
def put(t, x, g=1.0, pan=0.0):
    i = int(t * SR); x = x[:max(0, len(L) - i)]
    L[i:i + len(x), 0] += x * g * (1 - pan) ** 0.5; L[i:i + len(x), 1] += x * g * (1 + pan) ** 0.5

def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    f = 45 + 95 * np.exp(-t / 0.035); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(1.6 * np.sin(ph) * np.exp(-t / 0.18)) + 0.3 * rng.standard_normal(n) * np.exp(-t / 0.003)
def clap():
    n = int(0.3 * SR); x = np.zeros(n); r = filt(rng.standard_normal(n), [900, 5000], 'band')
    for k, o in enumerate((0, 0.011, 0.022)):
        i = int(o * SR); x[i:] += r[:n - i] * env(n - i, 0.001, 0.012 if k < 2 else 0.11)
    return x * 0.9
def hat(aberto=False):
    n = int((0.25 if aberto else 0.06) * SR)
    return filt(rng.standard_normal(n), 7000, 'high') * env(n, 0.001, 0.09 if aberto else 0.018) * 0.5
def b808(nota, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    return np.tanh(2.2 * np.sin(2 * np.pi * hz(nota) * t) * env(n, 0.004, dur * 0.7)) * 0.8
def sino(nota, dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR; f = hz(nota)
    return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t / 0.12)) * env(n, 0.002, 0.35) * 0.35
def colchao(notas, dur, corte=1400):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for nt in notas:
        for d in (-0.08, 0, 0.08):
            x += 2 * ((hz(nt) * (1 + d / 100) * t) % 1) - 1
    x = filt(x / (3 * len(notas)), corte, 'low')
    a = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.4)
    return x * np.clip(a, 0, 1) * 0.35
def acordeao(nota, dur):
    n = int(dur * SR); t = np.arange(n) / SR; vib = 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t)
    x = sum(((hz(nota) * (1 + d) * vib * t) % 1 > 0.35) * 2.0 - 1 for d in (0, 0.0025, -0.0025)) / 3
    x = filt(x, 2600, 'low'); a = np.minimum(1, t / 0.03) * np.clip((dur - t) / 0.06, 0, 1)
    return x * a * 0.28
def pizz(nota):
    n = int(0.5 * SR); t = np.arange(n) / SR; f = hz(nota)
    x = sum(np.sin(2 * np.pi * k * f * t) / k ** 1.3 for k in range(1, 7))
    return x * env(n, 0.002, 0.13) * 0.3

# ---------- Parte A: 123 bpm, Fa menor ----------
bA = 60 / 123; FIM_A = 56.45
acA = [(53, [65, 68, 72]), (49, [61, 65, 68]), (56, [68, 72, 75]), (51, [63, 67, 70])]  # Fm Db Ab Eb
pausas = [(8.70, 10.95), (36.45, 37.90)]   # logo da Nvidia; respiro antes do terremoto
def em_pausa(t): return any(a <= t < b for a, b in pausas)
arp = [0, 2, 1, 2, 0, 2, 1, 2]
t = 0.0; beat = 0
while t < FIM_A:
    compasso = beat // 4; raiz, ac = acA[compasso % 4]; pos = beat % 4
    if pos == 0 and not (8.70 <= t < 10.95):
        put(t, colchao(ac, min(4 * bA, FIM_A - t) + 0.05), 0.5)
    for meio in (0, 0.5):
        tt = t + meio * bA
        if tt >= FIM_A: break
        sino_n = ac[arp[(pos * 2 + int(meio * 2)) % 8]] + 12
        if not em_pausa(tt):
            put(tt, sino(sino_n), 0.55, 0.3 if meio else -0.3)
        if t >= 2.38 and not em_pausa(tt):
            put(tt, hat(aberto=(pos == 3 and meio)), 0.7, 0.25)
            if compasso % 2 == 1 and pos == 3:
                for k in range(1, 3): put(tt + k * bA / 6, hat(), 0.45, 0.25)
    if t >= 2.38 and not em_pausa(t):
        if pos in (0,) or (pos == 2 and compasso % 2 == 1): put(t, kick(), 0.9)
        if pos == 1 and compasso % 2 == 0: put(t + bA / 2, kick(), 0.7)
        if pos == 2: put(t, clap(), 0.6)
        if pos == 0: put(t, b808(raiz - 12,min(2 * bA, FIM_A - t)), 0.55)
    beat += 1; t = beat * bA
put(10.95, kick(), 0.9); put(37.90, kick(), 1.0); put(37.90, b808(41, 1.6), 0.7)

# ---------- Parte B: 108 bpm, Sol maior ----------
bB = 60 / 108; INI_B = 56.48; FIM = 79.6
acB = [(43, [55, 59, 62]), (40, [52, 55, 59]), (36, [48, 52, 55]), (38, [50, 54, 57])]   # G Em C D
mel = [71, None, 74, 72, 71, None, 67, None, 69, None, 71, 67, 64, None, 66, None,
       67, None, 71, 74, 72, None, 69, None, 66, None, 69, 72, 71, None, None, None]
t = INI_B; beat = 0
while t < FIM:
    compasso = beat // 4; raiz, ac = acB[compasso % 4]; pos = beat % 4
    tipo_escrita = 68.10 <= t < 73.70; final = t >= 73.80
    if pos == 0:
        put(t, colchao(ac, min(4 * bB, FIM - t) + 0.05, 1800), 0.55 if not final else 0.4)
        put(t, pizz(raiz), 0.9)
    if not final:
        put(t, pizz(ac[(pos + 1) % 3]), 0.45, -0.3 if pos % 2 else 0.3)
        if not tipo_escrita:
            for meio in (0, 0.5):
                m = mel[(beat * 2 + int(meio * 2)) % len(mel)]
                if m: put(t + meio * bB, acordeao(m, bB * 0.48), 0.8, 0.15)
    beat += 1; t = INI_B + beat * bB

# ---------- acabamento ----------
x = L[:int(TOTAL * SR)]
tt = np.arange(len(x)) / SR
x *= np.clip((79.8 - tt) / 0.6, 0, 1)[:, None]          # some no fim
x *= np.clip(tt / 0.08, 0, 1)[:, None]
x = np.tanh(x * 0.9) / np.tanh(0.9)
x *= 0.5 / max(1e-6, np.abs(x).max())
sf.write(saida, x, SR)
print('ok', round(len(x) / SR, 2))
