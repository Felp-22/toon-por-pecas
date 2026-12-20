"""Medidor: rotula o que não é voz na referência, em janelas de 1 s com passo de 0,5 s (classificador AudioSet).
Uso: python rotular_sons.py <no_vocals.wav> <saida.txt>"""
import sys
import numpy as np, librosa, torch
from transformers import ASTFeatureExtractor, ASTForAudioClassification

nome = 'MIT/ast-finetuned-audioset-10-10-0.4593'
fe = ASTFeatureExtractor.from_pretrained(nome)
m = ASTForAudioClassification.from_pretrained(nome).eval()
y, sr = librosa.load(sys.argv[1], sr=16000, mono=True)
lab = m.config.id2label
linhas = []
passo, jan = 0.5, 1.0
t = 0.0
while t < len(y) / sr:
    pedaco = y[int(t * sr):int((t + jan) * sr)]
    if len(pedaco) < sr * 0.3: break
    x = fe(pedaco, sampling_rate=16000, return_tensors='pt')
    with torch.no_grad(): p = torch.sigmoid(m(**x).logits)[0].numpy()
    top = np.argsort(-p)[:5]
    linhas.append(f'{t:5.1f} ' + ' | '.join(f'{lab[i]} {p[i]:.2f}' for i in top if p[i] > 0.06))
    t += passo
open(sys.argv[2], 'w', encoding='utf-8').write('\n'.join(linhas))
print(len(linhas))
