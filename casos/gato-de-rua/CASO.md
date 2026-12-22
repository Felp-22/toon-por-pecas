# Caso: gato-de-rua

Teste de nicho: versão brasileira de um vídeo curto de animal falando (referência: perfil de um hamster com sotaque jamaicano). Tudo o que está aqui vale só para este vídeo.

## Referência
Vídeo vertical de 39,3 s, uma voz só em primeira pessoa, frases curtas, 19 planos (~2 s cada). Estilo 3D low-poly de faces planas, **sem contorno**, cores sólidas. O vídeo de referência **não** está no repositório e o render não lê nada fora do repositório (prova em `revisao/prova_sem_referencia.txt`).

## Alvo de fidelidade
| Eixo | Alvo |
|---|---|
| Tempo | cada fala começa no mesmo instante da original (voz montada frase a frase, sem aceleração) |
| Câmera | um plano por fala, mesmo tipo de enquadramento |
| Composição | o mesmo mundo trocado: gaiola → calçada; hamster → gato de rua; Mommy → Mainha |
| Estilo | low-poly de faces planas sem contorno; qualidade nunca abaixo da referência |

## Decisões do caso
- **Sem contorno preto:** o estilo da referência não tem. Por isso o caso usa primitivas próprias (`pecas.js`: `caixa`, `cil`, `ico`...) com `flatShading`, e não as do núcleo, que põem contorno.
- **Uma página só (`takes/montagem.html`):** um cenário fixo (a calçada da Mainha) e a câmera troca de plano pelo tempo (tabela `PLANOS`). Assim a continuidade (roda, caixa, luz, relógio) é a mesma em todos os planos.
- **Legenda sem aspas, em caixa normal;** o bloco quebra no ponto final.
- **"VIXE MARIA!"** é título amarelo grande no palco (y 0,40), não legenda.
- **Área segura 1080x1920:** legenda com centro em (478, 1440), largura ≤ 780; `camera.setViewOffset` sobe o assunto 7,5% e o puxa 35 px para a esquerda.
- **Medir antes de enquadrar:** `revisao/medir.mjs` imprime as caixas do gato, da Mainha e da roda num instante. As câmeras foram corrigidas com essas medidas (o gato tem 0,5 m de altura, com a cabeça em y≈0,38).

## Estilo
Em `estilo.js`: paleta (céu de dia, tarde e noite), tons do toon `[175, 220, 255]`, legenda (Poppins 800, 7,96% da largura), grito, fecho e voz (ElevenLabs, Cicero, nordestino, eleven_v4_turbo).

## Pendências
- Corpo do gato parado demais nos planos de diálogo (falta respiração).
- Braços da Mainha rígidos, sem mão aberta.
- Pálpebra do gato mais clara que o pelo no close.

## v2: "Seu Zé da padaria" (trecho das falas 1 a 8)
- Página: `takes/padaria.html`; peças: `pecas2.js`; tempos: `narracao/v2/`.
- Toon com rampa de 4 tons (`TOON2`), sem contorno, sombras ligadas.
- Gato em (-0,28; 0; 0,05), cabeça a ~0,29 m do chão quando sentado. Seu Zé dentro em (0,6; 0; -1,75) e na porta em (0,22; 0; -0,62).
- Duração 17,2 s (fala 13,3 s + pausas de punch). Pendências na `REVISAO.md` do projeto, seção 5.

## v3: tudo refeito do zero
- Página: `takes/padaria3.html`; motor e peças em `v3/` (`escultor.js`, `luz.js`, `olho.js`, `gato3.js`, `ze3.js`, `rua3.js`).
- **Escultura por código:** formas simples que se fundem; a malha é refeita a cada quadro, então a pele nunca rasga nem atravessa na junta. A pintura (manchas, cicatriz, boca) acompanha a pele.
- **Luz acumulada:** cada quadro é a média de 40 passadas com sol e céu de direções diferentes. Sombra macia sem truque.
- **Área segura:** cada plano sobe a imagem com `sobe`; conferir com guias desenhadas na folha.
- Prévia: `v3/folha.mjs`. Render por pedaços: `v3/render3.mjs`. Ficha de expressões: `fichas/gato_v3_expressoes.jpg`.
