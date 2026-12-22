# Caso: bomba-saudade

Terceiro caso do método (primeiro da linha diária). Tudo o que está aqui vale só para este vídeo.

## Referência

Reel vertical de 26,5 s em espanhol: conselho de namoro ("se ela diz que está com saudade, diga eu também") que vira absurdo com a ficha técnica de uma bomba enorme, e termina com "manda pro seu amigo". O vídeo fica fora do git (`v02-bomba/referencia/`) e serve só para medir tempo e nível. Nenhum pixel nem som dele entra.

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Tempo | 14 planos cortados nos mesmos instantes (`fichas/cortes.json`) |
| Texto | roteiro 1 para 1 (`narracao/texto.md`) |
| Câmera | própria; cada plano mostra o que a narração diz |
| Composição | produção própria: Caio e Bia (continuidade do canal), casa, arsenal, bombardeiro e cidade próprios |
| Som | voz única ElevenLabs + 2 efeitos (os dois que existem na referência), 16 dB abaixo da voz |

## Decisões do caso (com motivo)

- **Modo macio (versão 3)**: luz real no lugar de tons chapados, porque é a maior distância até a referência. Caio e Bia continuam os mesmos: cores, roupa e proporção.
- **Causa antes do efeito**: no take 2 o Caio tira o celular da orelha e tem a ideia; no take 3 o dedo aperta ENVIAR (7,9 s); só depois aparece a bomba.
- **Tampa com dobradiça no alto**: a frente do casco abre como um capô, sem passar pelos estágios nem pelo cavalete. Correntes e cavaletes ficam só na parte que não abre.
- **Queda em velocidade constante**: 833 m/s é o mesmo que 3.000 km/h, o número da fala. A altura é calculada para chegar ao chão no corte.
- **Cogumelo de volume**: calculado ponto a ponto, com fogo por dentro, atrás da mata do parque.
- **Área segura**: ajuste único do palco (`PALCO` em `estilo.js`); letreiros numa linha; legenda em (478, 1440).
- **"12.000" e "3.000" na legenda**: a função de legenda tira o ponto; o caso devolve depois.

## Takes

| Take | Tempo | Narração | Imagem |
|---|---|---|---|
| 1 | 0–3,967 | Sabia que, se a sua namorada te diz "estou com saudade" na ligação, | tela dividida: Bia na porta de casa e Caio no banco, ao telefone; corações em "saudade" |
| 2 | 3,967–7,1 | o mais recomendado é dizer "eu também" | Caio responde, tira o celular da orelha e tem a ideia |
| 3 | 7,1–8,167 | e não mandar uma bomba | ponto de vista: app "Manda Já", dedo aperta ENVIAR |
| 4 | 8,167–10,433 | nuclear de 27 toneladas, | câmera desliza da ponta até o "27 t" pintado no casco, no galpão |
| 5 | 10,433–11,7 | 8 metros de comprimento, | trena estica da cauda à ponta, placa "8 m" |
| 6 | 11,7–13,4 | 50 megatons de potência, | mostrador POTÊNCIA vai a 50 MT |
| 7 | 13,4–14,9 | ogiva de 3 estágios, | tampa sobe; estágios 1, 2, 3 acendem |
| 8 | 14,9–16,433 | núcleo de plutônio enriquecido, | núcleo verde no globo de vidro, etiqueta PLUTÔNIO |
| 9 | 16,433–19,333 | que é lançada de um bombardeiro a 12.000 metros de altura | bombardeiro abre a baia e solta a bomba; painel ALTITUDE |
| 10 | 19,333–21,567 | a 3.000 quilômetros por hora? | câmera cai junto com a bomba, das nuvens até os telhados; painel VELOCIDADE |
| 11 | 21,567–22,533 | Porque, senão, | clarão e cogumelo no horizonte, Caio de costas |
| 12 | 22,533–23,0 | você fica | Caio triste, luz laranja |
| 13 | 23,0–23,767 | sem namorada. | close com lágrimas |
| 14 | 23,767–26,533 | Manda pro seu amigo pra ele não fazer isso. | Caio sorri e mostra o celular: "Enviar para: Seu amigo" |
