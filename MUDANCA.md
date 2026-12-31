# Mudança: caso 2D em gravura (enterrado-vivo-2d)

## O que mudou e por quê
- **Caso novo em `casos/enterrado-vivo-2d/`.** O método nasceu para 3D em three.js; esta referência é desenho 2D com hachura. As etapas e os papéis são os mesmos, mas as peças são desenhadas em Canvas 2D.
- **Hachura que varia (`traco.js`, função `grav`).** Cada linha engrossa onde a sombra é mais forte, em vez de usar um padrão fixo. É isso que dá cara de gravura.
- **Mundo em cinza com exceções.** Um só interruptor passa a cena para cinza e deixa vivas as cores escolhidas (coleira, roupa).
- **Boca movida pela voz.** A abertura vem da energia da narração gravada.
- **Servidor interno no render (`filmar.mjs`).** Usa porta livre automática; a raiz é o repositório, então nada fora dele pode ser lido. A opção `lidos=` grava a lista de arquivos usados.
- **Núcleo, papéis e documentos do método: não mudaram.** Uma peça só vai para o núcleo depois de servir a uma segunda história [I-15].

## Vídeo inteiro e dois idiomas (22/12, noite)
- **O texto saiu do desenho.** Antes, `'MINUTO 10'` estava dentro do código; agora é `TX.minuto10`, lido de `idiomas/pt.json` ou `de.json`.
- **A ação segue a palavra.** Antes: "em 28,54 s o lacre bate". Agora: o lacre bate no marco `teve`; em alemão, o mesmo marco aponta para outra palavra, em outro segundo. O código dos planos é um só.
- **Texto que encolhe para caber (`txt`)**: palavra comprida em alemão nunca vaza da placa.
- **`filmar.mjs` para na hora quando há erro no código**, em vez de esperar 2 minutos.

## Antes e depois
Não existe "antes" deste caso: é novo. O trecho e a comparação com a referência ficam só no PC, porque o repositório não recebe vídeo nem imagem da referência:
- trecho: `C:\Trabalho\producao-voce-escolhe\previa\previa.mp4`
- lado a lado: `C:\Trabalho\producao-voce-escolhe\previa\lado_a_lado.mp4`

## Como afeta os próximos vídeos
Os outros 4 vídeos do perfil reaproveitam homem, cadeira, sala, relógio, medidor, legenda e traço. Muda só o lugar do castigo.

## Armadilhas encontradas
- `ffmpeg` chamado de dentro do Python fica esperando o teclado: usar `-nostdin`.
- `wait` sem número no shell espera também a tarefa longa que ficou em segundo plano.
- Porta fixa pode já ser de outro programa: usar porta 0 (o sistema escolhe).

## Vídeo 2: peças comuns e colmeia (22/12, noite)
- **Montagem separada do filme (`enterrado-vivo-2d/montagem.js`).** Antes, relógio, medidor e legenda moravam no `filme.js` do vídeo 1. Agora um caso novo só entrega a lista de planos e os instantes: `montar({ planos, dor, horas, mostra })`. O `filme.js` do vídeo 1 não mudou.
- **`filmar.mjs` aceita `caso=colmeia-2d`;** sem isso, filma o vídeo 1 como antes.
- **Peças antigas com parâmetro novo, mesmo desenho por padrão:** colmeia amassada e pendurada (`mesa.js`), mão com outra manga e boca que fala de dentes cerrados (`pecas.js`).
- **`comuns.js`:** sala com teto mais alto, luz de dia, tarde e noite, desenhar preso à cabeça, fala, roda de madeira.
- **Caso novo `colmeia-2d`.** Cada abelha pousada tem hora, lugar e caminhada próprios, em vez de um enxame sorteado: por isso dá para dizer "todas olham" e "elas recuam".

## Vídeo 2: final da colmeia (23/12)
- **A colmeia venceu a votação e foi renderizada em 1080x1920 a partir do commit 2bf8d43,** em 4 pedaços. Nenhum desenho mudou desde a prévia revisada.

## Vídeo 3: o tanque (23/12)
- **Caso novo `tanque-2d`.** Nenhum arquivo dos vídeos 1 e 2 mudou: ele só importa as peças deles.
- **Vidro em perspectiva (`palco_tanque.js`).** Um vidro visto de lado seria só um risco. A divisória foi desenhada como faixa inclinada, e tudo que acontece nela (brilho, trinca, buraco) passa por uma função só, `noVidro`.
- **Água como função do tempo:** `nivE(t)` e `nivD(t)` dizem a altura de cada lado. Antes, cada plano teria o seu nível; assim, a água nunca pula entre cortes.
- **Peixes com casa fixa (`CASA`):** dá para contar cinco e notar que falta justamente a de nadadeira torta.
- **Final renderizado em 1080x1920 a partir do commit df696b8,** em 4 pedaços, depois de uma rodada de correção. O que mudou nela: a contagem dos peixes cabe num quadro só, a câmera de "entre as pernas" fica nas canelas, a roda da mesa virou roda de carroça com correias.

