# Revisão da fase A dos takes 2 a 5, segunda rodada: galeria_personagens, teste_capacidade_bota e galeria_cenarios

**Resultado: não aprovado.** Restam correções para Elementos, todas na bota alta e em detalhes pequenos. A folha de personagens continua só com personagens, poses e expressões. Os ambientes agora usam o ladrão da folha. O guarda, a bainha do descalço, a meia e as botas soltas foram resolvidos. O "pé no caixote" melhorou muito, mas a boca da bota ainda mostra um defeito quando vista de cima, e esse é o ângulo do take 2 em 1,6 s.

## Como a revisão foi feita

- **Não gerei as páginas de novo nesta rodada.** O modo automático bloqueou duas vezes o servidor local mais o Chrome (`nucleo/quadro.mjs`). Revisei as imagens entregues em `docs/`: `galeria_personagens_t02_t05.jpg` (22:58), `teste_capacidade_bota.jpg` (22:58) e `galeria_cenarios_t02_t05.jpg` (22:59). Elas foram geradas depois da última alteração em `pecas.js`, `pecas_personagens.js`, `pecas_cenarios.js` e nas galerias (todos às 22:58). Também li o código.
- Quem aprova deve saber disto: **não pude confirmar que as imagens batem com o código** nem ver os closes em escala 2,4. Os recortes são as imagens entregues, ampliadas de 3 a 4 vezes a partir de quadros de 300 x 450 px.
- Referência: as grades de `referencia/grades/` (10 quadros por segundo) e os recortes de `referencia/recortes/`.
- Os recortes desta rodada estão em `revisao/recortes_faseA_r2/`. Os da rodada anterior estão em `revisao/recortes_faseA/`.

## As seis verificações

| # | Verificação | Resultado |
|---|---|---|
| 1 | Está quebrado? | Sim, num ponto: vista de cima, a boca da bota mostra a ponta facetada da calça, um vão em volta dela e duas frestas claras (correção 1). Fora isso, nada quebrado. |
| 2 | Está no nível? (par referência × nosso) | Cano e calça agora com larguras parecidas com as da referência (cano ≈ 1,2 a 1,3 vez a calça, contra ≈ 1,25 na referência), e o pé tem bico. O bico ainda é curto, e o cano continua mais largo e mais baixo que o da referência na bota solta e no pé no caixote (correção 2). O resto está no nível. |
| 3 | Contatos (close) | Pé no caixote: sola no tampo com folga de −0,00 cm, luvas a 4,2 cm das pernas, joelho a 3,8 cm do colete, calça a 0,2 cm da parede do cano. Diamante: folgas positivas nas 61 posições (mínimo de 0,6 cm até a perna e 0,4 cm até a parede, o aro ou o pé). Nada atravessa. A meia isolada não toca o chão (correção 4). |
| 4 | Ações | A folha não tem nenhuma ação, objeto em uso ou contato entre personagens [I-16]. Os ambientes não têm mais o gesto da mão no rosto. |
| 5 | Sistemas | Não se aplica: as galerias não têm sistema em movimento. |
| 6 | Tempo e som | Não se aplica à fase A. |

## Correções da rodada anterior

| # | Correção | Situação |
|---|---|---|
| 1 | Bota em forma de balde, sem pé à frente | **Em parte.** O cano ficou mais estreito e mais justo na calça, e o pé ganhou um bico em L (`botaAlta`: corpo do pé com escala 1,3 × 0,63 × 1,9). O bico ainda é curto, e o cano mais largo e baixo que na referência. Ver a correção 2 abaixo. |
| 2 | Perna afinada aparecendo por fora da bota | **Em parte.** O afinamento agora começa 2 cm abaixo da boca (`pernaD0 0,02`), e de lado e de frente não se vê mais o palito. Mas a calça dentro do cano chega a 0,032 de raio, mais fina que os 0,04 de antes, e vista de cima a ponta em V e o vão aparecem. Ver a correção 1 abaixo. |
| 3 | Calça saindo pela borda de trás do cano, na pose de passo | **Resolvida.** A calça entra pelo meio da boca nas duas botas (quadro 14). |
| 4 | Descalço sem bainha | **Resolvida.** Tem bainha grossa e arredondada acima do pé (quadro 17). |
| 5 | Calombos nos ombros do guarda | **Resolvida.** A linha do ombro ficou lisa (quadros 4, 5 e 22). |
| 6 | Ladrão provisório nos ambientes | **Resolvida.** t02, t04 (descalço) e t05 usam `P.ladrao()`, o mesmo da folha, em pose de descanso. |
| 7 | Meia e botas soltas fora das galerias | **Resolvida.** As duas estão isoladas, cada uma com o recorte da referência, e as botas estão em cima da mesa. Restam detalhes, nas correções 2 e 4 abaixo. |
| 8 | Bancos com o recorte errado | **Resolvida, até onde a referência permite.** O novo `t05_bancos.png` (22:43) mostra os dois bancos entre os braços e o tronco do ladrão. Na grade do t05 eles quase não aparecem em outro instante. A ficha t05 já cita o banco claro (0,03 s) e o banco de madeira com faixa vermelha (0,58 s). |
| 9 | Escala dos cones no t02, só depois da 6 | **Conferida, sem correção.** Com o ladrão certo, o cone fica com cerca de 0,3 da altura do personagem, na altura do joelho, como na ficha e na grade. |
| — | Pergunta sobre os textos traduzidos | **Respondida no `CASO.md`** ("Textos de cena em português", com o enquadramento seguindo a referência). Não é mais pendência. O corte da placa no t04 é de enquadramento, e enquadramento é da Câmera na fase B. |

