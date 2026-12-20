# Caso: segredo-jiraiya

Segundo caso do método. Tudo aqui vale só para este vídeo.

## Referência

Vídeo vertical de 63,5 s em inglês, narrado, sobre o código que o Jiraiya deixa nas costas do Fukasaku antes de morrer. É 2D chapado, com contorno preto, bustos de anime, fundo colorido por assunto, tarja no topo e legenda palavra por palavra. O vídeo não está no repositório. O estudo dele fica fora do git, em `producao-segredo-ninja/ANALISE.md`.

## Alvo de fidelidade [I-01]

| Eixo | Alvo |
|---|---|
| Tempo | O corte cai na palavra em português que o dispara. Se a palavra está a mais de 0,3 s do corte original, o corte e o efeito andam juntos (`takes/trecho_planos.js`). |
| Câmera | O mesmo vocabulário da referência: respira (zoom 1,00→1,06), desliza, cortina com linha de luz e fusão. O zoom nunca passa de 1,1. |
| Composição | Os mesmos personagens e objetos de cada plano, desenhados do zero (`pecas.js`). |
| Estilo | 2D em canvas, traço de 7 px e sombra em 2 tons. Nenhum pixel e nenhum som da referência entram. |

## Decisões do caso

- **Técnica:** canvas 2D sem three.js, porque a referência é 2D chapada. O render é o do método (`nucleo/render.mjs`).
- **Voz:** ElevenLabs, Cassio Cruz, eleven_multilingual_v2, gerada **uma vez** para o roteiro inteiro. A fala ficou 27% mais longa que as janelas da referência. Decisão do Orquestrador: acelerar frase por frase até 1,30, sem cortar texto. Se não couber, o vídeo pode esticar até 5 s. Resultado: a fala termina em 62,56 s, só 0,02 s a mais. Isso está em `narracao/montar_voz.py`.
- **Portão de picote:** `narracao/conferir_voz.py` transcreve a linha montada com o Whisper medium. As 22 frases são entendidas (as diferenças são só de grafia, como "pra"→"para" e "nove"→"9") e não há clique nas emendas (`narracao/conferencia_voz.json`).
- **Pronúncia:** a voz fala Jiraia, Pêin, Iarrico, Fukassaku e Tá. A legenda usa a grafia certa (`texto_exibido.txt`).
- **Efeitos:** um arquivo ElevenLabs (sound-generation) para cada efeito da referência, recriado pela descrição escrita. Nenhum é sintetizado em código (`som/gerar_efeitos.py` fica em `producao/`, fora do repositório).
- **Trilha:** própria, feita na ElevenLabs sound-generation. A pausa da referência entre 2,05 e 4,25 s está mantida e cai enquanto o código é escrito.
- **Som final:** -14 LUFS (loudnorm em 2 passadas, `som/mixar_trecho.py`).
- **Área segura:** a da regra compartilhada. A legenda tem centro em x 478 e y 1440, tamanho 80 e largura até 780. As tarjas são uma linha em y 280.
- **Plano 4 (revisão):** as costas do sapo levam os olhos saltados vistos de trás, e a mão do Jiraiya, de manga vermelha, escreve o código. Sem isso, a imagem era uma mancha verde com números sem autor.
- **Plano 17 (revisão):** o primeiro par de olhos entra no próprio corte, porque havia 0,15 s de tela vazia.

## Estilo

Em `estilo.js` estão a paleta por assunto (noite, inimigo, memória, investigação, erro, perigo e ouro), a pele, a legenda, a tarja e o zoom máximo.
