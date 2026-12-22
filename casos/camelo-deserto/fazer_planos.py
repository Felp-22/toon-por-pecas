"""Calcula os cortes do vídeo inteiro em cima da voz (narracao/palavras.json) e grava fichas/planos.json.
Cada plano começa um pouco antes da primeira palavra da sua primeira frase. Uso (na pasta do caso): python fazer_planos.py"""
import json
pal = json.load(open('narracao/palavras.json', encoding='utf-8'))
P = pal['palavras']; ini = {}; fim = {}
for x in P: ini.setdefault(x['frase'], x['a']); fim[x['frase']] = x['b']
PLANOS = [('t01', [1, 2, 3], 'aberto: o bicho atarracado anda, os pés afundam, ele atola'),
          ('t02', [4, 5, 6], 'perto do pé: pé largo que abre; areia quente queima; a sola engrossa'),
          ('t03', [7, 8], 'aberto: pernas longas erguem o corpo; chega a tempestade'),
          ('t04', [9, 10], 'cabeça de perto na tempestade: areia no olho e no nariz, X no nariz'),
          ('t05', [11], 'focinho de perto: a narina fecha como fenda'),
          ('t06', [12], 'olho de perto: a terceira pálpebra varre a areia'),
          ('t07', [13, 14], 'aberto: medidor de água cai, dias passam, gotas saem do nariz'),
          ('t08', [15, 16], 'nariz por dentro: labirinto que segura as gotas'),
          ('t09', [17, 18], 'aberto: sol cozinha, ele sua, seca e morre (cinza, X)'),
          ('t10', [19, 20, 21], 'aberto: guarda o calor de dia e solta à noite'),
          ('t11', [22, 23], 'aberto com poça: bebe cem litros'),
          ('t12', [24, 25, 26, 27], 'dentro do vaso: células redondas estouram; ovais incham e aguentam'),
          ('t13', [28, 29], 'aberto: medidor de comida esvazia, ele emagrece'),
          ('t14', [30, 31, 32], 'aberto: gordura cobre tudo; calor preso'),
          ('t15', [33, 34], 'aberto: a gordura se junta nas costas (corcova)'),
          ('t16', [35], 'aberto: a pele cobre tudo, é um camelo'),
          ('t17', [36, 37], 'aberto: camelo pronto; NÃO. DEUS FEZ.; chamada para seguir; laço')]
# Corte atrasado (segundos): quando a solução do plano anterior só acontece na última palavra, o corte espera um pouco
# dentro das primeiras palavras da frase seguinte (que ainda não descrevem nada), para a solução ficar à vista.
ATRASO = {'t06': 0.45, 't07': 0.35}
cortes = [0.0]
for k in range(1, len(PLANOS)):
    a, b = fim[PLANOS[k - 1][1][-1]], ini[PLANOS[k][1][0]]
    cortes.append(round(b - min(0.12, max(0.0, (b - a) / 2)) + ATRASO.get(PLANOS[k][0], 0), 3))
fala = P[-1]['b']; dur = round(fala + 1.3, 2)                       # 1,3 s depois da última palavra: respiro e laço
cortes.append(dur)
takes = [{'id': PLANOS[k][0], 'de': cortes[k], 'ate': cortes[k + 1], 'frases': PLANOS[k][1], 'resumo': PLANOS[k][2]} for k in range(len(PLANOS))]
json.dump({'fps': 30, 'largura': 1080, 'altura': 1920, 'duracao': dur, 'fimDaFala': round(fala, 3), 'laco': 0.45,
           'obs': 'Gerado por fazer_planos.py a partir de narracao/palavras.json. Não editar à mão.', 'takes': takes},
          open('fichas/planos.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for t in takes: print(t['id'], t['de'], t['ate'], t['frases'])
print('duração', dur)
