# heroi_saddam: monta a narração. Cada frase é recortada da voz gerada (uma geração só) e colada com pausas curtas;
# depois o todo é acelerado 1,10x (atempo, sem mudar o tom) e cada emenda ganha rampa de 6 ms (como suavizar_juncoes.py).
# Saída: audio/voz_final.wav e narracao.js (palavras com tempo do vídeo, para a legenda e a boca).
import json, subprocess, numpy as np, soundfile as sf
A = r"C:\Trabalho\producao-nullnuclear\trabalho\heroi_saddam\audio"
CASO = r"C:\Trabalho\producao-nullnuclear\tp-heroi_saddam\casos\heroi_saddam"
CORTADAS = {9}  # "Saddam gostou da ideia." saiu para caber em ~62 s
SR = 44100; FATOR = 1.10; INICIO = 0.05; CAUDA = 1.6
PAUSA = {3: 0.26, 4: 0.26, 14: 0.3, 17: 0.32, 19: 0.45, 20: 0.36, 22: 0.42, 24: 0.28, 25: 0.24}  # pausa antes da frase n (1-based)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", A + r"\voz.mp3", "-ac", "1", "-ar", str(SR), A + r"\voz_bruta.wav"], check=True)
voz, _ = sf.read(A + r"\voz_bruta.wav")
fr = json.load(open(A + r"\frases.json", encoding="utf-8"))
R = int(0.006 * SR)
pedacos, palavras, frases, cur = [], [], [], INICIO
for f in fr:
    n = f["i"]
    if n in CORTADAS: continue
    if n > 1: cur += PAUSA.get(n, 0.14)
    a, b = max(0.0, f["ini"] - 0.03), f["fim"] + 0.06
    s = voz[int(a * SR):int(b * SR)].copy()
    s[:R] *= np.linspace(0, 1, R, endpoint=False); s[-R:] *= np.linspace(1, 0, R, endpoint=False)
    pedacos.append((int(cur * SR), s))
    for w, wi, wf in f["palavras"]: palavras.append([w, round((cur + wi - a) / FATOR, 3), round((cur + wf - a) / FATOR, 3)])
    frases.append({"i": n, "ini": round((cur + f["ini"] - a) / FATOR, 3), "fim": round((cur + f["fim"] - a) / FATOR, 3)})
    cur += b - a
total = cur + CAUDA * FATOR
linha = np.zeros(int(total * SR) + SR)
for p, s in pedacos: linha[p:p + len(s)] += s
sf.write(A + r"\voz_linha.wav", linha[:int(total * SR)], SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", A + r"\voz_linha.wav", "-af", f"atempo={FATOR}", "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", A + r"\voz_final.wav"], check=True)
dur = total / FATOR
json.dump({"duracao": round(dur, 3), "frases": frases, "palavras": palavras}, open(A + r"\voz_final.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
import os; os.makedirs(CASO, exist_ok=True)
open(CASO + r"\narracao.js", "w", encoding="utf-8").write(
    "/* palavras da narração final (tempos da ElevenLabs, depois das pausas e do atempo 1,10): [palavra, início, fim] em segundos do vídeo */\n"
    f"export const DURACAO = {dur:.3f};\nexport const FRASES = {json.dumps(frases)};\nexport const PALAVRAS = {json.dumps(palavras, ensure_ascii=False)};\n")
print("duração", round(dur, 2))
for f in frases: print(f["i"], f["ini"], f["fim"])
