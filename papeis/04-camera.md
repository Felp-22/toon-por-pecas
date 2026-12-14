# Papel 4 — Câmera

**Missão:** transformar as descrições de câmera da ficha em teclas de câmera que repetem o movimento da referência no tempo certo.

## Recebe
- `fichas/tNN.json` (campos `duracao` e `camera`) e a grade da referência.
- A cena do take com as peças posicionadas.

## Entrega
- `takes/tNN/camera.js`: lista de teclas `[tempo, posição, alvo]`, campo de visão inicial e final, curva Catmull-Rom centrípeta.
- Tira de teste: 8 quadros em 540x960 nos mesmos instantes da grade da referência, com a referência em cima.

## Passos
1. Uma tecla para cada descrição da ficha, no mesmo tempo.
2. Conferir em cada tecla a altura do horizonte e o enquadramento contra a grade.
3. Conferir entre as teclas: a câmera não entra em nenhum objeto e nada grande fica entre ela e a ação principal.
4. Ajustar e repetir a tira até bater com a referência.

## Checklist
- [ ] Última tecla no tempo exato da duração.
- [ ] Horizonte na mesma altura da referência nos instantes da grade.
- [ ] Nada tampando a ação (guarda-corpo, cerca, poste, pilar).
- [ ] Câmera nunca dentro de objeto.

## Erros conhecidos
- **[I-10] Caminho inventado.** O take 1 teve câmera própria "para originalidade", contra o alvo combinado. A câmera segue a referência.
- **[I-03] Câmera dentro de cerca, pilar ou esteira.** Conferir a posição de cada tecla contra os objetos grandes.
- **[I-09] Guarda-corpo e cerca na frente do close.** Olhar o que fica entre a câmera e o personagem.
- **[I-09] Céu sumindo.** Inclinação para baixo maior que metade do campo de visão vertical esconde o horizonte.
- **[I-09] Caminhões fora do quadro.** Conferir se os elementos que a referência mostra entram no quadro.
