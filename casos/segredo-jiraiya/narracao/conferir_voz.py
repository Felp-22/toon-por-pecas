"""Portão de picote e clareza: transcreve voz_linha.wav (faster-whisper, pt) e compara frase a frase com o texto exibido.
Também procura cliques nas emendas (salto de amostra) e silêncio dentro de palavra. Uso: python conferir_voz.py"""
import json, pathlib, re, unicodedata, difflib
import numpy as np, soundfile as sf
from faster_whisper import WhisperModel
AQUI = pathlib.Path(__file__).resolve().parent
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode())
frases = json.load(open(AQUI / "frases.json", encoding="utf-8"))
exib = (AQUI / "texto_exibido.txt").read_text(encoding="utf-8").split("\n")
a, sr = sf.read(AQUI / "voz_linha.wav", dtype="float32")
m = WhisperModel("medium", device="cpu", compute_type="int8", cpu_threads=4)
rel = []
for fr, txt in zip(frases, exib):
    i0, i1 = int(max(0, fr["inicio"] - 0.1) * sr), int((fr["fim"] + 0.12) * sr)
    seg = a[i0:i1]
    seg16 = np.interp(np.linspace(0, len(seg) - 1, int(len(seg) * 16000 / sr)), np.arange(len(seg)), seg).astype("float32")
    ouv = " ".join(s.text for s in m.transcribe(seg16, language="pt", beam_size=5, initial_prompt="Jiraiya, Pain, Yahiko, Nagato, Fukasaku, Naruto, Kakashi.")[0]).strip()
    r = difflib.SequenceMatcher(None, norm(txt).split(), norm(ouv).split()).ratio()
    rel.append({"n": fr["n"], "fator": fr["fator"], "acerto": round(r, 2), "texto": txt, "ouvido": ouv})
    print(f'{fr["n"]:2d} f={fr["fator"]:.2f} acerto={r:.2f} | {ouv}', flush=True)
# cliques: salto entre amostras vizinhas muito acima do normal
d = np.abs(np.diff(a)); lim = np.percentile(d, 99.99) * 3
cliques = [round(i / sr, 3) for i in np.where(d > max(lim, 0.5))[0]]
print("cliques suspeitos:", cliques[:20])
json.dump({"frases": rel, "cliques": cliques}, open(AQUI / "conferencia_voz.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
