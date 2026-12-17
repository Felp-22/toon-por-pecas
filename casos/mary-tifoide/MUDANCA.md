# Mary Tifoide | a mão que move a máquina

A abertura de 15,45 s usa peças vetoriais desenhadas para este caso. A câmera e as legendas usam o núcleo existente. Toda a alteração fica em `casos/mary-tifoide`.

## Antes e depois

Antes, a manivela girava continuamente. No mesmo quadro Mary estava com uma mão na fruta e a outra na faca. O tempo da cena comandava a máquina mesmo quando ninguém a tocava.

Agora, a fruta encolhe a cada corte e a manivela só se move de 11,033 a 12,367 s. A mão e o cabo usam as mesmas coordenadas. A manga passa atrás do cilindro, o que mantém o eixo preso à tampa.

![À esquerda, o giro sem contato. À direita, Mary segura o cabo em três momentos da volta.](docs/manivela.jpg)

Os três pares são recortes das nossas próprias versões, nos quadros 5, 31 e 58 do plano 10. A imagem pesa cerca de 91 KiB. Os vídeos ficam fora do repositório.

## O que levar ao próximo vídeo

Quando houver uma ferramenta manual, definir qual mão está livre antes de animar o objeto. Ver juntos o começo, o meio e o fim do movimento e conferir a posição do punho em relação ao cabo. Se as duas mãos estiverem ocupadas, a máquina precisa parar ou a ação precisa de outro plano.

O caso também permite refazer apenas um plano com a câmera e o som já fechados. Por exemplo, `python produzir.py 10` redesenha a sorveteira e remonta a prévia com os outros doze arquivos. A voz permanece a mesma.

Não houve alteração no método comum. O retorno do Orquestrador ainda está pendente.