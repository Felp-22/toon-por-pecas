# Mixagem do caso: voz (encaixada) + trilha própria grave (sintetizada aqui, é música, não efeito) + efeitos da ElevenLabs.
# Uso: python mixar.py <inicio_s> <fim_s> <saida.wav>   (lê som.json com os efeitos e os silêncios da trilha)
# Cada efeito é ajustado para ficar REL dB abaixo da voz (padrão 16) e depois tudo é medido de novo na mesma escala do arquivo final.
import sys, json, subprocess, numpy as np, soundfile as sf, pyloudnorm as pyln
SR = 44100
ini, fim, saida = float(sys.argv[1]), float(sys.argv[2]), sys.argv[3]
N = int(round((fim - ini) * SR)); som = json.load(open('som.json', encoding='utf8'))
med = pyln.Meter(SR)
def ler(arq):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', arq, '-ac', '1', '-ar', str(SR), '_tmp.wav'], check=True); y, _ = sf.read('_tmp.wav'); return y
def lufs(x):
    try: return med.integrated_loudness(x)
    except Exception: return -99.0
def momentaneo_max(x):
    w = int(0.4 * SR); h = int(0.1 * SR); best = -99
    for i in range(0, max(1, len(x) - w), h):
        b = x[i:i + w]
        if np.max(np.abs(b)) < 1e-6: continue
        try: best = max(best, med.integrated_loudness(np.pad(b, (0, max(0, int(0.41 * SR) - len(b))))))
        except Exception: pass
    return best
# voz
voz_t = ler('narracao/voz_final.wav'); voz = np.zeros(N); a = int(ini * SR); seg = voz_t[a:a + N]; voz[:len(seg)] = seg
# loudness só dos trechos com fala (sem os silêncios entre frases): mais justo para comparar
fala = np.concatenate([voz[int((s - ini) * SR):int((e - ini) * SR)] for s, e, *_ in json.load(open('narracao/encaixe.json', encoding='utf8')) if e > ini and s < fim])
L_fala = lufs(fala)
# trilha própria: drone grave com batimento lento + ruído grave filtrado; some nos silêncios marcados
t = np.arange(N) / SR + ini
trilha = sum(A * np.sin(2 * np.pi * f * t + ph) * (0.75 + 0.25 * np.sin(2 * np.pi * lf * t + ph)) for f, A, lf, ph in [(49.0, 1.0, 0.07, 0.0), (49.4, 0.6, 0.05, 1.0), (73.4, 0.5, 0.09, 2.0), (98.0, 0.25, 0.11, 0.5), (146.8, 0.08, 0.13, 1.7)])
rng = np.random.default_rng(3); ru = rng.standard_normal(N); k = int(SR / 120); ru = np.convolve(ru, np.ones(k) / k, 'same'); ru = np.convolve(ru, np.ones(k) / k, 'same')
trilha = trilha + ru * 6.0
env = np.ones(N)
for s, e in som['silencios_trilha']:
    s0, e0 = int((s - ini) * SR), int((e - ini) * SR)
    if e0 < 0 or s0 > N: continue
    d1, d2 = int(0.08 * SR), int(0.7 * SR)
    for j in range(max(0, s0 - d1), min(N, e0 + d2)):
        if j < s0: env[j] = min(env[j], (s0 - j) / d1)
        elif j < e0: env[j] = 0
        else: env[j] = min(env[j], (j - e0) / d2)
