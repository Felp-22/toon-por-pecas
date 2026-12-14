# Revisão da fase A, lote 2: folha de personagens dos takes 6 a 52, teste de capacidade t06–t52 e galeria de cenários dos takes 6 a 20

**Resultado: não aprovado. Volta ao Elementos com 13 correções.** O desenho das peças está, no geral, no nível da referência. Os personagens novos (ladrão de macacão e de terno, amigo, comprador idoso, comprador de chapéu-coco, guarda com distintivo e pombo) leem certo, e as placas e telas já estão em português. O que segura a aprovação são três coisas. Primeiro, o teste de capacidade dá verde em duas medidas que não mediram nada e aceita contatos que flutuam. Segundo, quatro quadros da folha têm defeito de enquadramento ou de mão. Terceiro, sete dos doze ambientes não têm elementos que a ficha e a referência mostram no quadro.

## Como a revisão foi feita

- **Não gerei as páginas de novo.** Desenhar roda no PC [I-20], e outro Revisor está usando a fila de render ao mesmo tempo. Revisei as imagens entregues em `docs/`: `galeria_personagens_6a52.jpg` (01:24:31), `teste_capacidade_personagens_6a52.jpg` (01:24:31) e `galeria_t06_t20.jpg` (01:25:34).
- **As imagens são mais novas que o código delas:** `galeria_personagens.js` (01:23:49), `pecas_personagens.js` (01:20:57), `teste_capacidade_t06_t52.js` (01:22:55), `pecas_t06_t20.js` e `galeria_t06_t20.js` (01:24:46), `pecas.js` (01:11:20). O `estilo.js` foi salvo depois (01:25:34,8), mas a única mudança desse salvamento é na `t37_PALETA` (`mapaCavaParede`, `cavaPiso`, `cavaParede`), que nenhuma das três entregas usa. O núcleo não mudou desde 13/12, 21:25. Mesmo assim, sem rodar a página, **não confirmei que as imagens batem com o código**.
- Também li o código: `galeria_personagens.js` (lote `?t06`), `teste_capacidade_t06_t52.js`, `galeria_t06_t20.js` e, em `pecas_t06_t20.js`, as marcas de câmera e a posição das peças nos ambientes.
- Para a referência, usei os recortes de `referencia/recortes/` (que a própria galeria põe ao lado) e as fichas t06 a t52. **Esta é uma revisão de imagens paradas, sem amostragem no tempo.** Os recortes desta revisão são as imagens entregues, ampliadas de 1,4 a 2,5 vezes.
- `python nucleo/checar_generico.py`: passou ("nada do caso no método").
- Recortes: `revisao/recortes_faseA_lote2_t06_t20/`.

## As seis verificações

| # | Verificação | Resultado |
|---|---|---|
| 1 | Está quebrado? | **Sim, em 3 pontos.** Na peça "morro oliva e picape", o chão acaba e o céu aparece embaixo da areia (`09_...`). Na tela do raio-X, "PORTÃO 2" encosta na cantoneira e o "2" fica cortado (`08_...`). Na folha, o quadro 26 corta a cabeça e o quadro 27 corta a cabeça na borda direita (`03_...`, `04_...`). |
| 2 | Está no nível? (par referência × nosso) | **Peças, telas e personagens: sim**, com as exceções das correções 5 a 7 e 9. **Ambientes: não em 7 de 12.** Nos ambientes t06, t09, t10, t12, t14, t15 e t19 falta, no quadro, um elemento que a ficha e o recorte mostram (correções 10 a 13). |
| 3 | Contatos (close) | **Não passa.** A medida "coxa × tronco" do agachado e a medida "luva × tronco" do indicador dão 900,0 cm. Esse é o valor inicial (`9`) do código, ou seja, nenhum ponto entrou na conta, e mesmo assim o resultado sai verde. O deitado fica 1,3 cm acima do chão (as costas a 1,7 cm). Os compradores sentados têm a coxa 1,4 cm acima do assento e a sola 0,4 cm dentro do chão. Os pés do pombo ficam 0,4 cm acima do chão (`01_...`, `02_...`). Os outros contatos medidos passam: ladrão e ladrão de terno sentados (sola 0,0 e 0,1 cm, coxa 0,1 cm, mãos a 4,9 cm das coxas), pombo sobre a luva (14,6 cm de largura dos pés contra 19,3 cm da luva) e mão do amigo (13,3 cm do tronco). |
| 4 | Ações | A folha tem 42 quadros: frente, três quartos e costas dos 5 personagens novos, o guarda com distintivo de frente, 3 vistas do pombo, 17 poses paradas e 6 expressões. Nenhum quadro tem objeto em uso nem contato entre personagens [I-16]. A lupa no olho e a gota de suor são figurino e expressão dos takes 45 e 50, não ação. |
| 5 | Sistemas | Não se aplica: as galerias não têm sistema em movimento. As telas do raio-X mostram o estado de 0,6 s e de 3,0 s. |
| 6 | Tempo e som | Não se aplica à fase A. |

