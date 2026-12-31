# O eco (vídeo 12): o que mudou
- Caso novo `casos/eco-2d`. Cabeça, mãos, homem e cachorro são importados de `foguete-2d`. Lá só mudou `espalmada`, que aceita o polegar por parâmetro; sem ele, o desenho é o mesmo de antes.
- `tanque.js`: tanque por dentro e por fora, letras de metal, caminho das batidas. `povo.js`: plateia de 41 lugares, com versão de vulto e olhos no escuro. `pecas_eco.js`: casa, página de 2012, cronômetro, barras, esquema, caverna, abafador.
- Os instantes do eco ficam em `textos.ecos` do idioma: desenho e som usam os mesmos números.
- A legenda e a boca terminam no fim real da palavra, e não no silêncio que a gravação inclui.
- Correção de 30/12: `tapa` encosta as palmas nas orelhas, com os olhos livres; `escuta` ficou com a pose antiga (mão na orelha para ouvir). `vultos` são dois, lisos e com os pés no chão.

## 31/12/2026: legenda mais alta
- **O quê:** o centro da legenda subiu de y 1440 para y 1230, e o palco (`cam`) encolhe para .9 e sobe junto.
- **Por quê:** os botões e o texto do TikTok e do Instagram cobriam a faixa de baixo; a legenda não pode tapar rosto, cachorro nem piada.
- Antes: `LEG = { x: 478, y: 1440, ... }`. Depois: `LEG = { x: 478, y: 1230, ... }` e, no palco, `z *= PAL; X.translate(540, PALY)`.
- Retoques: chão do tanque e da casa até a borda, "NÃO!" fora do medidor, homem fora da placa HORA 8 no escuro.
