# Caso: espelho-2d

Vídeo 5 da série "Você escolhe". Mesmo estilo e mesmo homem dos outros; cadeira, sala, relógio, medidor, mesa, revista e folha vêm de lá.

- **Tempo:** manda a narração. `idiomas/pt.json` é o final principal (62,4 s, a roda ou a sala silenciosa) e `idiomas/reserva.json` o reserva (61,7 s, o sino ou o telefone). Até 56,8 s os dois são idênticos, quadro a quadro.
- **O reflexo é o mesmo boneco** desenhado com escala x negativa, na mesma altura e com frio de vidro por cima. Nunca é outro desenho: o que muda é a pose e o instante.
- **Causa e efeito:** clique → flash → o cachorro vira luz → sobra a coleira. No fim, a mesma cena (`cenaDaFoto`) é filmada de longe: o oval dourado do começo era o espelho, e do lado de fora ele estava de mãos vazias.
- **Cuidados:** o piscar fora de hora aparece três vezes (normal, de trás para a frente, devagar com número); o monstro não tem ferida; o cachorro some sem dor e volta vivo.

| Arquivo | O que tem |
|---|---|
| `pecas_espelho.js` | espelho grande, pano, câmera, homem em pé com dois braços livres, nuca, quintal, visor, foto, fita voltando, boca de assobio, cinquenta pessoas, monstro |
| `palco_espelho.js` | sala na luz da hora, dupla (ele e o espelho), espelho sozinho, cena da foto |
| `planos_a.js` / `planos_b.js` | frases 1 a 14 / 15 a 32 |
| `planos_lista.js` | lista de planos, relógio e dor, igual para os dois finais |
| `filme.js` / `filme_reserva.js` | cada final. A reserva abre com `lang=reserva` |
| `objeto_telefone.js` | telefone de disco para a mesa |
| `objetos_mesa.js` | sala silenciosa e sino, copiados do caso `roda-2d` (commit 4dbb135) |
