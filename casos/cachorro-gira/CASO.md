# Caso: cachorro-gira

Vídeo vertical de 47,25 s, narrado em português, sobre por que o cachorro gira antes de deitar e dorme enrolado. Tudo o que está aqui vale só para este vídeo. A referência não está no repositório (fica fora do git, fora da raiz do servidor).

## Técnica

- Vista de cima, camadas planas em three.js (sem Blender), texturas desenhadas em canvas.
- Cachorro e ancestral são uma fita que segue uma espinha (`Cao` em `pecas.js`): a espinha vem do caminho andado (`espDeCaminho`) ou de um círculo (`espDeCirculo`), e as duas se misturam ao deitar (`misturaEsp`).
- O ninho (`Ninho`) só aparece onde o bicho pisou: as pegadas do caminho viram uma máscara sobre o capim amassado em espiral.
- Troca de cena com leque (`leque`), vinheta e legenda karaokê com contorno escuro.

## Estilo

Em `estilo.js`: paleta própria, legenda (Poppins 800, 7,8% da largura, a 79% da altura, contorno `#121014`) e voz Will da ElevenLabs. Desde a orienta??o de 16/12, as pr?ximas narra??es usam `eleven_v4` com o mesmo identificador. O ?udio j? produzido permanece como foi gravado.

## Takes

| Take | Tempo | Conteúdo |
|---|---|---|
| t01 | 0–15 s | quarto (gira e deita) → leque → ancestral gira no mato, ninho nasce, gafanhotos fogem |
| t02 | 15–29,50 s | caminha, rosquinha, calor, órgãos e os seis no ninho |
| t03 | 29,50–47,25 s | cama dos donos, memória da matilha, barriga para cima e placa |

## Render

Servidor próprio na raiz do repositório e `PORTA=<porta>` no `render.mjs`. Prévia de 432 × 768 na rodada final. Render de 1080 × 1920 a 60 quadros/s com trava, em sequência. Durações de 15, 14,5 e 17,75 s. Cada página começa em 0. A narração fica fora do repositório.

## Nível visual (v2 do clipe de 15 s)

- **Volume sem 3D:** corpo, rabo e cabeça usam um sombreador próprio (`matLuz` em `pecas.js`). Ele calcula a normal da seção do corpo (tubo) pela coordenada da fita e acende tudo com uma luz fixa do mundo (`LUZ`, cima-esquerda). A cabeça usa dois elipsoides (crânio e focinho). As sombras caem sempre para baixo-direita.
- **Sombra de contato:** duas fitas borradas seguem a espinha, uma larga e macia e outra curta e escura.
- **Curvas fechadas:** a largura da fita fica limitada pelo raio da curva. Sem isso, o anel dobra e faz uma mancha escura.
- **Capim:** a função `folha` desenha uma folha que afina, com um lado aceso e outro na sombra. São três camadas: longe borrada, meio, perto. Há também plantas na frente da lente (`primeiroPlano`) e vaga-lumes.
- **v3:**
  - **Cabeça vista de cima** (a regra mais importante): na textura da cabeça o topo é o nariz e a base é a nuca. O crânio é alongado, o focinho é comprido e vai para a frente, os olhos ficam nas laterais e as orelhas caem para trás. Nunca desenhe cara de frente num corpo visto de cima.
  - Mechas: `folha` em tufos no pelo, com fios escuros entre elas.
  - Névoa azul-clara entre o fundo e o meio do mato.
  - O ninho ganhou uma segunda camada de fios soltos acima do bicho, mascarada pelos passos.
  - As plantas de primeiro plano ficam curtas, só nas bordas. Se forem longas, cruzam o centro e viram uma faixa escura sobre o bicho.

## I-23 • Silhueta e pose no filme completo

Retorno recebido pelo Orquestrador, transcrito literalmente.

> Focinho do cachorro curto e arredondado, de cachorrinho fofo como no original (hoje está comprido e fino, parecendo tamanduá/raposa).
>
> Lobo um pouco menor e mais escuro, como no original.

Entrega anterior de 15 s a 30 quadros/s. Entrega completa de 47,25 s a 60 quadros/s, com 2.835 quadros. O focinho do caramelo agora tem 112 unidades de comprimento e 132 de largura na textura. O lobo mantém o focinho comprido. Sua escala caiu de 1,10 para 0,87.

O que falhou foi a leitura da espécie mesmo com a perspectiva corrigida. A curva de afunilamento servia aos dois bichos. Na avaliação anterior, conferi a direção dos olhos e o eixo da cabeça, deixando passar a relação entre largura e projeção do nariz.

Regra deste caso. Conferir o contorno com o cão andando e enrolado, comparando também o tamanho do lobo ao ninho. Na pose de barriga para cima, conferir o instante de menor largura e os dois quadros vizinhos. Uma fusão de poses mostrou dois focinhos na prévia, então a troca ficou seca no meio do giro.

A folha de comparação interna usa apenas quadros produzidos pelo caso, antes e depois das mudanças. A chamada na plaquinha segue a fala aprovada, sem inventar um nome de perfil.

## I-24 • Continuidade nas mudanças de fundo

Retorno literal encaminhado pelo Orquestrador.

> Correção do Felipe no vídeo completo: quando o cenário muda, no original a linha em espiral NÃO apaga nem redesenha o cachorro; ele continua inteiro na tela e a espiral troca só o fundo ao redor dele. No nosso, a espiral apaga e refaz o cachorro. Corrija isso em TODAS as trocas de cena (compare quadro a quadro com a referência em cada transição) e renderize de novo. Entregue final.mp4 + lado_a_lado.mp4 + folhas de quadros + um recorte só das transições, antes e depois. Commit só no seu branch.

O filme anterior e o novo têm 2.835 quadros em 47,25 s. Antes, o leque revelava uma segunda cena completa, com outro animal chegando de baixo. O traço passava pelo primeiro corpo. O protagonista sumia na transição mesmo estando inteiro nas duas poses que eu havia conferido. Uma folha por segundo não garantia continuidade no intervalo entre as amostras.

Separei três operações. Primeiro entram os dois fundos, depois a figura inteira com sombra e por fim os grafismos. A mudança de cor usa o material da figura. A máscara do fundo não toca esse material. No primeiro plano a espiral leva dois segundos. Nos demais, um corte mantém a mesma pose e escala entre as duas imagens da emenda. O cão já está na cama quando aparece o quarto do casal.

A regra de composição vale em outros assuntos e está em ARMADILHAS.md. Neste caso, executar conferir.mjs com o servidor de prévia e comparar também os pares numerados do vídeo final a 60 quadros/s. A cobertura mede a silhueta sem confundir mudança de cor com desaparecimento.
