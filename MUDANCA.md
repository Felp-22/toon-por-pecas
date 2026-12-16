# Mudança: cinco armadilhas do caso patos viram regra do núcleo [I-23]

Ramo: `pecaporpeca/armadilhas-patos`. O main não foi tocado; o Felipe decide o que entra.

## O que mudou e por quê

A revisão do caso patos (`casos/patos/revisao/revisao_r1.md`) achou cinco defeitos que iam se repetir em todo vídeo. Cada um virou uma peça do núcleo e uma checagem automática:

| Defeito no patos | Peça nova | Checagem |
|---|---|---|
| Aos 40 s a câmera olha o telhado e não a bomba | `nucleo/checagem.js` (assunto de cada frase) | `checar.mjs` avisa "assunto fora do quadro" |
| Rótulos do ciclo amontoados | `nucleo/rotulos.js` (`desenharRotulos`) | avisa rótulos sobrepostos |
| Raposa pequena no canto | tamanho mínimo por assunto (`{min}`) | avisa assunto pequeno |
| Mangueira em arco longo (2 a 4 s) | `nucleo/cabo.js` (`pontosDeCabo`) | avisa cabo em arco |
| Trancos de câmera em ~12 trechos | `nucleo/curva.js` (`curvaSuave`, `medirTrancos`) | avisa aceleração acima do limite |

Também entrou `nucleo/pc/com_trava.ps1` (render um por vez, prioridade baixa, espera o jogo fechar).
Registro: `ARMADILHAS.md` e `INSIGHTS.md` (I-23). Resultado no patos: 0 trancos, 0 rótulos sobrepostos, 0 cabos em arco.

## Antes e depois (sem som, 540x960)

Os mesmos dois trechos, a mangueira (1,3 a 4,3 s) e a bomba (39,6 a 44,3 s):

- Antes: [`mudanca/patos_antes.mp4`](mudanca/patos_antes.mp4), 1,3 MB
- Depois: [`mudanca/patos_depois.mp4`](mudanca/patos_depois.mp4), 1,5 MB

## Como afeta os próximos vídeos

- Todo caso novo monta a câmera por `curvaSuave` e roda `node nucleo/checar.mjs` antes do render. Se a checagem falhar, o vídeo não segue.
- Rótulos, cabos e jatos saem das peças do núcleo, não são feitos à mão em cada caso.
- O render passa sempre pela trava única do PC.
- O caso cartucho (ramo `pecaporpeca/caso-cartucho`) já foi feito assim do início ao fim.
