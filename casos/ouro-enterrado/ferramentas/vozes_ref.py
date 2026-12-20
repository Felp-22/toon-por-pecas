"""Medidor: quantas vozes há na referência? Compara cada frase com a primeira (WavLM, verificação de locutor).
Uso: python vozes_ref.py <vocals.wav> <transcricao.txt>"""
import sys, re
import numpy as np, librosa, torch
from transformers import AutoFeatureExtractor, WavLMForXVector

nome = 'microsoft/wavlm-base-plus-sv'
fe = AutoFeatureExtractor.from_pretrained(nome)
m = WavLMForXVector.from_pretrained(nome).eval()
y, sr = librosa.load(sys.argv[1], sr=16000, mono=True)
frases = []
for l in open(sys.argv[2], encoding='utf-8'):
    g = re.match(r'\[(\d+\.\d+)-(\d+\.\d+)\]\s*(.*)', l.strip())
    if g: frases.append((float(g[1]), float(g[2]), g[3]))
emb = []
for a, b, txt in frases:
    x = fe(y[int(a * sr):int(b * sr)], sampling_rate=16000, return_tensors='pt')
    with torch.no_grad(): e = m(**x).embeddings[0]
    emb.append(torch.nn.functional.normalize(e, dim=-1))
media = torch.nn.functional.normalize(torch.stack(emb).mean(0), dim=-1)
for (a, b, txt), e in zip(frases, emb):
    print(f'{a:6.2f} {float(e @ media):.3f} {txt}')
