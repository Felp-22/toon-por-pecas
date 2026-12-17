"""Coloca cada frase da narração no instante de início da frase original (ROTEIRO_PT.md, regra 1 para 1).
Uso: python colocar_voz.py [--aplicar]
Sem --aplicar só mostra a conta. Com --aplicar gera narracao/voz.wav (92 s), narracao/palavras.json e narracao/colocacao.json."""
import json, os, sys, subprocess, numpy as np, soundfile as sf
base = os.path.join(os.path.dirname(__file__), '..', 'narracao')
fr = json.load(open(os.path.join(base, 'frases.json'), encoding='utf-8'))
al = json.load(open(os.path.join(base, 'alinhamento.json'), encoding='utf-8'))
ch, ta, tb = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
txt = ''.join(ch)
# decodifica a voz bruta
wav = os.path.join(base, 'voz_bruta.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(base, 'voz_bruta.mp3'), '-ac', '1', '-ar', '48000', wav], check=True)
y, sr = sf.read(wav)
DUR = 92.0; MAXV = float(os.environ.get('MAXV', '1.05')); MARGEM = 0.06; ATRASO_MAX = 0.25
ADIANTA = float(os.environ.get('ADIANTA', '0.30')); FOLGA = float(os.environ.get('FOLGA', '0.20')); GAP = 0.06
out = np.zeros(int(DUR * sr)); palavras = []; rel = []; fim_anterior = 0.0
def energia_corte(t, lado):
    """procura o ponto de menor energia perto de t (lado -1: antes, +1: depois), em 60 ms"""
    t = max(t, 0.0); n = int(0.06 * sr); i = int(t * sr); a, b = (i - n, i) if lado < 0 else (i, i + n)
    a = max(a, 0); b = min(max(b, a + 2 * int(0.005 * sr)), len(y)); w = int(0.005 * sr)
    e = [np.abs(y[k:k + w]).mean() for k in range(a, b - w, w)]
    return (a + int(np.argmin(e)) * w) / sr if e else t
def trecho_falado(t0, t1):
    """início e fim da fala de verdade (energia acima de pico - 32 dB em quadros de 10 ms)"""
    t0 = max(t0, 0.0); i0, i1 = int(t0 * sr), int(t1 * sr); w = int(0.01 * sr)
    e = np.array([np.sqrt((y[k:k + w] ** 2).mean()) + 1e-9 for k in range(i0, i1 - w, w)]); d = 20 * np.log10(e)
    v = np.where(d > d.max() - 32)[0]
    return t0 + v[0] * 0.01 - 0.015, t0 + (v[-1] + 1) * 0.01 + 0.04
# 1a passada: trecho falado de cada frase
cortes = []
for f in fr:
    a, b = f['ca'], f['cb'] - 1
    bl = b
    while txt[bl] in '.,?!:; ': bl -= 1  # última letra (a pontuação carrega a pausa)
    cortes.append(trecho_falado(ta[a] - 0.12, tb[bl] + 0.18))
def teto_de(k): return fr[k]['teto'] - MARGEM if k + 1 < len(fr) else DUR - 1.0
for k, f in enumerate(fr):
    a, b = f['ca'], f['cb'] - 1
    assert txt[a:b + 1] == f['pt'], (txt[a:b + 1], f['pt'])
    s0, s1 = cortes[k]
    dur = s1 - s0
    teto = f['teto'] - MARGEM if k + 1 < len(fr) else DUR - 1.0
    # frase apertada pode começar até ADIANTA antes do original (se a anterior já acabou)
    cedo = f['inicio'] - ADIANTA if dur > teto - f['inicio'] else f['inicio']
    inicio = max(cedo, fim_anterior + GAP)
    atraso = inicio - f['inicio']
    cabe = teto + FOLGA - inicio; v = max(1.0, dur / cabe) if cabe > 0 else 9
    # olha as próximas frases: acelera o bloco por igual em vez de empurrar o atraso
    soma = 0.0
    for j in range(k, min(k + 6, len(fr))):
        soma += cortes[j][1] - cortes[j][0] + (GAP if j > k else 0)
        janela = teto_de(j) + FOLGA - inicio
        if janela > 0: v = max(v, soma / janela)
    rel.append({'id': f['id'], 'inicio_original': f['inicio'], 'inicio': round(inicio, 3), 'atraso': round(atraso, 3), 'fala': round(dur, 3), 'cabe': round(cabe, 3), 'aceleracao': round(v, 3), 'ok': bool(v <= MAXV and atraso <= ATRASO_MAX)})
    v = min(v, MAXV)
    seg = y[int(s0 * sr):int(s1 * sr)]
    if v > 1.0005:
        tmp_i, tmp_o = wav + '.i.wav', wav + '.o.wav'; sf.write(tmp_i, seg, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp_i, '-af', f'atempo={v:.4f}', tmp_o], check=True)
        seg, _ = sf.read(tmp_o)
    r = int(0.012 * sr); seg = seg.copy(); seg[:r] *= np.linspace(0, 1, r); seg[-r:] *= np.linspace(1, 0, r)
    i0 = int(inicio * sr); out[i0:i0 + len(seg)] += seg[:len(out) - i0]
    fim_anterior = inicio + len(seg) / sr
    # palavras: separa por espaço usando os tempos dos caracteres
    j = a
    while j <= b:
        while j <= b and txt[j] == ' ': j += 1
        if j > b: break
        e = j
        while e <= b and txt[e] != ' ': e += 1
        w = txt[j:e]; pa = inicio + (ta[j] - s0) / v; pb = inicio + (tb[e - 1] - s0) / v
        palavras.append({'w': w, 'a': round(pa, 3), 'b': round(pb, 3), 'frase': f['id']}); j = e
    rel[-1]['fim'] = round(fim_anterior, 3)
