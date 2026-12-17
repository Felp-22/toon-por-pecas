"""Medidor: instante exato dos efeitos na faixa sem voz da referência (janelas de 10 ms).
Uso: python -I medir_picos_ref.py <no_vocals.wav>"""
import soundfile as sf, numpy as np, sys
x, sr = sf.read(sys.argv[1]); x = x.mean(1) if x.ndim > 1 else x
h = int(sr * 0.01)
e = np.array([20 * np.log10(np.sqrt(np.mean(x[i:i + h] ** 2)) + 1e-9) for i in range(0, len(x) - h, h)])
for a, b in [(8.3, 15.0), (14.9, 16.1), (33.9, 34.6), (43.2, 44.9), (59.2, 60.0)]:
    seg = e[int(a * 100):int(b * 100)]
    acima = np.where(seg > -58)[0]; pk = int(np.argmax(seg))
    ini = a + acima[0] / 100 if len(acima) else 0; fim = a + acima[-1] / 100 if len(acima) else 0
    print(f"{a}-{b}: pico {a + pk / 100:.2f}s {seg[pk]:.1f} dB; acima de -58 dB de {ini:.2f} ate {fim:.2f}")
