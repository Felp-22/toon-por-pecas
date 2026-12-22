"""Monta o som do vídeo: vozes encaixadas + efeitos da ElevenLabs + som de sala.
Regra: todo efeito fica pelo menos 10 dB abaixo da voz (alvo 16 dB), medido em janelas de 100 ms
contra o nível típico da voz (mediana das janelas com fala).
Grava som/voz.wav, som/efeitos.wav, som/mix.wav, som/niveis.json .
Uso: python -I montar_som.py <pasta do caso>"""
import sys, json, pathlib, numpy as np, soundfile as sf, librosa
caso = pathlib.Path(sys.argv[1]); SR = 48000
T = json.loads((caso / 'narracao/tempos.json').read_text(encoding='utf-8'))
DUR = T['duracao']; N = int(DUR * SR); ALVO, MINIMO = 16.0, 10.0
D = {r['id']: r for r in T['falas']}

def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
def janelas(x, h=SR // 10): return np.array([rms_db(x[i:i + h]) for i in range(0, len(x) - h + 1, h)])

# vozes: já niveladas por voz em montar.py (um ganho só por tomada)
voz = np.zeros(N)
for r in T['falas']:
    y, _ = librosa.load(str(caso / 'narracao/montadas' / f"{r['id']}.wav"), sr=SR)
    a = int(r['inicio'] * SR); y = y[:N - a]; voz[a:a + len(y)] += y
jv = janelas(voz); nivel_voz = float(np.median(jv[jv > -40]))

# efeitos: instante novo = instante do original + atraso da fala que ele acompanha
EF = [  # id, início, fim (None = duração do arquivo), causa
    ('E1', D['F08']['voz_ini'] + 0.25, D['F08']['voz_ini'] + 0.95, 'celular do Pipo vibra: mensagem não respondida'),
    ('E6', D['F10']['voz_ini'] + 0.30, D['F10']['voz_ini'] + 1.60, 'Pipo finge que digita'),
    ('E4', D['F11']['voz_ini'] + 0.05, None, 'caneta do Tobias'),
    ('E3', D['F17']['voz_ini'] + 1.20, D['F17']['voz_ini'] + 1.80, 'a nota de dinheiro sai voando'),
    ('E3', D['F19']['voz_ini'] + 0.80, D['F19']['voz_ini'] + 1.40, 'caneca vazia arrastada na mesa'),
    ('E5', D['F20']['voz_ini'] - 0.05, None, 'mão do Pipo bate na mesa'),
    ('E7', D['F23']['voz_ini'] + 0.90, None, 'carimbo CONTRATADO'),
    ('E8', 0.0, DUR, 'som de sala'),
]
ef_total = np.zeros(N); rel = {'nivel_voz_db': round(nivel_voz, 1), 'efeitos': []}
for eid, ini, fim, causa in EF:
    y, _ = librosa.load(str(caso / 'som/efeitos' / f'{eid}.mp3'), sr=SR)
    if eid == 'E8':
        y = np.tile(y, int(np.ceil(N / len(y))))[:N]
    if fim is not None: y = y[:int((fim - ini) * SR)]
    fade = min(len(y) // 4, int(0.08 * SR)); y[-fade:] *= np.linspace(1, 0, fade)
    pico = janelas(y).max()
    alvo = nivel_voz - (ALVO + 10 if eid == 'E8' else ALVO)  # som de sala bem por baixo
    y = y * 10 ** ((alvo - pico) / 20)
    a = int(ini * SR); y = y[:N - a]; ef_total[a:a + len(y)] += y
    rel['efeitos'].append({'id': eid, 'inicio': round(ini, 2), 'fim': round(ini + len(y) / SR, 2), 'causa': causa, 'pico_db': round(float(alvo), 1), 'abaixo_da_voz_db': round(float(nivel_voz - alvo), 1)})
je = janelas(ef_total); margem = nivel_voz - je.max()
rel['margem_minima_db'] = round(float(margem), 1); rel['regra_ok'] = bool(margem >= MINIMO)
mix = voz + ef_total; pk = np.abs(mix).max(); g = min(1.0, 0.89 / pk) if pk > 0 else 1
# nível final perto de -14 LUFS (aprox. por RMS de fala), sem estourar
ganho = min(10 ** ((-16 - nivel_voz) / 20), 0.89 / pk)
for nome, x in (('voz', voz), ('efeitos', ef_total), ('mix', mix)):
    sf.write(str(caso / 'som' / f'{nome}.wav'), (x * ganho).astype(np.float32), SR)
(caso / 'som/niveis.json').write_text(json.dumps(rel, ensure_ascii=False, indent=1), encoding='utf-8')
print(json.dumps(rel, ensure_ascii=False, indent=1))
