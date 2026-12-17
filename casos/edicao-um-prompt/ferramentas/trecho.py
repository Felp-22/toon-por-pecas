import sys
from faster_whisper import WhisperModel
m = WhisperModel('large-v3', device='cpu', compute_type='int8', cpu_threads=4)
for f in sys.argv[1:]:
    s, _ = m.transcribe(f, language='en', beam_size=5)
    print(f, '|', ' '.join(x.text for x in s))
