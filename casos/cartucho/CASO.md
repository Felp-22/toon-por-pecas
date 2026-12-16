# Caso: cartucho

"Isto não é uma bala, é um cartucho": vídeo vertical de 108,4 s, refeito do zero com o método (o tema #6 da linha, antes feito com o kit antigo).
Referência de estilo, ordem e ritmo: o reel original (fora do git, em `casos/cartucho/referencia/orig.mp4`, 720x1280, 30 q/s, 101,7 s). Nenhum pixel nem som dele entra no vídeo.

## Alvo de fidelidade

| Eixo | Alvo |
|---|---|
| Fatos | os mesmos da referência, na mesma ordem: bala x cartucho, 9 mm, estojo de 19 mm, 9x19, pólvora que queima, espoleta, gás e pressão, raiamento, menos de 1 ms, o estojo que veda, ciclo da pistola (ferrolho, destrave, extrator, ejetor, mola recuperadora). Nenhuma cena inventada |
| Tempo | o da narração reaproveitada (`narracao/tempos.json`), com cada efeito sonoro já mixado ligado a uma ação no mesmo instante |
| Câmera | uma curva contínua, sem corte seco, como a referência |
| Estilo | parede de furinhos e piso de lajotas bege; peças chapadas com contorno; cortes com hachura diagonal; latão amarelo, bala cobre, bloco azul-acinzentado, armação verde, gás em bolinhas vermelhas, laranja e amarelas |

## Decisões do caso

- **Unidade: centímetro.** O cartucho tem as medidas reais (estojo 19,15 mm, bala 9,01 mm, total 29,7 mm).
- **Um mundo, um relógio, uma página.** `takes/pecas.js` monta as estações da esquerda para a direita (A cartucho, B tiro, voo, E olhos, C2 estojo que veda, F pistola); `takes/atuacao.js` põe tudo no tempo do vídeo; `takes/cameras.js` tem a curva global; `takes/video.html` desenha o quadro T.
- **`takes/posicoes.js` sem three.js:** a curva da câmera é lida também pelo Node (`nucleo/checar.mjs`), então as posições das estações e a conta do voo da bala ficam num arquivo que não importa o motor 3D.
- **Limite de tranco 170:** o limite padrão (25) foi medido em metros no caso patos; aqui a unidade é cm e as distâncias típicas são de 10 a 30 cm, então a mesma sensação dá um número maior. Medido: aceleração máxima 60,7, abaixo até de metade do limite.
- **Cabo e jato pelo núcleo:** o pavio (que não existe; aparece riscado) é feito por `pontosDeCabo` [armadilha I-23: cabo em arco].
- **Rótulos pelo núcleo:** todos por `desenharRotulos`, fora da faixa da legenda [armadilha I-23: rótulos amontoados].
- **Assuntos declarados** em `takes/assuntos.js`, um por frase [armadilha I-23: assunto fora do quadro / pequeno].
- **Áudio:** voz e efeitos (ElevenLabs) reaproveitados da versão antiga, mesma mixagem (`mix.wav`, fora do git). Nada gerado de novo.

## Ferramentas

- `ferramentas/gerar_narracao.mjs`: `narracao/tempos.json` (frases, palavras, sons) a partir dos arquivos da versão antiga.
- `ferramentas/render.mjs`: vídeo inteiro na placa (h264_nvenc cq 19) e junção do áudio; rodar pela trava (`nucleo/pc/com_trava.ps1`).
- Checagem: `node nucleo/checar.mjs pagina=casos/cartucho/takes/video.html global=1 de=0 ate=107.9 curva=casos/cartucho/takes/cameras.js limite=170`.

## Revisão r1 (uma rodada, pela folha de quadros e pela checagem)

- Um estojo solto ficava em pé no meio da primeira cena: peça sobrando no mundo, tirada.
- Cartucho deitado e bala separada cortados nas bordas (0 a 4 s): câmera mais longe.
- Monte de pólvora pequeno demais na queima (21 a 22 s): câmera desce até ele.
- Bola oval fora do quadro (47 a 49 s): ela agora voa junto da bala.
- Olhos grandes demais e cortados no topo (57 a 61 s): olhos menores e mais baixos.
- Garrafa cortada (70 a 71 s), pistola apertada no recuo (82 a 89 s): câmera mais longe.
- Estojo ejetado caía fora do quadro e embaixo da legenda (90 a 92 s): pulo menor e câmera mais baixa.
- O primeiro render caiu no quadro 300 e pouco (ícone de erro com raio negativo): corrigido no núcleo [armadilha I-24].
- Tela parada em 32% do tempo (referência: 22%): a câmera ganhou um balanço lento e contínuo, proporcional à distância (`cameras.js`, respiro). Medido depois: 22%, maior trecho parado 1,9 s (referência 1,8 s), 0 cortes secos.
- Resultado da checagem final: 540 quadros, nada encontrado; aceleração máxima da câmera 60,7 (limite 170).
