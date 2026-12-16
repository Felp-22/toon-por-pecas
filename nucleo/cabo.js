/* Cabo, mangueira, fio ou corda entre duas pontas [armadilha: mangueira em arco].
   Em vez de pontos de controle soltos numa curva (que faz laço e arco comprido quando uma ponta se mexe), o cabo é
   calculado a cada quadro a partir das duas pontas: reta entre elas, barriga para baixo proporcional ao vão, e o que
   passar do chão fica deitado no chão. Devolve os pontos ([x,y,z]) e as medidas para a checagem.
   Opções: folga (barriga como fração do vão), chao (altura do chão ou null), n (pontos), vaoMax (acima disso é aviso). */
export let ultimosCabos = [];
export function limparCabos() { ultimosCabos = []; }
export function pontosDeCabo(a, b, { folga = 0.12, chao = null, n = 24, vaoMax = 2.5, nome = 'cabo' } = {}) {
  const vao = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const barriga = vao * folga; const pts = [];
  for (let i = 0; i <= n; i++) { const u = i / n; const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - barriga * 4 * u * (1 - u), a[2] + (b[2] - a[2]) * u];
    if (chao != null && p[1] < chao) p[1] = chao; pts.push(p); }
  let comp = 0; for (let i = 1; i < pts.length; i++) comp += Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k]));
  /* subida mais alta que as duas pontas = arco (não deveria acontecer com barriga para baixo) */
  const arco = Math.max(...pts.map(p => p[1])) - Math.max(a[1], b[1]);
  ultimosCabos.push({ nome, vao: +vao.toFixed(3), razao: +(comp / Math.max(vao, 1e-6)).toFixed(3), arco: +arco.toFixed(3), vaoMax });
  return pts;
}

/* Jato (água, areia, faísca) saindo de um bico até um ponto de queda: trajetória de queda livre com a gravidade, que
   só sobe se `subida` (m acima do bico) for pedida. Nunca um seno entre dois pontos, que vira um arco de mangueira.
   O ponto de queda fica perto do bico (vão até 1,3 m): quem segura vai até o alvo, o jato não atravessa a cena. */
export function pontosDeJato(a, b, { subida = 0, n = 16, gravidade = 9.8, nome = 'jato', vaoMax = 1.3 } = {}) {
  const topo = Math.max(a[1], b[1]) + subida; const g = gravidade;
  const vy = Math.sqrt(2 * g * Math.max(0, topo - a[1])); const tq = vy / g + Math.sqrt(2 * Math.max(0, topo - b[1]) / g); const pts = [];
  for (let i = 0; i <= n; i++) { const t = tq * i / n, u = i / n; pts.push([a[0] + (b[0] - a[0]) * u, a[1] + vy * t - 0.5 * g * t * t, a[2] + (b[2] - a[2]) * u]); }
  /* vão do jato = alcance na horizontal (a queda na vertical é da gravidade, não é erro) */
  const vao = Math.hypot(b[0] - a[0], b[2] - a[2]), corda = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); let comp = 0; for (let i = 1; i < pts.length; i++) comp += Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k]));
  ultimosCabos.push({ nome, vao: +vao.toFixed(3), razao: +(comp / Math.max(corda, 1e-6)).toFixed(3), arco: +(Math.max(...pts.map(p => p[1])) - Math.max(a[1], b[1]) - subida).toFixed(3), vaoMax });
  return pts;
}
