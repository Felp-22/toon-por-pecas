/* Parte 2 (o resgate). Mesmo mundo e personagens da parte 1; cada bloco ilustra uma frase da narração (encaixe.json). */
import { THREE, lerp, clamp, ease } from '../../../nucleo/core.js';
import { criarPalco, enquadrar, paraTela } from '../../../nucleo/palco.js';
import { ajustarTracos, forma, traco, circulo, retangulo, caminho } from '../../../nucleo/plano2d.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../../pescador-cenote/pecas.js';
import * as G from '../../pescador-cenote/graficos.js';
import { LEGENDA, FONTES, C } from '../../pescador-cenote/estilo.js';

const TEMPO = await (await fetch('../narracao/tempo.json')).json();
const S = await (await fetch('../narracao/encaixe.json')).json();
const DUR = TEMPO.dur;
const PALCO = { s: 0.91, cx: 505, cy: 925 };
const { W, H, camera, quadro } = criarPalco({ orto: 16 });
const scene = new THREE.Scene();
const mundo = A.mundo(); scene.add(mundo);
const fundo = A.profundezas(); scene.add(fundo);
const add = (o, x, y, z) => { o.position.set(x, y, z); scene.add(o); return o; };
const J = G.janela, seg = (t, a, b) => ease((t - a) / (b - a));
/* frase n (1..23): começo, fim e fração */
const ini = n => n === 1 ? 0 : S[n - 1][0] - 0.12;
const fim = n => n === S.length ? DUR : S[n][0] - 0.12;
const em = (t, n, m = n) => t >= ini(n) && t < fim(m);
const u = (t, n) => clamp((t - ini(n)) / (fim(n) - ini(n)));