# frases longas: a segunda metade começa junto com a metade correspondente da fala original (vídeo sobre a filmagem real,
# a imagem corta nesse instante). (frase, palavra pt onde começa a metade, índice dessa palavra na frase, instante original)
METADES = [('F06', 'é', 11, 15.62), ('F09', 'e', 11, 27.54)]
for fid, w0, idx, t_orig in METADES:
    ws = [p for p in palavras if p['frase'] == fid]
    alvo = ws[idx]; assert alvo['w'] == w0, (fid, alvo['w'])
    d = t_orig - alvo['a']
    if d <= 0.05: continue
    corte = (ws[idx - 1]['b'] + alvo['a']) / 2; fim = ws[-1]['b'] + 0.25
    i0, i1, k = int(corte * sr), int(fim * sr), int(d * sr)
    bloco = out[i0:i1].copy(); r = int(0.01 * sr); bloco[:r] *= np.linspace(0, 1, r)
    out[i0 - r:i0] *= np.linspace(1, 0, r); out[i0:i1] = 0; out[i0 + k:i1 + k] += bloco
    for p in ws[idx:]: p['a'] = round(p['a'] + d, 3); p['b'] = round(p['b'] + d, 3)
    r_ = next(x for x in rel if x['id'] == fid); r_['metade'] = {'palavra': w0, 'atraso_s': round(d, 3)}; r_['fim'] = round(r_['fim'] + d, 3)
    print(fid, 'metade em', w0, 'empurrada', round(d, 2), 's')
for r in rel: print(r['id'], 'orig', r['inicio_original'], 'ini', float(r['inicio']), 'atraso', float(r['atraso']), 'fala', float(r['fala']), 'cabe', float(r['cabe']), 'v', float(r['aceleracao']))
print('fora da regra:', [r['id'] for r in rel if not r['ok']])
if '--aplicar' in sys.argv:
    sf.write(os.path.join(base, 'voz.wav'), out, sr)
    json.dump(palavras, open(os.path.join(base, 'palavras.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    json.dump(rel, open(os.path.join(base, 'colocacao.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('gravado')
