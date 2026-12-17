"""Mede o som da referência a partir das trilhas separadas (voz e resto).
Uso: python medir_sons.py <vocals.wav> <no_vocals.wav> <saida.json>
Entrega: tom médio da voz, nível da voz e do resto, e os eventos sonoros do resto
(início, duração, força, três rótulos do classificador AudioSet) para recriar cada efeito."""
import json, sys
import numpy as np, librosa, torch
from transformers import ASTFeatureExtractor, ASTForAudioClassification

voz_p, resto_p, saida = sys.argv[1:4]
voz, sr = librosa.load(voz_p, sr=16000, mono=True)
resto, _ = librosa.load(resto_p, sr=16000, mono=True)

# Voz: tom (f0) e nível
f0, vflag, _ = librosa.pyin(voz, fmin=60, fmax=400, sr=sr, frame_length=1024)
f0v = f0[vflag & ~np.isnan(f0)]
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)

# Resto: envelope e eventos
hop = 160
rms = librosa.feature.rms(y=resto, frame_length=640, hop_length=hop)[0]
rdb = 20 * np.log10(rms + 1e-9)
on = librosa.onset.onset_detect(y=resto, sr=sr, hop_length=hop, backtrack=True, units='frames', delta=0.12, wait=8)
env = librosa.onset.onset_strength(y=resto, sr=sr, hop_length=hop)
piso = np.percentile(rdb, 20)

ext = ASTFeatureExtractor.from_pretrained('MIT/ast-finetuned-audioset-10-10-0.4593')
mod = ASTForAudioClassification.from_pretrained('MIT/ast-finetuned-audioset-10-10-0.4593').eval()
rot = mod.config.id2label

ev = []
for i, f in enumerate(on):
    t = f * hop / sr
    fim_max = on[i + 1] if i + 1 < len(on) else len(rdb) - 1
    pico = rdb[f:min(f + 40, len(rdb))].max()
    g = f
    while g < fim_max and rdb[g] > pico - 18: g += 1
    dur = max(0.08, (g - f) * hop / sr)
    seg = resto[int(t * sr):int((t + max(dur, 0.6)) * sr)]
    with torch.no_grad():
        lg = mod(**ext(seg, sampling_rate=sr, return_tensors='pt')).logits[0].sigmoid()
    top = torch.topk(lg, 3)
    ev.append({'t': round(t, 3), 'dur': round(dur, 2), 'pico_db': round(float(pico), 1), 'forca': round(float(env[f:f + 10].max()), 2),
               'rotulos': [f'{rot[int(k)]} {float(v):.2f}' for v, k in zip(top.values, top.indices)]})

# Nível do resto em relação à voz, por janelas de 0,5 s (só onde há voz)
jan = []
for a in np.arange(0, len(voz) / sr, 0.5):
    v = voz[int(a * sr):int((a + 0.5) * sr)]; r = resto[int(a * sr):int((a + 0.5) * sr)]
    if db(v) > -40: jan.append(db(v) - db(r))
out = {'voz_f0_mediana_hz': round(float(np.median(f0v)), 1), 'voz_f0_p10_p90': [round(float(np.percentile(f0v, 10)), 1), round(float(np.percentile(f0v, 90)), 1)],
       'voz_db': round(float(db(voz)), 1), 'resto_db': round(float(db(resto)), 1), 'piso_resto_db': round(float(piso), 1),
       'margem_voz_sobre_resto_db_mediana': round(float(np.median(jan)), 1), 'margem_p10': round(float(np.percentile(jan, 10)), 1),
       'eventos': ev}
json.dump(out, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'eventos'}, ensure_ascii=False), len(ev), 'eventos')