## Correções (todas para o Elementos)

### Teste de capacidade (`teste_capacidade_t06_t52.js`)

1. **Duas medidas que não mediram nada saem verdes** (`01_...`). O resultado "macacão agachado: coxa × tronco 900,0 cm" acontece porque `distTronco` devolve 9 quando o ponto está fora da faixa y 0,95 a 1,4 do tronco. No agachado, com o tronco inclinado e a raiz baixada, nenhum ponto da coxa cai nessa faixa, então a folga coxa × colete nunca foi medida. No "indicador em pé", a luva fica acima de 1,5, e o mesmo valor aparece como se fosse uma medida. **Pedido:** medir a distância real (mínimo entre as malhas, ou a faixa do tronco no espaço certo) e fazer o teste **falhar** quando nenhum ponto for medido.
2. **Os critérios aceitam contato que flutua** (`01_...`, `02_...`). No deitado, `ok` só confere `y > -0,012`. Não há limite de cima, e o corpo está 1,3 cm acima do chão, com as costas a 1,7 cm. Nos compradores sentados, a coxa a até 4 cm acima do assento passa (está a 1,4 cm), e a sola entra 0,4 cm no chão. Nos pés do pombo, a tolerância é de ±1,2 cm (estão a 0,4 cm). **Pedido:** contato vale folga de 0 a 0,5 cm, dos dois lados. Com isso, encostar o deitado no chão e baixar 1 cm o assento dos compradores, ou subir os pés deles.

### Folha de personagens (`galeria_personagens.html?t06`)

3. **Quadro 26, macacão agachado: a cabeça sai pelo topo** (`03_...`). Na referência (`pers_macacao_agachado`), a cabeça e o capacete aparecem inteiros. A referência também inclina o tronco para a frente, na direção da caixa, e o nosso está quase vertical. **Pedido:** enquadrar com o personagem inteiro [I-05] e inclinar o tronco como na referência.
4. **Quadro 27, macacão deitado: a cabeça sai pela borda direita, e os braços estão erguidos para o alto** (`04_...`). Na referência (`pers_macacao_deitado`, take 32), os braços estão junto do corpo, com uma luva no peito, e os joelhos estão dobrados com as botas no chão. **Pedido:** enquadrar inteiro e baixar os braços para a posição da referência.
5. **Quadro 30, "guarda acenando": a mão erguida é um punho fechado** (`05_...`). No recorte `pers_guarda_aceno` (take 19), os dedos estão esticados para cima. A ficha t19 diz "dedo indicador levantado (gesto de 'não'; incerto se balança o dedo)". O punho não corresponde a nenhum dos dois. **Pedido:** dedos esticados como no recorte. O rosto da referência nesse quadro é sério, de boca para baixo, e a folha não tem essa expressão do guarda (ver a correção 8).
6. **Quadro 31, "guarda mão estendida, palma para cima": não se lê a palma** (`06_...`). A mão fica encostada no cinto, com os dedos dobrados e a palma de lado. No recorte `pers_guarda_palma` (take 50), a mão está à frente e acima do cinto, aberta para cima, com os dedos esticados. **Pedido:** abrir a mão, virar a palma para cima, afastá-la do cinto e usar uma câmera que mostre a palma.
7. **Comprador de chapéu-coco: o bigode some atrás do nariz** (`07_...`, quadros 13 e 41). As fichas t42 e t43 pedem bigode marrom-escuro, e no recorte (`pers_coco_corpo`, `pers_coco_rosto`) ele aparece abaixo do nariz. No nosso, com `nariz: 1,45`, só sobra um filete. **Pedido:** descer ou aumentar o bigode até ele aparecer inteiro na frente e no close.
8. **Faltam duas expressões do guarda que as fichas marcam:** **sorrindo** (take 15, "ergue o diamante acima da cabeça, sorrindo") e **sério** (take 19, recorte `pers_guarda_aceno`). A folha só tem o guarda neutro, de olhos fechados (lote 1) e falando. **Pedido:** acrescentar as duas na fileira de expressões.

### Galeria de cenários dos takes 6 a 20 (`galeria_t06_t20.html`)

