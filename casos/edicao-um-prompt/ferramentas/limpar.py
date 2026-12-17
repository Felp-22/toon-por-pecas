"""Tira o texto em inglês da faixa do meio da filmagem original, quadro a quadro.

Uso: python limpar.py <video> <inicio_s> <fim_s> <pasta_saida>
Grava <pasta_saida>/NNNNN.jpg (1080x608, número do quadro a 25 fps) e caixas.json (o texto achado em cada quadro,
usado para pôr o português no mesmo lugar).

Como: um detector de texto (RapidOCR) acha as letras; a área de cada caixa cresce conforme a altura da letra (para pegar
sombra e brilho), soma as caixas do quadro anterior e do seguinte (texto entrando em fade) e é preenchida com
cv2.inpaint. O neon amarelo entra por cor, porque o brilho engana o detector.
"""
import sys, os, re, json, cv2, numpy as np
from rapidocr_onnxruntime import RapidOCR

video, t0, t1, saida = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
FPS, Y, H = 25, 558, 608
os.makedirs(saida, exist_ok=True)
ocr = RapidOCR(intra_op_num_threads=4)


def achar(im):
    res, _ = ocr(im, use_det=True, use_cls=False, use_rec=True, box_thresh=0.35, unclip_ratio=1.8, text_score=0.3)
    caixas = []
    for box, txt, sc in (res or []):
        if not re.search('[A-Za-z0-9]', txt):  # "口", "国": o detector viu um ícone ou uma miniatura quadrada, não texto
            continue
        b = np.array(box, np.float32)
        caixas.append({'txt': txt, 'x': float(b[:, 0].min()), 'y': float(b[:, 1].min()), 'w': float(np.ptp(b[:, 0])), 'h': float(np.ptp(b[:, 1]))})
    return caixas


def mascara(im, caixas):
    # Só os traços das letras (não o retângulo inteiro): o preenchimento fica fino e o rosto por trás quase não muda.
    m = np.zeros(im.shape[:2], np.uint8)
    cinza = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
    Hh, Ww = cinza.shape
    for c in caixas:
        h = max(8, c['h'])
        p = max(6, int(h * 0.35))
        x0, y0 = max(0, int(c['x']) - p), max(0, int(c['y']) - p)
        x1, y1 = min(Ww, int(c['x'] + c['w']) + p), min(Hh, int(c['y'] + c['h']) + p)
        if x1 <= x0 or y1 <= y0:
            continue
        g = cinza[y0:y1, x0:x1]
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(h * 0.9) | 1, int(h * 0.9) | 1))
        th = cv2.morphologyEx(g, cv2.MORPH_TOPHAT, k)
        claro = th > max(10, 0.3 * np.percentile(th, 99))  # limiar relativo: pega texto apagado (fade) e ignora luzes fracas do fundo
        borda = np.concatenate([g[0], g[-1], g[:, 0], g[:, -1]])
        bh = cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, k)
        escuro = (bh > max(20, 0.4 * np.percentile(bh, 99))) if np.mean(borda > 200) > 0.3 else np.zeros_like(claro)  # texto escuro quando parte da volta é fundo branco
        if np.mean(borda > 200) > 0.15 and np.mean(borda < 90) > 0.15:  # fundo metade branco, metade escuro: texto cinza é claro num lado e escuro no outro
            claro = th > max(10, 0.25 * np.percentile(th, 99)); escuro = bh > max(10, 0.25 * np.percentile(bh, 99))
        s = hsv[y0:y1, x0:x1]
        amarelo = (s[..., 0] >= 22) & (s[..., 0] <= 38) & (s[..., 1] > 150) & (s[..., 2] > 190)
        traco = ((claro | escuro | amarelo).astype(np.uint8)) * 255
        d = max(3, int(h * 0.12)) | 1
        m[y0:y1, x0:x1] |= cv2.dilate(traco, np.ones((d, d), np.uint8))
    # brilho do neon amarelo em volta das letras
    neon = cv2.inRange(hsv, (22, 150, 200), (38, 255, 255))
    if cv2.countNonZero(neon) > 400:
        m |= cv2.dilate(neon, np.ones((9, 9), np.uint8))
    return m


# Ajustes à mão por trecho (ferramentas/limpar_ajustes.json), para onde a regra geral falha:
#   "proteger": não mexe num retângulo (logotipo com letras, como o "Ae" e o "Pr");
#   "apagar": preenche o retângulo inteiro;
#   "placa": troca a área do texto por um quadro limpo do mesmo plano (t_placa). Serve quando o texto cobre o rosto e
#            o preenchimento vira borrão. A área é a cor do texto (hsv) ou um retângulo, com borda suave;
#   "painel": texto que cruza a borda de um painel branco (refaz a borda reta e o fundo liso ao lado).
arq_aj = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'limpar_ajustes.json')
AJUSTES = json.load(open(arq_aj, encoding='utf-8')) if os.path.exists(arq_aj) else []


