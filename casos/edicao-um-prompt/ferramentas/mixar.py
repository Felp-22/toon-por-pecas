"""Mixa a voz colocada (narracao/voz.wav), os efeitos da ElevenLabs (sons/*.mp3) e a trilha em laço, seguindo sons/eventos.json.
Regra do caso: cada efeito fica pelo menos 10 dB abaixo da voz (alvo 16 dB); a trilha fica ~22 dB abaixo.
Nível = RMS em janelas de 50 ms. Referência da voz = mediana das janelas com fala.
Uso: python ferramentas/mixar.py [duracao] [saida.wav]   (padrão: 92 s, saida/audio.wav). Grava também o relatório ao lado (.json)."""
import json, os, sys
import numpy as np, librosa, soundfile as sf

base = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 92.0
SAIDA = sys.argv[2] if len(sys.argv) > 2 else os.path.join(base, 'saida', 'audio.wav')
ALVO, MINIMO, JAN = 16.0, 10.0, 0.05
cfg = json.load(open(os.path.join(base, 'sons', 'eventos.json'), encoding='utf-8'))

voz, sr = sf.read(os.path.join(base, 'narracao', 'voz.wav'), dtype='float64')
if voz.ndim > 1: voz = voz.mean(1)
n = int(round(DUR * sr)); voz = np.pad(voz, (0, max(0, n - len(voz))))[:n]
J = int(JAN * sr)
def janelas(x):
    m = len(x) // J; x = x[:m * J].reshape(m, J); return 20 * np.log10(np.sqrt((x ** 2).mean(1)) + 1e-9)
dv = janelas(voz); fala = dv > dv.max() - 30
REF = float(np.median(dv[fala]))

def carregar(tipo):
    x, _ = librosa.load(os.path.join(base, 'sons', tipo + '.mp3'), sr=sr, mono=True); return x.astype('float64')

efeitos = np.zeros(n); rel = []
for e in cfg['eventos']:
    if e['t'] >= DUR: continue
    x = carregar(e['tipo']); pico = float(janelas(x).max()) if len(x) >= J else float(20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9))
    alvo = REF - ALVO + min(0.0, e.get('ajuste', 0.0)); g = 10 ** ((alvo - pico) / 20)
    i = int(round(e['t'] * sr)); x = x[:max(0, n - i)] * g
    f = min(len(x), int(0.01 * sr)); x[len(x) - f:] *= np.linspace(1, 0, f)  # sem clique no fim
    efeitos[i:i + len(x)] += x
    rel.append({'t': e['t'], 'tipo': e['tipo'], 'nivel_db': round(alvo, 1), 'abaixo_da_voz_db': round(REF - alvo, 1)})

tr = cfg['trilha']; xt = carregar(tr['tipo']); xt = np.tile(xt, int(np.ceil(n / len(xt))) + 1)[:n]
gt = 10 ** ((REF - tr['abaixo_da_voz'] - float(np.median(janelas(xt)))) / 20); trilha = xt * gt
fd = int(tr.get('fade', 0.6) * sr); trilha[:fd] *= np.linspace(0, 1, fd); trilha[-fd:] *= np.linspace(1, 0, fd)
if 'sai' in tr:  # corte seco: a trilha para junto do corte para preto (20 ms de rampa para não estalar)
    i0 = int(tr['sai'] * sr); r = int(0.02 * sr); trilha[i0:i0 + r] *= np.linspace(1, 0, len(trilha[i0:i0 + r])); trilha[i0 + r:] = 0

# abaixamento: onde há fala, a soma dos efeitos fica 12 dB abaixo da voz daquele momento (envelope de ±150 ms);
# fora da fala, 13 dB abaixo da referência. O ganho é suavizado para não "bombear".
from scipy.ndimage import maximum_filter1d, minimum_filter1d, uniform_filter1d
venv = maximum_filter1d(dv, 7); falando = venv > REF - 20
de0 = janelas(efeitos); teto = np.where(falando[:len(de0)], venv[:len(de0)] - 12, REF - 13)
gdb = np.minimum(0, teto - de0); gdb = uniform_filter1d(minimum_filter1d(gdb, 5), 5)
gj = 10 ** (gdb / 20); ga = np.interp(np.arange(n), (np.arange(len(gj)) + 0.5) * J, gj); efeitos *= ga
# conferência: soma dos efeitos janela a janela contra a referência da voz e contra a voz do momento (onde há fala)
de = janelas(efeitos); ativo = de > -80
marg_ref = float((REF - de[ativo]).min()) if ativo.any() else None
both = ativo & falando[:len(de)]
marg_local = float((venv[:len(de)][both] - de[both]).min()) if both.any() else None
pior = int(np.argmin(np.where(both, venv[:len(de)] - de, 99))) * JAN if both.any() else None
both2 = ativo & fala[:len(de)]; marg_crua = float((dv[:len(de)][both2] - de[both2]).min()) if both2.any() else None

mix = voz + efeitos + trilha; pk = np.abs(mix).max(); lim = 10 ** (-1 / 20)
if pk > lim: mix *= lim / pk
os.makedirs(os.path.dirname(SAIDA), exist_ok=True); sf.write(SAIDA, mix.astype('float32'), sr, subtype='PCM_16')
r = {'duracao': DUR, 'voz_ref_db': round(REF, 1), 'trilha_abaixo_db': tr['abaixo_da_voz'],
     'margem_min_efeitos_vs_voz_ref_db': None if marg_ref is None else round(marg_ref, 1),
     'margem_min_efeitos_vs_voz_no_momento_db': None if marg_local is None else round(marg_local, 1), 'pior_instante_s': pior,
     'margem_min_janela_crua_50ms_db': None if marg_crua is None else round(marg_crua, 1),
     'regra_ok': marg_ref is not None and marg_ref >= MINIMO and marg_local >= MINIMO, 'eventos': rel}
json.dump(r, open(os.path.splitext(SAIDA)[0] + '.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print({k: v for k, v in r.items() if k != 'eventos'}, len(rel), 'efeitos')
