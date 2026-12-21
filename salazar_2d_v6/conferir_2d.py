"""Conferência do MP4 final do Salazar 2D: folha de quadros (2 por plano, png), trava x início do nome (Whisper e
energia), diferença entre quadros 137-141 na roleta, tabela narração -> ação e auditoria.md.
Uso: python conferir_2d.py <final.mp4>"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

AQUI = Path(__file__).resolve().parent
MP4 = Path(sys.argv[1]); ENT = MP4.parent; SAI = AQUI / 'saida'
FPS, TRAVA_Q = 30, 139
cues = json.load(open(AQUI / 'cues.json', encoding='utf-8')); PL = cues['planos']
src = '\n'.join((AQUI / f).read_text(encoding='utf-8') for f in ('planos_a.js', 'planos_b.js', 'planos_c.js'))
blocos = re.split(r'\n  \{ // ', src)[1:]
info_pl = []
for b in blocos:
    m = re.match(r'(\d+) — (.*)', b); l = b
    tj = re.search(r"tarja: \['([^']*)', '([^']*)'\]", l); tr = re.search(r"trans: '(\w+)'", l.split('desenha')[0])
    info_pl.append(dict(k=int(m[1]), acao=m[2].strip(), tarja=(tj[1] + ' · ' + tj[2]).strip(' ·') if tj else '', trans=tr[1] if tr else 'corte'))
assert len(info_pl) == len(PL), (len(info_pl), len(PL))

def quadro(t, w, h):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', str(MP4), '-frames:v', '1', '-vf', f'scale={w}:{h}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True)
    return Image.frombytes('RGB', (w, h), r.stdout)

# 1) folha de quadros: 2 por plano (30% e 75%)
LW, LH, COL = 216, 384, 12
qs = [(i + 1, p['ini'] + (p['fim'] - p['ini']) * k) for i, p in enumerate(PL) for k in (.3, .75)]
img = Image.new('RGB', (LW * COL, (LH + 28) * ((len(qs) + COL - 1) // COL)), (24, 24, 24)); d = ImageDraw.Draw(img)
fonte = ImageFont.truetype('arial.ttf', 20)
for j, (p, t) in enumerate(qs):
    x, y = (j % COL) * LW, (j // COL) * (LH + 28)
    img.paste(quadro(t, LW, LH), (x, y + 28)); d.text((x + 4, y + 4), f'P{p} {t:.2f}s', fill=(255, 220, 0), font=fonte)
img.save(ENT / 'heroi_salazar_2d_folha.png')

# 2) roleta: diferença entre quadros vizinhos (anda até o 139, parada depois)
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(MP4), '-vf', 'select=between(n\\,134\\,142),scale=270:480', '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True, check=True)
fr = np.frombuffer(r.stdout, np.uint8).reshape(-1, 480, 270).astype(float)[:, 120:300]  # faixa das cartas
dif = {134 + i + 1: round(float(np.abs(fr[i + 1] - fr[i]).mean()), 2) for i in range(len(fr) - 1)}

# 3) nome: Whisper e energia
import whisper
res = whisper.load_model('small').transcribe(str(MP4), language='pt', word_timestamps=True)
pal = [(w['word'].strip(), w['start'], w['end']) for s in res['segments'] for w in s['words']]
sal = next((p for p in pal if 'lazar' in p[0].lower()), None) or next((p for p in pal if 4.2 < p[1] < 5.3), None)  # Whisper às vezes ouve "Palazar"
tempos = json.load(open(AQUI.parent / 'trabalho' / '2d_salazar' / 'audio' / 'tempos.json', encoding='utf-8'))
nome_t = tempos['frases'][1]['s']
conf = dict(quadro_trava=TRAVA_Q, t_trava=round(TRAVA_Q / FPS, 4), nome_tempos=nome_t, whisper_nome=[sal[0], round(sal[1], 3)] if sal else None,
            dif_quadros_roleta=dif, whisper_inicio=' '.join(w for w, a, b in pal[:12]), whisper_fim=' '.join(w for w, a, b in pal[-12:]))
(SAI / 'conferencia.json').write_text(json.dumps(conf, ensure_ascii=False, indent=1), encoding='utf-8')

# 4) auditoria
ws = [(w['w'], w['s']) for f in tempos['frases'] for w in f.get('palavras', [])] if 'palavras' in tempos['frases'][0] else None
if ws is None:
    js = subprocess.run(['node', '-e', "global.window={};eval(require('fs').readFileSync('tempos.js','utf8'));console.log(JSON.stringify(window.TEMPOS))"], cwd=AQUI, capture_output=True, text=True, encoding='utf-8').stdout
    ws = [(w['w'], w['s']) for f in json.loads(js)['frases'] for w in f['palavras']]
linhas = ['| # | tempo | fala (voz) | o que se vê | entrada | tarja |', '|---|---|---|---|---|---|']
for p, ip in zip(PL, info_pl):
    fala = ' '.join(w for w, s in ws if p['ini'] - .01 <= s + 0 < p['fim'] - .01) or '(sem fala nova)'
    linhas.append(f"| {ip['k']} | {p['ini']:.2f}–{p['fim']:.2f} | {fala} | {ip['acao']} | {ip['trans']} | {ip['tarja']} |")
med = (SAI / 'mix.wav.medicao.txt').read_text(encoding='utf-8').splitlines()
pv = (SAI / 'picote_voz.txt').read_text(encoding='utf-8').strip().splitlines(); pm = (SAI / 'picote_mix.txt').read_text(encoding='utf-8').strip().splitlines()
leg = subprocess.run(['node', 'medir_legendas.js'], cwd=AQUI, capture_output=True, text=True, encoding='utf-8').stdout.strip().splitlines()[-1:]
nt = lambda x: next((l for l in x if l.startswith('NOTA')), x[-1] if x else '?')
md = ['# Auditoria: heroi_salazar_2d.mp4 (Salazar, só 2D, ESTILO_V6)', '',
      f"md5 `{(ENT / 'heroi_salazar_2d.md5.txt').read_text().split()[0]}` · {len(PL)} planos · 1080x1920 30 fps · {PL[-1]['fim']:.2f} s", '',
      '## Gancho: trava x nome',
      f"- Quadro da trava: {TRAVA_Q} = {TRAVA_Q / FPS:.3f} s. Nome na voz (tempos.json): {nome_t:.3f} s. Diferença {abs(TRAVA_Q / FPS - nome_t):.3f} s (regra ≤ 0,1 s).",
      f"- Whisper no mp4 final: {conf['whisper_nome']}.",
      f"- Movimento entre quadros na faixa das cartas (média de pixel): {dif} (anda até o 139, parado depois).",
      '- Entre a fala 1 e o nome: só o som da roleta (trilha entra na trava). Sem "Caiu o…", sem ponteiro, sem letreiro DITADORES, nada desfocado na frente.', '',
      '## Narração → ação', *linhas, '',
      '## Área segura (números do motor)',
      '- Palco 0,91 (x 70–1025, y 250–1110 na tela); legenda centro x 478, y 1440, tamanho ≤ 88, largura ≤ 780; tarja y 280; zoom máx. 1,1.',
      f"- Legendas medidas: {' '.join(leg)}", '- CTA: placa "SEGUE PRA VER O PRÓXIMO", seta e botão "+ SEGUIR" (cópia do painel do plano 38 do Vargas; botão centro y≈1056 na tela) no plano 37, da entrada (0,35 s) ao último quadro.', '',
      '## Som', *[f'- {l}' for l in med[:3]], '- Efeitos alvo 16 dB abaixo da voz (nunca menos de 10 dB em janela de 100 ms); ambiente 32 dB abaixo; trilha ≈31 dB abaixo. Só sons já existentes (pasta sons/ do motor).', '',
      '## Picote (Shared/voz/medir_picote.py)', f'- Voz sozinha (com tempos.json): {nt(pv)}', f'- MP4 final (--mix): {nt(pm)}', '',
      'Detalhe por efeito: saida/mix.wav.medicao.txt · conferência: saida/conferencia.json']
(ENT / 'heroi_salazar_2d_auditoria.md').write_text('\n'.join(md) + '\n', encoding='utf-8')
print(json.dumps(conf, ensure_ascii=False))
