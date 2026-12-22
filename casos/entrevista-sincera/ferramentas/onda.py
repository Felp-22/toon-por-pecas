"""Mostra o que há num trecho da fala: onda, espectrograma e palavras com tempo (whisper). python -E onda.py <wav> <ini> <fim> <png>"""
import sys, numpy as np, soundfile as sf, librosa, librosa.display, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
wav, a, b, png = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
y, sr = sf.read(wav); y = y if y.ndim == 1 else y.mean(1); s = y[int(a * sr):int(b * sr)].astype(np.float32)
from faster_whisper import WhisperModel
words = []
for nome in ('small', 'medium'):
    try:
        m = WhisperModel(nome, device='cpu', compute_type='int8', cpu_threads=4)
        w = [w for g in m.transcribe(librosa.resample(s, orig_sr=sr, target_sr=16000), language='pt', word_timestamps=True)[0] for w in g.words]
        print(nome, [(x.word.strip(), round(x.start + a, 2), round(x.end + a, 2), round(x.probability, 2)) for x in w]); words = w
    except Exception as e: print(nome, 'falhou', e)
fig, ax = plt.subplots(2, 1, figsize=(16, 7), sharex=True)
t = np.arange(len(s)) / sr + a; ax[0].plot(t, s, lw=0.5)
S = librosa.amplitude_to_db(np.abs(librosa.stft(s, n_fft=1024, hop_length=128)), ref=np.max)
ax[1].imshow(S, origin='lower', aspect='auto', extent=[a, b, 0, sr / 2000]); ax[1].set_ylim(0, 6); ax[1].set_ylabel('kHz')
for x in words: ax[0].axvline(x.start + a, color='r', lw=0.6); ax[0].text(x.start + a, ax[0].get_ylim()[1] * 0.8, x.word.strip(), fontsize=11)
plt.tight_layout(); plt.savefig(png, dpi=100)
