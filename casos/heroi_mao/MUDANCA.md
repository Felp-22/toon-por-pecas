# Mudança: heroi_mao (Mao Tsé-Tung, versão nova, @vilaoxheroi)

## O que é
- Vídeo de 64,7 s, 32 planos, no estilo aprovado no Stálin (`ditador-luz`): cenário 3D em three.js com luz e sombra reais, personagens 2D desenhados em Canvas e colados como recortes, bloom, vinheta e grão, sem GTAO.
- Gancho (H05): a guerra aos pardais de 1958 (Quatro Pragas), a embaixada da Polônia, os insetos, a fornalha de quintal, o percevejo de 1960 e a fome de 1959–61 em faixa, com fonte (`roteiros\heroi_mao_fontes.md`, fora do repositório).
- Nada do Mao #1 do @vilaoxvilao: sem refeitório, panela confiscada, pontos de trabalho, colheita mentirosa, Guardas Vermelhos, cabelo, dança, mangas ou Lin Biao.

## Arquivos
- Copiados do `ditador-luz` sem mudança de técnica: `luz.js`, `texturas.js`, `recortes.js`, `legenda.js`, `molde_stalin.js`, `filme.html`.
- `atores.js`: atores fixos (frente e costas), poses (panela, tambor, bandeira, vara, "não", tapar ouvidos, tijolo, jogar, dar de ombros, olhar para baixo, mãos na mesa). `A.rumo` agora pode mudar por plano.
- `elenco.js`, `desenhos.js`: elenco da família e desenhos novos (pardal, gafanhoto, cartaz das Quatro Pragas, remendo do percevejo, cartaz do aço, placa da embaixada, retrato).
- `texturas_vila.js`: terra, adobe, telha, palha, lama e céu de dia/nublado, feitos em código.
- `mundo.js`: céu, enquadramento `enq` (pé no y 1300), luzes, clima (dia, nublado, noite), bando de pardais, chamas, faíscas, lanterna e cartaz.
- Cenas (cada lugar é montado uma vez; a mesma gente fica no mesmo lugar em todos os planos):
  - `cena_capsulas.js`: S1 e S2 (roleta das cápsulas e título).
  - `cena_vila.js`: S3–S12, S17, S20–S26, S30a/b. Quintal com casa de adobe, poste com alto-falantes, árvore com ninho, cesto de grão; à noite, fornalha, enxada e o ferro cheio de bolhas.
  - `cena_embaixada.js`: S13–S16 (portão, diplomata, bandeira, vizinhos batendo panela; dia vira noite).
  - `cena_campo.js`: S18, S19, S27 (arrozal verde, gafanhotos, arrozal comido).
  - `cena_casa.js`: S28, S29, S31 (tigela vazia, família calada, retrato que fica vermelho).
- `filme.js`: junta os planos e avisa se faltar algum trecho.
- Ferramentas (fora do repositório, em `ferramentas\heroi_mao\`): `voz.py`, `narracao_js.py`, `efeitos.py`, `mixar.py`, `grade.py`; no repositório, `ferramentas/heroi_mao/quadros.mjs` (quadros soltos para conferir).

## Cuidados
- A fome é dita em silêncio: tigela vazia e família calada. Sem sangue, sem corpo; o pardal cansado pousa no chão, vivo.
- Área segura do Felipe: conteúdo dentro de x 70–1025 (y 250–1110) e x 70–887 (y 1110–1500), pés até y≈1340, legenda no y 1440.
- Som: efeitos gerados na ElevenLabs para este vídeo; teto de 10 dB abaixo da voz em toda janela de 50 ms; loudnorm −14 LUFS.

## Rodada 1 (conferência das prévias)
- S3: os anéis do alto-falante ficaram finos e menos brilhantes (antes tomavam a tela).
- S10: câmera saiu de trás do vizinho; pardal maior.
- S11: o bando cansado voa mais perto e um pardal desce em espiral até o chão, na frente da família.
- S19: os gafanhotos ficaram maiores e mais perto (antes quase não apareciam).
- S28: câmera recuou para caber os três rostos.

## v6: gancho corrigido (regra do Felipe, 18/12 noite; ESTILO_V6, seção Gancho)
- Fala 1: "Um desses ditadores agora manda na sua vida. Vamos ver quem é." (áudio pronto `audio\gancho_v6.mp3`, mesma voz, com atempo 1,10 e o mesmo corte de pausas). Fala 2: "Mao Tsé-Tung.", recortada da tomada já gravada; entra no instante em que a roleta para. Nenhuma voz nova foi gerada.
- `cena_capsulas.js`: S1 vai de 0 a 4,25 s e só assenta no fim; aproxima menos para as placas não subirem até a tarja; no S2 as placas somem (o título MAO já diz o nome).
- `elenco.js`: roleta só com ditadores do século 20 (saem Ivã e Calígula, entram Mussolini e Tito).
- `legenda.js`: a tarja dos primeiros segundos vira "QUEM MANDA NA SUA VIDA?" (combina com a fala 1) e vai até o fim do S2.
- `filme.js`: os planos S3 em diante continuam escritos nos tempos da v1 e são empurrados 1,701 s; dentro deles o relógio volta aos tempos da v1, então cada ação continua casada com a mesma palavra.
- `narracao.js`: gerado de novo a partir de `trabalho\heroi_mao\audio_v6\linha.json` (ferramentas `voz_v6.py` e `mixar_v6.py`, fora do repositório). Efeitos com alvo 16 dB abaixo da voz.
- Servidor de prévia na porta 8897: a 8795 já estava ocupada por outro processo desde as 19:55, que não foi tocado.
- v6 (ordem do Felipe, 18/12): nos primeiros 4 s tudo combina com a fala 1: tarja 'QUEM MANDA NA SUA VIDA?' (larg máx. 860 px), neon 'DITADORES' no fundo e placas com os nomes. O título MAO entra só na fala 2 (4,33 s). Nenhum 'LADO SOMBRIO' no vídeo.

## v6b (18/12 noite): volta ao gancho tradicional
- O Felipe voltou atrás: para ditadores vale o formato tradicional. Falas 1 e 2 voltam a ser 'Um ditador vai mandar na sua vida.' e 'Caiu o Mao Tsé-Tung.', com a voz, a mixagem e os tempos da v1 (64,7 s). filme.js, narracao.js e cena_capsulas.js voltaram ao 1e17679.
- Ficam da v6 só a tarja 'QUEM MANDA NA SUA VIDA?' (larg. máx. 860 px, até 7,4 s como na v1), a roleta só de ditadores (Mussolini e Tito no lugar de Ivã e Calígula) e as placas escondidas no S2, para não ficarem sob a tarja.
- Pernas: conferidas nos 64 quadros da folha; nenhum boneco perde as pernas.

## v6c (18/12 22:07): gancho sem a linha amarela e sem o letreiro
- Reprovado pelo Orquestrador: a barra amarela vertical do ponteiro cortava a cápsula e o clarão, e o neon 'DITADORES' aparecia cortado ao fundo.
- Como no Saddam v6: o ponteiro virou duas setas nos lados da cápsula (x 233 e 777, y 860-960) e o neon saiu da galeria. Áudio e tempos não mudaram (mix da v1), e o CTA foi emendado de novo.
