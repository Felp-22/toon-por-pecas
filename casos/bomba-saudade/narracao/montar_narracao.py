"""Corta a gravação única nas pausas e põe cada frase no instante de início do original.
Uso: python montar_narracao.py   (roda dentro de narracao/; lê voz_unica.wav, palavras_voz.json, ../som/e1_disparo.mp3)
Saída: narracao.wav (só voz), palavras.json (tempos finais de cada palavra), mix.wav (voz + efeito)."""
import json, subprocess, numpy as np, soundfile as sf

DUR = 26.533
SR = 44100
# (primeira palavra, última palavra, início desejado = início no original, aceleração)  -- índices em palavras_voz.json
# Se a frase anterior ainda não acabou, a frase começa 30 ms depois dela (nunca encavala); o atraso é impresso.
PECAS = [
    ('Sabia', 'ligação,', 0.00, 1.0),         # F1
    ('o', 'também"', 4.12, 1.0),              # F2
    ('e', 'toneladas,', 6.85, 1.0),           # F3 (o "y" do original é arrastado; a fala real começa perto de 7,0 s)
    ('oito', 'comprimento,', 10.45, 1.05),    # F4 (corte do plano da régua em 10,433)
    ('cinquenta', 'potência,', 11.94, 1.05),  # F5
    ('ogiva', 'estágios,', 13.40, 1.05),      # F6
    ('núcleo', 'enriquecido,', 15.04, 1.05),  # F7
    ('que', 'altura', 16.34, 1.05),           # F8
    ('a', 'hora?', 19.32, 1.05),              # F9
    ('Porque,', 'namorada.', 21.64, 1.0),     # F10
    ('Manda', 'isso.', 24.00, 1.0),           # F11
]
EFEITOS = [('../som/e1_coracoes.mp3', 2.60, -16.0), ('../som/e2_explosao.mp3', 21.58, -16.0)]  # arquivo, instante, dB abaixo da voz

w, sr = sf.read('voz_unica.wav'); assert sr == SR
P = json.load(open('palavras_voz.json', encoding='utf-8'))

def idx(nome, depois=0):
    for i in range(depois, len(P)):
        if P[i]['w'] == nome: return i
    raise ValueError(nome)

def corte_silencioso(t, raio=0.07):
    """ponto de menor energia perto de t (janela de 10 ms)"""
    a, b = int((t - raio) * SR), int((t + raio) * SR); h = int(0.01 * SR)
    best, bt = 1e9, t
    for i in range(max(0, a), min(len(w) - h, b), h // 2):
        e = float(np.mean(w[i:i + h] ** 2))
        if e < best: best, bt = e, (i + h / 2) / SR
    return bt

saida = np.zeros(int(DUR * SR)); palavras = []; k = 0; fim_anterior = 0
faixas = []
for n, (pa, pb, ini, vel) in enumerate(PECAS):
    i = idx(pa, k); j = idx(pb, i); k = j + 1
    a = 0.0 if i == 0 else corte_silencioso((P[i - 1]['b'] + P[i]['a']) / 2)
    b = len(w) / SR if j == len(P) - 1 else corte_silencioso((P[j]['b'] + P[j + 1]['a']) / 2)
    # apara o silêncio das pontas (janela de 10 ms abaixo de -42 dB do pico), deixando 15 ms de folga
    h = int(0.01 * SR); seg = w[int(a * SR):int(b * SR)]
    env = np.array([np.sqrt(np.mean(seg[q:q + h] ** 2)) for q in range(0, len(seg) - h, h)])
    vivo = np.where(env > np.max(np.abs(w)) * 10 ** (-42 / 20))[0]
    a2 = a + max(0, vivo[0] * h / SR - 0.015); b2 = a + min(len(seg) / SR, (vivo[-1] + 1) * h / SR + 0.04)
    a, b = a2, b2
    pedaco = w[int(a * SR):int(b * SR)].copy()
    f = int(0.008 * SR); pedaco[:f] *= np.linspace(0, 1, f); pedaco[-f:] *= np.linspace(1, 0, f)
    if vel != 1.0:
        sf.write('_tmp_in.wav', pedaco, SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '_tmp_in.wav', '-af', f'atempo={vel}', '_tmp_out.wav'], check=True)
        pedaco, _ = sf.read('_tmp_out.wav')
    desejado = ini; ini = max(ini, fim_anterior + 0.03 if n else 0.0)
    if ini > desejado + 1e-3: print(f'frase {n+1}: atraso de {ini - desejado:.2f} s para não encavalar')
    s = int(ini * SR)
    saida[s:s + len(pedaco)] += pedaco[:len(saida) - s]
    fim_anterior = ini + len(pedaco) / SR
    faixas.append((n + 1, round(ini, 3), round(fim_anterior, 3), vel))
    for q in range(i, j + 1):
        palavras.append({'w': P[q]['w'], 'a': round(ini + (P[q]['a'] - a) / vel, 3), 'b': round(ini + (P[q]['b'] - a) / vel, 3)})

sf.write('narracao.wav', saida, SR)
json.dump(palavras, open('palavras.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
rms_voz = np.sqrt(np.mean(saida[np.abs(saida) > 1e-4] ** 2))
mix = saida.copy()
for arq, t, db in EFEITOS:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', arq, '-ac', '1', '-ar', str(SR), '_tmp_fx.wav'], check=True)
    fx, _ = sf.read('_tmp_fx.wav'); fx_rms = np.sqrt(np.mean(fx[np.abs(fx) > 1e-4] ** 2))
    g = rms_voz * 10 ** (db / 20) / fx_rms; s = int(t * SR); mix[s:s + len(fx)] += g * fx[:len(mix) - s]
    print(f'efeito {arq}: ganho {20*np.log10(g):.1f} dB, {db} dB abaixo da voz (RMS)')
pk = np.max(np.abs(mix)); mix *= min(1.0, 0.89 / pk)
sf.write('mix.wav', mix, SR)
for x in faixas: print('frase %d: %.2f -> %.2f s (aceleração %.3f)' % x)
import os
for t in ('_tmp_in.wav', '_tmp_out.wav', '_tmp_fx.wav'):
    if os.path.exists(t): os.remove(t)