## Retorno do Felipe, ponto a ponto

1. **"a parte do pé no caixote está meio bugada"**: **melhorou, mas ainda não está resolvido.**
   - Na pose, a calça entra justa na boca, a perna não afina por fora e o pé tem bico (`12_pe_caixote_ref_x_nosso.jpg`).
   - Vista de cima, a boca ainda mostra a ponta da calça e frestas (correção 1). O bico e o cano ainda não estão no nível da referência (correção 2).
2. **"o diamante está atravessando a perna"**: **resolvido.** Nada atravessa nas 61 posições do teste, e a boca agora abre de forma elástica para o diamante passar. O preço foi a calça fina dentro do cano, que leva à correção 1.
3. **"o personagem segurando a meia não faz muito sentido estar na folha"**: **resolvido.** A meia está isolada na galeria de cenários, sem mão.
4. **"a folha de personagens deveria ter apenas personagens, poses, expressões e não ações"**: **resolvido.** São 23 quadros: frente, três quartos e costas dos 4 personagens, 5 poses paradas e 6 expressões.
5. **"trabalho duplicado ou desnecessário"**: **resolvido.** Os ambientes usam o ladrão da folha, e não há mais um personagem provisório paralelo.

## Correções

Todas são do papel **Elementos**.

1. **A boca da bota, vista de cima, mostra a ponta da calça, um vão e frestas claras.** Aparece em `teste_capacidade_bota.jpg` (bota fechada, opaca, vista de cima) e vale para o take 2 em 1,6 s, quando a câmera fica na altura do joelho, perto da boca, olhando um pouco para baixo. Recorte: `11_boca_vista_de_cima_ref_x_nosso.jpg`.
   - A calça termina numa ponta facetada em V dentro da boca.
   - Há um vão de até 5,4 cm entre a calça e a parede, com a boca fechada.
   - Aparecem duas frestas de cor clara dos lados da ponta. Parecem ser o pé, ou o caixote, visto através do cano.
   - Na referência, nesse instante, a boca é só um filete escuro rente à calça, sem vão.
   - O que tem que acontecer: em repouso, a boca encosta na calça sem fresta e sem a ponta à mostra, em qualquer câmera que olhe de cima. O teste de capacidade tem que continuar passando com a boca elástica. Depois, gerar de novo o teste e acrescentar ao teste uma vista de cima na altura e no ângulo da câmera do t02 em 1,6 s.
2. **O bico do pé ainda é curto, e o cano é largo e baixo.** Aparece na bota solta da galeria de cenários (`13_botas_mesa_bico_curto.jpg`) e no pé no caixote (`12_...`) e vale para os takes 2 e 4.
   - Na referência, o pé sai bem para a frente do cano, quase a largura do cano.
   - O nosso bico sai só uma fração disso. O cano da bota solta fica tão largo quanto alto, com aro grosso, e o da referência é mais alto que largo.
   - Corrigir junto com a 1, comparando com `t04_botas_mesa.png` e com o recorte de pé no caixote.
3. **Braços em T com as luvas cortadas pela borda.** Aparece na folha no quadro 16 (`14_bracos_T_luvas_cortadas.jpg`). As duas luvas saem do quadro, e a pose tem que aparecer inteira [I-05]. Abrir o enquadramento desse quadro.
4. **Meia isolada sem apoio.** Aparece na galeria de cenários, em "meia branca" (`15_meia_sem_apoio.jpg`). A ponta fica uns 2 cm acima do chão, com a sombra solta. Ou apoiar a meia no chão, ou tirar o chão e a sombra para ela ler como suspensa. É pequeno, mas é contato [I-07].

## O que está aprovado como está

- A folha de personagens, na regra: só personagens, poses e expressões, sem ação [I-16].
- O ladrão de frente, de três quartos e de costas (só falta a bota, nas correções 1 e 2), na pose de passo e descalço com bainha.
- O guarda de frente, de três quartos e de costas, com o ombro liso, e as expressões neutro e olhos fechados.
- Os trabalhadores de camisa marrom e de capacete branco.
- As expressões do ladrão.
- As peças isoladas e os quatro ambientes com o ladrão da folha, incluindo os bancos, com o recorte disponível, e as botas sobre a mesa. As ressalvas são só a forma da bota (correção 2) e a meia (correção 4).
- O teste de capacidade, como prova de que o diamante não atravessa nada. Ele tem que ser gerado de novo depois da correção 1.
