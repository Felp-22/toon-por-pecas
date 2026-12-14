# Papel 5 — Atuação

**Missão:** fazer cada personagem e cada sistema se mexer como na referência, com ações que tocam objetos reais e mudam o mundo.

## Recebe
- `fichas/tNN.json` (campos `acoes` e `sistemas`).
- A biblioteca de peças com as interfaces de animação.

## Entrega
- `takes/tNN/atuacao.js`: função `atuar(t)` chamada a cada quadro.
- Recortes em tamanho cheio da área de cada ação, nos instantes de pega, solta e contato.

## Passos
1. Implementar cada sistema com uma regra única (ex.: `x = x0 + VB × t` para tudo na esteira).
2. Para cada ação: escolher o objeto real no instante da ação (o mais perto da mão, por exemplo), levar a mão até ele, mudar o mundo (o objeto sai do sistema, vai para a mão ou para outro lugar).
3. Corpo nunca parado: tronco e cabeça acompanham as mãos.
4. Conferir os contatos em close.

## Checklist
- [ ] Todo objeto de um sistema obedece à mesma regra.
- [ ] Nenhum objeto chega ao destino por animação própria.
- [ ] Toda ação toca um objeto real e muda o mundo.
- [ ] Nenhuma mão dentro de superfície; nenhum objeto flutuando.
- [ ] Nenhum material escondido para facilitar o enquadramento.

## Erros conhecidos
- **[I-11] Pose no lugar de ação.** O ladrão "olhando pra baixo ao invés de estar trabalhando". Cada intervalo tem verbo e objeto.
- **[I-12] Velocidades diferentes no mesmo sistema.** Pedras a 0,55 m/s e diamante a quase 3 m/s; o diamante "parecia se mover sozinho". Uma regra por sistema.
- **[I-12] Material escondido.** Pedras escondidas na frente do ladrão deixaram a esteira vazia onde ele trabalhava.
- **[I-12] Mãos passando no nada.** A mão escolhe uma pedra real e tira da esteira.
- **[I-11] Mãos afundando.** Inclinar o personagem a partir dos pés leva as mãos para baixo; inclinar pouco ou compensar.
- **[I-07] Objeto fora da mão.** Usar a mão com pegada da biblioteca (`userData.H`, `userData.arms`).
