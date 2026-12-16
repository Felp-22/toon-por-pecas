/* Atuação do caso cartucho: tudo em função do tempo do vídeo T (s), sincronizado com as palavras (narracao/tempos.json)
   e com os efeitos já mixados em mix.wav (narracao/sons_v_antiga.json: pop, clique, régua, pólvora, percussor, faísca,
   gás, tiro, assobio, giro, tique, piscar, rolha, metal, trava, cartucho, mola). Cada som tem uma ação no mesmo instante. */
import { THREE, clamp, lerp, ease, back, easeIn, easeOut } from '../../../nucleo/core.js';
import { pontosDeCabo } from '../../../nucleo/cabo.js';
import { PALETA as P } from '../estilo.js';
import { xVoo } from './posicoes.js';
import { BASE_BALA, COMPR, BOCA, B_POS, C2_POS, F_POS, E_POS, RAIADO_POS, GIRO_POS, FERROLHO_CURSO, molaComprimento } from './pecas.js';

const sg = (T, a, b) => ease(clamp((T - a) / (b - a)));
export const pop = (T, a, b, d = 0.25) => (T < a || T > b ? 0 : back(clamp((T - a) / d)) * (1 - ease(clamp((T - (b - d)) / d))));
function mostra(o, s) { o.visible = s > 0.002; if (o.visible) o.scale.setScalar(Math.max(0.002, s)); }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), C = new THREE.Color();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
/* trilha de números: [[t, v], ...] com ease entre as teclas */
export const trilha = (k) => (T) => { if (T <= k[0][0]) return k[0][1]; for (let i = 0; i < k.length - 1; i++) if (T <= k[i + 1][0]) return lerp(k[i][1], k[i + 1][1], ease((T - k[i][0]) / (k[i + 1][0] - k[i][0]))); return k[k.length - 1][1]; };

/* ---------- trilhas ---------- */
const deitar = trilha([[0, 1], [3.35, 1], [3.95, 0]]); /* 1 = deitado, 0 = em pé */
const balaSai = trilha([[0, 0], [2.0, 0], [2.35, 1.5], [2.95, 1.5], [3.35, 0], [11.55, 0], [11.95, 1.7], [13.0, 1.7], [13.45, 0]]);
const paqX = trilha([[0, 6], [4.75, 6], [5.0, 1.5], [5.33, -0.769], [6.95, -0.769], [7.3, 2.5]]);
const balaCorte = trilha([[15.2, 2.3], [15.6, 2.3], [19.35, 2.3], [19.75, 0]]); /* bala levantada para mostrar o estojo vazio */
const balaCorteX = trilha([[15.2, 1.1], [19.35, 1.1], [19.75, 0]]);
const enchimento = trilha([[18.15, 0], [19.4, 1]]);
const viagem = trilha([[22.45, 0], [23.4, 1]]);
const culatraX = trilha([[0, -4], [28.3, -4], [28.85, 0], [74.7, 0], [75.3, -3]]);
const percX = trilha([[0, 0], [29.38, 0], [29.53, 0.17], [29.95, 0.17], [30.3, 0], [30.95, 0], [31.08, 0.17], [31.5, 0.17], [31.8, 0]]);
const espoletaSai = trilha([[0, 0], [25.85, 0], [26.15, 1], [27.95, 1], [28.35, 0]]);
const gasFrac = trilha([[0, 0], [33.9, 0], [36.6, 1]]);
const ponteiro = trilha([[0, 0], [37.55, 0], [40.1, 0.86], [41.8, 0.9], [42.3, 0.35], [43.2, 0.1]]);
const balaTiro = trilha([[0, 0], [42.02, 0], [42.85, 1]]); /* da câmara à boca */
const voo = trilha([[42.85, 0], [49.1, 1]]);
const swell = trilha([[0, 1], [68.4, 1], [69.1, 1.055], [72.7, 1.055], [73.7, 1]]);
const estojoSai = trilha([[0, 0], [75.25, 0], [75.8, -1.3]]);
const gas2 = trilha([[0, 0], [61.4, 0], [62.2, 1], [71.9, 1], [72.6, 0.15], [73.4, 0]]);
const rolha = trilha([[0, 0.7], [70.75, 0.7], [70.95, 0]]);
const pontC2 = trilha([[0, 0.85], [71.9, 0.85], [72.6, 0.2], [73.4, 0.05]]);
/* pistola: ferrolho e cano recuam juntos, o fundo do cano desce, o ferrolho continua, volta com a mola */
const ferX = trilha([[0, 0], [83.2, 0], [84.0, -0.7], [88.38, -0.7], [91.6, -FERROLHO_CURSO], [96.6, -FERROLHO_CURSO], [99.15, -0.7], [99.7, 0]]);
const canoX = trilha([[0, 0], [83.2, 0], [84.0, -0.7], [99.15, -0.7], [99.7, 0]]);
const canoInc = trilha([[0, 0], [86.45, 0], [86.75, 0.06], [99.15, 0.06], [99.6, 0]]);
/* instante em que o fundo do estojo (preso na face do ferrolho) bate no ejetor, em x = -2,2 */
const T_CHUTE = (() => { for (let t = 88.38; t < 92; t += 0.005) if (ferX(t) <= -2.2) return t; return 90.2; })();
const pilhaSobe = trilha([[0, 0], [98.6, 0], [99.0, 0.86]]);