/* ---------- gruta: prateleira de pedra seca e nicho ---------- */
const TOPO = -10.55;
const nicho = add(forma([[34.85, TOPO], [35.0, -9.3], [35.65, -8.6], [36.45, -8.75], [37.0, -9.6], [37.05, TOPO]], '#0c0f18', { contorno: { largura: 5 } }), 0, 0, 3.06);
const rocha = add(forma([[34.75, -12.4], [34.6, -11.2], [34.95, TOPO], [39.6, TOPO], [41.5, -10.2], [43.8, -10.4], [43.6, -12.3]], C.rocha[5], { contorno: { largura: 7 } }), 0, 0, 6.6);
const beira = add(forma([[35.0, TOPO - 0.75], [35.15, TOPO + 0.02], [36.9, TOPO + 0.02], [37.05, TOPO - 0.75]], C.rocha[4], { contorno: { largura: 5 } }), 0, 0, 6.62);
/* ---------- elenco ---------- */
const erasto = add(A.erastoEmPe(), 36.4, TOPO - 0.5, 6.4);
erasto.children[6].visible = false; erasto.userData.bracoD.children[2].visible = false;   // sem cilindro nem arpão
const bracoEsq = erasto.children[8];
const bracoD = erasto.userData.bracoD, bracoE = bracoEsq, cabE = erasto.userData.cab;
const gust = add(A.mergulhador({ roupa: C.gustRoupa, faixa: C.gustGarrafa, garrafa: C.gustGarrafa, nadadeira: C.gustGarrafa, capacete: true, arpao: false, saco: false }), 33.1, -11.5, 6.45);
const riv = add(A.mergulhador({ roupa: '#2e5e4e', faixa: '#f2c230', garrafa: '#cdd5dc', nadadeira: '#f2c230', capacete: true, arpao: false, saco: false }), 33.1, -11.5, 6.47);
const nada = add(A.mergulhador({ arpao: false, saco: false }), 0, 0, 6.5);
const rivPe = add(A.pessoa({ camisa: '#2e5e4e', calca: '#2e5e4e', sapato: '#15151c', chapeu: 'capacete', faixa: '#f2c230' }), 34, TOPO, 6.7);
const luzG = A.luzLanterna(); gust.userData.braco.add(luzG); luzG.position.set(0.42, 0, 0.6);
const luzR = A.luzLanterna(); riv.userData.braco.add(luzR); luzR.position.set(0.42, 0, 0.6);
const luzN = A.luzLanterna(); nada.userData.braco.add(luzN); luzN.position.set(0.42, 0, 0.6);
const cil = [0, 1].map(i => { const c = add(A.garrafaReserva(), 35.0 + i * 0.25, TOPO + 0.14 + i * 0.2, 6.65); return c; });
const bolhas = Array.from({ length: 26 }, (_, i) => add(A.bolha(0.06 + (i % 4) * 0.02), 0, 0, 6.66));
const gotas = Array.from({ length: 6 }, () => add(A.gota(0.07), 0, 0, 6.8));
const aneis = [0, 1, 2].map(() => add(A.anel(), 33.4, A.LAGOA_Y, 6.82));
/* superfície */
const pai = add(A.pessoa({ camisa: C.camisa, calca: C.calca, chapeu: 'palha', pele: C.pelePai, cabelo: C.bigode, bigode: true }), -4.2, 0, 6);
const mulher = add(A.pessoa({ vestido: '#8e3b5a', xale: '#d9a441', cabelo: '#1c1410', pele: C.pelePai }), -3.2, 0, 6.05);
const filhos = [add(A.pessoa({ camisa: '#3b6ea5', pele: C.pele }), -5.0, 0, 6.1), add(A.pessoa({ vestido: '#2f8a6b', xale: '#f4f1e8', pele: C.pele }), -5.75, 0, 6.12)];
filhos.forEach(f => f.scale.setScalar(0.66));
const eSup = add(A.erastoEmPe(), -3.6, 0, 6.2); eSup.children[6].visible = false; eSup.userData.bracoD.children[2].visible = false;
const sup = [add(A.pessoa({ mergulho: true, camisa: C.gustRoupa, faixa: C.gustGarrafa, garrafa: C.gustGarrafa, chapeu: 'capacete', barba: '#b98a58', pele: '#e2b08f' }), 5.2, 0, 6), add(A.pessoa({ mergulho: true, camisa: '#2e5e4e', faixa: '#f2c230', chapeu: 'capacete', pele: C.pelePai }), 6.1, 0, 6.02)];
const casa = new THREE.Group(); scene.add(casa); casa.position.set(-4.3, 0, 5);
casa.add(forma([[-1.9, 0], [1.9, 0], [1.9, 2.5], [-1.9, 2.5]], '#e8c98f', { contorno: { largura: 6 } }));
const telhado = forma([[-2.35, 2.45], [2.35, 2.45], [0, 4.0]], '#b5523b', { contorno: { largura: 6 } }); telhado.position.z = 0.02; casa.add(telhado);
const porta = retangulo(0.95, 1.9, '#6b4a33', { contorno: { largura: 5 } }); porta.position.set(0, 0.95, 0.03); casa.add(porta);
[-1.15, 1.15].forEach(x => { const j = retangulo(0.65, 0.65, '#a8e6f0', { contorno: { largura: 5 } }); j.position.set(x, 1.5, 0.03); casa.add(j); });

/* caminho da lembrança (frase 7) e da saída (18): pela fissura */
const sobe = caminho([[0, 22.0, -18.6], [0.18, 26.0, -20.6], [0.34, 30.0, -23.6], [0.46, 31.6, -23.8], [0.62, 32.6, -17.5], [0.78, 33.05, -13], [0.9, 33.3, -11.5], [1, 34.3, -10.9]]);
const desce = caminho([[0, 34.0, -11.3], [0.18, 33.1, -12.0], [0.45, 32.8, -15.5], [0.75, 32.1, -20.5], [1, 30.0, -24.0]]);

