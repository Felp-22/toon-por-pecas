"""Folha de quadros: python -I folha.py <pasta de jpgs> <saida.jpg> [colunas]"""
import sys, glob, os
from PIL import Image, ImageDraw
fs = sorted(glob.glob(os.path.join(sys.argv[1], '*.jpg'))); C = int(sys.argv[3]) if len(sys.argv) > 3 else 9
W, H = 270, 480; R = (len(fs) + C - 1) // C
S = Image.new('RGB', (W * C, H * R), 'black')
for i, f in enumerate(fs):
    im = Image.open(f).resize((W, H)); ImageDraw.Draw(im).text((4, 4), os.path.basename(f)[2:-4], fill=(255, 0, 0)); S.paste(im, ((i % C) * W, (i // C) * H))
S.save(sys.argv[2], quality=88)
