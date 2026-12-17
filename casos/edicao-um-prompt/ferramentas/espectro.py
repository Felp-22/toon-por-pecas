"""Espectrograma da faixa sem voz em 4 faixas de 23 s, com grade de 1 s, para localizar efeitos sonoros."""
import sys, numpy as np, librosa, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
y, sr = librosa.load(sys.argv[1], sr=22050, mono=True)
fig, ax = plt.subplots(4, 1, figsize=(24, 13))
for i in range(4):
    a, b = i*23, (i+1)*23; s = y[int(a*sr):int(b*sr)]
    S = librosa.amplitude_to_db(np.abs(librosa.stft(s, n_fft=1024, hop_length=256)), ref=1.0)
    ax[i].imshow(S[:300][::-1], aspect='auto', extent=[a, b, 0, 300*sr/1024], cmap='magma', vmin=-70, vmax=0)
    ax[i].set_xticks(range(a, b+1)); ax[i].grid(axis='x', color='cyan', alpha=0.35); ax[i].set_ylabel('Hz')
plt.tight_layout(); plt.savefig(sys.argv[2], dpi=60)
