"""Prepara as imagens do caso a partir de imagens/originais segundo imagens/receitas.json.
Operacoes (na ordem dada): corte [x0,y0,x1,y1 em fracao], recorte (rembg, tira o fundo),
pessoa [x,y em fracao] (fica so com a mancha que contem o ponto), pb (preto e branco com contraste),
duotone [cor_escura, cor_clara], meio_tom celula, esfuma [baixo, lados], so_pele [x0,y0,x1,y1], contorno px, escala fator, largura px, apara (corta transparencia).
Uso: python preparar_imagens.py <pasta imagens> [nome1 nome2 ...]"""
import sys, os, json
import numpy as np
from PIL import Image, ImageFilter, ImageOps, ImageDraw
from scipy import ndimage
pasta = sys.argv[1]; so = set(sys.argv[2:])
R = json.load(open(os.path.join(pasta, 'receitas.json'), encoding='utf-8'))
os.makedirs(os.path.join(pasta, 'prontas'), exist_ok=True)
_sess = {}
def rembg_sess(nome):
    if nome not in _sess:
        from rembg import new_session
        _sess[nome] = new_session(nome)
    return _sess[nome]
def cor(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

for nome, rec in R.items():
    if so and nome not in so: continue
    im = Image.open(os.path.join(pasta, 'originais', rec['de'])).convert('RGBA')
    for op in rec['ops']:
        k, v = (op[0], op[1] if len(op) > 1 else None)
        W, H = im.size
        if k == 'corte':
            im = im.crop((int(v[0] * W), int(v[1] * H), int(v[2] * W), int(v[3] * H)))
        elif k == 'escala':
            im = im.resize((int(W * v), int(H * v)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 80, 2))
        elif k == 'largura':
            f = v / W; im = im.resize((int(W * f), int(H * f)), Image.LANCZOS)
        elif k == 'recorte':
            from rembg import remove
            im = remove(im, session=rembg_sess(v or 'isnet-general-use'), post_process_mask=True)
        elif k == 'pessoa':
            a = np.array(im)[:, :, 3] > 40
            lab, n = ndimage.label(a)
            alvo = lab[min(H - 1, int(v[1] * H)), min(W - 1, int(v[0] * W))]
            if alvo == 0 and n:
                alvo = np.argmax(ndimage.sum(a, lab, range(1, n + 1))) + 1
            arr = np.array(im); arr[:, :, 3] = np.where(lab == alvo, arr[:, :, 3], 0); im = Image.fromarray(arr)
        elif k == 'pb':
            a = im.getchannel('A'); g = ImageOps.autocontrast(im.convert('L'), cutoff=1)
            g = g.point(lambda x: int(255 * (x / 255) ** (v or 1.0)))
            im = Image.merge('RGBA', (g, g, g, a))
        elif k == 'duotone':
            a = im.getchannel('A'); g = ImageOps.autocontrast(im.convert('L'), cutoff=1)
            im = ImageOps.colorize(g, cor(v[0]), cor(v[1])).convert('RGBA'); im.putalpha(a)
        elif k == 'meio_tom':
            a = im.getchannel('A'); g = np.array(ImageOps.autocontrast(im.convert('L'), cutoff=2)) / 255.0
            c = int(v); out = Image.new('L', (W, H), 255); d = ImageDraw.Draw(out)
            for y in range(0, H, c):
                for x in range(0, W, c):
                    lum = g[y:y + c, x:x + c].mean()
                    r = (1 - lum) ** 0.8 * c * 0.72
                    if r > 0.4: d.ellipse((x + c / 2 - r, y + c / 2 - r, x + c / 2 + r, y + c / 2 + r), fill=0)
            im = Image.merge('RGBA', (out, out, out, a))
        elif k == 'contorno':
            a = np.array(im.getchannel('A')) > 100
            dil = ndimage.binary_dilation(a, iterations=int(v))
            dil = ndimage.gaussian_filter(dil.astype(float), 0.8) > 0.5
            base = Image.new('RGBA', im.size, (255, 255, 255, 0)); ba = np.array(base); ba[dil] = (255, 255, 255, 255)
            base = Image.fromarray(ba); base.alpha_composite(im); im = base
        elif k == 'apaga':
            arr = np.array(im); arr[int(v[1] * H):int(v[3] * H), int(v[0] * W):int(v[2] * W), 3] = 0; im = Image.fromarray(arr)
        elif k == 'so_pele':  # [x0,y0,x1,y1]: dentro do retangulo, apaga o que nao tem tom de pele (sobras de fundo entre dedos)
            arr = np.array(im); y0, y1, x0, x1 = int(v[1] * H), int(v[3] * H), int(v[0] * W), int(v[2] * W)
            r, g, b = (arr[y0:y1, x0:x1, i].astype(int) for i in range(3)); fora = (r - b < 25) | (r < 90)
            arr[y0:y1, x0:x1, 3][fora] = 0; im = Image.fromarray(arr)
        elif k == 'esfuma':  # [fração de baixo, fração dos lados]: some suave nas bordas (bom sobre fundo escuro)
            arr = np.array(im).astype(float); yy = np.linspace(0, 1, H)[:, None]; xx = np.linspace(0, 1, W)[None, :]
            fb = np.clip((1 - yy) / max(v[0], 1e-3), 0, 1); fl = np.clip(np.minimum(xx, 1 - xx) / max(v[1], 1e-3), 0, 1)
            arr[:, :, 3] *= (fb * fb * (3 - 2 * fb)) * (fl * fl * (3 - 2 * fl)); im = Image.fromarray(arr.astype(np.uint8))
        elif k == 'apara':
            bb = im.getchannel('A').getbbox(); m = int(v or 4)
            if bb: im = im.crop((max(0, bb[0] - m), max(0, bb[1] - m), min(W, bb[2] + m), min(H, bb[3] + m)))
        else:
            raise SystemExit('operacao desconhecida: ' + k)
    saida = os.path.join(pasta, 'prontas', nome + ('.png' if rec.get('formato', 'png') == 'png' else '.jpg'))
    if saida.endswith('.jpg'): im.convert('RGB').save(saida, quality=90)
    else: im.save(saida, optimize=True)
    print(nome, im.size)