def ajustes(t, modo):
    return [a for a in AJUSTES if a['modo'] == modo and a['t0'] - 1e-6 <= t <= a['t1'] + 1e-6]


def ret(m, a, v):
    m[max(0, a['y']):a['y'] + a['h'], max(0, a['x']):a['x'] + a['w']] = v


placas = {}


def placa(tp):
    if tp not in placas:
        c = cv2.VideoCapture(video); c.set(cv2.CAP_PROP_POS_FRAMES, round(tp * FPS)); placas[tp] = c.read()[1][Y:Y + H]
    return placas[tp]


def aplicar_placa(im, a):
    if 'hsv' in a:
        lo, hi = a['hsv']; m = cv2.inRange(cv2.cvtColor(im, cv2.COLOR_BGR2HSV), tuple(lo), tuple(hi))
        m = cv2.dilate(m, np.ones((25, 25), np.uint8))
    else:
        m = np.zeros(im.shape[:2], np.uint8); ret(m, a, 255)
    s = a.get('borda', 41) | 1
    al = cv2.GaussianBlur(m.astype(np.float32) / 255, (s, s), 0)[..., None]
    return (im * (1 - al) + placa(a['t_placa']) * al).astype(np.uint8)


def painel(im, a, orig):
    # Texto que cruza a borda de um painel branco: a borda é reta (a coluna com o maior salto de brilho no quadro
    # original); à esquerda dela tudo é o branco do painel, à direita a sobra clara de letra é refeita com o fundo.
    out = im.copy()
    x0, y0, x1, y1 = a['x'], a['y'], a['x'] + a['w'], a['y'] + a['h']
    go = cv2.cvtColor(orig[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    e = int(np.argmax(np.abs(np.diff(go, axis=1)).sum(axis=0))) + 1
    out[y0:y1, x0:x0 + e] = np.median(out[y0:y1, max(0, x0 - 20):x0].reshape(-1, 3), axis=0)
    gd = cv2.cvtColor(out[y0:y1, x0 + e:x1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    fora = np.zeros(out.shape[:2], np.uint8)
    fora[y0:y1, x0 + e:x1] = ((gd >= 225) | (np.abs(gd - np.median(gd)) > 8)).astype(np.uint8) * 255
    return cv2.inpaint(out, cv2.dilate(fora, np.ones((7, 7), np.uint8)), 5, cv2.INPAINT_TELEA) if fora.any() else out


cap = cv2.VideoCapture(video)
i0, i1 = round(t0 * FPS), round(t1 * FPS)
ANTES = min(3, i0)  # lê 3 quadros antes e depois do pedaço (vizinhos do fade), mas só grava i0..i1: pedaços seguidos emendam sem falha
cap.set(cv2.CAP_PROP_POS_FRAMES, i0 - ANTES)
quadros = []
for i in range(i0 - ANTES, i1 + 4):
    ok, f = cap.read()
    if not ok:
        break
    quadros.append(f[Y:Y + H])
caixas = [achar(q) for q in quadros]
masc = [mascara(q, c) for q, c in zip(quadros, caixas)]
corte = [False] + [float(np.mean(cv2.absdiff(quadros[j], quadros[j - 1]))) > 30 for j in range(1, len(quadros))]
saida_caixas = {}
for j in range(ANTES, min(len(quadros), ANTES + i1 - i0 + 1)):
    # soma as máscaras de até 3 quadros antes e depois (texto entrando em fade), sem atravessar um corte
    m = masc[j].copy()
    for d in (-1, 1):
        for n in range(1, 4):
            v = j + d * n
            if v < 0 or v >= len(quadros) or (corte[v] if d > 0 else corte[v + 1]):  # corte[i]: há corte entre i-1 e i
                break
            m |= masc[v]
    t = (i0 - ANTES + j) / FPS
    for aj in ajustes(t, 'apagar'):
        ret(m, aj, 255)
    for aj in ajustes(t, 'proteger'):
        ret(m, aj, 0)
    limpo = cv2.inpaint(quadros[j], m, 7, cv2.INPAINT_TELEA) if m.any() else quadros[j]
    for aj in ajustes(t, 'placa'):
        limpo = aplicar_placa(limpo if 'hsv' not in aj else quadros[j], aj)
    for aj in ajustes(t, 'painel'):
        limpo = painel(limpo, aj, quadros[j])
    cv2.imwrite(os.path.join(saida, f'{i0 - ANTES + j:05d}.jpg'), limpo, [cv2.IMWRITE_JPEG_QUALITY, 92])
    saida_caixas[i0 - ANTES + j] = caixas[j]
    if j % 50 == 0:
        print(i0 - ANTES + j, flush=True)
arq = os.path.join(saida, 'caixas.json')
antigo = json.load(open(arq, encoding='utf-8')) if os.path.exists(arq) else {}
antigo.update({str(k): v for k, v in saida_caixas.items()})
json.dump(antigo, open(arq, 'w', encoding='utf-8'), ensure_ascii=False)
print('fim', len(saida_caixas))
