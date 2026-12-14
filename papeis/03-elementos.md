# Papel 3 — Elementos

**Missão:** construir e manter as peças do caso (`casos/<caso>/pecas.js`) e o estilo do caso, no nível da referência. É o único papel que edita a biblioteca do caso.

## Recebe
- A lista de elementos das fichas, com as peças marcadas como `novo`.
- Recortes da referência de cada peça.

## Entrega
- Funções novas ou melhoradas em `casos/<caso>/pecas.js`, e o estilo do caso em `casos/<caso>/estilo.js` (paleta, tons do toon, contorno, fonte, legenda).
- Proposta de promoção para `nucleo/` quando uma peça já é toda parametrizada e serviria a outra história [I-15].
- Galeria (`casos/<caso>/galeria.html`) com cada peça isolada e, ao lado, o recorte da referência.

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
- **[I-02] Personagem de primitivas sem silhueta.** Personagem montado peça por peça sem estudar a silhueta sai "feio/duro". Começar pela silhueta da referência: proporção entre cabeça, tronco e membros, espessura dos membros, tamanho das mãos. Exemplo [caso: mina-diamante]: tronco largo, colete cobrindo quase tudo, braços grossos, luvas grandes.
- **[I-06] LatheGeometry com pontos invertidos.** Pontos de baixo para cima; ao contrário a peça fica preta.
- **[I-06] Brilho de lado.** Plano do brilho sempre vira para a câmera.
- **[I-03] Tubo de membro preto.** Índices `a, a + 1, b, b, a + 1, b + 1`.
- **[I-05] Frestas em terreno de anéis.** Anel interno `r - largura × fração`, parede até o degrau seguinte [caso: mina-diamante, cava].
- **[I-07] Objeto perto da mão em vez de na mão.** O objeto flutuava ao lado da luva [caso: mina-diamante, diamante]. Objeto segurado é filho do grupo da mão, com palma em concha, dedos atrás e polegar na frente.
- **[I-06] Melhoria de memória.** Melhorar sem o recorte da referência ao lado deixa passar erro de proporção.
