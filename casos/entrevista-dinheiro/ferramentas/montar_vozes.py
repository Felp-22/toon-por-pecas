"""Encaixa as falas geradas (uma vez) nos tempos do original.
1) corta silêncio antes e depois e encurta pausas internas maiores que 0,14 s para 0,10 s (não muda a velocidade);
2) cada fala começa no instante do original; se não couber até a próxima, acelera só o necessário até o teto (rubberband, mantém o tom)
   e, se ainda passar, empurra as falas seguintes (deriva) e os cortes andam junto;
3) grava narracao/montadas/Fxx.wav, narracao/tempos.json (início, fim, fator, blocos de legenda) e narracao/cortes.json (cortes de plano novos).
Uso: python -I montar_vozes.py <pasta do caso> [teto de aceleração, padrão 1.35]"""
import sys, json, pathlib, subprocess, numpy as np, soundfile as sf, librosa
caso = pathlib.Path(sys.argv[1]); F = json.loads((caso / 'narracao/falas.json').read_text(encoding='utf-8'))
SR = 44100; FIM = 60.80; LIMITE_FIM = 60.72; DERIVA_MAX = 0.45
CORTES = [0, 2.47, 4.0, 5.27, 6.47, 9.47, 10.47, 11.9, 12.9, 15.67, 17.0, 18.07, 19.37, 21.37, 22.7, 23.5, 25.0, 26.13, 27.67, 29.7, 31.27, 32.57, 34.0, 36.13, 38.53, 41.83, 43.4, 46.4, 47.83, 49.47, 50.33, 52.37, 53.47, 54.8, 57.57, 59.9]

def limpar(y):
    h = SR // 100; db = np.array([20 * np.log10(np.sqrt(np.mean(y[i:i + h] ** 2)) + 1e-9) for i in range(0, len(y) - h, h)])
    voz = db > db.max() - 32; idx = np.where(voz)[0]; a, b = max(0, idx[0] - 2), min(len(voz), idx[-1] + 4)
    partes = []; i = a; removido = []
    while i < b:
        if not voz[i]:
            j = i
            while j < b and not voz[j]: j += 1
            if j - i > 14: partes.append((i, i + 5)); partes.append((j - 5, j)); removido.append((i + 5, j - 5))
            else: partes.append((i, j))
            i = j
        else:
            j = i
            while j < b and voz[j]: j += 1
            partes.append((i, j)); i = j
    return np.concatenate([y[p * h:q * h] for p, q in partes]), a * h / SR

dados = {}
for f in F:
    y, _ = librosa.load(str(caso / 'narracao/vozes' / f"{f['id']}.mp3"), sr=SR)
    yl, off = limpar(y); dados[f['id']] = yl

def encaixar(cap):
    """Cada fala começa no instante do original ou logo depois da anterior; acelera até 'cap' para caber antes da próxima.
    A pausa constrangida depois de F33 mantém a duração do original (1,51 s)."""
    res = []; fim_ant = 0; quem_ant = None
    for i, f in enumerate(F):
        gap = 0.06 if f['quem'] == quem_ant else 0.10
        ini = max(f['inicio'], fim_ant + (1.51 if f['id'] == 'F34' else gap))
        prox = F[i + 1]['inicio'] if i + 1 < len(F) else LIMITE_FIM + 0.1
        folga = 1.51 if i + 1 < len(F) and F[i + 1]['id'] == 'F34' else 0.10  # a fala antes da pausa constrangida precisa caber antes dela
        d = len(dados[f['id']]) / SR; vaga = max(0.2, prox - folga - ini)
        fator = min(cap, max(1.0, d / vaga)); fim = ini + d / fator
        res.append({'id': f['id'], 'quem': f['quem'], 'inicio': round(ini, 3), 'fim': round(fim, 3), 'fator': round(fator, 3), 'deriva': round(ini - f['inicio'], 3)})
        fim_ant = fim; quem_ant = f['quem']
    return res

cap = float(sys.argv[2]) if len(sys.argv) > 2 else 1.35
R = encaixar(cap); FIM = round(max(60.80, R[-1]['fim'] + 0.20), 2)  # o original termina 0,17 s depois da última fala
print(f'aceleração máxima: {cap:.3f}  duração do vídeo: {FIM:.2f} s')
out = caso / 'narracao/montadas'; out.mkdir(exist_ok=True)
for r in R:
    tmp = out / f"{r['id']}_limpa.wav"; sf.write(str(tmp), dados[r['id']], SR)
    alvo = out / f"{r['id']}.wav"
    filtro = f"rubberband=tempo={r['fator']}:formant=preserved:pitchq=quality" if r['fator'] > 1.0005 else 'anull'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(tmp), '-af', filtro, '-ar', str(SR), '-ac', '1', str(alvo)], check=True); tmp.unlink()
    r['fim'] = round(r['inicio'] + sf.info(str(alvo)).duration, 3)
    print(r['id'], r['quem'], f"{r['inicio']:6.2f}-{r['fim']:6.2f}", 'fator', r['fator'], 'deriva', r['deriva'])
# cortes novos: cada corte anda junto com a primeira fala que começa depois dele
novos = []
for c in CORTES:
    d = next((r['deriva'] for f, r in zip(F, R) if f['inicio'] >= c - 0.05), 0)
    novos.append(round(c + d, 3) if c > 0 else 0)
(caso / 'narracao/tempos.json').write_text(json.dumps({'aceleracao_max': round(cap, 3), 'duracao': FIM, 'falas': R}, ensure_ascii=False, indent=1), encoding='utf-8')
(caso / 'narracao/cortes.json').write_text(json.dumps({'original': CORTES, 'novo': novos, 'fim': FIM}, indent=1), encoding='utf-8')
print('cortes novos:', novos)
