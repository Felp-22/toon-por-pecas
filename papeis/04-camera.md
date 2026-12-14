# Papel 4 — Câmera

**Missão:** transformar as descrições de câmera da ficha em teclas de câmera que repetem o movimento da referência no tempo certo.

## Recebe
- Numa rodada de correção: os relatórios do Revisor em `casos/<caso>/revisao/`, atendendo só as correções endereçadas a este papel, e a frase do Felipe.
- A ficha do take (campos `duracao` e `camera`) e a grade da referência.
- A cena do take com as peças posicionadas.

## Entrega
- `casos/<caso>/takes/tNN_camera.js`, exportando `TECLAS` (`[tempo, posição, alvo]` ou `[tempo, posição, alvo, rolo]`, com rolo em rad para horizonte inclinado), `FOV` (`[inicial, final]`) e `DURACAO`, usados por `caminhoDeCamera` de `nucleo/camera.js` na página do take.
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
- **[I-10] Caminho inventado.** Câmera própria "para originalidade", contra o alvo combinado [caso: mina-diamante, take 1]. A câmera segue a referência.
- **[I-03] Câmera dentro de objeto.** Aconteceu com cercas, pilares e máquinas [caso: mina-diamante]. Conferir a posição de cada tecla contra os objetos grandes.
- **[I-09] Objetos na frente do close** (guarda-corpos, cercas, postes). Olhar o que fica entre a câmera e o personagem.
- **[I-09] Céu sumindo.** Inclinação para baixo maior que metade do campo de visão vertical esconde o horizonte.
- **[I-09] Elementos importantes fora do quadro** [caso: mina-diamante, caminhões]. Conferir se os elementos que a referência mostra entram no quadro.
