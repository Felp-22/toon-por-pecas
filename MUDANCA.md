# Caso monte-kappa (22/12/2026)
- **O que mudou:** só a pasta nova `casos/monte-kappa`. Nada do núcleo nem dos outros casos foi alterado.
- **Por quê:** segundo vídeo da linha "Build a X". Pede personagem que muda de corpo (cabeça vira tigela, dedos esticam, nasce bico), e a casca por grade do besouro não servia.
- **Peça nova que pode servir a outros casos:** `forma()` e `Boneco` em `util.js`.
```js
// antes (besouro): cada parte é uma grade, com emenda aparente
new Malha([{ nu, nv }])
// depois (kappa): uma pele só, tirada de uma fórmula, presa a um esqueleto
const geo = forma(fCorpo, min, max, celula, cor), corpo = new Boneco(geo, ossos, pecas, material);
```

# MUDANCA · monte-o-bicho/refeito-besouro

O main não foi alterado. O núcleo também não: tudo está em `casos/monte-besouro/`, mais uma fonte em `package.json`.

| O que mudou | Por quê | Efeito nos próximos vídeos |
|---|---|---|
| Caso novo, do zero (nada do leopardo) | a versão antiga foi reprovada inteira | base para outros bichos de casca lisa |
| `palco.js`: cada quadro é a média de 28 desenhos com tempo, lente e luz deslocados | o estilo da referência depende de desfoque de movimento, foco e sombra macia | candidato ao núcleo quando servir a uma segunda história [I-15] |
| Casca por fórmula: as duas metades usam a mesma curva de emenda | assim os dentes encaixam sem atravessar, por construção | serve para qualquer peça que se fecha com outra |
| Pneu manda na altura do bicho (altura livre debaixo da roda) | o esmagamento não atravessa | regra de contato reaproveitável |
| Cena sem memória: `quadro(t)` só depende do tempo | a rebobinada sai de graça e dá para renderizar em pedaços | render em paralelo |
| Marcos lidos das palavras gravadas | o som manda no tempo | trocar a narração reajusta a cena |
| Nunito 900 em `package.json` | mesma família de letra da referência | só para este caso |

## Vídeo completo (22/12/2026)

| O que mudou | Por quê | Efeito nos próximos vídeos |
|---|---|---|
| `cena.js` virou uma lista de atos: cada ato preenche um estado e um lugar só aplica tudo | 74 s não cabem numa função só; dá para mexer num ato sem quebrar os outros | acrescentar uma cena é escrever um ato e uma linha de câmera |
| Troca de cena cai sempre entre dois quadros, dentro de um chicote de câmera | antes, um quadro podia misturar duas cenas | regra reaproveitável |
| Pássaro refeito com cerca de mil penas de verdade, pescoço curto, asas abertas para voar | ponto fraco da prévia | `pena()` serve para qualquer ave |
| Copas feitas de tufos juntos | pareciam discos | serve para qualquer mata |
| Lagarto novo, com andar de pés presos ao chão e caminho somado em passinhos | personagem do roteiro | base para outros répteis |
| Casca com calombos, grão de couro, rachaduras e encaixe que cede | trechos novos do roteiro | parâmetros de 0 a 1, animáveis |
| Roda sobe em cima do bicho pela altura do dorso | nada atravessa nada | vale para qualquer coisa que passa por cima de outra |
| Sombra da mata na pista: uma mancha só, com borda de copa e furos de sol, atrás dos bichos | a luz estava chapada; manchas pequenas pareciam óleo | serve para qualquer estrada ou chão perto de mata |
| Besouro virado: a barriga cresce além da borda e a casca achata um pouco | de barriga para cima parecia uma tigela | vale para qualquer bicho de casca |
| Pouso com freada das asas e pernas que cedem | o pouso era brusco | |

Antes: `const alturaQ = tau < T.pousa ? 33 * (1 - Math.pow(tau / T.pousa, 1.7)) : 0;` (batia no chão na velocidade máxima)
Depois: `const queda = (t) => t < QM ? herm(33, -26, 4.6, -30, QM, t) : ...` (freia nos últimos 0,5 s)

## Plano único, igual ao original (22/12/2026, tarde)

| O que mudou | Por quê | Efeito nos próximos vídeos |
|---|---|---|
| O vídeo virou um plano só: um caminho contínuo do bicho, sem troca de cena | medido na referência: nenhum corte em 60 s; o nosso tinha 17 trocas | vale para todo vídeo desta série |
| A câmera não é mais posta à mão: `camera.json` diz posição, tamanho e ângulo, e a cena calcula a distância | é o jeito de copiar o enquadramento medido, quadro a quadro | medir a referência, gerar o arquivo e pronto |
| O bicho sobe no carvalho por um quarto de círculo na raiz | sem corte entre chão e tronco | serve para subir em qualquer parede |
| Casca engrossa como uma tampa só, com lâminas | era uma pilha de cascas soltas | |
| Saíram o segundo besouro, as bolotas, o ovo e a vista aérea | não existem na referência | |
| Copas lisas, pinheiros, troncos grossos na beirada, cores medidas na referência | cenário diferente | mata reaproveitável |

Antes: `const CAM = [K(0, 24, -22, 8.4, ...), ...]` por ato, com chicote para esconder o corte.
Depois: `const [x, y, larg, alt, giro, inclinação] = alvoCam(t)` e a distância sai da conta.

## Versão final (22/12/2026, 17:22)

| O que mudou | Por quê | Efeito nos próximos vídeos |
|---|---|---|
| Base é a versão 5, aprovada; a rodada seguinte foi descartada | aprovação do cliente encerra a busca por nota | congelar a versão aprovada antes de mexer |
| Descida do carvalho segue a mesma curva da subida, com o corpo virado para baixo | ele flutuava 0,2 s | descer é a subida ao contrário |
| O pneu do final fica 0,95 atrás do bicho | o bicho sumia na cena mais importante | quem é o assunto fica na frente do que pesa |
| Vídeo inteiro conferido em miniatura antes de renderizar | uma versão saiu com meio segundo de tela preta | vale para todo render |

