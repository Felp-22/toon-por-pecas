# Mudança: branch maquina-absurda/caso-catapulta

## O que mudou

1. **Caso novo `casos/catapulta-namorada/`**: vídeo de 24,6 s (16 planos) no formato "conselho + máquina absurda", produção própria a partir de uma referência em espanhol. Inclui CASO.md, estilo.js, vocabulario.txt, fichas/cortes.json, peças (personagens, parque, máquina, mesa, placar), o filme inteiro numa página (`takes/filme.html`), galeria de personagens e os scripts da narração.
2. **ARMADILHAS.md**: 7 armadilhas novas, genéricas (porta do servidor, ponto de milhar na legenda, disco em casco arredondado, sombra no rosto, nó de giro no braço, câmera por cima do ombro com alvo alto, ação sem causa).
3. **Nada no `nucleo/`**: o caso usa o núcleo como está. As peças novas (nó de giro no braço, interior por textura) ficam no caso, candidatas a promoção depois de um segundo uso.

## Por quê

- **Filme numa página só**: com planos de 0,8 a 2,6 s no mesmo lugar, um mundo único impede que objetos mudem de posição entre cortes, e o render inteiro em 1080x1920 levou cerca de 30 s (32 ms por quadro).
- **Interior por textura**: a escotilha mostra uma segunda cena desenhada numa textura; a câmera nunca entra na cápsula, então não precisa modelar o interior.
- **Narração cortada de uma gravação única**: a voz é gerada uma vez só; cada frase é recortada nas pausas e colocada no instante da frase original (no máximo 5% de aceleração).
- **Revisão assistindo sozinho**: a prévia em 360p (12 s de render) mostrou quatro planos sem relação com a fala ou sem causa (trilho, pistões, botão, rampa vazia). Corrigidos antes do render final.

## Antes e depois

`casos/catapulta-namorada/docs/antes_depois.mp4` (1,3 MB, 9,8 a 21,5 s): à esquerda a prévia, à direita o final. Quadros em `docs/antes_depois.jpg`.

- Trilho magnético: antes só a parte de baixo contra o céu; depois as faixas acendendo rampa acima.
- Botão: antes a cápsula disparava sem ninguém apertar; depois a mão de Caio bate no botão.
- Rampa vazia: antes só céu e um rastro; depois Caio de costas, rampa vazia e placar em 420.

O vídeo inteiro fica fora do git: `C:\Trabalho\producao-maquina-absurda\final.mp4`.

## Como afeta os próximos vídeos

- O próximo vídeo do mesmo formato (o perfil já postou outro com "bomba de 27 toneladas") reaproveita personagens, parque, placar, legenda e montagem da narração; muda só a máquina e os números.
- Antes de cada render final, assistir à prévia de baixa resolução inteira e perguntar em cada plano "quem causa isso?" (armadilha nova).
- Quem rodar no mesmo PC: usar `PORTA=` se a 8766 estiver ocupada.
