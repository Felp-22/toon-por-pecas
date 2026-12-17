# Mary Tifoide | segunda prévia

## Retorno recebido por escrito

> Voz ruim: estava Brian + eleven_multilingual_v2 acelerada (speed 1.2 + atempo). Refazer com o modelo de voz mais novo da ElevenLabs (Felipe pediu eleven v4; conferir em /v1/models e usar o mais novo disponível), voz masculina grave e seca como a do original, em português natural, sem acelerar.
>
> Música: estava feita pelo gerador de efeitos (sound-generation), soou procedural. Fazer a trilha com o gerador de MÚSICA da ElevenLabs, no clima da referência (teclas sombrias + pulso eletrônico ~136 bpm).
>
> O vídeo não passa a mesma vibe da referência: comparar lado a lado com o original e aproximar ritmo, luz e clima.
>
> Refazer só a prévia de 15 s e mandar ao Orquestrador antes do vídeo completo. O pedido de vídeo completo de antes fica SUSPENSO.

O segundo recado especificou manter o identificador da voz e usar eleven_v4.

## Diagnóstico e plano de correção

Priorizei as fronteiras do inglês e acelerei duas vezes a fala. Na escuta anterior, medi a duração e a clareza sem conferir se a narração se sustentava sozinha em português. A trilha foi montada a partir de efeitos curtos. Tinha os acentos, mas o desenho musical não evoluía. A luz uniforme mantinha o salão claro demais durante a febre e apagava a posição das velas depois da saída dos convidados.

Antes de desenhar, ouvir as duas frases sem música. Usar o fim de “febre” para encerrar o jantar e a entrada de “matava” para esvaziar a mesa. Preservar as 14 palavras, a ordem das ações e o corte aos 15,45 s. A voz natural tem precedência sobre os cortes intermediários. Na trilha, usar uma única composição e apenas dois efeitos isolados para marcar a subida e a virada.

|Plano|Início em quadros a 60 por segundo|Foco e ação|
|---|---|---|
|1|0|Taça em contraluz. A colher reflete um brilho ao entrar o ano.|
|2|103|Mary de frente. Ela oferece a taça junto à menção da cozinheira.|
|3|165|Jantar. As velas ganham força e os três convidados ficam vermelhos na palavra febre.|
|4|264|Os germes saem da sobremesa. A batida entra em 5,30 s.|
|5|343|As cadeiras ficam vazias. O vermelho da palavra matava acompanha o fim da luz quente.|
|6|424|A bandeja revela a data no tempo forte da música.|
|7|503|Mary volta à cozinha. O rosto e a touca recuperam a identidade do jantar.|
|8|556|A câmera se aproxima do rosto.|
|9|609|A mão corta o pêssego.|
|10|662|O punho gira a manivela.|
|11|742|A névoa mostra que o sorvete é gelado.|
|12|795|Mary apresenta a sobremesa. A percussão prepara o corte.|
|13|848|Luz fria no quarto. Os dois doentes fecham os olhos. Saída no quadro 927.|

A correção só vale para esta abertura. Comparar a folha em tamanho pequeno e ouvir o corte dos 7 segundos sem olhar a imagem antes de entregar.

## Conferência da segunda prévia

A lista da conta em /v1/models trouxe eleven_v4 com leitura de texto em português. Mantive o mesmo identificador de Brian. As 14 palavras da gravação coincidem com as duas frases de ROTEIRO_PT.md. O áudio entra no primeiro quadro, sem parâmetro de velocidade, sem cortar as pausas e sem acelerar depois. A voz foi gravada uma vez nesta revisão. A conta informou 36 créditos para a voz e não informou o custo da música na resposta.

A versão em português fala até 6,93 s. Na referência, a fala acaba perto de 4,16 s. A diferença de 2,77 s é audível. Aos 5,30 s a batida começa ainda sob a segunda frase. Ela ganha volume na abertura da bandeja, sem interromper “gente”. O ritmo de cortes volta a coincidir com o original na manivela, aos 11,03 s.

A trilha é uma composição estéreo pelo gerador de música da ElevenLabs, modelo music_v2_5. As notas agudas da introdução reaparecem quando entra o baixo. O intervalo de 0,441 s entre batidas equivale a aproximadamente 136 por minuto. Os dois efeitos da ElevenLabs entram em 4,22 s e 13,28 s. A subida fica atrás da palavra “febre” e a virada prepara o quarto.

|Medição antes de codificar|Resultado|
|---|---|
|Menor distância entre a voz ativa e a soma dos efeitos, em janelas móveis de 10 ms|31,05 dB na primeira frase e 17,12 dB na segunda|
|Efeito mais alto, inclusive nas pausas, em relação à média da voz|16,40 dB abaixo|
|Média da música até 7 s e depois|−26,55 e −19,08 dB em relação ao máximo digital|

O cálculo considera voz ativa acima de −60 dB em relação ao máximo digital. Sem fala, a referência é o volume médio da locução. A música é medida em separado. As margens são das faixas separadas antes de gerar o arquivo de vídeo.

### Leitura da prévia sozinha

|Segundo|O que se entende|
|---|---|
|0|O brilho da colher chama atenção para o sorvete.|
|1|A data fixa a época e Mary aparece com a taça.|
|2|É a cozinheira que vai servir o jantar.|
|3|A mesma sobremesa está diante de três pessoas.|
|4|Os rostos vermelhos explicam a febre. A taça ganha uma nuvem verde.|
|5|A comida é perigosa. Os lugares começam a ficar vazios.|
|6|O salão escurece e a voz fala das mortes.|
|7|Mary abre a bandeja e revela o ano.|
|8|A cozinheira recebe o apelido de Mary Tifoide.|
|9|A legenda dá seu nome e a câmera aproxima o rosto.|
|10|O corte do pêssego apresenta o ingrediente.|
|11|A manivela liga a fruta à produção de sorvete.|
|12|A taça aparece isolada e gelada.|
|13|O vapor frio dá lugar a Mary na bancada.|
|14|Voltamos a 1906 para ver os doentes de uma casa.|
|15|O homem de terno fica entre duas camas. O texto dá a contagem de seis casos.|

Ouvi a prévia codificada e conferi a folha com um quadro por segundo. Em seguida comparei doze pares. A luz quente na cozinha e a sala fria após o jantar aproximam o clima do original. Aqui os olhos são maiores, os rostos mais redondos e a mudança de cor da febre mais intensa. A passagem entre o salão e a bandeja chega depois da referência.

### Arquivos e isolamento

O programa abertura.mjs roda com uma lista restrita de leitura. As consultas de permissão para referencia/ref.mp4 e para o vídeo na pasta externa retornaram leitura vedada. A animação usa as peças do caso e as marcas de voz. O codificador recebe os desenhos pelo canal de entrada e o som novo de saida/retomada/som.wav. A permissão para o arquivo temporário é necessária para renomeá-lo ao terminar.

Somente dupla.py abre o vídeo de referência. A comparação tem duas faixas selecionáveis. O português toca por padrão e o inglês fica na segunda faixa. A soma SHA-256 do áudio em português coincide nos dois arquivos. Foram decodificados 927 quadros de cada vídeo, a 60 por segundo. A prévia mede 540 × 960, a comparação 1080 × 1016 e a folha contém 16 imagens de 0 a 15 s. A versão integral continua suspensa.
