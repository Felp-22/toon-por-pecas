# Caso: sino-2d

Vídeo 7 da série "Você escolhe". Homem, cadeira, relógio, medidor, legenda, mesa e página vêm de `enterrado-vivo-2d`; o cachorro sentado e a correia que voa vêm de `espelho-2d` (`pecas_espelho.js` é cópia); o telefone vem de `roda-2d`.

- **Tempo:** manda a narração. `idiomas/pt.json` (o telefone ou o elevador), `b.json` (o telefone ou o globo de neve) e `reserva.json` (o elevador ou o globo de neve) são gerados por `sino\tabela.py`. Até 61,86 s os três são idênticos: só o fim é renderizado três vezes (`lang=b`, `lang=reserva`).
- **Um mundo só:** (0,0) é o assento dele, no alto da torre; o chão da rua fica em `GR` e o porão em `PORAO`. A corda desce sempre em `x = CX`. Por fora (`fachada`), por dentro (`camara`) e em corte (`corte`) é a mesma torre, então a câmera desce de verdade pela corda.
- **A regra da história está em `PARES` (`palco_sino.js`):** cada par é [rangido, toque]. O toque puxa a corda, inclina o sino, atrasa o badalo e sacode o homem, tudo a partir desses instantes. O par sem toque é a hora um: o cachorro só segurou a ponta.
- **Pistas honestas:** a corda entra no chão ao lado do alçapão (frase 1) e some no furo ao lado da cadeira; nunca há mão nela; NHEC sempre antes de BLÉM.
- **Cuidados:** o cachorro escorrega por uma rampa e aparece bem, no feno, com água e biscoitos; o som nunca toca o ouvido do homem; Pavlov usa um metrônomo, e a fala diz "um som"; a página não mostra laboratório.

| Arquivo | O que tem |
|---|---|
| `pecas_sino.js` | sino, roldana, corda, câmara, fachada, praça, alçapão, pote, torre em corte, porão, cachorro com a corda, homem que se encolhe, babador, dente, página de Pavlov |
| `palco_sino.js` | rangidos e toques, luz da hora, enquadramentos, tela dividida |
| `objetos_sino.js` | elevador de grade e globo de neve |
| `planos_a.js` / `planos_b.js` / `planos_fim.js` | frases 1 a 14 / 15 a 30 / 31 a 33 |
| `prova.html` | folha de peças |