trilha *= env * np.clip((t - ini) / 1.5 + (ini > 0), 0, 1)
trilha *= 10 ** ((L_fala + som['trilha_rel'] - lufs(trilha)) / 20)
# efeitos
efeitos = np.zeros(N); medidas = []
for ev in som['efeitos']:
    if ev['t'] >= fim or ev['t'] + ev.get('dur', 30) < ini: continue
    x = ler(f"sons/{ev['arq']}.mp3")
    if 'dur' in ev: x = np.tile(x, int(np.ceil(ev['dur'] * SR / len(x))))[:int(ev['dur'] * SR)]
    if 'corte' in ev: x = x[:int(ev['corte'] * SR)]
    # alinhamento: o ataque do som (primeiro ponto acima de 30% do máximo) cai no instante t
    atk = 0 if ev.get('dur') else int(np.argmax(np.abs(x) > 0.3 * np.max(np.abs(x))))
    f_in, f_out = int(ev.get('entra', 0.01) * SR), int(ev.get('sai', 0.08) * SR)
    x = x.copy(); x[:f_in] *= np.linspace(0, 1, f_in); x[-f_out:] *= np.linspace(1, 0, f_out)
    rel = ev.get('rel', -16); g = 10 ** ((L_fala + rel - lufs(x)) / 20); x *= g
    mm = momentaneo_max(x)   # nem o pico momentâneo pode passar de 16 dB abaixo da voz
    if mm > L_fala - 18.0: x *= 10 ** ((L_fala - 18.0 - mm) / 20)
    for a_, b_, db in ev.get('abaixa', []):  # abaixa o efeito num intervalo (ex.: câmera fora da água)
        i0, i1 = int((a_ - ev['t']) * SR), int((b_ - ev['t']) * SR); m = np.ones(len(x)); r = int(0.3 * SR)
        for j in range(max(0, i0 - r), min(len(x), i1 + r)): m[j] = 10 ** (db / 20) if i0 <= j < i1 else 1 - (1 - 10 ** (db / 20)) * (1 - min(abs(j - i0), abs(j - i1)) / r)
        x *= m
    p0 = int((ev['t'] - ini) * SR) - atk; s0 = max(0, -p0); p0 = max(0, p0); n = min(len(x) - s0, N - p0)
    if n <= 0: continue
    trecho = np.zeros(N); trecho[p0:p0 + n] = x[s0:s0 + n]; efeitos += trecho; medidas.append((ev['arq'], ev['t'], trecho[p0:p0 + n]))
mix = voz + trilha + efeitos
ganho = 10 ** ((-14.0 - lufs(mix)) / 20)
def limitar(x, arq):
    sf.write('_mix.wav', x, SR, subtype='FLOAT')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '_mix.wav', '-af', 'alimiter=limit=0.84:attack=3:release=60:level=false', '-ar', str(SR), '-ac', '2', arq], check=True)
def lufs_arquivo(arq):   # como o player mede: estéreo, ffmpeg ebur128
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', arq, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True, encoding='utf8', errors='replace').stderr
    return float(r.rsplit('I:', 1)[1].split('LUFS')[0])
for _ in range(4):
    limitar(mix * ganho, saida); I = lufs_arquivo(saida)
    if abs(I + 14.0) <= 0.15: break
    ganho *= 10 ** ((-14.0 - I) / 20)
limitar(voz * ganho, '_voz.wav'); Lv_lim = lufs_arquivo('_voz.wav')
# medição no arquivo final (mesma escala): voz e cada efeito
final, _ = sf.read(saida); Lf = lufs_arquivo(saida); Lv = Lv_lim
linhas = [f'# Medição do som ({ini:.1f} a {fim:.1f} s)', '', f'- Arquivo final: {Lf:.1f} LUFS integrado, pico {20*np.log10(np.max(np.abs(final))+1e-9):.1f} dBFS', f'- Voz (só trechos com fala), na escala final: {Lv:.1f} LUFS', f'- Trilha própria: {lufs(trilha*ganho):.1f} LUFS ({lufs(trilha*ganho)-Lv:.1f} dB em relação à voz)', '',
          '| Efeito | Instante (s) | Volume do efeito (LUFS) | Abaixo da voz (dB) | Pico momentâneo (LUFS) | Pico abaixo da voz (dB) |', '|---|---|---|---|---|---|']
ok = True
for arq, tt, x in medidas:
    Le, Lm = lufs(x * ganho), momentaneo_max(x * ganho); ok &= (Lv - Le) >= 16 and (Lv - Lm) >= 16
    linhas.append(f'| {arq} | {tt:.2f} | {Le:.1f} | {Lv-Le:.1f} | {Lm:.1f} | {Lv-Lm:.1f} |')
linhas.append(''); linhas.append('Regra (efeitos pelo menos 16 dB abaixo da voz, na média e no pico momentâneo): ' + ('OK' if ok else 'FALHOU'))
open(saida.rsplit('.', 1)[0] + '_medicao.md', 'w', encoding='utf8').write('\n'.join(linhas) + '\n'); print('\n'.join(linhas))
