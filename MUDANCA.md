# MUDANCA: segredo-ninja/caso-segredo-jiraiya

Este branch cria o caso novo `casos/segredo-jiraiya/`, com o trecho de abertura de 15,75 s. Ele não muda nada em `nucleo/`, nos papéis, no método nem no main.

## O que entra

- `casos/segredo-jiraiya/`, com estes arquivos:
  - **CASO.md:** alvo de fidelidade e decisões do caso.
  - **estilo.js:** paleta por assunto, legenda, tarja e zoom máximo.
  - **pecas.js:** personagens em busto, fundos e gráficos, em canvas 2D.
  - **takes/trecho.html, trecho.js e trecho_planos.js:** os 20 planos ligados às palavras da narração.
  - **narracao/:** montagem frase a frase da voz gerada uma vez (`montar_voz.py`), portão de picote (`conferir_voz.py`), tempos por palavra e texto exibido. O áudio fica fora do git.
  - **som/mixar_trecho.py:** voz, efeitos ElevenLabs e trilha própria, normalizados em -14 LUFS.
  - **fichas/trecho.md:** cortes que andaram e correções da revisão.
  - **vocabulario.txt:** termos do caso, para o `nucleo/checar_generico.py`.

## O que não entra

- **Fora do git:** vídeo, áudio (wav e mp3), referência e chaves. Ficam em `.gitignore` e em `casos/segredo-jiraiya/.gitignore`.
- **Arquivo do npm:** o `package-lock.json` que o `npm install` criou fica de fora, porque não é parte do caso.

## Como rodar

1. Sirva a raiz do repositório: `python -m http.server 8771`.
2. Renderize: `PORTA=8771 node nucleo/render.mjs pagina=casos/segredo-jiraiya/takes/trecho.html duracao=15.75 saida=casos/segredo-jiraiya/saida/trecho_video.mp4 fps=30`.
3. Mixe e junte o som: `python casos/segredo-jiraiya/som/mixar_trecho.py`.

## v2 do trecho (19/12)

### O que mudou e por quê

O Felipe reprovou o v1 porque ele não parecia o original: o traço era fino, de clip-art, os rostos pequenos, a legenda comum e a tarja diferente. O v2 redesenha tudo do zero em canvas 2D, copiando só a composição de cada plano.

- **`casos/segredo-jiraiya/pecas_v2.js` (novo):**
  - Contorno preto grosso proporcional ao tamanho e sombra chapada em 2 a 3 tons com brilho (`tinta()`).
  - Personagens novos: Pain nos seis corpos, Jiraiya sábio e normal, sapos, Fukasaku de costas, Yahiko e Nagato.
  - Rinnegan com anéis, medalhões e fundos (cidade da chuva com bokeh, ouro e marrom quadriculados).
- **`takes/trecho_v2.js` e `trecho_v2.html` (novos):**
  - Os 20 planos com rostos grandes dentro da área segura.
  - Legenda em caixa alta com a palavra-chave colorida e as próximas palavras em cinza.
  - Tarja preta com borda dourada e aba colorida.
  - O plano 16 mostra as marcas vermelhas fixas no lugar das lágrimas de sangue.
- **`takes/trecho_planos.js`:**
  - Só mudaram as transições (fusão nos planos 4, 10 e 15, cortina de 0,8 s no 9, deslize no 16, corte seco no 18).
  - A tarja do plano 1 agora sai no quadro 0.
  - Os efeitos andaram junto com os cortes que mudaram (ver a revisão abaixo).
- **`takes/entradas_v2.mjs` (novo):** lista tudo o que a página pede ao desenhar e avisa se algo toca a pasta `referencia`.
- O v1 (`pecas.js`, `trecho.js`) fica como estava, para comparar.

### Revisão de 0,5 em 0,5 s (mesmo dia, 23h45)

- **Cortes mais perto do original:** os planos 2, 5 e 13 caem em palavras mais próximas do corte do original (0,90 "seis", 3,42 "que", 9,98 "do Nagato").
- **Clarões:** saíram os clarões brancos dos planos 1 e 5, porque o original não tem.
- **Plaquinhas:** saíram as repetidas nos planos 11 e 14.
- **Planos 17 e 20:** as batidas ficaram mais rápidas (0,15 e 0,12 s), e os efeitos andaram junto.
- **Plano 18:** os medalhões ficaram maiores.
- **`som/mixar_trecho.py`:** aceita `v2` e grava `trecho_som_v2.wav` e `trecho_segredo_jiraiya_v2.mp4` sem tocar no som e no vídeo do v1. Usa os mesmos 19 efeitos ElevenLabs.

### Antes e depois (fora do git, caminhos locais)

- **ANTES (v1, 9,5 MB):** `casos/segredo-jiraiya/saida/trecho_segredo_jiraiya.mp4`
- **DEPOIS (v2, 10,9 MB, acima de 10 MB):** `casos/segredo-jiraiya/saida/trecho_segredo_jiraiya_v2.mp4`
- **Comparação com o original, a cada 2 s:** `C:\Trabalho\producao-segredo-ninja\comparacao_v2.png`. Fica fora do git porque tem quadros do original.

### Como rodar o v2

1. Sirva a raiz: `python -m http.server 8793`.
2. Renderize: `PORTA=8793 node nucleo/render.mjs pagina=casos/segredo-jiraiya/takes/trecho_v2.html duracao=15.75 saida=casos/segredo-jiraiya/saida/trecho_video_v2.mp4 fps=30`.
3. Mixe e junte o som: `python casos/segredo-jiraiya/som/mixar_trecho.py v2`.
4. Prove as entradas: `PORTA=8793 node casos/segredo-jiraiya/takes/entradas_v2.mjs`.

### Como isso afeta os próximos vídeos

- O vídeo completo deste caso deve usar `pecas_v2.js`, e não `pecas.js`. Os planos 21 a 73 reaproveitam os mesmos personagens e fundos.
- **Ordem de trabalho para casos de anime:**
  1. Estudar os quadros do original a cada 0,5 s.
  2. Copiar a composição plano a plano no PLANO.md.
  3. Desenhar com contorno grosso e sombra chapada.
  4. Comparar lado a lado a cada 2 s antes de entregar.
- O `entradas_v2.mjs` serve de modelo para provar, em todo caso, que nenhum pixel da referência entra no vídeo.
