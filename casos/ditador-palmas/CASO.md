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

- **Figurino do Stálin:** túnica militar cinza-claro (opções `golaAlta`, `placket`, `bolsoG` com `aba`, cinto com `fivela`) e penteado `paraTras` grisalho. Antes, a roupa lisa parecia peito nu e o cabelo parecia quepe.
- **Elenco fixo** em `takes/comum.js`: você (de gorro no salão), diretor (óculos), dois oficiais, orador e agente. Também traz o operário da plateia e as poses SENTADO, DE_PE e aplauso.
- **Salão com um relógio só:** `estadoSalao` decide pelo tempo do filme quem está de pé, aplaudindo ou sentado. Assim, todos os planos do salão combinam.
- **Foto recortada:** é um render do próprio salão em sépia, para o rosto recortado ser o mesmo diretor.

## Takes (0 a 61,03 s)

| Arquivo | Tempo | Frases | Conteúdo |
|---|---|---|---|
| `t01_t03.js` | 0 a 7,4 s | 1–3 | roleta de cápsulas e o Stálin com título |
| `t04_t08.js` | 7,4 a 15,03 s | 4–6 | pátio, corredor, cozinha e retratos |
| `t09_t19.js` | 15,03 a 32,83 s | 7–16 | a regra na cozinha, o salão, o aplauso e o diretor sentando |
| `t20_t35.js` | 32,83 a 61,03 s | 17–30 | carro preto, foto recortada, jantar e risada, noite no quarto, botas, porta do vizinho, quarto vazio e retrato final |

O plano t02 (a aproximação de 4,0 a 4,6 s) ficou dentro do t01 como um avanço da câmera, sem corte. A revisão plano a plano está em `C:\Trabalho\producao-nullnuclear\REVISAO.md`.

## Como ver

- Galeria de personagens: `casos/ditador-palmas/galeria.html`
- Filme: `node nucleo/render.mjs pagina=casos/ditador-palmas/filme.html duracao=61.03 saida=casos/ditador-palmas/saida/final.mp4 w=1080 h=1920 fps=30`
- Quadros soltos: `node nucleo/quadro.mjs pagina=casos/ditador-palmas/filme.html w=540 h=960 t=22,40 saida=casos/ditador-palmas/saida/q`