function cartuchoPose(o, base, ang) { o.position.set(...base); o.rotation.set(0, 0, ang); }

export function atuar(M, T) {
  for (const o of M.todos) o.visible = false;
  /* ---------- A: cartucho inteiro (0 a 15,3 s) ---------- */
  if (T < 15.45) {
    const s = 1 - sg(T, 15.25, 15.45); mostra(M.inteiro.g, s);
    const d = deitar(T); const ang = -Math.PI / 2 * d;
    /* deitado: o fundo fica em x = -1,485 e o eixo na altura do raio; em pé: fundo no chão */
    M.inteiro.g.rotation.set(0, 0, ang); M.inteiro.g.position.set(lerp(0, -COMPR / 2, d), lerp(0, 0.4825, d) + Math.sin(Math.PI * clamp((T - 3.35) / 0.6)) * 0.9, 0);
    M.inteiro.bala.position.y = BASE_BALA + balaSai(T);
    if (T > 4.6 && T < 7.5) { M.paq.g.visible = true; M.paq.g.scale.setScalar(1); M.paq.g.position.set(1.3595, 3.25 + (1 - sg(T, 4.6, 5.0)) * 2.5 + sg(T, 7.0, 7.4) * 2.5, 0.05); M.paq.movel.position.x = paqX(T); }
    mostra(M.regua, pop(T, 8.85, 12.4)); M.regua.position.set(-0.95, 0, 0.1);
  }
  /* ---------- cartucho em corte (15,3 a 33 s, depois dentro do bloco) ---------- */
  if (T >= 15.25 && T < 61.0) {
    const c = M.corte; c.g.visible = true; c.g.scale.setScalar(T < 15.45 ? sg(T, 15.25, 15.45) : 1);
    const v = viagem(T); c.g.rotation.set(0, 0, -Math.PI / 2 * v); c.g.position.set(lerp(0, B_POS[0], v), lerp(0, B_POS[1], v) + Math.sin(Math.PI * v) * 1.2, 0);
    c.bala.position.set(balaCorteX(T), BASE_BALA + balaCorte(T), 0); c.bala.visible = T < 42.02;
    c.espoleta.position.y = -0.9 * espoletaSai(T); c.espoleta.scale.setScalar(1 + 0.8 * espoletaSai(T));
    /* pólvora: enche de baixo para cima; depois vira gás */
    const pv = c.polvora, n = pv.userData.pos.length; const cheio = T < 18.15 ? 0 : Math.round(n * enchimento(T)); const g = gasFrac(T);
    for (let i = 0; i < n; i++) { const p = pv.userData.pos[i]; if (i >= cheio) { pv.setMatrixAt(i, ZERO); continue; }
      const vira = g * 1.25 - (p[1] - 0.35) / 1.1 * 0.25 > (i % 7) / 7 * 0.6 + 0.2; const k = vira ? 1.7 + 0.25 * Math.sin(T * 9 + i) : 1;
      M4.compose(V.set(p[0], p[1] + (vira ? Math.sin(T * 7 + i) * 0.02 : 0), p[2]), Q.identity(), S.setScalar(k)); pv.setMatrixAt(i, M4);
      pv.setColorAt(i, C.set(vira ? [P.gas1, P.gas2, P.gas3][i % 3] : i % 3 ? P.polvora : P.polvoraClara)); }
    pv.count = n; pv.instanceMatrix.needsUpdate = true; pv.instanceColor.needsUpdate = true;
    if (T > 42.02) { pv.visible = T < 43.4; }
  }
  /* jato de pólvora caindo dentro do estojo */
  if (T > 17.85 && T < 19.45) { const j = M.jatoG; M.jato.visible = true; M.jato.scale.setScalar(1); M.jato.position.set(0, 0, -0.1); const n = j.userData.pos.length; const topo = 0.4 + enchimento(T) * 1.0;
    for (let i = 0; i < n; i++) { const t0 = 17.9 + i * 0.019, dt = T - t0; const y = 5.8 - 0.5 * 30 * dt * dt; const p = j.userData.pos[i];
      if (dt < 0 || y < topo) { j.setMatrixAt(i, ZERO); continue; } M4.makeTranslation(p[0], y, p[2]); j.setMatrixAt(i, M4); }
    j.instanceMatrix.needsUpdate = true; }
  /* monte de pólvora: explosão riscada, depois queima rápida com fumaça */
  if (T > 19.2 && T < 22.7) { mostra(M.monte, pop(T, 19.25, 22.65));
    const mg = M.monteG, n = mg.userData.pos.length, queimado = Math.round(n * sg(T, 21.15, 22.3));
    for (let i = 0; i < n; i++) { const p = mg.userData.pos[n - 1 - i]; if (i < queimado) { mg.setMatrixAt(n - 1 - i, ZERO); continue; } M4.makeTranslation(...p); mg.setMatrixAt(n - 1 - i, M4); }
    mg.instanceMatrix.needsUpdate = true;
    mostra(M.expl, pop(T, 19.95, 20.95, 0.18)); M.expl.position.set(4.2, 2.3, 0.8); M.expl.rotation.z = T * 0.6;
    M.fumacas.forEach((f, i) => { const t0 = 21.15 + i * 0.15, u = clamp((T - t0) / 1.0); mostra(f, u > 0 && u < 1 ? Math.sin(Math.PI * u) * 1.2 : 0); f.position.set(4.2 + (i - 3) * 0.25, 0.4 + u * 2.6, 0.6); }); }
  /* pavio (não existe): cordinha curta saindo do fundo, com faísca na ponta, riscada */
  if (T > 23.85 && T < 24.95) { const s = pop(T, 23.85, 24.95, 0.2); const a = [B_POS[0] - 0.05, B_POS[1], 0], b = [B_POS[0] - 2.1, B_POS[1] - 1.0, 0];
    const pts = pontosDeCabo(a, b, { folga: 0.1, nome: 'pavio' }).map(p => new THREE.Vector3(...p));
    M.pavio.geometry.dispose(); M.pavio.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.07 * s + 0.001, 6); M.pavio.visible = true;
    mostra(M.faisca, s * (0.8 + 0.3 * Math.sin(T * 40))); M.faisca.position.set(...b); M.faisca.rotation.z = T * 5; }
  /* faísca da espoleta */
  const fz = Math.max(pop(T, 29.5, 30.2, 0.1), pop(T, 31.05, 31.75, 0.1), pop(T, 33.35, 33.9, 0.1));
  if (fz > 0) { mostra(M.faisca, fz * 1.4); M.faisca.position.set(B_POS[0] + 0.25, B_POS[1], 0.15); M.faisca.rotation.z = T * 3; }
  /* ---------- B/C: bloco do cano, percussor, manômetro, tiro ---------- */
  if (T > 28.2 && T < 43.6) { const b = M.bloco; b.g.visible = true; b.g.scale.setScalar(1);
    b.culatra.position.x = culatraX(T); b.percussor.position.x = percX(T);
    const resto = pop(T, 33.3, 99, 0.35); for (const ch of b.g.children) if (ch !== b.culatra) ch.visible = resto > 0.01;
    b.g.children.forEach(ch => { if (ch !== b.culatra && ch !== M.mano.g) ch.scale.set(1, resto > 0 ? lerp(0.6, 1, Math.min(1, resto)) : 1, 1); });
    mostra(M.mano.g, pop(T, 37.2, 99, 0.3)); M.mano.ponteiro.rotation.z = Math.PI * 0.75 - ponteiro(T) * Math.PI * 1.5; }
  /* bala saindo pelo cano e voando */
  if (T >= 42.02 && T < 49.25) { const bv = M.balaVoo; mostra(bv, 1);
    const xCamara = B_POS[0] + BASE_BALA, xBoca = B_POS[0] + 3.6 + 12;
    if (T < 42.85) { bv.position.set(lerp(xCamara, xBoca, easeIn(balaTiro(T) ** 0.8)), B_POS[1], 0); bv.rotation.set(0, 0, -Math.PI / 2); }
    else { const x = xVoo(T); const w = clamp((T - 43.6) / 1.5);
      bv.position.set(x, B_POS[1] + Math.sin(T * 2.2) * 0.4 * w, 0); bv.rotation.set(Math.sin(T * 3.1) * 0.8 * w, 0, -Math.PI / 2 + Math.sin(T * 5.2) * 0.75 * w + (T - 43.6) * 2.4 * w); }
    /* gás atrás da bala dentro do cano */
    const gm = M.gas; if (T < 43.4) { gm.visible = true; const xb = bv.position.x - (T < 42.85 ? 0 : 0); const n = 110; gm.count = n; const lim = Math.min(xb, xBoca + 1.5);
      for (let i = 0; i < n; i++) { const s = gm.userData.sem[i]; const x = lerp(B_POS[0] + 0.4, lim, s[0]); const r = 0.13 + 0.07 * s[3];
        M4.compose(V.set(x, B_POS[1] + (s[1] - 0.5) * 0.66, (s[2] - 0.5) * 0.5 - 0.1), Q.identity(), S.setScalar(r * (1 - clamp((T - 43.0) / 0.4)))); gm.setMatrixAt(i, M4); }
      gm.instanceMatrix.needsUpdate = true; gm.instanceColor.needsUpdate = true; } }
  if (T > 46.7 && T < 49.3) { const s = pop(T, 46.75, 49.25, 0.25); mostra(M.bolaOval, s); M.bolaOval.position.set(xVoo(T) + 0.3, 8.6 + Math.sin(T * 2) * 0.3, 0); M.bolaOval.rotation.set(0.3, Math.sin(T * 2.6) * 0.5, -1.3 + Math.sin(T * 3.3) * 0.9 + T * 1.5); }
  /* cano raiado em corte */
  if (T > 49.3 && T < 52.6) { mostra(M.raiado.g, pop(T, 49.9, 52.55, 0.3)); M.raiado.alma.material.map.offset.x = -T * 0.4; }
  /* bala girando */
  if (T > 52.1 && T < 56.45) { const s = pop(T, 52.15, 56.4, 0.3); mostra(M.balaGiro, s); const giro = (T - 52.1) * 25; M.balaGiro.position.set(GIRO_POS[0], GIRO_POS[1], 0); M.balaGiro.rotation.set(giro, 0, -Math.PI / 2);
    mostra(M.redemoinho, s); M.redemoinho.position.set(GIRO_POS[0], GIRO_POS[1], 0); M.redemoinho.rotation.set(giro, 0, 0);
    if (!M.redemoinho.userData.ok) { const pts = []; for (let i = 0; i <= 120; i++) { const u = i / 120; const a = u * Math.PI * 8; pts.push(new THREE.Vector3(-0.3 - u * 4.5, Math.sin(a) * (0.75 + u * 0.2), Math.cos(a) * (0.75 + u * 0.2))); }
      M.redemoinho.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.06, 6); M.redemoinho.userData.ok = true; } }
  /* ---------- E: olhos, manômetro e cano comprido ---------- */
  if (T > 56.1 && T < 61.6) { mostra(M.E, pop(T, 56.15, 61.55, 0.3)); const xb = lerp(-5 + BASE_BALA, 18, easeIn(sg(T, 57.15, 57.5)));
    M.balaE.position.set(xb, 0, 0); M.balaE.rotation.set(0, 0, -Math.PI / 2); M.balaE.visible = T < 57.5;
    M.manoE.ponteiro.rotation.z = Math.PI * 0.75 - (0.15 + 0.7 * pop(T, 56.9, 57.9, 0.15)) * Math.PI * 1.5;
    const olhar = T < 57.15 ? -0.25 : T < 57.6 ? lerp(-0.25, 0.4, sg(T, 57.15, 57.6)) : 0.4 - sg(T, 59.0, 59.6) * 0.4;
    const pisca = Math.max(pop(T, 60.7, 61.05, 0.12), 0); const pal = lerp(-1.0, 1.5, Math.min(1, pisca));
    for (const o of M.olhos.l) { o.iris.rotation.set(-0.12, olhar, 0); o.palp.rotation.x = pal; o.sob.position.y = 2.4 + (T > 57.3 && T < 58.6 ? 0.35 : 0); } }
  /* ---------- C2: gás para todo lado, estojo veda e solta ---------- */
  if (T > 61.0 && T < 77.0) { const c = M.c2; c.g.visible = true; c.g.scale.setScalar(1); c.culatra.position.x = culatraX(T);
    const k = M.corte2; k.g.position.set(estojoSai(T), 0, 0); const sw = swell(T); k.corpo.scale.set(sw, 1, sw);
    M.manoC2.ponteiro.rotation.z = Math.PI * 0.75 - pontC2(T) * Math.PI * 1.5;
    const gm = M.gas2, n = 120, gf = gas2(T); gm.visible = gf > 0.01; gm.count = n;
    for (let i = 0; i < n; i++) { const s = gm.userData.sem[i]; const x = lerp(0.45 + estojoSai(T), 3.2, s[0]); const ry = (s[1] - 0.5) * 0.72 * sw;
      const tremor = Math.sin(T * 8 + i) * 0.03; M4.compose(V.set(x + tremor, ry, (s[2] - 0.5) * 0.5 - 0.15), Q.identity(), S.setScalar((0.12 + 0.07 * s[3]) * gf)); gm.setMatrixAt(i, M4); }
    gm.instanceMatrix.needsUpdate = true; gm.instanceColor.needsUpdate = true;
    if (T > 69.8 && T < 72.0) { mostra(M.garrafa.g, pop(T, 69.85, 71.95, 0.25)); M.garrafa.rolha.position.y = 7.0 + rolha(T); } }
  /* ---------- F: pistola ---------- */
  if (T > 76.0) { const p = M.pist; mostra(p.g, pop(T, 76.05, 999, 0.35));
    const fx = ferX(T), cx = canoX(T), ci = canoInc(T); p.fer.position.x = fx; p.canoPiv.position.x = 7 + cx; p.canoPiv.rotation.z = ci;
    molaComprimento(p.mola, 10.3 + fx - 2.75);
    /* estojo vazio: preso na câmara, puxado pelo extrator, chutado pelo ejetor quando o fundo bate em x = -2,2 */
    const e = p.estojo; const tChute = T_CHUTE;
    if (T < 88.38) { const base = new THREE.Vector3(0, 0, 0).applyMatrix4(new THREE.Matrix4().makeTranslation(-7, 0, 0)).applyAxisAngle(new THREE.Vector3(0, 0, 1), ci).add(new THREE.Vector3(7 + cx, 0, 0)); cartuchoPose(e, [base.x, base.y, 0], -Math.PI / 2 + ci); }
    else if (T < tChute) { const u = sg(T, 88.38, 88.9); cartuchoPose(e, [fx, lerp(-0.42, 0, u) * (1 - u) + 0, 0], -Math.PI / 2 + ci * (1 - u)); }
    else { const dt = T - tChute; const x0 = ferX(tChute), vx = 5, vy = 12, g = 38; const yRel = 0 + vy * dt - 0.5 * g * dt * dt; const chao = -F_POS[1] + 0.48;
      const tChao = (vy + Math.sqrt(vy * vy + 2 * g * (0 - chao))) / g;
      if (dt < tChao) cartuchoPose(e, [x0 + vx * dt, yRel, 0.3 + dt * 2], -Math.PI / 2 + dt * 14);
      else { const d2 = dt - tChao; const pul = Math.abs(Math.sin(Math.min(d2, 1.2) * 3.7)) * Math.exp(-d2 * 2.5) * 1.6; cartuchoPose(e, [x0 + vx * tChao + Math.min(d2, 1.0) * 2.5, chao + pul, 0.3 + tChao * 2], -Math.PI / 2 + tChao * 14 + Math.min(d2, 1.0) * 3); } }
    /* cartucho novo: o fundo é empurrado pela face do ferrolho e sobe a rampa até a câmara */
    const topo = p.cartuchos[0]; const b0 = topo.userData.b0 || (topo.userData.b0 = topo.position.clone());
    const xb = T > 96.6 ? Math.max(b0.x, fx) : b0.x; const u = clamp((xb - b0.x) / (0 - b0.x)); topo.position.set(xb, lerp(b0.y, 0, ease(clamp(u * 1.15))), 0); topo.rotation.z = Math.sin(Math.PI * u) * 0.12;
    const sobe = pilhaSobe(T); p.cartuchos.forEach((c, i) => { if (i === 0) return; const b = c.userData.b0 || (c.userData.b0 = c.position.clone()); c.position.set(b.x + (i % 2 ? 0.24 : -0.24) * (sobe / 0.86), b.y + sobe, 0); });
    p.transportador.position.y = -9.6 + sobe; const tb = p.transportador.userData.x0 ?? (p.transportador.userData.x0 = p.transportador.position.x); p.transportador.position.x = tb + sobe * 0.1714;
    e.visible = true; }
}
