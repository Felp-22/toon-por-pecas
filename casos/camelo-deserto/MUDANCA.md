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

## Vídeo inteiro (22/12)

O que mudou depois do trecho aprovado:

1. **Voz nova, natural.** A narração foi gravada de novo numa geração só (37 frases, 1.323 letras, 90,08 s), sem acelerar, sem cortar e sem pausa posta. `narracao/montar_voz.py` agora só converte o som e tira o tempo de cada palavra dos tempos por letra do serviço. A voz antiga (acelerada) saiu de uso; `narracao/palavras_v1.json` guarda os tempos dela.
2. **Frase 37** ("Segue o perfil pra não perder o próximo."), fecho novo pedido pelo Orquestrador. O resto do roteiro segue 1 para 1.
3. **Cortes calculados em cima da voz.** `fazer_planos.py` lê `narracao/palavras.json` e grava `fichas/planos.json`: cada plano começa junto da primeira palavra da sua primeira frase. Ninguém escreve segundo à mão.
4. **Página do vídeo inteiro** (`video.html`, `video.js`): junta os 17 planos, o título, a legenda de uma palavra e o laço do fim. Contrato novo do plano: `tNN(ctx, t, D, F)`, em que `D(frase, palavra)` devolve o instante da palavra e `F` o começo e o fim do plano. Se um plano falta ou quebra, a página põe o anterior parado e avisa.
5. **Planos antigos no relógio novo.** Os planos 1 a 3 foram desenhados no relógio da voz antiga. Em vez de reescrever cada número, `video.js` leva o tempo da voz nova ao tempo antigo palavra por palavra (início e fim de cada palavra são pontos de amarração). Cada gesto continua preso à mesma palavra.
6. **Planos 4 a 17** (um arquivo por plano em `takes/`) e peças novas: `pecas/cabeca.js` (cabeça de perto, narina que fecha, terceira pálpebra), `pecas/extras.js` (medidor de água e de comida, X, gota, noite, tinta por cima de um desenho), `pecas/corpo.js` (capa de gordura, corcova, pele: o camelo pronto). O bicho ganhou a opção `magro` e devolve as medidas do corpo e da cabeça (`o.saida`) para outras peças se prenderem nele.
7. **Mixagem do vídeo inteiro** (`montar_video.py`): os instantes dos dois ventos saem das palavras da voz ("tempestade" e "camelo").

Por quê: a regra nova pede narração primeiro, natural, e todo gesto preso à palavra. Com o tempo saindo só das palavras, trocar a voz não quebra nenhum plano: os desenhistas começaram com uma voz provisória e a voz de verdade entrou no meio do trabalho sem mexer no código.

Efeito nos próximos vídeos (candidatos a subir para o núcleo quando um segundo vídeo usar): o contrato `tNN(ctx, t, D, F)`; `fazer_planos.py`; o plano substituto quando um arquivo falta; a tinta por cima de um desenho (`tingido`), que serve para "morreu", "esquentou", "ganhou pele"; os medidores.

Como o trabalho foi dividido: três desenhistas em paralelo (modelo fable), cada um com arquivos próprios (planos 4 a 6; 7, 8 e 12; 9 a 11 e acabamento de 13 a 15), mais o produtor (página, voz, peças comuns, planos 13 a 17).

Revisão da prévia (22/12): um revisor independente viu a prévia 540x960 e apontou 8 itens; 7 foram corrigidos no mesmo dia (narina sem tempo de tela, camelo apagado, "dias" que pareciam piscada, poça fora da área segura, sol acima do limite do topo, corcova num pulo, peça solta no nariz). O que ficou: os planos 1 e 3 (já aprovados no trecho) mostram o bicho em tamanhos diferentes. Lição para os próximos vídeos: quando a solução cai na última palavra da frase, o corte seguinte espera um pouco (`ATRASO` em `fazer_planos.py`), porque a voz natural não dá pausa entre as frases.

## O que não mudou e por quê

- **Núcleo:** intocado. `python nucleo/checar_generico.py` continua passando.
- **Ritual de insight (`insight I-NN`):** não se aplica ainda. O ritual começa com um feedback do dono do canal, e este trecho ainda não recebeu nenhum.
- **60 quadros por segundo e um render por vez** (regras do método para o 3D): aqui são 30 quadros por segundo, como a referência, e o render usa as vagas da máquina, por ordem da tarefa.

## O que não vai para o repositório

Vídeo de referência, áudio (voz e efeitos), a pasta `saida/`, chave e dado pessoal. Os dois clipes de `docs/` são pequenos (menos de 10 MB somados).
