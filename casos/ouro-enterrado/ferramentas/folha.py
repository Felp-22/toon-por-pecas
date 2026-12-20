"""Folha de quadros com o tempo escrito e as linhas da área segura. Uso: python folha.py <prefixo> <saida.jpg> [colunas]"""
import sys, glob, re
from PIL import Image, ImageDraw
fs = sorted(glob.glob(sys.argv[1] + '_*.jpg'), key=lambda f: float(re.findall(r'_([\d.]+)\.jpg$', f)[0]))
col = int(sys.argv[3]) if len(sys.argv) > 3 else 7
im0 = Image.open(fs[0]); w, h = im0.size; k = w / 1080
rows = (len(fs) + col - 1) // col
F = Image.new('RGB', (col * w, rows * h), 'black'); d = ImageDraw.Draw(F)
for i, f in enumerate(fs):
    x, y = (i % col) * w, (i // col) * h; F.paste(Image.open(f), (x, y))
    d.rectangle([x + 70 * k, y + 250 * k, x + 1025 * k, y + 1110 * k], outline='#00ff66')
    d.rectangle([x + 70 * k, y + 1110 * k, x + 887 * k, y + 1500 * k], outline='#00ff66')
    d.text((x + 6, y + 4), re.findall(r'_([\d.]+)\.jpg$', f)[0], fill='yellow')
F.save(sys.argv[2], quality=85)
