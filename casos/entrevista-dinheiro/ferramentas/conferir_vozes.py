"""Confere as falas geradas: começo e fim reais da voz (energia), duração útil e o que o Whisper entende.
Grava narracao/medidas.json. Uso: python -I conferir_vozes.py <pasta do caso>"""
import sys, json, pathlib, numpy as np, librosa, whisper
caso = pathlib.Path(sys.argv[1]); F = json.loads((caso / 'narracao/falas.json').read_text(encoding='utf-8'))
m = whisper.load_model('small'); med = {}
for f in F:
    p = caso / 'narracao/vozes' / f"{f['id']}.mp3"; y, sr = librosa.load(str(p), sr=44100)
    h = 441; db = np.array([20 * np.log10(np.sqrt(np.mean(y[i:i + h] ** 2)) + 1e-9) for i in range(0, len(y) - h, h)])
    lim = db.max() - 35; v = np.where(db > lim)[0]; a, b = v[0] / 100, (v[-1] + 1) / 100
    txt = m.transcribe(str(p), language='pt', fp16=False)['text'].strip()
    med[f['id']] = {'a': a, 'b': b, 'dur': round(b - a, 3), 'pico_db': round(float(db.max()), 1), 'whisper': txt}
    print(f"{f['id']} {f['quem']} útil {b - a:4.2f} s (orig {f['fim'] - f['inicio']:4.2f}) | {f['pt']} | ouvido: {txt}")
(caso / 'narracao/medidas.json').write_text(json.dumps(med, ensure_ascii=False, indent=1), encoding='utf-8')
