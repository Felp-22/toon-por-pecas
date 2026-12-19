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

## v6: só texto e roleta (gancho tradicional mantido)
- O Felipe voltou atrás na troca da fala 1: para ditadores vale o gancho tradicional ("Um ditador vai mandar na sua vida." / "Caiu o Hitler."). A voz, os tempos e o som são os da v5 (63,4 s); a tentativa com o gancho novo foi desfeita.
- Roleta só com ditadores do século 20: Ivã e Calígula trocados por Mussolini e Mobutu (`elenco.js`). O Hitler continua dentro da cápsula escolhida.
- Tarja do topo: "LADO SOMBRIO" virou "QUEM MANDA NA SUA VIDA?" (no máximo 860 px, área segura), como no Stálin (67bb3cf). O P1 não mostra mais "O CARRO QUE NUNCA CHEGOU" embaixo da tarja: na fala 1, só o que ela diz. A frase fica no título do P2.
- Gancho sem a linha amarela do ponteiro e sem o letreiro de neon "DITADORES" ao fundo (reprovados no Mao v6; igual à 384852e).
- Pernas: o caso não usa `semPernas`; só os bonecos `sentado` ficam sem pernas, e sempre atrás da mesa ou de costas na cadeira. Conferido na folha.
- Voz sem picote (regra nova): o medir_picote achou um corte em 12,3 s. A pausa de 104 ms entre as falas 4 e 5 tinha sido posta depois que o "Mais" já começava. Agora a pausa entra no ponto mais quieto (12,24 s, −73 dB), com fade de 8 ms, usando só a voz bruta que já existia (sem voz nova). Tudo depois continua no mesmo tempo. Nota: OK na voz e no mp4 mixado.

## Roleta trava no nome (Felipe 19/12, ESTILO_V6; Orquestrador)
- Sem "Caiu o": a voz é a mesma gravação, com "Caiu o" silenciado de 2,853 s a 3,381 s e fade de 8 ms até 3,389 s (início do "Hitler"). Antes do nome não há ponto abaixo de -45 dB ("o Hi" é contínuo); o corte foi no mais quieto (-38,6 dB), como no Vargas.
- P1 vai de 0 a 3,39 s (a roleta gira mais devagar, com `roleta_v6` já gravada) e trava no Hitler; o P2 (clarão e título) começa em 3,39 s, no nome. O vermelho do fim do P1 entra 0,4 s mais tarde. Whoosh e boom acompanham o corte. Nada depois de 4,15 s mudou de tempo.
- Medido no final_cta: a roleta trava no quadro 102 (3,400 s), quando entra o clarão; o nome começa na voz em 3,389 s (diferença 0,011 s). Whisper medium dá "Hitler" em 3,32 s na voz (0,08 s) e em 3,52 s no mix (0,12 s). O Whisper small erra depois de silêncio (2,82 a 2,94 s). medir_picote --mix: OK.
