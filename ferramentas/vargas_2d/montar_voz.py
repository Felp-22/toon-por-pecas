# Voz do Vargas 2D: a narração aprovada (voz_final.wav) + o CTA aprovado (cta_seguir.mp3), sem regravar.
# Emendas só em ponto quieto (voz_sem_picote): narração termina >= 120 ms depois de "sobreviveria?",
# CTA começa >= 80 ms antes da primeira letra; mesmo volume da narração; CTA começa em ~70,81 s como no aprovado.
import sys, json, os, re
sys.path.insert(0, r'C:\Users\felip\OpenBot\Shared\voz')
from voz_sem_picote import *
import numpy as np

AQ = r'C:\Trabalho\producao-nullnuclear\trabalho\heroi_vargas\audio'
CTA = r'C:\Trabalho\producao-nullnuclear\audio\cta_seguir.mp3'
CTA_T = r'C:\Trabalho\producao-nullnuclear\audio\cta_seguir_tempos.json'
OUT = os.path.dirname(os.path.abspath(__file__))
INI_CTA = 70.81          # primeira letra do CTA (igual ao vídeo aprovado)
GANHO_CTA = -2.6         # dB: CTA -25,5 LUFS -> narração -28,1 LUFS
FIM_TOTAL = 73.70

A = ler(os.path.join(AQ, 'voz_final.wav'))
C = ler(CTA) * 10 ** (GANHO_CTA / 20)
T = json.load(open(os.path.join(AQ, 'tempos.json'), encoding='utf-8')); F = T['frases']
ult = fim_fala(A, F[-1]['e'] + 0.6)
a1, na = mais_quieto(A, ult + DEPOIS_ULT, min(len(A) / SR, ult + 0.6))
cs, ce = inicio_fala(C), fim_fala(C)
b0, nb = mais_quieto(C, max(0, cs - 0.3), cs - ANTES_1A) if cs > ANTES_1A + 0.01 else (0.0, -240)
d = json.load(open(CTA_T, encoding='utf-8'))
L = d['texto']; al = d['alinhamento']; st, en = al['character_start_times_seconds'], al['character_end_times_seconds']
off = INI_CTA - st[0]
dc = len(C) / SR
b1 = dc if dc - ce <= DEPOIS_ULT + 0.3 else mais_quieto(C, ce + DEPOIS_ULT, ce + DEPOIS_ULT + 0.3)[0]
y = montar([(pedaco(A, 0, a1, fade_ini=False), 0.0), (pedaco(C, b0, b1), b0 + off)], dur=FIM_TOTAL)
gravar(y, os.path.join(OUT, 'voz_total.wav'))
r = lambda x: round(x, 3)
ws = [{'w': m.group(), 's': r(st[m.start()] + off), 'e': r(en[m.end() - 1] + off)} for m in re.finditer(r'\S+', L)]
F = [f for f in F if f['texto'] != L] + [{'n': len(F) + 1, 'texto': L, 's': ws[0]['s'], 'e': ws[-1]['e'], 'palavras': ws}]
json.dump({'frases': F, 'duracao': r(len(y) / SR)}, open(os.path.join(OUT, 'tempos.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(OUT, 'cta_palavras.js'), 'w', encoding='utf-8').write('export const CTA_PALAVRAS = ' + json.dumps([[w['w'], w['s'], w['e']] for w in ws], ensure_ascii=False) + ';\n')
print(f'narração até {a1:.3f} s ({na:.0f} dB; última fala {ult:.3f}); CTA {b0:.3f}-{b1:.3f} do mp3 ({nb:.0f} dB) em {b0 + off:.3f}; fala do CTA {ws[0]["s"]}-{ws[-1]["e"]}; total {len(y) / SR:.3f}')