## Vídeo 7: o sino (24/12)
- **A torre é um mundo só** (`pecas_sino.js`): por fora, por dentro e em corte usam as mesmas coordenadas. Antes, cada lugar era um cenário solto; agora a câmera sobe a fachada, entra na câmara do sino e depois desce de verdade pela corda até o porão.
- **A regra da história virou dado** (`PARES` em `palco_sino.js`): cada linha é [rangido, toque]. Mudar um instante move corda, roldana, sino, badalo, homem e o som escrito juntos.
- **Tela dividida** (`painel`): dois enquadramentos do mesmo mundo no mesmo instante, para mostrar causa embaixo e efeito em cima.
- **Som escrito** (NHEC, BLÉM): quem vê sem áudio também percebe que o rangido vem antes.
- **Armadilha:** bater o sino em cima da palavra "sino" esconde a voz. O toque cai no fim da palavra e os efeitos abaixam na fala seguinte.

## Vídeo 8: o telefone (24/12)
- **Mão livre com lugares marcados.** Antes, os dois braços ficavam presos. Agora `entre(GANCHO, ORELHA, u)` leva punho, cotovelo e fone de um lugar a outro, e o mesmo par serve para atender e desligar.
- **Virada pela mesma função.** A tela dividida não redesenha a frase 9: chama `errado(t)` de novo, então a pose é idêntica.
- **Som repetido sem gerar de novo.** Os dois ecos são recortes da própria gravação, filtrados na mixagem.

## Vídeo 10: o globo de neve (26/12)
- **Relógio por palavra** (`tempos.js`): os planos dizem `T(frase, palavra)` em vez de segundos escritos à mão. Antes, regravar a voz obrigava a mudar cada plano; agora desenho, som e idiomas seguem a tabela. O `som.py` lê os mesmos instantes.
- **Boca por letra** (`cabeca.js`): antes, a boca só abria e fechava. Agora cada som tem largura, altura, redondeza, dentes e lábios próprios, com m, b e p fechando de verdade. O "m" no fim de palavra não fecha, porque em português só anasala.
- **Uma cena, três usos:** `cena1Mundo(u)` desenha a frase 1, a frase 27 e o globinho em cima da mesa. O mundo cabe exato dentro da bola (`MR`), então o mergulho da câmera termina no primeiro quadro do vídeo sem emenda.
- **Mãos novas** (`maos.js`): espalmada, por cima da cúpula, segurar bola por baixo, caneca pela asa. Ao segurar algo com o braço dobrado, a mão é desenhada entre o braço e o antebraço.
- **Armadilha:** `globalAlpha` não serve para esmaecer uma peça inteira, porque as peças o devolvem a 1; o vidro aparece por recorte.

## Vídeo 11: o foguete (28/12/2026)
- **Lugar com medida real (`foguete-2d/cenario.js`).** 100 unidades = 1 metro: foguete de 13 m, torre de 14 m, gente de 1,75 m. A mesma base serve para dia, tarde, noite e amanhecer; só trocam o céu e a luz.
- **Número sempre visível.** O painel de dentro e o do pátio mostram a mesma contagem, então quem vê sem som acompanha.
- **A pista fica na tela desde o começo:** a luz do microfone acende em cada grito. A plaquinha com a regra só entra no quadro na virada.
- **Voz da base:** é a voz do narrador com som de alto-falante, feita na mesa de som (`foguete/tabela.py`).
- **Capacete por cima da cabeça comum (`capacete.js`)**, para o homem e para o caramelo, sem mexer nas peças antigas.
- **Relógio que bate com a etiqueta (`montagem.js`, `pecas.js`).** `horas` aceita os dois ângulos dos ponteiros; sem eles, continua girando livre como nos vídeos antigos.

## Legenda mais alta (31/12/2026)
- A legenda foi de y 1440 para y 1230: o Instagram cobre a faixa de baixo com as fotos de quem republicou. Antes `LEG = { y: 1440 }`, depois `LEG = { y: 1230 }`.
- As câmeras dos planos subiram e afastaram (`ZC = .84` na cabine) para a legenda não tapar o número, o foguete nem o cachorro.
- A plaquinha da regra só aparece no plano dela (`regra: 1`); painel e piso foram estendidos para não mostrar a borda da hachura.
