# Caso: pescador-cenote

Segundo caso do método e o primeiro em 2D chapado, com câmera ortográfica e sem Blender. É uma história real: um pescador submarino persegue um peixe para dentro de uma caverna alagada no México. Vídeo vertical de 117 s, narrado em português.

## Referência

O formato vem de um vídeo vertical em inglês, de animação 2D em corte lateral, com 117 s. O vídeo não está no repositório: ele fica em `referencia/`, fora do git. **Nenhum quadro nem som do original entra no nosso vídeo.** O render roda com a pasta de referência renomeada (prova em `docs/REVISAO.md`).

## Alvo [diferente do mina-diamante]

| Eixo | Alvo |
|---|---|
| Roteiro | Fala por fala igual ao original (`docs/ROTEIRO_PT.md`), sem cortar, juntar ou reescrever |
| Tempo | Cada frase na mesma janela do original (`narracao/encaixe.json`) |
| Imagem | **Nossa**: cenário, personagens e câmera criados do zero (`docs/CONCEITO.md`, `docs/PLANO.md`) |
| Qualidade | Nunca abaixo do original (comparação em `saida/lado_a_lado_*.mp4`, fora do git) |

## Peças

- `estilo.js`: paleta, legenda (contorno escuro, palavras-chave em laranja, `segura` 0,8 s) e fontes.
- `pecas.js`: o mundo inteiro num só corte lateral (céu, mata, calcário em faixas, água com degradê, túnel, pedras, algas, raios de luz) e os personagens (pai, Erasto em pé e nadando, peixe, bolhas, gotas, coroa d'água, luz da lanterna).
- `graficos.js`: pílula, crachá, rótulo com linha-guia e vinheta, desenhados no canvas por cima do quadro.
- `takes/t01.js`: trecho de 0 a 19,3 s (linhas 1 a 10 do plano). `t01_antes.html` mostra a legenda antiga, usada só no `MUDANCA.md`.

## Som

- Voz: ElevenLabs, voz grave de documentário, gerada **uma vez** (`gerar_voz.py`). Depois, `montar_voz.py` encaixa cada frase na janela dela (acelera no máximo 1,31x).
- Efeitos: ElevenLabs, um arquivo por efeito (`gerar_efeito.py`, registro em `sons/efeitos.txt`).
- `mixar.py <ini> <fim> <saida.wav>`: trilha grave própria com cortes de silêncio, efeitos no instante da cena (`som.json`), cada um nivelado em relação à voz, mix em -14 LUFS e um relatório de medição (`*_medicao.md`) que confere a regra "efeito pelo menos 10 dB abaixo da voz".

## Takes

| Take | Tempo | Falas | Situação |
|---|---|---|---|
| t01 | 0 a 19,3 s | 1 a 10 ("Ele perseguiu um peixe…" até "Ele foi atrás") | trecho enviado para aprovação |
