# Mudança do branch pecaporpeca/caso-sifao

## O que mudou e por quê

- **Caso novo `casos/sifao`**: é o primeiro vídeo com tema e roteiro nossos, sem vídeo de referência. Antes, todo caso partia de uma referência para medir tempo e composição. Aqui, a medida é a própria narração (`narracao/tempos.json`) e os fatos com fonte (`roteiro-fontes.md`).
- **Cherry-pick do código das armadilhas** (de `pecaporpeca/armadilhas-patos`): checagem de assunto, curva única e rótulos pelo núcleo. O main não foi tocado.
- **Mundo em metro, montado por caminhos**: `takes/caminhos.js` descreve cada cano como uma linha do meio mais um raio. Daí saem as paredes cortadas, a água (que sobe e desce por nível), a soleira e o mergulho. O fecho de 5 cm é calculado a partir disso, não desenhado à mão.
- **Água por polígono que só é refeito quando o nível muda** (`Poligono`, em `takes/pecas.js`). Assim dá para esvaziar, evaporar e sugar a água sem precisar de modelos novos.
- **Furo da laje só nos 6 cm da frente**: pelo furo aparece concreto, e não o céu (achado na prévia).
- **Câmera com mais respiro**: a primeira prévia tinha um trecho parado de 1,3 s. Com o balanço um pouco maior e as teclas finais em recuo contínuo, o maior trecho parado caiu para 0,7 s, com 0 cortes secos.

## Antes / depois (arquivos locais, fora do git)

- Antes: não existia vídeo deste tema na linha. O caso mais próximo é o cartucho, em `E:\Trabalho\video-06-cartucho-toon\`.
- Depois: trecho de 8 s (1,9 MB) em `E:\Trabalho\video-09-sifao-toon\depois_0-8s.mp4`; prévia inteira em `E:\Trabalho\video-09-sifao-toon\previa.mp4`; folha de 1 quadro por segundo em `E:\Trabalho\video-09-sifao-toon\folha.jpg`.

## Como isso afeta os próximos vídeos

- Os vídeos de "como funciona por dentro" (panela de pressão, geladeira, fechadura, descarga) podem usar o mesmo padrão: caminhos sem three.js, polígonos de nível e bolinhas que andam por caminho e param numa barreira. Isso serve para vapor e válvula, gás e compressor, pinos e mola, água e boia.
- Sem referência, o roteiro com fontes e a narração passam a ser o alvo de fidelidade. Por isso, `roteiro-fontes.md` deve vir junto em todo caso próprio.
- A prévia leve (540x960, cq 26) levou 32 s na placa. Vale medir a câmera nela antes do render final.
