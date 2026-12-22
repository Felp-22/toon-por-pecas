"""Confere a fala montada: transcreve som/voz.wav e compara com o roteiro. python -E transcrever.py <caso>"""
import sys, pathlib, difflib, re
caso = pathlib.Path(sys.argv[1]).resolve(); sys.path.insert(0, str(caso / 'narracao')); sys.dont_write_bytecode = True
from roteiro import FALAS
from faster_whisper import WhisperModel
try:
    m = WhisperModel('small', device='cuda', compute_type='int8_float16'); seg = list(m.transcribe(str(caso / 'som/voz.wav'), language='pt')[0])
except Exception as e:
    print('sem GPU:', e); m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=4); seg = list(m.transcribe(str(caso / 'som/voz.wav'), language='pt')[0])
ouvido = ' '.join(s.text.strip() for s in seg); print(ouvido)
n = lambda s: re.sub(r'[^\wÀ-ÿ ]', '', s.lower()).split()
a, b = n(' '.join(t for _, t in FALAS)), n(ouvido)
sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op != 'equal': print(op, a[i1:i2], '->', b[j1:j2])
print('semelhança', round(sm.ratio(), 3))
