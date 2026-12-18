"""Junta quadros numa grade com rótulo: python grade.py <saida.jpg> <colunas> <largura_cel> img1 img2 ..."""
import sys
from PIL import Image, ImageDraw, ImageFont

saida, cols, lw = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
imgs = sys.argv[4:]
cel = [Image.open(p).convert('RGB') for p in imgs]
lh = int(lw * cel[0].height / cel[0].width)
rows = (len(cel) + cols - 1) // cols
G = Image.new('RGB', (cols * lw, rows * (lh + 22)), (18, 18, 18))
d = ImageDraw.Draw(G)
try:
    f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 15)
except OSError:
    f = ImageFont.load_default()
for i, (im, p) in enumerate(zip(cel, imgs)):
    x, y = (i % cols) * lw, (i // cols) * (lh + 22)
    G.paste(im.resize((lw, lh)), (x, y + 22))
    nome = p.replace('\\', '/').split('/')[-1].rsplit('.', 1)[0]
    d.text((x + 4, y + 3), nome, fill=(240, 220, 90), font=f)
G.save(saida, quality=88)
