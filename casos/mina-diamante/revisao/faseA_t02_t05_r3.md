# Revisão da fase A dos takes 2 a 5, terceira rodada: galeria_personagens, teste_capacidade_bota e galeria_cenarios

**Resultado: aprovado para ir ao Felipe.** As quatro correções da segunda rodada foram atendidas. Não sobra correção que bloqueie. Ficam duas observações pequenas para o Elementos, que não pedem nova revisão (no fim).

## Como a revisão foi feita

- **Não gerei as páginas de novo nesta rodada.** O modo automático bloqueou de novo o servidor local (`python3 -m http.server 8766`), que `nucleo/quadro.mjs` precisa. Não contornei o bloqueio.
- Revisei as imagens entregues em `docs/`: `galeria_personagens_t02_t05.jpg` (23:12:09), `teste_capacidade_bota.jpg` (23:12:09) e `galeria_cenarios_t02_t05.jpg` (23:12:57). As três foram geradas depois da última alteração do código: `pecas.js` às 23:11:13, `galeria_personagens.js` às 23:11:44, `teste_capacidade_bota.js` às 23:10:48 e `galeria_cenarios.js` às 23:04:57. Também li o código da bota (`botaAlta`, vedação, `dentroDaBota`) e as medidas do teste.
- Quem aprova deve saber disto: **não pude confirmar que as imagens batem com o código** rodando a página. Os recortes são as imagens entregues, ampliadas de 2 a 3 vezes.
- Referência: as grades de `referencia/grades/` (10 quadros por segundo) e os recortes de `referencia/recortes/`. É uma revisão de imagens paradas: não há amostragem no tempo.
- `python nucleo/checar_generico.py`: passou ("nada do caso no método").
- Recortes desta rodada: `revisao/recortes_faseA_r3/`.

## As seis verificações

| # | Verificação | Resultado |
|---|---|---|
| 1 | Está quebrado? | Não. Vista de cima, nas três câmeras novas (t02 em 1,6 s, 45 graus e quase vertical), a boca da bota é um filete escuro rente à calça. Não aparece ponta em V, vão claro nem fresta (`16_boca_de_cima_r3.jpg`). Nada flutua nem some. |
| 2 | Está no nível? (par referência × nosso) | Sim. No pé no caixote, o cano ficou mais alto que largo e o pé sai para a frente em L, como na referência (`18_pe_caixote_ref_x_nosso_r3.jpg`, comparar com `recortes_faseA_r2/12_...`). A bota solta também ficou mais alta que larga, com o aro fino (`19_botas_mesa_r3.jpg`). |
| 3 | Contatos (close) | Teste de capacidade: o diamante passa pelas 61 posições com folga mínima de 0,6 cm até a perna. As folgas até a parede, o aro, a vedação e o pé ficam entre 1,0 e 1,4 cm nos pontos 0,3, 0,6 e 1. Sola no tampo com −0,00 cm, luvas a 4,2 cm das pernas, joelho a 3,8 cm do colete e perna a 0,4 cm da parede do cano. O vão entre a calça e a parede, de até 3,6 cm, fica coberto pela vedação, e o resultado verde depende de a vedação cobrir (`cobre > 0` entra no `OK`). As botas soltas apoiam a sola na mesa. A meia não tem mais chão nem sombra e lê como suspensa (`22_meia_suspensa_r3.jpg`). |
| 4 | Ações | A folha tem 23 quadros: frente, três quartos e costas dos 4 personagens, 5 poses paradas e 6 expressões. Não tem nenhuma ação, objeto em uso nem contato entre personagens [I-16]. A meia só aparece isolada, na galeria de cenários. Os ambientes usam o ladrão da folha, em pose de descanso. |
| 5 | Sistemas | Não se aplica: as galerias não têm sistema em movimento. |
| 6 | Tempo e som | Não se aplica à fase A. |

## Correções da rodada anterior

| # | Correção (Elementos) | Situação |
|---|---|---|
| 1 | Boca da bota vista de cima com a ponta da calça, um vão e frestas claras | **Resolvida.** A calça dentro do cano tem 20 lados (não aparece mais quina em V). Um anel escuro de vedação, logo abaixo do aro, vai da calça até a parede e abre junto com a boca elástica. O teste ganhou a linha "bota fechada, de cima" nas três câmeras pedidas, incluindo a do t02 em 1,6 s, e continua passando (`16_...`, `17_...`). |
| 2 | Bico do pé curto, cano largo e baixo | **Resolvida.** O bico ficou mais comprido (escala 1,24 × 0,56 × 1,25, à frente em z 0,225), e o cano ficou mais alto que largo, nas duas peças (`18_...`, `19_...`). |
| 3 | Braços em T com as luvas cortadas | **Resolvida.** As duas luvas e a pose inteira cabem no quadro 16 (`20_bracos_T_r3.jpg`). |
| 4 | Meia isolada sem apoio | **Resolvida.** Ela está suspensa pela boca, sem chão e sem sombra, que é como aparece na referência (na mão do guarda) (`22_...`). |

## Retorno do Felipe, ponto a ponto

1. **"a parte do pé no caixote está meio bugada"**: **resolvido.** A calça entra justa no cano, a boca não mostra vão nem ponta vista de cima, e o pé tem bico e cano na proporção da referência.
2. **"o diamante está atravessando a perna"**: **resolvido.** Nada atravessa nas 61 posições do teste. A vedação nova entra na conta e não fecha a passagem do diamante.
3. **"o personagem segurando a meia não faz muito sentido estar na folha"**: **resolvido.** A meia está isolada na galeria de cenários, sem mão.
4. **"a folha de personagens deveria ter apenas personagens, poses, expressões e não ações"**: **resolvido.** A folha só tem personagens, poses e expressões.
5. **"trabalho duplicado ou desnecessário"**: **resolvido.** Há um ladrão só, o da folha, usado também nos ambientes. A bota alta é uma peça só (`botaAlta`), usada no personagem, no teste e na bota solta (`botaSolta`).

## Correções

Nenhuma.

## Observações (Elementos, sem nova revisão)

1. **Cabeçalho do teste de capacidade cortado à direita** (`21_cabecalho_cortado.jpg`). A primeira e a última linha passam da largura de 1260 px. Com isso, somem da imagem o "pior em k" da folga até a parede e a frase "coberto pela vedação (borda de dentro X cm por baixo da calça)". O resultado verde já inclui essa conta, então não é defeito da peça. Mas a prova fica incompleta para quem lê a imagem. Quebrar as linhas longas em duas na próxima vez que o teste for gerado.
2. **Par da bota solta em ângulo diferente** (`19_...`). A referência (`t04_botas_mesa.png`) mostra a bota de lado, e a nossa está em três quartos de frente. Por isso, o comprimento do bico só se compara bem no pé no caixote e na vista "lado" do teste, onde está no nível. Se a galeria de cenários for gerada de novo, pôr a bota solta de lado deixaria o par direto. O quadro 15 (pé no caixote) corta o topo do capacete, como a própria referência corta. Não marquei como correção, porque o quadro é um close da bota e a pose lê inteira.

## O que está aprovado

- A folha de personagens inteira: 4 personagens em frente, três quartos e costas, 5 poses e 6 expressões, sem ação [I-16].
- A bota alta (`botaAlta`) com boca elástica e vedação, no personagem, no pé no caixote e solta sobre a mesa.
- O teste de capacidade, como prova de que o diamante entra na bota sem atravessar nada e de que a boca fechada não mostra vão visto de cima.
- As peças isoladas e os quatro ambientes da galeria de cenários, incluindo a meia suspensa e as botas sobre a mesa.
