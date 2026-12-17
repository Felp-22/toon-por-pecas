# Mary Tifoide | revisão da prévia de 15,45 s

A cena que explica o perigo é a volta à mesma sala de jantar. As pessoas sumiram, mas as taças continuam sobre a mesa. O corte para o quarto deixa uma pergunta em aberto. Como a cozinheira pode parecer tão bem?

## Primeira leitura, só com a versão em português

Ouvi o som inteiro e examinei a imagem em sequência, com dez amostras por segundo e recortes maiores das ações. Esta é a leitura do produtor. A revisão independente e o aceite do Orquestrador estão pendentes.

|Segundo|O que dá para entender|
|---|---|
|0 a 1|Uma taça de sorvete chama atenção. A voz situa a história em 1907.|
|1 a 2|Uma cozinheira de Nova York apresenta a sobremesa. Há três convidados à mesa.|
|2 a 3|Os rostos esquentam, os olhos se fecham e a palavra “febre” explica a mudança. A cozinheira continua de pé.|
|3 a 4|Aparecem germes verdes no sorvete. Quando a voz fala das mortes, as cadeiras já estão vazias.|
|4 a 5|As velas estão apagadas. A narração termina e o som crescente prepara a mudança de cena.|
|5 a 6|Volta a luz da cozinha. A tampa sobe e a bandeja revela o ano. É a abertura do título.|
|6 a 7|“Mary Tifoide” liga a cozinheira à doença. A batida substitui a fala.|
|7 a 8|Ela corta uma fruta. O texto diz que seu nome era Mary Mallon.|
|8 a 9|A câmera se aproxima. Ela parece tranquila e saudável.|
|9 a 10|O foco desce do rosto para as mãos. O texto passa do nome à receita.|
|10 a 11|A lâmina baixa e separam-se fatias de pêssego. É a fruta do sorvete.|
|11 a 12|A mão gira a manivela de um balde com gelo. Fica claro como a sobremesa é preparada.|
|12 a 13|A taça volta sozinha. A névoa e “bem gelado” destacam a temperatura.|
|13 a 14|A cozinheira sorri atrás da bancada com a sobremesa pronta. Uma virada anuncia outro lugar.|
|14 a 15|A data muda para 1906. Duas pessoas ficam vermelhas e fecham os olhos sob as cobertas.|
|15 a 15,45|Um homem de óculos está entre as camas. A legenda diz que seis adoeceram na casa. Só vemos dois deles. O trecho termina antes do detalhe do paciente.|

## O que corrigi

- **Leitura e apoio.** Afastei a legenda do centro da taça, subi a palma e alinhei o pé da taça com os dedos. Completei a silhueta sob a saia e subi a bancada do título.
- **Jantar.** Os convidados agora fecham os olhos quando o rubor aumenta. A sala escurece e as cadeiras ficam nos mesmos lugares.
- **Receita.** A fruta diminui a cada corte. A sorveteira fica parada enquanto Mary usa a faca. No detalhe seguinte o pulso acompanha a manivela e o eixo permanece visível sobre a tampa. A volta à bancada já mostra as mãos livres.
- **Tempo.** Separei as duas frases na pausa da gravação e ajustei a velocidade de cada uma. O alinhamento calculado ficou em 0 a 2,48 s e 2,78 a 4,16 s. A primeira frase em português é rápida. A legenda atravessa os cortes para que haja tempo de terminar a leitura.

## Comparação de acabamento

Depois da leitura isolada, comparei oito instantes de cada um dos 13 planos, 104 pares. A silhueta da touca, os reflexos nos olhos, as sardas, o vestido estampado, os veios da madeira e o metal da sorveteira continuam legíveis no tamanho da prévia. O destaque de “febre” e “matava” funciona mesmo sem áudio.

A referência separa melhor a luz das velas da luz do fundo. Na nossa versão as mãos ainda têm pouca articulação nos dedos e o braço que gira a manivela forma um arco muito regular. O texto em português ocupa mais largura e cobre parte da taça no detalhe do balde. A música nova é mais leve e tem menos peso na batida. O som reproduz as entradas reconhecíveis, sem garantia de que cada detalhe escondido na mistura original tenha sido isolado.

## Voz e som

Brian, da ElevenLabs, gravou as duas frases numa única geração. A partir de 4,16 s só se ouvem música e efeitos, como no arquivo fornecido. Recriei o som com cinco gerações de efeitos da ElevenLabs. As teclas começam em 0, a subida em 4,22 s, o pulso e a melodia em 5,30 s e a virada em 13,28 s. O programa local ajusta duração, ganho e mistura, sem sintetizar sons. A queda final de 0,10 s evita um estalo no corte da amostra.

Antes do limitador, a média da voz nos primeiros 4,16 s foi de −15,74 dBFS. A janela de 100 milissegundos mais alta do fundo somado ficou em −31,84 dBFS. Diferença de 16,10 dB. Os retornos das gerações indicaram 355 créditos ao todo, incluindo a voz.

## Como conferir a origem

1. O plano e as fichas foram registrados em `c7ca3b0`, antes do desenho. A referência serviu para análise de tempo, composição, fala e texto. As peças são traçadas em `pecas.js`. A posição de cada peça nasce em `takes/atuacao.js`. A câmera e a divisão das legendas usam o núcleo do repositório.
2. `produzir.py` dá ao processo de desenho uma lista explícita de caminhos de leitura. Nenhuma das duas pastas de referência consta dela. `previa.mjs` interrompe o desenho se identificar permissão de leitura para a referência local. `python conferir.py` testou a mesma lista com os dois nomes reais e devolveu “leitura vedada” tanto para `referencia/ref.mp4` quanto para `../../../referencia/7719667328815959318.mp4`.
3. O codificador recebe os quadros desenhados pela entrada padrão. A montagem lê apenas os treze vídeos próprios da lista e `som.wav`, feito das seis gravações. O teste cobre as permissões de leitura do Node. A extensão nativa de desenho e os subprocessos são permitidos, portanto também conferi as entradas do codificador e da montagem no código.
4. Só a etapa separada `python revisar.py comparar` usa o vídeo fornecido para montar a coluna esquerda. A coluna direita é a prévia pronta. O comparativo usa exclusivamente o áudio da prévia. As duas faixas AAC têm o mesmo SHA-256, `f43226e6230b2eeec9e5702bbc69e3b17da54610a2892afd0a3f03b7f8c47b95`.

## Conferência dos arquivos

Os dois vídeos têm 927 quadros a 60 por segundo e 15,450 s tanto de imagem quanto de som. Os treze comprimentos batem com as fichas. As doze maiores diferenças entre quadros consecutivos coincidem com os doze cortes. Nenhum par consecutivo é idêntico.

- `previa.mp4` · 540 × 960 · SHA-256 `174fdec174b5d09f0986e362784bbe6085513ae4a04f8622babe5fcafff4d7e1`
- `lado_a_lado.mp4` · 1080 × 1016, incluindo os rótulos · SHA-256 `da85a671dfba97788889378d02d4ab5a3e3aa36727ac253063eb9e37eaaffced`

O roteiro completo tem 32 entradas numeradas nos dois idiomas, com os mesmos tempos e meios. Os planos 14 a 56 estão no planejamento. O filme integral depende do aceite desta amostra.
