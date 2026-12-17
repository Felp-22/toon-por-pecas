"""Baixa as previas publicas de vozes candidatas e compara com a voz de referencia
(tom medio, faixa de tom, brilho e ritmo de silabas). Nao gasta creditos.
Uso: python comparar_vozes.py <arquivo_da_chave> <voz_ref.wav> <pasta_saida> id1 id2 ..."""
import sys, os, io, json, requests, numpy as np, librosa
chave, ref, pasta = sys.argv[1], sys.argv[2], sys.argv[3]
ids = sys.argv[4:]
h = {'xi-api-key': open(chave, encoding='utf-8').read().strip()}
os.makedirs(pasta, exist_ok=True)

def medir(caminho, dur=None):
    y, sr = librosa.load(caminho, sr=22050, mono=True, duration=dur)
    f0, vo, _ = librosa.pyin(y, fmin=70, fmax=400, sr=sr)
    f = f0[~np.isnan(f0)]
    cen = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
    rms = librosa.feature.rms(y=y)[0]
    on = librosa.onset.onset_detect(y=y, sr=sr, units='time')
    fala = (rms > rms.max() * 0.05).sum() * 512 / sr
    return dict(f0=round(float(np.median(f)), 1), f0_p10=round(float(np.percentile(f, 10)), 1),
                f0_p90=round(float(np.percentile(f, 90)), 1),
                brilho=round(float(np.median(cen[rms > rms.max() * 0.05])), 0),
                ritmo=round(len(on) / max(fala, 0.1), 2))

res = {'REFERENCIA': medir(ref, 60)}
for vid in ids:
    v = requests.get(f'https://api.elevenlabs.io/v1/voices/{vid}', headers=h, timeout=30).json()
    url = v.get('preview_url')
    if not url:
        continue
    arq = os.path.join(pasta, vid + '.mp3')
    if not os.path.exists(arq):
        open(arq, 'wb').write(requests.get(url, timeout=60).content)
    m = medir(arq); m['nome'] = v['name']; res[vid] = m
for k, m in res.items():
    print(k, json.dumps(m, ensure_ascii=False))
