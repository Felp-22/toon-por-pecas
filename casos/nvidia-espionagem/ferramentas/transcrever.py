"""Transcreve um áudio com tempos por palavra (whisper local, large-v3, placa de vídeo se houver).
Uso: python transcrever.py <audio.wav> <saida.json> [idioma=en]
Saída: lista de palavras {w, a, b} em segundos."""
import json, sys
import torch, whisper

audio, saida = sys.argv[1], sys.argv[2]
idioma = sys.argv[3] if len(sys.argv) > 3 else 'en'
dev = 'cuda' if torch.cuda.is_available() else 'cpu'
m = whisper.load_model('large-v3', device=dev)
r = m.transcribe(audio, language=idioma, word_timestamps=True, beam_size=5, condition_on_previous_text=False)
pal = [{'w': w['word'].strip(), 'a': round(w['start'], 3), 'b': round(w['end'], 3)} for s in r['segments'] for w in s['words']]
json.dump(pal, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(dev, len(pal), 'palavras;', ' '.join(p['w'] for p in pal))
