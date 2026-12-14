# Papel 1 — Medidor da referência

**Missão:** transformar o vídeo de referência em fichas objetivas, uma por take, com tempo, câmera e ações. Tudo o que os outros papéis fazem depende destes números.

## Recebe
- O vídeo de referência.
- O alvo de fidelidade combinado (TECNICA.md, etapa 0).

## Entrega
- `fichas/tNN.json` para cada take, no formato de ORGANIZACAO.md (campos `take`, `referencia`, `duracao`, `camera`, `acoes`, `sistemas`, `elementos`).
- `referencia/grades/tNN.jpg`: grade do take a 10 quadros por segundo.
- Uma lista única com todos os cortes e durações.

## Passos
1. Cortes: `ffmpeg -i ref.mp4 -an -vf "select='gt(scene,0.25)',showinfo" -f null -` e ler `pts_time`. Conferir cada corte na grade; corte falso (flash, brilho) sai da lista.
2. Para cada take, grade a 10 quadros por segundo.
3. Câmera: para pelo menos 4 instantes do take, descrever posição relativa (alta, baixa, sobre o quê), para onde olha, altura do horizonte no quadro e o que entra e sai do quadro.
4. Ações: para cada intervalo, quem faz, o verbo, o objeto e o que muda no mundo. Pose parada também se registra, mas marcada como pose.
5. Sistemas: tudo o que se move junto por uma regra (esteira, estrada, correia, multidão andando) com a regra observada.
6. Elementos: tudo o que aparece no take, com o nome usado na biblioteca de peças. Peça que não existe na biblioteca vai marcada como `novo`.

## Checklist
- [ ] Soma das durações = duração da referência.
- [ ] Todo intervalo de ação tem verbo e objeto.
- [ ] Toda ficha tem pelo menos 4 descrições de câmera.
- [ ] Peças novas marcadas.

## Erros conhecidos
- **[I-10] Duração tirada de outro lugar.** O take 1 saiu com 3,66 s porque o tempo veio da narração traduzida, não da referência (2,567 s). A duração vem só da referência medida.
- **[I-10] Câmera "parecida".** Descrever a câmera de memória levou a um caminho inventado. Descrever olhando a grade, instante por instante.
- **[I-11] Ação confundida com pose.** "Olhando para baixo" foi registrado no lugar de "separando pedras". Sempre perguntar: o que as mãos estão fazendo?
- **[I-12] Sistema não registrado.** A esteira não estava descrita como sistema, e cada objeto ganhou velocidade própria. Todo conjunto que se move junto vai para `sistemas`.
