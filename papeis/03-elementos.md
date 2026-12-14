# Papel 3 — Elementos

**Missão:** construir e manter a biblioteca de peças invariantes (`codigo/assets.js`), no nível da referência. É o único papel que edita a biblioteca.

## Recebe
- A lista de elementos das fichas, com as peças marcadas como `novo`.
- Recortes da referência de cada peça.

## Entrega
- Funções novas ou melhoradas em `codigo/assets.js`.
- Galeria (`codigo/gallery.html`) com cada peça isolada e, ao lado, o recorte da referência.

## Passos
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
- **[I-02] Personagem de primitivas sem silhueta.** A v1 tinha personagens "feios/duros". Começar pela silhueta da referência: tronco largo, colete cobrindo quase tudo, braços grossos, luvas grandes, cabeça grande.
- **[I-06] LatheGeometry com pontos invertidos.** Pontos de baixo para cima; ao contrário a peça fica preta.
- **[I-06] Brilho de lado.** Plano do brilho sempre vira para a câmera.
- **[I-03] Tubo de membro preto.** Índices `a, a + 1, b, b, a + 1, b + 1`.
- **[I-05] Frestas na cava.** Anel interno `r - fw × flat`, parede até a bancada seguinte.
- **[I-07] Objeto perto da mão em vez de na mão.** O diamante flutuava. Objeto segurado é filho do grupo da mão, com palma em concha, dedos atrás e polegar na frente.
- **[I-06] Melhoria de memória.** Melhorar sem o recorte da referência ao lado deixa passar erro de proporção.
