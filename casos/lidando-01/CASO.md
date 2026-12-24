# Caso lidando-01
Referência: vídeo curto vertical de 70,5 s (humor em segunda pessoa, 3D macio). Alvo: mesmo tempo, mesmos planos e mesma composição; personagens, cenários, textos e objetos próprios.

- Uma página (`video.html`) toca o vídeo inteiro; `planos.js` tem um plano por frase e o corte nasce do tempo da palavra em `narracao/tempos.json`.
- Material macio sem contorno; 16 amostras de sol por quadro dão sombra suave e bordas limpas.
- `folha.mjs` tira um quadro de cada plano; `render.mjs` faz um pedaço do vídeo. Servidor: `python -m http.server 18937 --bind 127.0.0.1`.
- Legenda: Archivo Black (licença em `fonte/LICENSE.txt`), centro em x 478, y 1440.
- Limite: sem tecido nem cabelo solto; o movimento é pouco de propósito.
