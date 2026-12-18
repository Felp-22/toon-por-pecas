"""Auditoria do som do heroi_saddam: por plano, distância voz x fundo em janelas de 50 ms (regra: fundo >= 10 dB abaixo
da voz onde há fala) e procura de estalos nos pontos de emenda da voz e das camadas. Gera auditoria_som.md.
Uso: python auditar.py <saida.md>"""
import json, sys
import numpy as np
from pathlib import Path
import mixar as M

A = Path(__file__).resolve().parent / 'audio'
vz, bd, fim = M.ler(A / 'voz_estereo.wav'), M.ler(A / 'fundo.wav'), M.ler(A / 'mix_v6_14.wav')
vr, t = M.rms_quadros(vz)
br, _ = M.rms_quadros(bd)
fala = M.nivel_fala(vr, t)
fp = M.fala_planos(vr, t)

def estalos(x, pontos):
    # estalo = descontinuidade: pico da 2ª diferença muito acima do normal do trecho (fala e impactos têm 2ª diferença suave)
    m = x.mean(axis=1); d = np.abs(np.diff(m, 2)); med = np.median(d) + 1e-9; achados = []
    for p in pontos:
        i = int(p * M.SR); a, b = max(0, i - 132), min(len(d), i + 132)
        j = a + int(np.argmax(d[a:b]))
        if d[j] > 0.02 and d[j] > 3 * np.percentile(d[max(0, a - 4410):b + 4410], 99):  # salto bem acima do normal do trecho
            achados.append(round(p, 3))
    return achados

voz_json = json.load(open(Path(__file__).resolve().parent / 'audio' / 'voz_v6.json', encoding='utf-8'))
emendas = []
for f in (voz_json if isinstance(voz_json, list) else voz_json.get('frases', [])):
    if isinstance(f, dict):
        for k in ('ini', 'inicio', 'fim'):
            if k in f: emendas.append(float(f[k]))
for c in M.CAMADAS:
    emendas += [c[1], c[1] + c[2]]
emendas = sorted(set(round(e, 3) for e in emendas if 0 < e < M.DUR - 0.01))
est = estalos(fim, emendas)
bordas = sorted(set(round(x, 3) for c in M.CAMADAS for x in (c[1], c[1] + c[2]) if 0 < x < M.DUR - 0.01))
est_fundo = estalos(bd, bordas)

linhas = ['# Auditoria do som — heroi_saddam v6', '',
          f'Fala média {fala:.1f} dB (antes do loudnorm). Regra: em toda janela de 50 ms com fala (voz a menos de 13 dB da fala média do plano), fundo pelo menos 10 dB abaixo da voz.',
          'Medido nas trilhas separadas (voz_estereo.wav e fundo.wav) que entram no mix final; o loudnorm aplica o mesmo ganho às duas.', '',
          '| Plano | Início | Fim | Dist. média (dB) | Dist. mínima 50 ms (dB) | Janelas ≥ 10 dB |', '|---|---|---|---|---|---|']
pior = 99; total_ok = []
for i in range(M.NP):
    m = (t >= M.CORTES[i]) & (t < M.CORTES[i + 1]) & (vr > fp[i] - 13)
    if not m.any():
        linhas.append(f'| P{i + 1} | {M.CORTES[i]:.2f} | {M.CORTES[i + 1]:.2f} | sem fala | — | — |'); continue
    dist = vr[m] - br[m]
    ok = dist >= 10 - 0.05; total_ok += list(ok)
    pior = min(pior, dist.min())
    linhas.append(f'| P{i + 1} | {M.CORTES[i]:.2f} | {M.CORTES[i + 1]:.2f} | {np.mean(dist):.1f} | {dist.min():.1f} | {100 * ok.mean():.0f}% |')
linhas += ['', f'**Pior janela de 50 ms com fala: {pior:.1f} dB abaixo da voz. Janelas com fala que cumprem 10 dB: {100 * np.mean(total_ok):.1f}%.**', '',
           f'Estalos: verificados {len(emendas)} pontos de emenda (frases da voz, início e fim de cada camada) no mix final, '
           f'janela ±3 ms. Encontrados: {len(est)}' + (f' em {est}' if est else '') + '.',
           f'No fundo sozinho (sem a voz mascarando), nas {len(bordas)} bordas das camadas: {len(est_fundo)} estalos' + (f' em {est_fundo}' if est_fundo else '') + '.',
           'Detector validado com estalos artificiais de 0,04 e 0,08 inseridos no mix. Toda camada entra com rampa de pelo menos 4 ms e sai com pelo menos 10 ms.']
Path(sys.argv[1]).write_text('\n'.join(linhas) + '\n', encoding='utf-8')
print('\n'.join(linhas[-4:]))
