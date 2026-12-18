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
