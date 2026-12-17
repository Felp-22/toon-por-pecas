"""Gera a tabela de planos do PLANO.md a partir dos tempos finais.
Uso: python -I tabela_planos.py <pasta do caso>
Lê narracao/cortes.json, takes/legendas.json e som/niveis.json; as ações vêm da lista ACOES abaixo."""
import json, sys, os

caso = sys.argv[1]
le = lambda p: json.load(open(os.path.join(caso, p), encoding='utf-8'))
cortes = le('narracao/cortes.json')
leg = le('takes/legendas.json')
som = le('som/niveis.json')
TIPOS = 'ABCACBCACBCBCACBCBCACBACBCABCBCABCAC'
CAM = {'A': 'aberto, alto, 3/4 por trás da candidata', 'B': 'close do recrutador, altura dos olhos', 'C': 'close da candidata, altura dos olhos'}
QUEM = {'A': 'os dois e a mesa', 'B': 'recrutador (e a mesa)', 'C': 'candidata (e a mesa)'}
NOME = {'R': 'Recrutador', 'C': 'Candidata'}
ACOES = [
    'R pergunta olhando para C; C, de costas em primeiro plano, responde sem pensar',
    'R pergunta; ainda com a sobrancelha meio torta pela resposta anterior',
    'C responde tranquila, de olhos meio fechados',
    'R pergunta; C parada, ouvindo',
    'C diz "Sim" e faz o pedido franzindo a testa; o celular dela vibra na mesa (E1) e acende com "$"; ela olha para ele e volta',
    'R pergunta do plano de cinco anos; a vinheta suave (E2) toca por baixo, é trilha, como no original',
    'C responde e pisca um olho',
    'R pergunta da paixão; C imóvel',
    'C diz "Dinheiro" feliz e explica preocupada; no fim do plano o currículo desliza para o lado de R (E3): é R puxando',
    'R, já com a caneta na pata, clica (E4) e pergunta',
    'C responde de olhos meio fechados',
    'R contesta, preocupado',
    'C retruca, preocupada',
    'R pergunta; C imóvel',
    'C responde',
    'R pergunta',
    'C responde',
    'R, preocupado, pede alguém com fome',
    'C concorda e completa',
    'R diz "Hora extra" de olhos semicerrados; C começa a responder',
    'C termina a resposta animada',
    'R, preocupado, propõe tirar o dinheiro da mesa',
    'C bate a pata na mesa (E5) e manda pôr de volta; R responde sorrindo "família"',
    'C, feliz, responde',
    'R fala da missão, sorrindo no fim',
    'C conclui; R fica sem resposta',
    'Silêncio constrangido: R digita rápido (E6), a câmera se aproxima devagar; R diz "Isso é diferente" e C responde',
    'R, muito preocupado, pergunta',
    'C vira o jogo com duas perguntas',
    'R admite, sem graça, olhos semicerrados',
    'C, preocupada, acusa',
    'C, feliz, fecha o argumento; R derrotado',
    'R, triste, insiste',
    'C responde',
    'R, vencido, levanta o carimbo e carimba o currículo (E7): aparece "APROVADA"',
    'C, feliz: "Dinheiro."',
]
assert len(ACOES) == len(TIPOS) == len(cortes['novo'])
novo = cortes['novo'] + [cortes.get('fim', leg['duracao'])]
fmt = lambda x: f'{x:.2f}'.replace('.', ',')
linhas = ['| Plano | Tempo (s) | Câmera | Quem aparece | O que fazem | Fala (voz) | Legenda | Som |', '|---|---|---|---|---|---|---|---|']
for i, tp in enumerate(TIPOS):
    a, b = novo[i], novo[i + 1]
    fs = [f for f in leg['falas'] if a - 0.02 <= f['inicio'] < b - 0.02]
    fala = '<br>'.join(f"{f['id']} {NOME[f['quem']]}" for f in fs) or '—'
    texto = '<br>'.join(f['texto'] for f in fs) or '—'
    sons = [e['id'] + ' ' + e['causa'] for e in som['efeitos'] if e['id'] != 'E8' and e['inicio'] < b and e['fim'] > a]
    s = '; '.join(sons + ['vozes', 'E8 som da sala'] if fs else sons + ['E8 som da sala'])
    linhas.append(f'| P{i+1:02d} {tp} | {fmt(a)} a {fmt(b)} | {CAM[tp]}{" + aproximação lenta" if i in (26, 34) else ""} | {QUEM[tp]} | {ACOES[i]} | {fala} | {texto} | {s} |')
sys.stdout.reconfigure(encoding='utf-8', newline='\n')
print('\n'.join(linhas))
