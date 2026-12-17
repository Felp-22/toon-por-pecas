"""Espectrograma com régua de tempo, para achar efeitos sonoros a olho (linhas verticais = batidas e efeitos).
Uso: python espectro.py <audio.wav> <prefixo_saida> [inicio=0] [fim] [passo=20] [cortes=t1,t2,...]
Gera uma imagem por janela de `passo` segundos; os cortes de imagem aparecem como traços amarelos."""
import sys
import numpy as np, librosa
from PIL import Image, ImageDraw

a = sys.argv
y, sr = librosa.load(a[1], sr=22050, mono=True)
ini = float(a[3]) if len(a) > 3 else 0; fim = float(a[4]) if len(a) > 4 else len(y) / sr
passo = float(a[5]) if len(a) > 5 else 20
cortes = [float(x) for x in a[6].split(',')] if len(a) > 6 and a[6] else []
hop = 128
S = librosa.amplitude_to_db(np.abs(librosa.stft(y, n_fft=1024, hop_length=hop)), ref=np.max)
S = np.clip((S + 70) / 70, 0, 1)[::-1]
pxs = 100  # pixels por segundo
t = ini
while t < fim:
    b = min(fim, t + passo)
    c0, c1 = int(t * sr / hop), int(b * sr / hop)
    img = (S[:, c0:c1] * 255).astype(np.uint8)
    im = Image.fromarray(img).resize((int((b - t) * pxs), 300)).convert('RGB')
    cv = Image.new('RGB', (im.width, 330), 'black'); cv.paste(im, (0, 30)); d = ImageDraw.Draw(cv)
    for s in np.arange(np.ceil(t * 2) / 2, b, 0.5):
        x = int((s - t) * pxs); d.line([(x, 20), (x, 30)], fill='white')
        if abs(s - round(s)) < 1e-6: d.text((x + 2, 2), f'{s:.0f}', fill='white')
    for c in cortes:
        if t <= c < b: x = int((c - t) * pxs); d.line([(x, 30), (x, 45)], fill='yellow', width=2)
    cv.save(f'{a[2]}_{int(t):03d}.png'); t = b
