# Caso: mina-diamante

Primeiro caso do método. Tudo o que está aqui vale só para este vídeo.

## Referência

Vídeo vertical de 109 s em inglês, narrado, sobre como uma mina de diamante impede roubos, numa escada de tentativa de roubo e contramedida. 3D low-poly com sombreamento em 3 tons e contorno preto. O vídeo de referência não está no repositório: coloque-o em `referencia/` (fora do git).

## Alvo de fidelidade [I-01]

| Eixo | Alvo |
|---|---|
| Tempo | igual ao da referência, take a take (texto em português reescrito para caber) |
| Câmera | mesmo movimento da referência |
| Composição | mesmos elementos, modelados do zero |
| Estilo | mesmo tipo de visual; qualidade nunca abaixo da referência |

## Decisões do caso

- **Textos de cena em português** (placas, rótulos, caixotes). Precedente: a placa "SAÍDA" do take 1 aprovado. O enquadramento de cada placa segue a referência (cortada onde a referência corta).

- **Tamanho do diamante segue a referência de cada take.** No take 1 ele é grande ("do tamanho de um ovo"); no take 5 é pequeno, pinçado nos dedos, do tamanho da boca. A peça aceita escala; a Atuação usa a escala do take.
- **Forma do diamante segue a referência de cada trecho.** Takes 1 a 41: `diamond` de 10 lados; takes 42 a 49 (sala de compra, cópia e scanner): `diamanteOito`, de 8 faces, com a cópia azul-clara sem brilho.
- **Rótulos de tela seguem a referência:** letras brancas com contorno vermelho, sem caixa. Vale para todos os takes, inclusive o REVISTA do take 3 já aprovado, que será renderizado de novo com o rótulo novo. Dono: Elementos (função `desenharRotulo`).
- **Pele do ladrão:** fica como no take 1 aprovado.
- **Pendências para a próxima rodada:** luva do ladrão com dedos abertos (opção nova, sem mudar o take 1) para os gestos de mão aberta; sapato do guarda 0,4 cm dentro do chão (`sapatoY: 0.067`), corrigir e renderizar de novo os takes 3 e 4; REVISTA do take 3 some em 2,8 s; t21: `soltarRoda` põe a roda 0,36 m dentro do chão no meio da queda; t24: o balcão do t23 aparece, mas a referência não tem balcão; t20: caminhões enferrujados chegam com carga, a referência mostra vazios; t07: `pontoMao` do balcão fora do alcance do guarda; `sentar()` deixa a coxa 2 a 4 cm acima do assento; t13-t15: rastelo mais estreito que a faixa; t16: imagem espelhada (tambor do outro lado do caminhão); t12: estilingue do lado errado do quadro; sala de compra: mesa sem vão para as pernas e cadeiras desproporcionais (Atuação recua 0,2 m); sentado no chão com bota alta, a sola afunda 1 cm.

## Estilo

Em `estilo.js`: paleta, tons do toon (`[150, 205, 255]`), contorno (0,0021, `#15151c`), legenda (Poppins 800, 8,2% da largura, a 71,5% da altura, blocos de até 16 caracteres ou 3 palavras) e voz (ElevenLabs, "Felipe Leão - Deep, Energetic, Powerful", eleven_v4).

## Takes

| Take | Referência | Duração | Texto | Situação |
|---|---|---|---|---|
| 1 | 0 a 2,567 s | 2,567 s | Sua mina achou um diamante enorme. | aprovado [I-13] |
| 2 | 2,567 a 5,567 s | 3,0 s | Mas alguém esconde na bota e sai. | aprovado no piloto [I-19] |
| 3 | 5,567 a 8,433 s | 2,867 s | Agora todos são revistados. | aprovado no piloto [I-19] |
| 4 | 8,433 a 9,717 s | 1,283 s | Até as meias. | aprovado no piloto [I-19] |
| 5 | 9,717 a 12,333 s | 2,617 s | O próximo engole a pedra. | aprovado no piloto [I-19] |
| 6 a 52 | 12,333 a 109,017 s | — | ver `narracao/texto.md` | aprovados no vídeo completo [I-21] |

Todos os 52 cortes estão em `fichas/cortes.json`.

## Parâmetros aprovados do take 1 [I-13]

- Câmera (tempo, posição, alvo): 0 s (-4,5; 7,5; 18) → (1; -1,2; -8); 0,95 s (-1,4; 4,6; 4) → (0,8; 1; -11); 1,7 s (0,5; 2,7; -4,6) → (0,75; 1,35; -10,2); 2,567 s (0,85; 2,05; -7,35) → (0,75; 1,62; -10,15). Campo de visão de 48 para 36.
- Esteira: transportador a 1 m/s, comprimento 16, topo em y = 1,08; 70 pedras grandes e 190 de cascalho.
- Atuação: pegas de pedra em 0,3 s e 0,95 s (para o caixote), pega do diamante em 1,7 s, erguer até o rosto até 2,2 s.
- Narração: fala de 2,64 s acelerada 4% (`atempo=1.04`).

## Peças (`pecas.js`)

Céu, morro, pilha cônica, chão, cava em degraus, pedra low-poly, caminhão basculante, picape, carrinho-gerador, escritório, guarita, galpão aberto, caixa-d'água, torre de iluminação, placa em dois postes, pórtico, cerca de três fios, cerca de tela, esteira, caixote, diamante, brilho em estrela, `caminhaoFora` (caminhão fora de estrada gigante, take 21) e o personagem `worker2` (com mão que segura objeto e braços reconstruídos a partir dos pulsos).

Candidatos a promoção para o núcleo [I-15], quando forem testados numa segunda história: os braços a partir dos pulsos e a mão com pegada; o brilho em estrela; a galeria de elementos.

## Rodar

```
# na raiz do repositório
python -m http.server 8766
node nucleo/quadro.mjs pagina=casos/mina-diamante/galeria.html w=1 h=1 t=0 saida=galeria
node nucleo/quadro.mjs pagina=casos/mina-diamante/takes/t01.html w=540 h=960 t=0,1.2,2.5 saida=teste
node nucleo/render.mjs pagina=casos/mina-diamante/takes/t01.html duracao=2.5667 saida=casos/mina-diamante/saida/t01.mp4
```
