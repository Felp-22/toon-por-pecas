/* Sistemas: regras de mundo que movem vários objetos juntos [I-12].
   Transportador linear: tudo em cima anda na mesma velocidade e reaparece no começo ao chegar no fim. */
export function transportador({ velocidade, comprimento, inicio = -comprimento / 2 }) {
  const wrap = (x) => (((x - inicio) % comprimento) + comprimento) % comprimento + inicio;
  return { velocidade, comprimento, x: (x0, t) => wrap(x0 + velocidade * t), x0Para: (xAlvo, tAlvo) => xAlvo - velocidade * tAlvo };
}
/* Escolhe o item real mais perto de um ponto num instante (para ações com objeto real). */
export function maisPerto(itens, posicao, filtro = () => true) {
  let best = null, bd = Infinity; for (const it of itens) { if (!filtro(it)) continue; const p = posicao(it); const d = Math.hypot(p[0], p[1] || 0, p[2] || 0); if (d < bd) { bd = d; best = it; } } return best;
}
