"""Folha de quadros do Vargas: python folha.py pasta_de_quadros saida.jpg [colunas]
Junta os q_*.jpg da pasta em grade, com o tempo escrito em cima."""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont

pasta, saida = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 6
arqs = sorted(glob.glob(os.path.join(pasta, 'q_*.jpg')))
ims = [Image.open(a) for a in arqs]
w, h = 270, 480
linhas = (len(ims) + cols - 1) // cols
folha = Image.new('RGB', (cols * w, linhas * (h + 26)), 'black')
d = ImageDraw.Draw(folha)
try:
    f = ImageFont.truetype('arialbd.ttf', 20)
except Exception:
    f = ImageFont.load_default()
for i, (a, im) in enumerate(zip(arqs, ims)):
    x, y = (i % cols) * w, (i // cols) * (h + 26)
    folha.paste(im.resize((w, h)), (x, y + 26))
    d.text((x + 6, y + 2), os.path.basename(a)[2:-4].lstrip('0') + ' s', fill='yellow', font=f)
folha.save(saida, quality=88)
print('ok', len(ims))