const L = (lista, x) => { let i = 0; while (i < lista.length - 2 && x >= lista[i + 1][0]) i++; const [a, b] = [lista[i], lista[i + 1]], k = ease((x - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
/* câmera por frase: [x, y, altura] no começo e no fim */
const CAM = {
  1: [[35.95, -9.6, 4.8], [34.6, -9.9, 8.2]], 2: [[34.6, -9.9, 8.2], [34.6, -9.9, 7.8]], 3: [[34.6, -9.9, 7.8], [34.6, -9.9, 7.6]], 4: [[34.6, -9.8, 7.8], [34.6, -9.8, 8.2]],
  5: [[34.4, -10.2, 8], [33.4, -13, 9]], 6: [[35.95, -9.5, 5.2], [35.95, -9.5, 4.2]], 8: [[35.95, -9.6, 5.5], [35.95, -9.5, 4.6]], 9: [[35.3, -9.2, 7.5], [35.3, -9.3, 7.0]],
  10: [[35.2, -10.0, 5.6], [35.2, -10.0, 5.2]], 11: [[35.75, -9.7, 6.0], [35.75, -9.7, 5.6]], 12: [[35.95, -8.6, 7.5], [35.95, -8.6, 7.2]], 13: [[35.95, -8.6, 7.2], [35.95, -8.8, 6.6]],
  14: [[34.6, -10.0, 8.4], [34.5, -10.1, 8.0]], 15: [[34.5, -10.2, 8.8], [34.5, -10.0, 8.4]], 16: [[34.7, -9.6, 7.8], [34.5, -9.7, 7.8]], 17: [[34.5, -11.0, 5.0], [34.5, -11.0, 4.4]],
  19: [[-2.6, 0.9, 11], [-3.95, 1.0, 9.0]], 21: [[-4.0, 1.9, 9.5], [-4.1, 1.7, 8.6]], 22: [[-4.3, 1.3, 7.2], [-4.3, 1.2, 6.6]], 23: [[-4.3, 1.4, 7.6], [-4.3, 1.5, 8.4]],
};
const nAtual = t => { let n = 1; while (n < S.length && t >= ini(n + 1)) n++; return n; };
const palavra = (PAL, alvo, n) => (PAL.find(p => p.a >= ini(n) - 0.05 && p.w.toLowerCase().startsWith(alvo)) || { a: ini(n) + 1 }).a;
let blocos = [], PAL = [];

function cena(t) {
  const n = nAtual(t), k = u(t, n), tl = t - ini(n);
  /* câmera */
  let c;
  if (n === 7) { const p = sobe.pos(k); c = [p[0] + 0.2, p[1] + 0.9, lerp(9, 7, seg(k, 0.7, 1))]; }
  else if (n === 18) { const p = desce.pos(seg(k, 0, 1)); c = [p[0], p[1] + 0.6, 7.5]; }
  else if (n === 20) c = [-4, 1.5, 8];
  else { const [a, b] = CAM[n] || CAM[1]; c = a.map((v, i) => lerp(v, b[i], ease(k))); }
  const ch = c[2] / PALCO.s, mpp = ch / 1920; enquadrar(camera, c[0] + (540 - PALCO.cx) * mpp, c[1] - (960 - PALCO.cy) * mpp, ch); ajustarTracos(W, H, Math.pow(16 / ch, 0.35));
  mundo.userData.animar(t); fundo.userData.tunelEscuro(0.45);
  /* escuro */
  let e = 0.55; if (n === 1) e = lerp(0.8, 0.6, seg(k, 0.4, 0.9)); if (n === 6) e = 0.5; if (n === 7) e = 0.25; if (n === 8) e = lerp(0.6, 0.95, seg(k, 0, 0.5)); if (n === 9 || n === 11 || n === 10) e = 0.42; if (n === 12 || n === 13) e = 0.5; if (n === 14) e = lerp(0.66, 0.35, seg(k, 0.55, 0.9)); if (n >= 15) e = 0.42; if (n >= 19) e = 0;
  fundo.userData.escuro(e);
  const naGruta = n <= 17; rocha.visible = beira.visible = nicho.visible = n <= 18;
  /* Erasto na gruta */
  erasto.visible = (naGruta && n !== 7 && n !== 17 && n !== 16) || (n === 7 && k > 0.93);
  let ex = 35.95, ey = TOPO - 0.5, rot = 0, mao = 0.05, maoE = -0.05, agacha = 0, olhar = [-0.6, 0];
  if (n === 9) olhar = [Math.sin(t * 2), 0.5];
  if (n === 10) { ex = 34.95; ey = TOPO - 0.45; agacha = 1; mao = lerp(0.4, -2.3, 0.5 + 0.5 * Math.sin(tl * 3)); olhar = [-0.6, -0.8]; }
  if (n === 11) { const p3 = k < 0.34 ? 0 : k < 0.67 ? 1 : 2;
    if (p3 === 0) { ex = 36.55; ey = TOPO + 0.33; rot = Math.PI / 2; } else if (p3 === 1) { agacha = 1; mao = -2.55; maoE = 2.55; olhar = [0, 0.8]; } else { ex = 34.95; ey = TOPO - 0.45; agacha = 1; mao = lerp(0.4, -2.3, 0.5 + 0.5 * Math.sin(tl * 5)); olhar = [-0.6, -0.8]; } }
  if (n === 14) { agacha = 1; if (k < 0.55) { mao = -2.55; maoE = 2.55; olhar = [0, -0.2]; } else olhar = [-1, -0.2]; }
  if (n === 13) olhar = [0, 0];
  erasto.position.set(ex, ey, 6.4); erasto.rotation.z = rot; erasto.userData.pose({ t, mascara: 0, olhar, agacha }); bracoD.rotation.z = mao; bracoE.rotation.z = maoE;
  /* Gust */
  gust.visible = false; luzG.visible = false;
  const boiando = (m, x, d = 1, ang = 1.2) => { m.visible = true; m.position.set(x, -11.55 + Math.sin(t * 1.6 + x) * 0.04, 6.45); m.userData.pose({ t, angulo: ang, dir: d, parado: true, olhar: [1, 0] }); };
  if (n <= 4) { boiando(gust, 33.35); luzG.visible = true; }
  if (n === 5) { const d = seg(k, 0.35, 1); gust.visible = true; luzG.visible = true; gust.position.set(lerp(33.35, 32.9, d), lerp(-11.55, -15.5, d), 6.45); gust.userData.pose({ t, angulo: lerp(1.2, -Math.PI / 2 + 0.25, seg(k, 0.2, 0.55)), dir: 1, chute: 1.3, parado: d === 0 }); }
  riv.visible = false; luzR.visible = false;
  if (n === 15) { const d = seg(k, 0, 0.8); [[gust, 33.9, 0, luzG], [riv, 33.0, 0.14, luzR]].forEach(([m, x, atraso, l]) => { const q = seg(k, atraso, 0.66 + atraso); m.visible = true; l.visible = true; m.position.set(lerp(32.9, x, q), lerp(-15.5, -11.55, q), m === gust ? 6.45 : 6.47); m.userData.pose({ t, angulo: lerp(Math.PI / 2, 1.0, q), dir: 1, chute: q < 1 ? 1.2 : 0.4, parado: q >= 1 }); }); }
  if (n === 16) { boiando(gust, 33.0); luzG.visible = true; }
  if (n === 14 && k > 0.6) { gust.visible = true; luzG.visible = true; gust.position.set(32.95, lerp(-13.4, -11.6, seg(k, 0.6, 0.95)), 6.45); gust.userData.pose({ t, angulo: 1.25, dir: 1, parado: true }); }
  /* lembrança: Erasto nadando */
  nada.visible = false; luzN.visible = false;
  if (n === 7 && k <= 0.93) { const p = sobe.pos(k), a = sobe.pos(Math.max(0, k - 0.02)), b = sobe.pos(Math.min(1, k + 0.02)); const dx = b[0] - a[0], dy = b[1] - a[1]; nada.visible = true; nada.position.set(p[0], p[1], 6.5); nada.userData.pose({ t, chute: 1.4, angulo: Math.atan2(dy, Math.abs(dx)), dir: dx < 0 ? -1 : 1 }); }
  /* Rivera a pé e Erasto caminhando até a água (16) */
  rivPe.visible = n === 16; cil.forEach(c => c.visible = n === 16 || n === 17);
  if (n === 16) { const vai = seg(k, 0.02, 0.4), volta = seg(k, 0.52, 0.95); const xr = volta > 0 ? lerp(35.35, 34.3, volta) : lerp(34.2, 35.35, vai);
    rivPe.position.set(xr, TOPO, 6.7); rivPe.userData.pose({ t, andar: (vai > 0 && vai < 1) || (volta > 0 && volta < 1) ? 1 : 0, dir: volta > 0 ? -1 : 1, olhar: [1, 0] });
    erasto.visible = true; const xe = lerp(36.15, 35.1, volta); erasto.position.set(xe, lerp(TOPO - 0.5, TOPO, seg(k, 0.4, 0.55)), 6.68); bracoD.rotation.z = 0.05; }
  /* regulador (17): os dois na beira, Erasto com o bocal */
  if (n === 17) { nada.visible = true; nada.position.set(35.2, -11.25 + Math.sin(t * 1.4) * 0.03, 6.75); nada.userData.pose({ t, angulo: 0.45, dir: -1, parado: true }); boiando(riv, 33.4, 1, 1.0); riv.position.z = 6.72; }
  /* saída (18) */
  if (n === 18) { [[nada, 0.09, luzN], [riv, 0, luzR]].forEach(([m, adianta, l]) => { const q = clamp(k + adianta); const p = desce.pos(q), a = desce.pos(Math.max(0, q - 0.02)), b = desce.pos(Math.min(1, q + 0.02)); const dx = b[0] - a[0], dy = b[1] - a[1]; m.visible = true; l.visible = m === riv; m.position.set(p[0] + (m === riv ? 0.25 : -0.1), p[1], m === riv ? 6.47 : 6.5); m.userData.pose({ t: t + adianta * 9, chute: 1.1, angulo: Math.atan2(dy, Math.abs(dx)), dir: dx < 0 ? -1 : 1 }); }); }
  /* bolhas */
  bolhas.forEach((b, i) => { let on = false, x = 0, y = 0;
    const f = (t * 0.7 + i * 0.137) % 1;
    if (n === 14 && k > 0.2) { on = true; x = 32.9 + Math.sin(i * 7.1) * 0.55; y = lerp(-12.3, -10.6, f); }
    else if (n === 5 && k > 0.45 && i < 14) { on = true; x = gust.position.x + Math.sin(i * 5) * 0.3; y = gust.position.y + 0.5 + f * 1.8; }
    else if (n === 18 && i < 18) { const m = i % 2 ? riv : nada; on = true; x = m.position.x + Math.sin(i * 5) * 0.2; y = m.position.y + 0.4 + f * 1.8; }
    b.visible = on; if (on) b.position.set(x, y, 6.66); });
  /* gotas e anéis na água */
  const bebendo = n === 10 || (n === 11 && k >= 0.67);
  gotas.forEach((g, i) => { const f = (t * 1.6 + i / 6) % 1; g.visible = bebendo; g.position.set(35.0 + Math.sin(i * 3) * 0.15, lerp(-9.7, A.LAGOA_Y, f * f), 6.8); });
  aneis.forEach((a, i) => { const f = (t * 0.55 + i / 3) % 1; a.visible = (n === 9 || bebendo); a.scale.set(0.2 + f * 1.5, (0.2 + f * 1.5) * 0.25, 1); a.position.set(bebendo ? 34.6 : 33.7, A.LAGOA_Y, 6.82); a.material && (a.material.opacity = 0.7 * (1 - f)); });
  /* superfície */
  const fora = n >= 19; casa.visible = n >= 21; pai.visible = fora; mulher.visible = fora; filhos.forEach(f => f.visible = n >= 21); eSup.visible = fora; sup.forEach(s => s.visible = n === 19);
  if (fora) {
    const chega = n === 19 ? seg(k, 0.25, 0.75) : 1;
    pai.position.set(n >= 21 ? -5.55 : -5.3, 0, 6); mulher.position.set(n >= 21 ? -2.75 : -4.35, 0, 6.05);
    filhos[0].position.set(-4.55, 0, 6.25); filhos[1].position.set(-3.45, 0, 6.27);
    eSup.position.set(n === 19 ? lerp(-2.7, -3.3, chega) : -3.95, 0, 6.2);
    if (n === 21) { const q = seg(k, 0, 0.7); eSup.position.x = lerp(-2.2, -3.95, q); }
    pai.userData.pose({ t, olhar: [1, 0], mascara: 0 }); mulher.userData.pose({ t: t + 1, olhar: [1, 0] });
    filhos.forEach((f, i) => { f.userData.pose({ t: t + i, olhar: [1, 0.6], andar: n === 22 ? 0 : 0 }); if (n >= 22) f.position.y = Math.max(0, Math.sin(t * 5 + i * 2)) * 0.1; });
    eSup.userData.pose({ t, mascara: 0, olhar: n === 22 && k < 0.5 ? [0, 1] : [-0.6, -0.2] });
    sup.forEach((s, i) => { s.position.set(5.0 + i * 0.95 - (i ? 0 : 0), 0, 6 + i * 0.02); s.userData.pose({ t: t + i, dir: -1, olhar: [1, 0], mascara: 0 }); });
  }

  return quadro(scene, (ctx, W, H) => {
    const s = W / 1080, ox = (PALCO.cx - 540 * PALCO.s) * s, oy = (PALCO.cy - 960 * PALCO.s) * s;
    const P = (x, y) => { const p = paraTela(camera, x, y, W, H); return [(p[0] - ox) / PALCO.s, (p[1] - oy) / PALCO.s]; };
    G.vinheta(ctx, W, H, fora ? 0 : 0.35);
    if (n === 8 && k > 0.35) { const a = seg(k, 0.35, 0.55); for (const dx of [-0.04, 0.14]) { const p = paraTela(camera, ex + dx, ey + 1.58, W, H); ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.arc(p[0], p[1], 13 * s, 0, 7); ctx.fill(); ctx.fillStyle = `rgba(10,10,14,${a})`; ctx.beginPath(); ctx.arc(p[0] + Math.sin(t * 2) * 4 * s, p[1], 6 * s, 0, 7); ctx.fill(); } }
    ctx.save(); ctx.translate(ox, oy); ctx.scale(PALCO.s, PALCO.s);
    const cabE_ = () => P(ex + 0.05, ey + 2.0), cabG = () => P(gust.position.x + 0.2, gust.position.y + 0.75);
    G.pilula(ctx, W, H, ['PARTE 2', 'HISTÓRIA REAL'], n === 1 ? J(t, 0.05, fim(1), 0.25) : 0, 0, 0.112);
    if (n === 1) { const ts = palavra(PAL, 'sim', 1); G.balao(ctx, W, H, 'SIM.', cabE_(), [W * 0.62, H * 0.25], J(t, ts - 0.1, fim(1) + 0.2, 0.15), 90); }
    if (n === 2) { G.balao(ctx, W, H, 'COMO VOCÊ SE CHAMA?', cabG(), [W * 0.42, H * 0.22], J(t, ini(2), palavra(PAL, 'era', 2) - 0.05, 0.15), 50); const te = palavra(PAL, 'era', 2); G.balao(ctx, W, H, 'ERASTO.', cabE_(), [W * 0.66, H * 0.25], J(t, te, fim(2) + 0.2, 0.15), 70); G.cracha(ctx, W, H, 'PESCADOR SUBMARINO · 31', 'ERASTO VALDEZ', J(t, te, fim(2), 0.3), 0.13); }
    if (n === 3) { const te = palavra(PAL, 'estou', 3); G.balao(ctx, W, H, 'HÁ DUAS SEMANAS?', cabG(), [W * 0.42, H * 0.22], J(t, ini(3), te - 0.05, 0.15), 56); G.balao(ctx, W, H, 'ESTOU.', cabE_(), [W * 0.64, H * 0.24], J(t, te - 0.05, fim(3) + 0.2, 0.15), 80); }
    if (n === 4) G.balao(ctx, W, H, 'SUA FAMÍLIA ESTÁ LÁ FORA.', cabG(), [W * 0.5, H * 0.22], J(t, ini(4), fim(4), 0.15), 52);
    if (n === 5) G.titulo(ctx, W, H, [['BUSCAR'], ['AJUDA', C.destaque]], J(t, ini(5) + 0.4 * (fim(5) - ini(5)), fim(5), 0.2), 0.16, 92);
    if (n === 6) G.titulo(ctx, W, H, [['COMO?', C.destaque]], J(t, ini(6), fim(6), 0.2), 0.17, 130);
    if (n === 7) G.titulo(ctx, W, H, [['SEM'], ['SAÍDA', '#ff5a4a']], J(t, ini(7) + 0.5, ini(7) + 3, 0.25), 0.16, 100);
    if (n === 8) G.titulo(ctx, W, H, [['ZERO'], ['LUZ', C.destaque]], J(t, ini(8), fim(8), 0.2), 0.17, 110);
    if (n === 9) { G.titulo(ctx, W, H, [['DIA'], ['OU'], ['NOITE?', C.destaque]], J(t, ini(9), fim(9), 0.25), 0.16, 90); }
    if (n === 10) G.titulo(ctx, W, H, [['SEM'], ['COMIDA', '#ff5a4a']], J(t, ini(10), fim(10), 0.25), 0.16, 100);
    if (n === 11) { const p3 = k < 0.34 ? 'DORMIA' : k < 0.67 ? 'REZAVA' : 'BEBIA ÁGUA'; G.titulo(ctx, W, H, [[p3, C.destaque]], J(t, ini(11), fim(11), 0.15), 0.17, 110); }
    if (n === 12) G.titulo(ctx, W, H, [['3 DIAS?']], J(t, ini(12), fim(12), 0.2), 0.2, 150);
    if (n === 13) G.titulo(ctx, W, H, [['15 DIAS', '#ff5a4a']], J(t, ini(13), fim(13), 0.15), 0.2, 180);
    if (n === 14) G.titulo(ctx, W, H, [['UMA'], ['LUZ', C.destaque]], J(t, ini(14) + 0.65 * (fim(14) - ini(14)), fim(14), 0.2), 0.16, 110);
    if (n === 15) G.cracha(ctx, W, H, 'MERGULHADOR (MÉXICO)', 'ROSALINO RIVERA', J(t, ini(15) + 0.5, fim(15), 0.3), 0.15);
    if (n === 16) G.titulo(ctx, W, H, [['ATÉ A'], ['ÁGUA', C.destaque]], J(t, ini(16) + 0.55 * (fim(16) - ini(16)), fim(16), 0.2), 0.16, 96);
    if (n === 17) { const a = P(nada.position.x - 0.86, nada.position.y + 0.28); G.rotulo(ctx, W, H, 'REGULADOR', a, [W * 0.38, H * 0.2], J(t, ini(17) + 0.4, fim(17), 0.25)); }
    if (n === 18) { const a = P(nada.position.x, nada.position.y), b = P(riv.position.x, riv.position.y); ctx.strokeStyle = '#f2c230'; ctx.lineWidth = 9 * s; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + 110 * s, (a[1] + b[1]) / 2, b[0], b[1]); ctx.stroke(); }
    if (n === 19) G.titulo(ctx, W, H, [['7 DE'], ['AGOSTO', C.destaque]], J(t, ini(19), fim(19), 0.25), 0.16, 110);
    if (n === 20) { ctx.restore(); hospital(ctx, W, H, t, k); ctx.save(); ctx.translate(ox, oy); ctx.scale(PALCO.s, PALCO.s); G.titulo(ctx, W, H, [['HOSPITAL', C.destaque]], J(t, ini(20), fim(20), 0.2), 0.16, 110); }
    if (n === 21) G.titulo(ctx, W, H, [['EM'], ['CASA', C.destaque]], J(t, ini(21), fim(21), 0.2), 0.14, 110);
    if (n === 22) G.balao(ctx, W, H, 'OBRIGADO, DEUS.', P(eSup.position.x, 2.05), [W * 0.5, H * 0.24], J(t, ini(22), fim(22), 0.2), 66);
    if (n === 23) G.titulo(ctx, W, H, [['SEGUE O'], ['PERFIL', C.destaque]], J(t, ini(23), DUR + 1, 0.3), 0.18, 104);
    ctx.restore();
    desenharLegenda(ctx, W, H, blocos, t, LEGENDA);
  });
}
/* quarto de hospital (desenho plano na tela): cama, soro e Erasto deitado */
function hospital(c, W, H, t, k) {
  const s = W / 1080; c.save(); c.scale(s, s); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#15151c';
  const ret = (x, y, w, h, cor, r = 16) => { c.fillStyle = cor; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); c.stroke(); };
  const circ = (x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke(); };
  c.fillStyle = '#cfe6e4'; c.fillRect(0, 0, 1080, 1920); c.fillStyle = '#b9a58a'; c.fillRect(0, 1270, 1080, 650);
  ret(690, 480, 260, 300, '#eaf6fb'); c.beginPath(); c.moveTo(820, 480); c.lineTo(820, 780); c.moveTo(690, 630); c.lineTo(950, 630); c.stroke();
  ret(140, 500, 150, 150, '#ffffff'); c.fillStyle = '#e0412b'; c.fillRect(197, 525, 36, 100); c.fillRect(165, 557, 100, 36);
  ret(190, 760, 16, 520, '#8c939e', 6); ret(150, 700, 100, 150, '#e8f4ff', 30); c.beginPath(); c.moveTo(200, 850); c.quadraticCurveTo(260, 1020, 400, 1040); c.stroke();
  ret(250, 1150, 40, 170, '#8c939e', 8); ret(800, 1150, 40, 170, '#8c939e', 8); ret(230, 880, 60, 320, '#8c939e', 14);
  ret(250, 1080, 620, 100, '#ffffff', 30);
  ret(300, 960, 200, 130, '#f4f1e8', 60);
  const by = Math.sin(t * 2) * 3; circ(420, 955 + by, 82, C.pele);
  c.fillStyle = C.roupa; c.beginPath(); c.arc(420, 945 + by, 84, Math.PI * 1.02, Math.PI * 1.98); c.fill();
  for (const x of [398, 455]) { c.beginPath(); c.lineWidth = 7; c.arc(x, 955 + by, 14, 0.1, Math.PI - 0.1); c.stroke(); }
  c.beginPath(); c.moveTo(405, 998 + by); c.quadraticCurveTo(428, 1008 + by, 450, 996 + by); c.stroke();
  ret(480, 1015, 390, 110, '#4d9bd6', 50); ret(380, 1055, 190, 46, C.pele, 23);
  c.restore();
}
for (const f of FONTES) await carregarFonte(f.nome, f.url, f.peso);
const TXT = await (await fetch('../narracao/palavras.txt')).text();
PAL = TXT.split(';').map(x => { const [w, a] = x.split('|'); return { w: w.replace(/["“”'.]/g, ''), a: +a }; });
blocos = blocosDeLegenda(TXT, DUR, { ...LEGENDA });
window.frame = (t) => cena(t);
window.READY = true;
