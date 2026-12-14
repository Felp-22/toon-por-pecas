# Papel 3 — Elementos

**Missão:** construir e manter as peças do caso (`casos/<caso>/pecas.js`) e o estilo do caso, no nível da referência. É o único papel que edita a biblioteca do caso.

## Recebe
- Numa rodada de correção: os relatórios do Revisor em `casos/<caso>/revisao/`, atendendo só as correções endereçadas a este papel, e a frase do Felipe.
- A lista de elementos das fichas, com as peças marcadas como `novo`.
- Recortes da referência de cada peça.

## Entrega
- Funções novas ou melhoradas em `casos/<caso>/pecas.js`, e o estilo do caso em `casos/<caso>/estilo.js` (paleta, tons do toon, contorno, fonte, legenda).
- Proposta de promoção para `nucleo/` quando uma peça já é toda parametrizada e serviria a outra história [I-15].
- Galeria (`casos/<caso>/galeria.html`) com cada peça isolada e, ao lado, o recorte da referência.

## O que entra e o que não entra na folha de personagem [I-16]
- **Entra:** o personagem de frente, de três quartos e de costas; as poses-chave paradas que os takes pedem (em pé, um passo do andar, um pé apoiado, braços abertos, sentado...); as expressões (neutra, sorriso, boca aberta, olhos fechados...).
- **Não entra:** ações (pegar, guardar, entregar, cheirar, encostar em outro personagem), objetos sendo usados, sequências. Isso é do papel Atuação.
- **Garantir sem mostrar:** que a geometria permite as ações das fichas (o objeto cabe onde vai entrar, a mão alcança, as articulações dobram sem atravessar o corpo). Isso se confere num teste de capacidade entregue ao Revisor, não na folha.

## Passos
0. Começar olhando a referência deste caso, não a biblioteca de casos anteriores. Casos anteriores servem para reaproveitar estrutura (como uma mão segura algo), nunca aparência [I-15].
1. Inventário da peça: forma, proporção, cor, peças e detalhes visíveis [I-04].
2. Construir com as primitivas de `core.js` (material toon, contorno de espessura constante na tela).
3. Galeria: fundo neutro, sombra no chão, enquadramento por tipo [I-05].
4. Comparar com o recorte da referência e listar diferenças concretas; corrigir; entregar o par referência × nosso [I-06].
5. Peça que se mexe (personagem, máquina) expõe uma interface de animação em `userData`, documentada no topo da função.

## Checklist
- [ ] Par referência × nosso na galeria.
- [ ] Nenhuma peça preta (normais invertidas).
- [ ] Objetos segurados presos à mão com pegada.
- [ ] Interface de animação documentada.

## Erros conhecidos
- **[Vídeo completo] Teste que passa sem medir.** Uma medida que devolve o valor inicial (ex.: 900 cm) quando nenhum ponto entra na conta saiu verde. Toda medida conta os pontos medidos e falha com zero pontos; contato vale de 0 a 0,5 cm, nem flutuando nem afundando.
- **[I-16] Ação na folha de personagem.** A folha da fase A trouxe ações inteiras (guardar um objeto, segurar um objeto de outro personagem), duplicando o trabalho da Atuação. Folha = personagem, poses e expressões.
- **[I-16] Pose apoiada quebrada.** Num pé apoiado, coxa curta e joelho entrando no tronco; calçado grande demais; mão atravessando a perna [caso: mina-diamante]. Conferir proporções de coxa e canela contra a referência e fazer close de joelho, quadril e mão em cada pose-chave.
- **[I-02] Personagem de primitivas sem silhueta.** Personagem montado peça por peça sem estudar a silhueta sai "feio/duro". Começar pela silhueta da referência: proporção entre cabeça, tronco e membros, espessura dos membros, tamanho das mãos. Exemplo [caso: mina-diamante]: tronco largo, colete cobrindo quase tudo, braços grossos, luvas grandes.
- **[I-06] LatheGeometry com pontos invertidos.** Pontos de baixo para cima; ao contrário a peça fica preta.
- **[I-06] Brilho de lado.** Plano do brilho sempre vira para a câmera.
- **[I-03] Tubo de membro preto.** Índices `a, a + 1, b, b, a + 1, b + 1`.
- **[I-05] Frestas em terreno de anéis.** Anel interno `r - largura × fração`, parede até o degrau seguinte [caso: mina-diamante, cava].
- **[I-07] Objeto perto da mão em vez de na mão.** O objeto flutuava ao lado da luva [caso: mina-diamante, diamante]. Objeto segurado é filho do grupo da mão, com palma em concha, dedos atrás e polegar na frente.
- **[I-06] Melhoria de memória.** Melhorar sem o recorte da referência ao lado deixa passar erro de proporção.
