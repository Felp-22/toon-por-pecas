"""Voz v6 do heroi_saddam (gancho fixo do ESTILO_V6, 18/12 noite).
Fala 1: audio/gancho_v6.mp3 pronto ("Um desses ditadores agora manda na sua vida. Vamos ver quem é.", mesma voz e ajustes).
Fala 2: "Saddam." tirado da voz antiga (mesma voz, mesmo atempo 1,10), no momento em que a roleta para.
Resto: a voz antiga a partir do "Saddam" (2,75 s), empurrada D = 1,65 s. Emendas com rampa de 6 ms.
Gera audio/voz_v6.wav, audio/voz_v6.json e ../../tp-heroi_saddam/casos/heroi_saddam/narracao.js."""
import json, subprocess
import numpy as np
from pathlib import Path

AQUI = Path(__file__).resolve().parent
SR = 44100
GANCHO = Path(r'C:\Trabalho\producao-nullnuclear\audio\gancho_v6.mp3')
CORTE_ANTIGO, D = 2.765, 1.65          # a voz antiga entra no "Saddam" (palavra em 2,80 → 4,45)
FIM_GANCHO = 4.10                      # o gancho termina em 4,02 (silencedetect)
RAMPA = int(0.006 * SR)


def ler(arq):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(arq), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def rampa(x):
    x[:RAMPA] *= np.linspace(0, 1, RAMPA); x[-RAMPA:] *= np.linspace(1, 0, RAMPA); return x


velha = ler(AQUI / 'audio' / 'voz_final.wav')
g = rampa(ler(GANCHO)[:int(FIM_GANCHO * SR)])
resto = rampa(velha[int(CORTE_ANTIGO * SR):])
ini = int(round((CORTE_ANTIGO + D) * SR))
nova = np.zeros(ini + len(resto), dtype=np.float32)
nova[:len(g)] += g
nova[ini:] += resto
DUR = len(nova) / SR
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-', '-c:a', 'pcm_s16le', str(AQUI / 'audio' / 'voz_v6.wav')],
               input=nova.tobytes(), check=True)

# tempos: gancho pelo json da ElevenLabs, acertado ao áudio real (frase A termina em 2,75; "Vamos ver quem é." vai de 3,33 a 4,02)
pg = json.load(open(GANCHO.with_name('gancho_v6_palavras.json'), encoding='utf-8'))
pal = []
for w, a, b in pg:
    if a < 3.2: k = 2.75 / 3.10; pal.append([w, round(a * k, 3), round(b * k, 3)])
    else: f = lambda x: 3.33 + (x - 3.34) * (4.02 - 3.33) / (4.38 - 3.34); pal.append([w, round(f(a), 3), round(f(b), 3)])
v = json.load(open(AQUI / 'audio' / 'voz_final.json', encoding='utf-8'))
for w, a, b in v['palavras']:
    if a >= 2.79: pal.append([w, round(a + D, 3), round(b + D, 3)])
frases = [{'i': 1, 'ini': pal[0][1], 'fim': pal[11][2]}]
for f in v['frases']:
    if f['i'] >= 2:
        a = f['ini'] if f['i'] > 2 else 2.80
        frases.append({'i': f['i'], 'ini': round(a + D, 3), 'fim': round(f['fim'] + D, 3)})
json.dump({'duracao': round(DUR, 3), 'frases': frases, 'palavras': pal}, open(AQUI / 'audio' / 'voz_v6.json', 'w', encoding='utf-8'), ensure_ascii=False)
js = ('/* palavras da narração v6 (gancho fixo do ESTILO_V6 + voz antiga empurrada 1,65 s): [palavra, início, fim] em segundos do vídeo */\n'
      f'export const DURACAO = {DUR:.3f};\n'
      f'export const FRASES = {json.dumps(frases, ensure_ascii=False)};\n'
      f'export const PALAVRAS = {json.dumps(pal, ensure_ascii=False)};\n')
Path(r'C:\Trabalho\producao-nullnuclear\tp-heroi_saddam\casos\heroi_saddam\narracao.js').write_text(js, encoding='utf-8')
print('duração', round(DUR, 3)); print(frases[:4]); print(pal[:14])
