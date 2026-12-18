# Folha com 2 quadros por plano (25% e 75% de cada plano) do heroi_saddam. Uso: python folha.py <video> <saida.jpg>
# Cópia do método de ferramentas/folha_quadros.py (aquele tem os cortes do Stálin fixos); cortes = mixar.CORTES.
import subprocess, sys, pathlib, tempfile
from PIL import Image, ImageDraw, ImageFont
from mixar import CORTES as C

vid, out = sys.argv[1], sys.argv[2]
W, H, COL = 180, 320, 10  # 5 planos por linha, 2 quadros cada
fonte = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 15)
tmp = pathlib.Path(tempfile.mkdtemp())
cel = []
for p in range(len(C) - 1):
    a, b = C[p], min(C[p + 1], 63.7)
    for f in (0.25, 0.75):
        t = a + (b - a) * f
        arq = tmp / f'{p}_{f}.jpg'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', vid, '-frames:v', '1', '-vf', f'scale={W}:{H}', str(arq)], check=True)
        im = Image.open(arq).convert('RGB'); d = ImageDraw.Draw(im)
        d.rectangle([0, 0, 92, 20], fill=(0, 0, 0)); d.text((4, 2), f'P{p + 1} {t:.1f}s', fill=(255, 230, 0), font=fonte)
        cel.append(im)
lin = (len(cel) + COL - 1) // COL
folha = Image.new('RGB', (COL * W, lin * H), (20, 20, 20))
for i, im in enumerate(cel):
    folha.paste(im, ((i % COL) * W, (i // COL) * H))
folha.save(out, quality=88)
print(out, len(cel), 'quadros')
