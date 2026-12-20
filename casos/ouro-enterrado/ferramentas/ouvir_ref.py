"""Medidor: ouve a referência separada (voz e resto).
Uso: python ouvir_ref.py <pasta referencia>   (antes: demucs --two-stems=vocals em ref.wav, saída em referencia/sep)
Gera palavras_ref.json (tempos de cada palavra, Whisper) e sons_ref.json (ataques e energia do que não é voz)."""
import sys, json, pathlib
import numpy as np, librosa
from faster_whisper import WhisperModel

ref = pathlib.Path(sys.argv[1])
voz = ref / 'sep/htdemucs/ref/vocals.wav'
resto = ref / 'sep/htdemucs/ref/no_vocals.wav'

m = WhisperModel('medium.en', device='cpu', compute_type='int8')
segs, _ = m.transcribe(str(voz), language='en', word_timestamps=True, beam_size=5)
pal = []
for s in segs:
    for w in s.words:
        pal.append({'w': w.word.strip(), 'a': round(w.start, 3), 'b': round(w.end, 3)})
(ref / 'palavras_ref.json').write_text(json.dumps(pal, ensure_ascii=False, indent=0), encoding='utf-8')
print('palavras', len(pal))

y, sr = librosa.load(str(resto), sr=22050, mono=True)
hop = 256
rms = librosa.feature.rms(y=y, hop_length=hop)[0]
db = 20 * np.log10(rms + 1e-6)
on = librosa.onset.onset_detect(y=y, sr=sr, hop_length=hop, units='time', backtrack=False, delta=0.25)
oenv = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
sons = []
for t in on:
    i = int(t * sr / hop)
    sons.append({'t': round(float(t), 2), 'db': round(float(db[min(i + 3, len(db) - 1)]), 1), 'forca': round(float(oenv[min(i, len(oenv) - 1)]), 1)})
# energia por meio segundo (fundo musical)
seg = int(0.5 * sr / hop)
fundo = [round(float(np.median(db[k:k + seg])), 1) for k in range(0, len(db), seg)]
(ref / 'sons_ref.json').write_text(json.dumps({'ataques': sons, 'fundo_db_meio_s': fundo}, indent=0), encoding='utf-8')
print('ataques', len(sons))
