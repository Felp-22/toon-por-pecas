# Mary Tifoide | a mão que move a máquina

## 18/12 | Fala no tempo do original

O Orquestrador pediu que a fala termine no máximo 0,5 s depois do original (4,16 s). A abertura passou a usar `saida/sinc/voz_ajustada.wav`, feita por `narracao/encaixe.py` a partir da gravação eleven_v4 com speed 1,15 já existente (`narracao/ritmo.py`, 39 créditos, rodado uma vez). Cada trecho foi acelerado 1,15 vezes com rubberband, preservando o timbre. As palavras são as mesmas do roteiro. Um "a" de ligação entre "matava" e "gente" foi retirado no corte entre 4,95 e 5,13 s da gravação. A transcrição local confirma "Sua comida matava gente." A fala termina em 4,44 s, +0,28 s.

Os cortes de 1 a 9 voltaram aos do original: 0; 1,167; 1,800; 3,300; 3,933; 5,300; 7,067; 8,383; 9,717. A legenda da primeira frase sai 0,08 s antes de "Sua". MATAVA entra no plano 5. Em `mistura.py` as janelas de fala vêm do alinhamento e a música sobe depois da fala para a batida do título aos 5,30 s.

Para a próxima história, medir o fim da fala contra o original logo na primeira gravação, antes de mover os cortes.

## Filme integral com a abertura corrigida

A montagem de 17/12 mantém a fala natural até 6,93 s. Aos 15,45 s entra o plano 14, com os mesmos tempos da continuação. O pulso atravessa a emenda sem a queda de volume da prévia. A trilha vem da composição da ElevenLabs e as viradas ficam em um canal de efeitos separado antes da mistura.

O punho da primeira montagem ficava fechado mesmo em repouso. Agora os dedos se estendem e o polegar contorna o cabo da ferramenta. A janela dá direção à luz do quarto e da cozinha. A primeira montagem aparece à esquerda e a atual à direita.

![Mãos e luz](docs/gesto.jpg)

Para a próxima história, conferir o encaixe da mão no objeto e o gesto sem ele. Ouvir a emenda da prévia sem olhar a imagem, porque a queda de volume pode sugerir um fim antes da hora.

## Modelo das próximas locuções

O gerador anterior em `narracao/gerar.py` também passou de `eleven_multilingual_v2` para `eleven_v4`. A voz Brian mantém o mesmo identificador nos dois scripts. Para a abertura com velocidade natural, continua valendo `narracao/correcao.py`. Os arquivos já gerados permanecem como estavam.

## Correção de 17/12

Na primeira versão, a fala acelerada seguia os cortes em inglês e a base repetia efeitos curtos. Agora a fala de Brian em eleven_v4 determina quando o salão esvazia. O último acento de “matava” fica com a mesa escura. Uma composição de music_v2_5 liga as teclas iniciais à entrada do baixo.

![Antes acima e segunda prévia abaixo, nos mesmos quatro instantes](docs/luz.jpg)

Nos próximos vídeos, escutar a tradução na velocidade natural antes de fixar os cortes. Reservar a ferramenta de efeitos para acentos isolados e medir a soma deles durante a fala. A comparação tem áudio alternável. Com os áudios locais já gravados, executar em ordem `python narracao/mistura.py`, `python fila.py abertura` e `python fila.py dupla`. Não repetir a geração paga para rever os desenhos.

## Histórico anterior à correção

A abertura de 15,45 s usa peças vetoriais desenhadas para este caso. A câmera e as legendas usam o núcleo existente. Toda a alteração fica em `casos/mary-tifoide`.

## Antes e depois

Antes, a manivela girava continuamente. No mesmo quadro Mary estava com uma mão na fruta e a outra na faca. O tempo da cena comandava a máquina mesmo quando ninguém a tocava.

Agora, a fruta encolhe a cada corte e a manivela só se move de 11,033 a 12,367 s. A mão e o cabo usam as mesmas coordenadas. A manga passa atrás do cilindro, o que mantém o eixo preso à tampa.

![À esquerda, o giro sem contato. À direita, Mary segura o cabo em três momentos da volta.](docs/manivela.jpg)

Os três pares são recortes das nossas próprias versões, nos quadros 5, 31 e 58 do plano 10. A imagem pesa cerca de 91 KiB. Os vídeos ficam fora do repositório.

## O que levar ao próximo vídeo

Quando houver uma ferramenta manual, definir qual mão está livre antes de animar o objeto. Ver juntos o começo, o meio e o fim do movimento e conferir a posição do punho em relação ao cabo. Se as duas mãos estiverem ocupadas, a máquina precisa parar ou a ação precisa de outro plano.

O caso também permite refazer apenas um plano com a câmera e o som já fechados. Por exemplo, `python produzir.py 10` redesenha a sorveteira e remonta a prévia com os outros doze arquivos. A voz permanece a mesma.

Não houve alteração no método comum. O Orquestrador aprovou os 13 planos da abertura.
## Dos 13 planos aos 56

A versão de 65,30 s conserva a geometria do rosto entre a fotografia na parede e a velhice na ilha. O microscópio ganhou uma haste de apoio e a enfermaria passou a ter uma separação vertical maior entre as camas. A mudança permite ver cinco rostos e perceber depois quais dois leitos receberam flores.

Antes, a prévia terminava com uma queda de som em 15,45 s. Agora a batida atravessa o corte, cede espaço ao microscópio e ao calendário e volta na assinatura. A faixa reaproveita as gravações feitas para a abertura. O controle verifica cada janela móvel de 10 ms em vez de depender só da média de 100 ms.

Para as próximas histórias, conferir a cena de conjunto antes de fechar o detalhe. Contar quem precisa estar visível e repetir a contagem no início, no meio e no fim de cada deslocamento. Verificar a voz contra a soma dos efeitos, inclusive durante as sílabas fracas.
