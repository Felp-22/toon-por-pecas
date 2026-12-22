# Caso: frigideira-risadinha

Quarto caso do método. Conselho de namoro que vira a ficha técnica de uma frigideira de ferro de 32 cm. Referência: reel vertical de 27,05 s em espanhol, fora do git.

- Modo macio do núcleo (`nucleo/macio.js`) e personagens do caso bomba-saudade, importados direto. O que os dois casos usam (personagens, madeira, granulado, celular) é candidato a subir para um lugar comum.
- `estilo.js`: textos e TODOS os tempos (cortes e instantes das ações). Voz nova: rodar `narracao/montar_narracao.py` e ajustar só este arquivo.
- `cozinha.js`: cozinha, porta de saída, janela, bocas com chama e a frigideira (`calor(0..1)`, `separar(0..1)`).
- `telas.js`: vídeo do gatinho (inteiro e trincado) e mensagem para a amiga.
- `takes/filme.html`: o vídeo inteiro (17 planos). `window.conferir(t)` devolve distâncias (mão no cabo, frigideira e cabeças, câmera) sem desenhar.
- `takes/fotos.html`: fotos isoladas das peças. `fichas/cortes.json`: cortes medidos na referência.
