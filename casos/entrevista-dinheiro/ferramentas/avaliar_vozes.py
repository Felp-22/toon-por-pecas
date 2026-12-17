"""Mede cada prévia de voz: altura média (F0), velocidade (sílabas por segundo) e se o Whisper entende o português.
Uso: python -I avaliar_vozes.py <pasta> [<pasta> ...]"""
import sys, pathlib, re, numpy as np, librosa, whisper
m = whisper.load_model('small')
def silabas(t): return len(re.findall(r'[aeiouáéíóúâêôãõà]+', t.lower()))
for pasta in sys.argv[1:]:
    for f in sorted(pathlib.Path(pasta).glob('*.mp3')):
        y, sr = librosa.load(str(f), sr=22050)
        f0, v, _ = librosa.pyin(y, fmin=120, fmax=1100, sr=sr)
        f0 = f0[~np.isnan(f0)]
        r = m.transcribe(str(f), language='pt', fp16=False)
        dur = len(y) / sr; fala = sum(s['end'] - s['start'] for s in r['segments']) or dur
        print(f'{f.parent.name}/{f.name}: F0 mediana {np.median(f0):.0f} Hz (p90 {np.percentile(f0, 90):.0f}), {dur:.1f} s, {silabas(r["text"]) / fala:.1f} síl/s | {r["text"].strip()[:120]}')
