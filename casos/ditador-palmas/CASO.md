# Caso: ditador-palmas

Segundo caso do método. Tudo o que está aqui vale só para este vídeo.

## Referência

Vídeo vertical de cerca de 61 s, em inglês e narrado. Uma roleta de cápsulas escolhe um ditador que "fugiu" (Stálin). Depois o vídeo conta, em segunda pessoa, a vida na URSS de 1937: o apartamento dividido, a reunião em que ninguém ousa parar de aplaudir, o carro preto, a piada na cozinha e a noite das botas na escada. O estilo é 3D toon com contorno preto. O vídeo de referência não está no repositório: ele fica em `referencia/`, fora do git, e nenhuma página do caso o lê.

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Tempo | cada frase começa no mesmo instante da referência (voz encaixada) |
| Roteiro | tradução 1 para 1, sem cortar nem juntar frases |
| Câmera e composição | mesma ideia de plano, modelada do zero, com personagens e cenários próprios |
| Qualidade | nunca abaixo da referência |

## Decisões do caso

- **Stálin só aparece na cápsula e nos retratos.** O retrato é o próprio boneco renderizado uma vez numa textura (`texturaRetrato`), para ser sempre o mesmo rosto.
- **Tarja "LADO SOMBRIO"** no topo só até 7,4 s, enquanto dura o "menu" de ditadores.
- **Legenda:** Poppins 900, 88 px, centro em (478, 1440), de 1 a 3 palavras, em caixa alta. As palavras-chave ficam em vermelho (lista `VERMELHAS` em `estilo.js`).
- **Área segura:** todo o 3D passa por uma matriz (escala 0,91, centro em x 505, subida de 30 px) aplicada à projeção. Assim nada importante sai de x 70–1025 / y 250–1500.
- **Áudio:** voz ElevenLabs gerada uma vez e encaixada frase a frase. Os efeitos ficam 16 dB abaixo da voz.

## Estilo

Fica em `estilo.js`: paleta; tons do toon `[110, 175, 235, 255]`; contorno 0,0022 `#120f12`; legenda; tarja; palco; fonte.

## Takes do trecho (0 a 15,03 s)

| Take | Tempo | Texto | Situação |
|---|---|---|---|
| t01 | 0 a 4,6 s | Um desses ditadores fugiu. / Agora, você vive sob o comando dele. | prévia |
| t03 | 4,6 a 7,4 s | Stálin. | prévia |
| t04 | 7,4 a 10,03 s | União Soviética, 1937. | prévia |
| t05 | 10,03 a 11,3 s | Você divide um apartamento… | prévia |
| t06 | 11,3 a 12,8 s | …com outras três famílias. | prévia |
| t07 | 12,8 a 13,9 s | E em cada cômodo… | prévia |
| t08 | 13,9 a 15,03 s | …está o retrato dele. | prévia |

O plano t02 (a aproximação de 4,0 a 4,6 s) ficou dentro do t01 como um avanço da câmera, sem corte.

## Como ver

- Galeria de personagens: `casos/ditador-palmas/galeria.html`
- Filme: `node nucleo/render.mjs pagina=casos/ditador-palmas/filme.html duracao=15.03 saida=casos/ditador-palmas/saida/trecho.mp4 w=540 h=960 fps=30`