9. **Tela do raio-X: "PORTÃO 2" cruza a cantoneira de cima à direita** (`08_...`), nas duas telas (0,6 s e 3,0 s). Na referência, "GATE 2" fica dentro das cantoneiras, com margem. **Pedido:** recuar o texto ou alinhar à direita antes da cantoneira.
10. **Peça "morro oliva e picape vermelha": o chão acaba na frente da câmera** (`09_...`). Uma faixa de céu aparece embaixo da areia, e o morro e a picape ficam pequenos no fundo. No recorte `t13_deserto`, o morro é grande à esquerda e a picape fica perto, cortada na borda direita. **Pedido:** chão que cubra o campo de visão (ou câmera acima e dentro dele) e enquadramento do recorte.
11. **Ambientes t06, t09 e t10: faltam elementos do posto que a ficha lista e o recorte mostra.**
    - t06 (`10_...`): os postes de fila com corda vermelha, dos dois lados do ladrão. A `filaMina` existe, em x de 1,6 a 2,8, mas fica fora do campo da `camT06`.
    - t09 (`11_...`): ao fundo, a referência mostra a placa CHECKPOINT, a fileira de armários, a placa SORRIA e a coluna do pórtico na borda direita. O nosso mostra a porta MINA, porque os armários estão em x −7,7, fora do quadro. O ladrão também está a 2,8 m atrás das portas (z 7,6, portas em 4,78). Na referência ele está logo atrás do vidro, de corpo inteiro e grande (ficha: capacete a cerca de 23% do topo).
    - t10 (`12_...`): à direita do pórtico, faltam a placa verde SAÍDA e o guarda com o balcão. O pórtico fica à direita do quadro e não sobra espaço para eles.

    **Pedido:** arrumar o ambiente, ou a marca de câmera da galeria, até cada um desses elementos aparecer onde aparece no recorte.
12. **Ambientes t12 e t14: faltam o carrinho de mão e, no t12, os morros; no t14, falta a placa** (`13_...`, `14_...`).
    - t12: o carrinho azul fica fora do quadro, mas a ficha o põe "em primeiro plano no canto inferior esquerdo". A `camT12` olha para +z, e todos os morros, menos um, estão em −z, então o horizonte sai liso.
    - t14: não aparecem a placa ENTRADA PROIBIDA à esquerda nem o carrinho à direita do ladrão. O ladrão sai bem maior que na referência, e a cerca fica de frente, quando devia correr na diagonal.
13. **Ambientes t15 e t19: falta um elemento-chave do quadro.**
    - t15 (`15_...`): o diamante no chão, embaixo à esquerda, a cerca de 75% do topo segundo a ficha. A galeria cria o diamante em (−1,2; 0,05; −4,6), mas ele não aparece.
    - t19 (`16_...`): a cancela listrada vermelha e branca atrás do guarda. As duas cancelas estão em x ±9,5, fora do campo da `camT19`.

## Observações (Elementos, sem nova revisão)

1. **Mão na barriga (t06)** (`18_...`). A ficha diz "mão encostada na barriga, por cima do colete", e o teste só confere que a luva está fora do tronco (3,6 cm). Vale medir também que ela encosta no colete (folga perto de 0). Pela imagem, parece encostar.
2. **Luva de beisebol** (`17_...`). O recorte mostra a luva por trás (um disco com dois pontos de costura). A nossa está de frente, com o bolso e o diamante, e assim lê mais como uma rosca. Pôr a nossa no mesmo ângulo deixaria o par direto.
3. **Poses marcadas nas fichas que não estão na folha:** mãos para cima de susto (t26) e mãos juntas no peito (t44). Elas se fazem com `arms()`, mas não foram mostradas nem testadas.
4. **Ambientes que a galeria não mostra:** t11 (vestiário do take 5, que já foi aprovado) e t13 (plano geral da segunda cerca). O t08 é só tela e está coberto pelas duas telas do raio-X.
5. **Ficha t19 × recorte.** A ficha diz "indicador levantado", e o recorte parece mostrar os dedos juntos, esticados. Vale o Medidor conferir na grade, para a Atuação saber qual gesto fazer.

## O que está aprovado

- Na folha: frente, três quartos e costas do ladrão de macacão, do ladrão de terno, do amigo, do comprador idoso e do comprador de chapéu-coco (este último menos o bigode, ver a correção 7); o guarda com distintivo; as três vistas do pombo; as poses sentado (lado, costas, frente), mão na barriga, indicador em pé, andando de cabeça baixa, terno sentado com lupa, guarda andando, amigo com punho fechado, compradores sentados, pombo de asas para cima e voando; e as expressões triste, susto com gota, lupa com sorriso de canto, amigo sorrindo e guarda falando.
- No teste: ladrão e ladrão de terno sentados, pombo de pé e sobre a luva, e mão do amigo.
- Na galeria: porta MINA, luminária, placa DIAMANTES, balcão e monitor, pórtico e poeira, tela do monitor, portas de vidro, estilingue, carrinho, guarita, cerca com placa, veículo de rastelar e faixa, caminhão de mina, grade aberta e motor, tambor, fumaça, pórtico SAÍDA DE VEÍCULOS, as placas NENHUM VEÍCULO JAMAIS SAI e CAMINHÃO APOSENTADO, os caminhões aposentados (novo e envelhecidos), o contador e os rótulos; e os ambientes t07, t16, t17, t18 e t20.
