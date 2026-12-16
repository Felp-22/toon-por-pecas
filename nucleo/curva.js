/* Curva de câmera contínua para o vídeo inteiro (ou um take), sem three.js: roda no navegador e no node (checagem).
   Tecla: [tempo, posição, alvo, fov?]. Interpolação Hermite com tangentes calculadas pelo TEMPO, depois um filtro
   gaussiano na curva amostrada, que tira os trancos de velocidade quando teclas vizinhas têm espaçamentos muito
   diferentes [armadilha: trancos de câmera]. Uso:
     const cam = curvaSuave(TECLAS, { sigma: 0.3 });   cam(T) -> { p, a, fov }
     fatia(cam, t0, t1)                                   teclas de um take (contrato tNN_camera.js)
     medirTrancos(cam, de, ate)                           lista de trancos (aceleração acima do limite) */
export function hermitePorTempo(K, T, idx) {
  const n = K.length; let i = 0; while (i < n - 2 && T > K[i + 1][0]) i++;
  const t0 = K[i][0], t1 = K[i + 1][0], h = t1 - t0, u = Math.min(1, Math.max(0, (T - t0) / h));
  const p0 = K[i][idx], p1 = K[i + 1][idx];
  /* tangente monotônica (Fritsch-Carlson) por eixo: numa tecla de "parada" (eixo que vai e volta) a tangente é zero, e
     nunca passa de 3x a inclinação vizinha. Sem isso, duas teclas quase iguais com vizinhas longe fazem a câmera
     passar do ponto e mergulhar no chão ou perder o assunto [armadilha I-23: assunto fora do quadro]. */
  const tang = (j) => { const a = K[Math.max(0, j - 1)], b = K[Math.min(n - 1, j + 1)], c = K[j];
    return c[idx].map((v, k) => {
      const dl = j > 0 ? (v - a[idx][k]) / (c[0] - a[0]) : null, dr = j < n - 1 ? (b[idx][k] - v) / (b[0] - c[0]) : null;
      if (dl === null) return dr; if (dr === null) return dl; if (dl * dr <= 0) return 0;
      const m = (b[idx][k] - a[idx][k]) / (b[0] - a[0]), lim = 3 * Math.min(Math.abs(dl), Math.abs(dr));
      return Math.sign(m) * Math.min(Math.abs(m), lim); }); };
  const m0 = tang(i), m1 = tang(i + 1); const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return p0.map((v, k) => h00 * v + h10 * h * m0[k] + h01 * p1[k] + h11 * h * m1[k]);
}

/* sigma em segundos (0 = sem filtro). fovPadrao vale para teclas sem fov. O filtro é aplicado numa amostragem de
   `taxa` pontos por segundo; a curva devolvida interpola linearmente entre as amostras. */
export function curvaSuave(K, { sigma = 0.3, taxa = 60, fovPadrao = 50 } = {}) {
  const Kf = K.map(k => [k[0], k[1], k[2], [k[3] ?? fovPadrao]]);
  const bruta = (T) => ({ p: hermitePorTempo(Kf, T, 1), a: hermitePorTempo(Kf, T, 2), fov: hermitePorTempo(Kf, T, 3)[0] });
  const de = K[0][0], ate = K[K.length - 1][0];
  if (!sigma) { bruta.inicio = de; bruta.fim = ate; return bruta; }
  const n = Math.ceil((ate - de) * taxa) + 1, dt = (ate - de) / (n - 1);
  const am = []; for (let i = 0; i < n; i++) { const r = bruta(de + i * dt); am.push([...r.p, ...r.a, r.fov]); }
  const raio = Math.ceil(sigma * 3 / dt), peso = []; for (let j = -raio; j <= raio; j++) peso.push(Math.exp(-0.5 * (j * dt / sigma) ** 2));
  const fil = am.map((_, i) => { const s = new Array(7).fill(0); let w = 0;
    for (let j = -raio; j <= raio; j++) { const q = i + j; if (q < 0 || q >= n) continue; /* nas pontas a janela encolhe: a curva começa e termina na tecla */
      const ww = peso[j + raio] * (Math.min(i, n - 1 - i) >= Math.abs(j) ? 1 : 0); if (!ww) continue; w += ww; for (let k = 0; k < 7; k++) s[k] += am[q][k] * ww; }
    return s.map(v => v / w); });
  const cam = (T) => { const x = Math.min(n - 1, Math.max(0, (T - de) / dt)), i = Math.min(n - 2, Math.floor(x)), u = x - i;
    const v = fil[i].map((q, k) => q + (fil[i + 1][k] - q) * u); return { p: v.slice(0, 3), a: v.slice(3, 6), fov: v[6] }; };
  cam.inicio = de; cam.fim = ate; return cam; /* depois do fim a câmera fica parada: medir só até aqui */
}

/* Fatia de um take: a posição exata no início e no fim e amostras a cada `passo` s no meio. */
export function fatia(cam, t0, t1, passo = 0.5) {
  const ts = [t0]; for (let t = t0 + passo; t < t1 - passo / 2; t += passo) ts.push(t); ts.push(t1);
  const r3 = (v) => v.map(q => +q.toFixed(3));
  return { TECLAS: ts.map(T => { const c = cam(T); return [+(T - t0).toFixed(3), r3(c.p), r3(c.a)]; }), FOV: [cam(t0).fov, cam(t1).fov], DURACAO: +(t1 - t0).toFixed(4) };
}

/* Trancos: variação de velocidade da posição e do alvo (unidades/s²), amostrada a `fps`. Limite padrão 25 (patos: 12 trechos
   acima disso antes do filtro). Devolve trechos agrupados [{de, ate, max}]. */
export function medirTrancos(cam, de, ate, { fps = 30, limite = 25 } = {}) {
  const dt = 1 / fps; const v = (T) => { const a = cam(T), b = cam(T + dt); return [...a.p, ...a.a].map((q, k) => ([...b.p, ...b.a][k] - q) / dt); };
  if (cam.fim !== undefined) ate = Math.min(ate, cam.fim); if (cam.inicio !== undefined) de = Math.max(de, cam.inicio);
  const trechos = []; let atual = null, maior = 0;
  for (let T = de; T + 2 * dt <= ate; T += dt) {
    const v0 = v(T), v1 = v(T + dt); const ac = Math.max(Math.hypot(v1[0] - v0[0], v1[1] - v0[1], v1[2] - v0[2]), Math.hypot(v1[3] - v0[3], v1[4] - v0[4], v1[5] - v0[5]) * 0.5) / dt;
    maior = Math.max(maior, ac);
    if (ac > limite) { if (atual && T - atual.ate < 0.5) { atual.ate = T; atual.max = Math.max(atual.max, ac); } else { atual = { de: T, ate: T, max: ac }; trechos.push(atual); } }
  }
  return { trechos, maior };
}
