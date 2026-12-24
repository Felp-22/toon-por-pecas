# Caso: roda-2d

Vídeo 4 da série "Você escolhe". Homem, relógio, medidor, legenda, mesa, espelho e página vêm de `enterrado-vivo-2d`; a roda pequena vem de `tanque-2d`; o telefone vem de `espelho-2d`.

- **Tempo:** manda a narração. `idiomas/pt.json` (64,2 s, espelho x sala silenciosa) e `idiomas/reserva.json` (63,8 s, sino x telefone) são gerados por `roda\tabela.py`. Até 58,6 s os dois vídeos são iguais: a reserva só renderiza o fim, com `lang=reserva`.
- **Causa e efeito:** corda arrebenta → cofre cai → coleira. Estalo → ele acha que é a madeira → a madeira está inteira → a catraca aperta a correia e o sapato vira. Grito → linha no papel. Confissão → a página vira → onze homens, a mesma frase, um cachorro só.
- **Cuidados:** ninguém vê o homem derrubar o cofre (ele é só apontado), senão a virada não fecha. O cofre nunca encosta no cachorro: o corte é no olhar dele para cima. Nada de osso, ferida ou sangue: só correia, sapato, som e rosto. No fim ele está sentado, inteiro.

| Arquivo | O que tem |
|---|---|
| `objetos_mesa.js` | sala silenciosa e sino para a mesa da escolha |
| `pecas_roda.js` | roda grande, homem preso nela, catraca, cofre, martelo, mão que aponta, escrivão, pena e letra, dez presos, folhas, Jean Calas, retrato do cachorro |
| `palco_roda.js` | praça, povo, luz do dia que cai, a cena inteira |
| `planos_a.js` / `planos_b.js` | frases 1 a 14 / 15 a 33 |
| `prova.html` | folha de peças |

**Entregue em 24/12/2026.** Principal 64,2 s, reserva 63,8 s, 1080x1920, -14,1 LUFS.
