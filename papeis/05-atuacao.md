# Papel 5 — Atuação

**Missão:** fazer cada personagem e cada sistema se mexer como na referência, com ações que tocam objetos reais e mudam o mundo.

## Recebe
- Numa rodada de correção: os relatórios do Revisor em `casos/<caso>/revisao/`, atendendo só as correções endereçadas a este papel, e a frase do Felipe.
- A ficha do take (campos `acoes` e `sistemas`).
- A biblioteca de peças com as interfaces de animação.

## Entrega
- `casos/<caso>/takes/tNN.html` e `tNN.js`: a página do take, que monta o ambiente, importa `tNN_camera.js` (do papel Câmera), faz a atuação a cada quadro, desenha a legenda com os tempos de `narracao/tNN_palavras.txt` e expõe `window.frame(t)` e `window.READY`, como `t01.js`.
- Recortes em tamanho cheio da área de cada ação, nos instantes de pega, solta e contato.

## Fronteira com Elementos [I-16]
Elementos entrega personagens, poses e expressões, e a interface de animação. A Atuação monta toda ação: quem pega o quê, quando, encostando onde, e confere cada contato em close dentro do take.

## Passos
1. Implementar cada sistema com uma regra única, usando `nucleo/sistemas.js` (ex.: `transportador`, onde tudo anda na mesma velocidade).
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
- **[I-11] Pose no lugar de ação.** Personagem parado numa pose quando devia estar fazendo algo. Exemplo [caso: mina-diamante]: "olhando pra baixo ao invés de estar trabalhando". Cada intervalo tem verbo e objeto.
- **[I-12] Velocidades diferentes no mesmo sistema.** Um objeto animado à parte do sistema "parece se mover sozinho" [caso: mina-diamante: pedras a 0,55 m/s e diamante a quase 3 m/s]. Uma regra por sistema.
- **[I-12] Material escondido.** Esconder elementos para limpar o enquadramento deixa um vazio onde a ação acontece [caso: mina-diamante: esteira vazia na frente do personagem].
- **[I-12] Mãos passando no nada.** A mão escolhe um objeto real (`maisPerto`) e o tira do sistema.
- **[I-11] Mãos afundando.** Inclinar o personagem a partir dos pés leva as mãos para baixo; inclinar pouco ou compensar.
- **[I-07] Objeto fora da mão.** Usar a mão com pegada da biblioteca (`userData.H`, `userData.arms`).
- **[I-23] Gesto por plano.** Numa fala para a câmera, uma pose por plano deixa o boneco parado nas frases de ênfase. Cada frase de ênfase tem a sua pose de mão e uma inclinação de corpo ou de cabeça; "não" balança a cabeça; números contam nos dedos.
