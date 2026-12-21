# Junta os quadros da folha (lista.json) em PNG: 2 quadros por plano, 6 planos por linha.
import json, sys
from PIL import Image, ImageDraw, ImageFont
pasta, saida = sys.argv[1], sys.argv[2]
L = json.load(open(pasta + '/lista.json', encoding='utf-8'))
w, h, por = 270, 480, 12
lin = (len(L) + por - 1) // por
F = Image.new('RGB', (w * por, (h + 30) * lin), (20, 20, 20)); d = ImageDraw.Draw(F)
try: fnt = ImageFont.truetype('arialbd.ttf', 18)
except Exception: fnt = None
for i, q in enumerate(L):
    x, y = (i % por) * w, (i // por) * (h + 30)
    F.paste(Image.open(q['f']).resize((w, h)), (x, y + 30)); d.text((x + 6, y + 6), f"{q['plano']} {q['nome']} {q['t']:.2f}s", fill=(255, 220, 80), font=fnt)
F.save(saida); print(saida, F.size)
