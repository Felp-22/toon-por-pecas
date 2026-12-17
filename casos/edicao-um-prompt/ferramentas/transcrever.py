"""Transcreve a fala da referência com tempo de cada palavra (faster-whisper).
Uso: python transcrever.py <audio.wav> <saida.json>"""
import json, sys
from faster_whisper import WhisperModel

audio, saida = sys.argv[1], sys.argv[2]
# cpu: a cuda desta máquina não tem a cublas que o faster-whisper pede
m = WhisperModel('medium.en', device='cpu', compute_type='int8', cpu_threads=4)
segs, info = m.transcribe(audio, language='en', word_timestamps=True, beam_size=5, vad_filter=False)
out = []
for s in segs:
    out.append({'a': round(s.start, 2), 'b': round(s.end, 2), 'texto': s.text.strip(),
                'palavras': [{'w': w.word.strip(), 'a': round(w.start, 2), 'b': round(w.end, 2)} for w in s.words]})
    print(f'{s.start:6.2f} {s.end:6.2f} {s.text.strip()}')
json.dump(out, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
