# Caso: catapulta-namorada

Segundo caso do método. Tudo o que está aqui vale só para este vídeo.

## Referência

Reel vertical de 24,6 s em espanhol (perfil de animação com IA): um conselho de namoro que vira absurdo, com uma lista de peças de uma máquina enorme, e termina com "me segue para mais". 3D macio, quase realista, com fundo desfocado. O vídeo não está no repositório: fica em `referencia/` (fora do git) e serve só para medir tempo e nível. Nenhum pixel nem som dele entra no vídeo.

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Tempo | igual ao da referência: 16 planos cortados nos mesmos instantes (`fichas/cortes.json`) |
| Texto | roteiro 1 para 1: cada frase do original traduzida, no mesmo lugar (`narracao/texto.md`) |
| Câmera | própria; cada plano mostra o que a narração diz naquele instante |
| Composição | produção própria (outros personagens, outro parque, outra máquina), mesmo formato |
| Estilo | toon com contorno; o nível de acabamento da referência é a meta, não o visual dela |
| Som | voz única ElevenLabs + todos os efeitos da referência recriados na ElevenLabs no mesmo instante |

## Decisões do caso (tomadas sozinho, com motivo)

- **Filme numa página só** (`takes/filme.html`): os 16 planos são curtos (0,8 a 2,6 s) e vivem no mesmo mundo; um mundo só garante que a mesa, a máquina e o parque não mudam de lugar entre cortes.
- **Bia dentro da cápsula por textura**: a escotilha mostra uma segunda cena (a Bia sentada) desenhada numa textura, em vez de modelar o interior. Motivo: a cápsula é fechada e a câmera nunca entra.
- **Mesa de controle em (1,2; 0,15; -4,3)**: no lugar planejado a base escondia Caio.
- **"7.500" na legenda**: a função de legenda tira pontos das palavras; o caso troca "7500" por "7.500" depois de montar os blocos.
- **Nó de giro no braço** (`giro`, entre ombro e cotovelo): sem ele a mão na cintura enfiava o antebraço no tronco.
- **Personagens**: Caio (namorado) e Bia (namorada), os mesmos papéis do original, com visual próprio.

## Estilo

Em `estilo.js`: paleta, toon `[120, 175, 220, 255]`, contorno 0,0016 `#17171d`, legenda Poppins 600 a 5,6% da largura e 62% da altura, voz Will (`eleven_multilingual_v2`), cortes.

## Takes

| Take | Tempo | Narração | Imagem |
|---|---|---|---|
| 1 | 0–0,8 | Sabia que, se a sua namorada | aérea do parque, Bia andando para o banco |
| 2 | 0,8–1,9 | te diz: | Bia para na frente de Caio, mão na cintura |
| 3 | 1,9–3,467 | "temos que conversar" | close da Bia falando, brava |
| 4 | 3,467–5,967 | o mais recomendado é escutá-la com calma | Caio sorri e concorda |
| 5 | 5,967–6,967 | e não colocá-la numa | Bia bate no vidro da escotilha |
| 6 | 6,967–8,2 | catapulta pneumática | máquina inteira, Caio na mesa |
| 7 | 8,2–9,8 | de 95 toneladas | placa "95 t" na base |
| 8 | 9,8–11,2 | trilho magnético de aço | trilho acende de baixo para cima |
| 9 | 11,2–13,8 | pistão hidráulico duplo, mola de titânio | pistões puxam a placa e comprimem a mola |
| 10 | 13,8–14,867 | cabine pressurizada | válvula gira, PRESSURIZADA, Bia triste |
| 11 | 14,867–16,433 | e 7.500 cavalos | motor "7.500 CV", fumaça |
| 12 | 16,433–17,933 | que sai disparando | Caio bate no botão, cápsula sobe |
| 13 | 17,933–20,367 | rumo ao céu a 420 km/h | cápsula sai do trilho, placar chega a 420 |
| 14 | 20,367–21,5 | Porque, senão, | Caio de costas, rampa vazia, rastro no céu |
| 15 | 21,5–22,733 | você fica sem namorada. | Caio triste, lágrima |
| 16 | 22,733–24,635 | Me segue para mais. | Caio sorri e acena |

## Comandos

```
python -m http.server 8791 --bind 127.0.0.1     # na raiz; a porta 8766 pode estar ocupada
PORTA=8791 node nucleo/quadro.mjs pagina=casos/catapulta-namorada/takes/filme.html w=540 h=960 t=1,10,17 saida=casos/catapulta-namorada/saida/q
PORTA=8791 node nucleo/render.mjs pagina=casos/catapulta-namorada/takes/filme.html duracao=24.635 saida=casos/catapulta-namorada/saida/filme_1080.mp4 w=1080 h=1920 fps=30
```
Depois junte `narracao/mix.wav` normalizado a -16 LUFS.
