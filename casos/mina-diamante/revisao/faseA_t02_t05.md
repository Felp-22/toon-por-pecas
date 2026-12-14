# Revisão da fase A dos takes 2 a 5: galeria_personagens, teste_capacidade_bota e galeria_cenarios

**Resultado: não aprovado.** Tem correções para Elementos (lista abaixo). A folha de personagens já está sem ações. O que continua quebrado é a bota alta, e é ela que deixa o "pé no caixote" com cara de bugado.

## Como a revisão foi feita

- Entregas da fase A não têm tempo. Por isso, em vez das amostras por segundo de um take, gerei de novo, nesta revisão, cada página com `nucleo/quadro.mjs` (container, SwiftShader, `t=0`):
  - `galeria_personagens.html?close15.14.16x2.4` e `?close13.17.5x2.4`, que são closes em escala 2,4 (720 x 1080 px por quadro);
  - `teste_capacidade_bota.html` (console: `CAPACIDADE OK`, com os mesmos números da imagem entregue);
  - `galeria_cenarios.html`. A imagem de `docs/` (22:04) é mais antiga que as peças de personagem atuais e difere dela na faixa dos ambientes, então o que vale nesta revisão é o render novo.
- A folha inteira entregue (`docs/galeria_personagens_t02_t05.jpg`) foi conferida contra a lista `items` de `galeria_personagens.js`. As duas batem.
- Recortes em tamanho cheio estão em `revisao/recortes_faseA/`.

## As seis verificações

| # | Verificação | Resultado |
|---|---|---|
| 1 | Está quebrado? | Sim. A perna afina até virar um palito e isso aparece acima da boca da bota. A bota parece um balde aberto. Nos ambientes entrou um ladrão provisório errado (correções 1 a 3 e 6). |
| 2 | Está no nível? (par referência × nosso) | Bota fora do nível em todas as poses com bota. Os rostos, as expressões, os outros personagens e os objetos isolados estão no nível ou perto dele (correções 4, 5 e 7 a 9). |
| 3 | Contatos (close) | Pé no caixote: sola no tampo com folga de 0,00 cm, luvas a 5,3 cm das pernas, joelho a 4,7 cm do colete. Nada atravessa. Diamante dentro do cano: folga mínima de 0,6 cm até a perna e 0,2 cm até a parede ou o pé, nas 61 posições. Nada atravessa, mas a folga só existe porque a perna é afinada (correção 2). |
| 4 | Ações | Na folha não há ação nenhuma: nada de objeto em uso e nenhum contato entre personagens, como pede o I-16. Nos ambientes da galeria de cenários entrou um gesto que não é pose da folha (correção 6). |
| 5 | Sistemas | Não se aplica: as galerias não têm sistema em movimento. |
| 6 | Tempo e som | Não se aplica à fase A. |

## Retorno do Felipe, ponto a ponto

1. **"a parte do pé no caixote está meio bugada"**: **ainda não está resolvido.** Os números da pose melhoraram: a coxa ficou mais longa, o joelho saiu de dentro do colete e as luvas já não encostam nas pernas. Visualmente, porém, a bota continua errada: o cano é largo e reto como um balde, não tem bico de pé para a frente, e a calça afina até virar um palito na boca do cano. Ver as correções 1 e 2.
2. **"o diamante está atravessando a perna"**: **resolvido nos números, com um efeito colateral.** O teste de capacidade mostra que nada atravessa. Só que, para isso, a calça foi afinada de 0,112 para 0,04 de raio dentro do cano, e a transição começa 6 cm acima da boca. Por isso o afinamento aparece por fora (correção 2).
3. **"o personagem segurando a meia não faz muito sentido estar na folha"**: **resolvido.** A folha não tem mais meia, diamante, mão no ombro nem nenhuma outra ação. Mas a meia e as botas soltas, que são objetos novos das fichas, agora não aparecem em galeria nenhuma (correção 7).
4. **"a folha de personagens deveria ter apenas personagens, poses, expressões e não ações"**: **resolvido.** A folha tem 23 quadros: frente, três quartos e costas dos 4 personagens, 5 poses paradas e 6 expressões.
5. **"trabalho duplicado ou desnecessário"**: **resta um ponto.** Os 4 ambientes da galeria de cenários usam um ladrão provisório (o `worker2` do take 1), não o ladrão da folha (correção 6).

## Correções

Todas são do papel **Elementos**. A referência de cada uma está na pasta `revisao/recortes_faseA/`.

1. **Bota alta em forma de balde, sem pé à frente.** Aparece na folha nos quadros 1 a 3 e 13 a 16 e vale para os takes 2 e 3.
   - Na referência, o cano é só um pouco mais largo que a calça e há um bico de pé arredondado saindo para a frente (forma de L). Ver o par em `09_mesa_sem_botas.jpg`, à esquerda, e `01_pe_caixote_ref_x_nosso.jpg`.
   - O nosso cano é um cilindro largo e quase reto, que de frente fica do tamanho do pé. O pé fica escondido por baixo dele e só a sola aparece (`04_em_pe_botas_ref_x_nosso.jpg`, `01_pe_caixote_ref_x_nosso.jpg`).
   - De cima, ou na altura do joelho, a boca aberta mostra um anel escuro largo em volta de uma perna fina (`02_bracos_T_bocas_das_botas.jpg`). A câmera do take 2 em 1,6 s é justamente um close na boca do cano olhando um pouco para baixo.
