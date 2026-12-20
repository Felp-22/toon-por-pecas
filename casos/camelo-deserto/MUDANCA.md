# MUDANCA: caso camelo-deserto (branch `como-deus-fez/camelo`)

## O que mudou

Entrou um caso novo, `casos/camelo-deserto/`, o primeiro em 2D. Nada do núcleo (`nucleo/`) nem dos outros casos foi alterado.

O caso traz:

- um motor 2D pequeno (`motor2d.js`): desenho vetorial em Canvas 2D, animado por partes, tudo função pura do tempo;
- as peças do desenho (`pecas/`): cenário de deserto, animal em corte, pé de perto, termômetro, setas e título;
- três planos filmados (`takes/t01.js` a `t03.js`), que formam um trecho de 17,3 s com voz, um efeito de vento e legenda de uma palavra por vez;
- a legenda de uma palavra com destaque (`legenda_palavra.js`);
- a moldura da área segura (`trecho.html?guia`);
- um servidor próprio (`servidor.mjs`) que anota cada arquivo servido e recusa caminho com a palavra `referencia`;
- os scripts de voz e de efeitos da ElevenLabs (`narracao/`, `som/`), que leem a chave de uma variável de ambiente.

## Por quê

O método só tinha casos em 3D. Este vídeo pede desenho 2D chapado com sombreado suave, animado por partes, e a tarefa proíbe Blender. O filmador do núcleo (`nucleo/render.mjs` e `nucleo/quadro.mjs`) serviu sem mudança: a página só precisa expor `window.frame(t)` e `window.READY`.

## Antes e depois

O trecho passou por cinco versões. Entre uma e outra, um revisor que não fez o vídeo assistiu aos quadros sem ver a versão anterior e escreveu um parecer. Isso segue a regra do método: ninguém revisa o próprio trabalho.

| | Antes (versão 1) | Depois (versão 5) |
|---|---|---|
| Arquivo | `docs/trecho_antes.mp4` (540x960, 1,5 MB) | `docs/trecho_depois.mp4` (540x960) |
| Casco vira pé largo | fusão de 0,1 s, fora da palavra | mudança à vista em meio segundo, na palavra "largos": o casco vira a unha |
| Areia quente | mancha que sobe como cortina; faixa estreita no plano aberto | a areia muda de cor no lugar; igual nos dois planos |
| Pé enquanto o chão esquenta | parado | dedos mexem e o pé dá levantadinhas antes de queimar |
| Sola grossa | sem contorno, some na areia | camada escura com contorno e sombra de contato |
| Poeira do pouso | passava na frente do pé e lavava a unha | sai pelos lados, por trás do pé |
| Unha no chão | a linha da areia cortava a base da unha | a unha apoia na areia e fica inteira |
| "Ergue o corpo" | sobe 105 pontos, sem mostrar o problema antes | barriga em brasa perto do chão, depois sobe 193 pontos |
| Termômetro no plano aberto | solto, verde sobre areia laranja | ligado ao lombo por um fio |
| Tempestade | véu fraco | paredão de poeira que entra pela direita e cobre a tela, com rajadas de borda macia |
| Área segura | título alto demais, ponta do pé no limite | tudo medido dentro (ver `REVISAO.md` na pasta do trabalho) |

Quadros lado a lado: `docs/antes_depois.jpg` (em cima a versão 1, embaixo a versão 5).

## Efeito nos próximos vídeos

1. **Vídeo 2D não precisa de núcleo novo.** Basta a página do caso expor `window.frame(t)`. O que este caso criou e pode subir para o núcleo quando um segundo vídeo usar: `motor2d.js`, `legenda_palavra.js`, a moldura `?guia` e o `servidor.mjs` com registro. Ficaram no caso de propósito, porque só foram testados numa história.
2. **Desenhar já dentro da área segura.** Os limites ficam em `estilo.js` e a moldura mostra na hora se algo passou. Não houve ajuste de palco no fim.
3. **Animação presa ao relógio da voz.** Cada gesto usa o instante da palavra (`D(frase, palavra)`). Trocar a voz não desmonta o plano.
4. **Mudança de forma sem fusão.** Uma peça vira outra à vista, com peças opacas. Fusão curta parece defeito.
5. **O ponto do zoom fica do lado em que a peça encosta no limite.** No plano de perto, o zoom com ponto no meio empurrava a ponta do pé para fora da área segura.
6. **Sinal gráfico preso ao que ele mede.** Termômetro solto no canto deixa dúvida; um fio até o corpo resolve.
7. **Poeira e fumaça passam por trás da peça que conta a história.** Na frente, apagam o contorno e a peça parece defeito. E mancha esticada leva o degradê junto (escala no desenho inteiro), senão sobra uma borda reta.

## O que não mudou e por quê

- **Núcleo:** intocado. `python nucleo/checar_generico.py` continua passando.
- **Ritual de insight (`insight I-NN`):** não se aplica ainda. O ritual começa com um feedback do dono do canal, e este trecho ainda não recebeu nenhum.
- **60 quadros por segundo e um render por vez** (regras do método para o 3D): aqui são 30 quadros por segundo, como a referência, e o render usa as vagas da máquina, por ordem da tarefa.

## O que não vai para o repositório

Vídeo de referência, áudio (voz e efeitos), a pasta `saida/`, chave e dado pessoal. Os dois clipes de `docs/` são pequenos (menos de 10 MB somados).
