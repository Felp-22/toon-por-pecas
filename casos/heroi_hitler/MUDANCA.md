# Mudança: heroi_hitler (Hitler, versão nova, @vilaoxheroi)

## O que é
- Vídeo de 63,4 s, 32 planos, no estilo aprovado do Stálin (caso `ditador-luz`): cenário 3D em three.js com luz e sombra reais e personagens 2D colados como recortes.
- Gancho: a poupança do "carro do povo" (cerca de 336 mil poupadores, nenhum recebeu o carro). Roteiro em `roteiros/heroi_hitler.md`, fontes em `roteiros/heroi_hitler_fontes.md` (fora do worktree).

## Arquivos
- Copiados do `ditador-luz` (código nosso) e ajustados: `luz.js`, `recortes.js` (+ cabelo longo), `texturas.js` (+ papel de parede, tijolo, mármore), `legenda.js`, `narracao.js`, `estilo.js`, `cena_capsulas.js` (roleta para no Hitler, título "o carro que nunca chegou").
- Novos:
  - `elenco.js`: a família (você, esposa, seu pai, filha, filho), o caixa, os irmãos, figurantes.
  - `objetos.js`: cartaz e folheto do carro, cartão de selos, selo, calendário, retrato, carro e jipe 3D, lâmpadas e holofotes.
  - `cena_fabrica.js` (P3, P11, P12), `cena_casa.js` (P4, P9, P10, P13–P16, P18, P30, P31), `cena_poupanca.js` (P5–P8), `cena_cidade.js` (P17, P27–P29), `cena_escada.js` (P19–P21), `cena_memoria.js` (P22), `cena_universidade.js` (P23–P26), `cena_retrato.js` (P32).
  - `medidas.js`: cortes dos 32 planos e zoom (nenhum passa de 10%, regra do zoom máximo 1,1).
  - `filme.html` + `filme.js`: carregam todas as cenas e montam o filme.

## Regras seguidas
- Continuidade: cada lugar é montado uma vez; a família fica no mesmo lugar em todos os planos da casa, muda só a hora e a câmera. Quem cochicha (esposa, P15) tem ouvinte (você).
- Nenhum símbolo nazista, nenhuma saudação, nenhum uniforme SS. Hitler aparece só como recorte de terno apontando o carro (P3) e no retrato (P32). Voz de narrador.
- Holocausto (P22): só velas numa sala de pedra, sem vítima na tela e sem piada. A família judia (P20) aparece de costas.
- GTAO desligado (recortes nunca ficam transparentes).
- Som fora do repositório (`trabalho\heroi_hitler\gerar_efeitos.py`, `mixar.py`): efeitos e ambientes da ElevenLabs, sempre pelo menos 10 dB abaixo da voz em cada janela de 50 ms.

## Rodada 1 de revisão (folha de quadros)
- Fábrica e retrato estourados: luzes e bloom mais baixos.
- Câmeras que batiam em gente ou em objeto (fila da poupança, jipe, desenho de giz, escada): reposicionadas.
- Universidade e rua escuras ou estouradas nos rostos: luz de frente ajustada.

## Rodada 2 de revisão
- Piso da casa e do retrato: taco em espinha (`espinhaDePeixe`) trocado por tábuas retas (`tabuado`, novo em `texturas.js`). O taco fazia ganchos escuros sobre vermelho que podiam lembrar símbolo.
- P2: clarão branco mais curto (0,3 s em vez de 0,45 s) para o título aparecer antes.

## v6: gancho novo (regra de 18/12)
- Fala 1 trocada por "Um desses ditadores agora manda na sua vida. Vamos ver quem é." (`audio\gancho_v6.mp3`, mesma voz, -1,8 dB) e fala 2 por "Hitler." no momento em que a roleta para (4,40 s). O resto da voz entra 1,43 s mais tarde (`DESL` em `narracao.js`).
- Roleta só com ditadores do século 20: Ivã e Calígula trocados por Mussolini e Mobutu (`elenco.js`). O Hitler fica dentro da cápsula escolhida.
- `medidas.js` em tempo real; `luz.js` passa para os planos 3+ o tempo da história (`t - DESL`), assim as cenas antigas não mudaram. `vermelha()` e a boca da narração descontam o deslocamento.
- P1 mais longo (0–4,40): a panorâmica começa 6% adiante (sem galeria vazia no início) e a luz vermelha entra no fim. P2: o título entra com a palavra (0,08 s).
- Nada desfocado na frente da tela no gancho; nenhum símbolo.
- Tarja do topo: "LADO SOMBRIO" virou "QUEM MANDA NA SUA VIDA?" (no máximo 860 px, área segura), como no Stálin (67bb3cf). O P1 não mostra mais "O CARRO QUE NUNCA CHEGOU" embaixo da tarja: nos primeiros 4 s, só o que a fala 1 diz. A frase fica no título do P2.
- Som: roleta nova de 4,6 s; os outros efeitos deslocados 1,43 s; todos ≥11,5 dB abaixo da voz em cada janela de 50 ms.