2. **A perna afinada aparece por fora da bota.** Aparece na folha nos quadros 13 a 16 e no teste de capacidade.
   - O afinamento (`afinar` em `pecas.js`) começa 6 cm acima da boca do cano. Por isso a calça vira uma ponta em "V" na boca (`03_passo_botas.jpg`, bota da direita) e um palito visível dentro do cano (`02_...`, `01_...`, e a vista de frente em `08_capacidade_perna_afinada.jpg`).
   - Toda a transição tem que ficar escondida pelo cano em qualquer ângulo de câmera dos takes, e a boca não pode mostrar o vão. O teste de capacidade tem que continuar passando, com o diamante, a perna e a parede dentro de folgas positivas, e a bota também tem que passar no par com a referência (correção 1).
   - Depois de corrigir, gerar de novo o teste de capacidade e os closes dos quadros 13 a 16.
3. **Pose de passo: a calça sai pela borda de trás do cano.** Aparece na folha no quadro 14 e vale para o take 2 (de 2,3 a 3,0 s). O cano em gota fica à frente da perna, e de costas a calça parece entrar pela borda, não pelo meio da boca (`03_passo_botas.jpg`). Essa correção sai junto com a 1.
4. **Descalço sem bainha.** Aparece na folha no quadro 17 e vale para o take 4. Na referência, a calça termina numa bainha grossa e arredondada logo acima do pé. A nossa termina num corte reto e facetado (`05_descalco_bainha_ref_x_nosso.jpg`). É um detalhe pequeno, mas o take 4 abre num close dos pés em 0,0 s.
5. **Guarda: calombos nos ombros.** Aparece na folha nos quadros 4, 5 e 22 e vale para os takes 3 e 4. As esferas dos ombros (sem contorno) saltam por cima da linha do ombro e formam dois calombos. Na referência o ombro é liso (`06_guarda_ombros.jpg`).
6. **Ambientes com o ladrão provisório.** Está em `galeria_cenarios.js`, `comPessoa` sem `tipo`, e vale para os takes 2, 4 e 5.
   - Nos ambientes t02, t04 e t05 o ladrão é `A.worker2({ diamond: false })`. Essa é a versão do take 1: pernas curtas, sem `pernaExtra`, bota baixa e a mão erguida até o rosto, vazia (`07_ambientes_ladrao_provisorio.jpg`).
   - A escala dos ambientes fica conferida com proporções erradas, e o gesto da mão no rosto não é pose da folha.
   - O certo é usar o ladrão da folha, com `botaAlta`, `pernaExtra 0,4` e pose de descanso, e no t04 descalço, como na ficha.
7. **Objetos novos fora das galerias.** Valem para o take 4.
   - A **meia branca** e as **botas soltas** constam como `novo` na ficha t04 e saíram da folha junto com as ações, com razão. Mas elas não estão isoladas na galeria de cenários.
   - O quadro "mesa: lugar das botas" mostra só um anel vermelho sobre a mesa, e a referência ao lado tem a bota em cima (`09_mesa_sem_botas.jpg`).
   - Correção: pôr a meia (isolada, de pé ou pendurada, sem mão) e as botas soltas sobre a mesa na galeria de cenários, cada uma com o recorte da referência ao lado [I-05, I-06].
8. **Bancos com o recorte de referência errado.** Vale para o take 5.
   - O recorte `t05_bancos.png` mostra a mão do ladrão com o diamante, não o banco (`10_bancos_recorte_errado.jpg`). Sem o par, não dá para conferir o nível.
   - A ficha t05 também fala de um banco de madeira, e a galeria mostra dois ("claro e de madeira").
   - Correção: trocar o recorte por um que mostre o banco e, se o banco claro existe na referência, citar o instante. Se o recorte for do Medidor, o orquestrador decide o dono.
9. **Escala dos objetos nos ambientes: só depois da correção 6.** Os cones do t02 parecem maiores que na referência, comparados com o ladrão. Como o ladrão desse quadro é o provisório, só dá para julgar de novo depois da correção 6. Não é correção por enquanto.

## Pergunta para o orquestrador (não inventei a resposta)

- **Textos das placas traduzidos.** A galeria trocou SAMPLES por AMOSTRAS, SECURITY CHECKPOINT por POSTO DE SEGURANÇA, BODY SEARCH por REVISTA e SMILE! YOU'RE ON CAMERA por SORRIA! VOCÊ ESTÁ SENDO FILMADO.
  - As fichas e o alvo de fidelidade ("mesmos elementos") não dizem se os textos do cenário são traduzidos. O `CASO.md` só fala do texto da narração.
  - "POSTO DE SEGURANÇA" fica cortado no t03 e no t04 de um jeito diferente da referência (`07_...`).
  - Isso precisa de uma decisão registrada no `CASO.md` antes da aprovação. Não marquei como correção.

## O que está aprovado como está

- A folha de personagens, na regra: só personagens, poses paradas e expressões, sem ação [I-16].
- O teste de capacidade como prova de geometria: as folgas são positivas no caminho inteiro e o relatório do teste é honesto. Ele tem que ser gerado de novo depois das correções 1 e 2.
- Os trabalhadores de camisa marrom e de capacete branco (frente, três quartos e costas).
- As expressões do ladrão (neutro, sorriso, sorriso de canto, boca aberta) e as do guarda (neutro, olhos fechados).
- As peças isoladas: nuvem, cone, prédio, caixote, placas, mesa, bandeja, postes de fila, piso e parede, rótulo, linhas de mau cheiro, armários. A única ressalva é a pergunta das traduções.
