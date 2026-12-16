# Junta quadros prefixo_<t>.jpg numa folha com o tempo escrito. Uso: python folha.py <pasta> <prefixo> <saida.jpg> [colunas] [largura]
import sys, glob, re
from PIL import Image, ImageDraw
pasta, pre, saida = sys.argv[1:4]; cols = int(sys.argv[4]) if len(sys.argv) > 4 else 6; lw = int(sys.argv[5]) if len(sys.argv) > 5 else 300
fs = sorted(glob.glob(f'{pasta}/{pre}_*.jpg'), key=lambda f: float(re.findall(r'_([\d.]+)\.jpg$', f)[0]))
ims = [Image.open(f) for f in fs]; h = int(ims[0].height * lw / ims[0].width); rows = (len(ims) + cols - 1) // cols
o = Image.new('RGB', (cols * lw, rows * h), 'black'); d = ImageDraw.Draw(o)
for i, (f, im) in enumerate(zip(fs, ims)):
    x, y = i % cols * lw, i // cols * h; o.paste(im.resize((lw, h)), (x, y)); t = re.findall(r'_([\d.]+)\.jpg$', f)[0]
    d.rectangle([x, y, x + 70, y + 22], fill='black'); d.text((x + 4, y + 4), t + 's', fill='yellow')
o.save(saida, quality=85)
