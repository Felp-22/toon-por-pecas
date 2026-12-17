"""Mapeia os efeitos sonoros da referência na faixa sem voz (separada com demucs): onsets, nível e caráter."""
import sys, numpy as np, librosa
y, sr = librosa.load(sys.argv[1], sr=22050, mono=True)
v, _ = librosa.load(sys.argv[2], sr=22050, mono=True)
hop = 512
rms = librosa.feature.rms(y=y, hop_length=hop)[0]; rv = librosa.feature.rms(y=v, hop_length=hop)[0]
db = 20*np.log10(rms+1e-9); dv = 20*np.log10(rv+1e-9)
t = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
print('piso (percentil 20) sem voz: %.1f dB | mediana: %.1f | voz mediana: %.1f' % (np.percentile(db,20), np.median(db), np.median(dv[dv>-50])))
for s in range(0, 92, 4):
    m = (t>=s)&(t<s+4); print(f'{s:3d}-{s+4:3d}s sem voz media {db[m].mean():6.1f} max {db[m].max():6.1f} | voz media {dv[m].mean():6.1f}')
on = librosa.onset.onset_detect(y=y, sr=sr, hop_length=hop, backtrack=True, units='frames', delta=0.12)
cent = librosa.feature.spectral_centroid(y=y, sr=sr, hop_length=hop)[0]
print('\nonsets: tempo | pico dB | duração acima de pico-12 | centroide Hz')
for f in on:
    seg = db[f:f+90]; pk = seg.max(); 
    if pk < -45: continue
    above = np.where(seg > pk-12)[0]; dur = (above[-1]+1)*hop/sr if len(above) else 0
    print(f'{t[f]:6.2f} | {pk:6.1f} | {dur:4.2f}s | {cent[f:f+10].mean():6.0f}')
