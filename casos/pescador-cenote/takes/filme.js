/* Filme inteiro (0 a 117 s), uma página só, tempo absoluto do vídeo. Plano de tomadas em PLANO.md; cada bloco abaixo diz qual frase da narração ele ilustra.
   Nada aqui lê a pasta referencia: só peças desenhadas (pecas.js), gráficos (graficos.js) e as palavras da narração (narracao/palavras.txt). */
import { THREE, lerp, clamp, ease } from '../../../nucleo/core.js';
import { criarPalco, enquadrar, paraTela } from '../../../nucleo/palco.js';
import { ajustarTracos, caminho } from '../../../nucleo/plano2d.js';
import { blocosDeLegenda, desenharLegenda, carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import { LEGENDA, FONTES, C } from '../estilo.js';
import * as G from '../graficos.js';

/* tempo: a narração manda. tempo.json liga cada frase da voz nova ao ponto da cena que a ilustra; T(tv) = tempo da cena no instante tv do vídeo. */
const TEMPO = await (await fetch('../narracao/tempo.json')).json();
const DUR = TEMPO.dur;
function T(tv) { const p = TEMPO.pontos; let i = 0; while (i < p.length - 2 && tv >= p[i + 1][0]) i++; const [a, b] = [p[i], p[i + 1]]; return a[1] + (tv - a[0]) * (b[1] - a[1]) / (b[0] - a[0]); }
/* área segura (Shared/regras/AREA_SEGURA.md): um ajuste único do palco. O ponto (540,960) vai para (505,925) com escala 0,91. */
const PALCO = { s: 0.91, cx: 505, cy: 925 };
const { W, H, camera, quadro } = criarPalco({ orto: 16 });
const scene = new THREE.Scene();
const mundo = A.mundo(); scene.add(mundo);
const fundo = A.profundezas(); scene.add(fundo);
const noite = A.ceuNoite(); scene.add(noite);
const seg = (t, a, b) => ease((t - a) / (b - a));
const J = G.janela;
let sem = 5; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;
const add = (o, z) => { o.position.z = z; scene.add(o); return o; };

/* ---------- elenco ---------- */
const pai = add(A.pai(), 6); pai.position.set(-3.9, 0, 6);
const emPe = add(A.erastoEmPe(), 6.2); emPe.position.set(-3.1, 0, 6.2);
const erasto = add(A.mergulhador(), 6.4);
const fish = add(A.peixe(), 5.5);
const luzE = A.luzLanterna(); erasto.userData.braco.add(luzE); luzE.position.set(0.42, 0, 0.6);
const mae = add(A.pessoa({ vestido: '#8e3b5a', xale: '#d9a441', cabelo: '#1c1410', pele: C.pelePai }), 5.9);
const marinhaSup = [0, 1, 2].map(i => add(A.pessoa({ mergulho: true, camisa: C.marinha, faixa: C.marinhaFaixa, chapeu: 'capacete', pele: i === 1 ? C.pelePai : C.pele }), 6.0 + i * 0.05));
const marinhaAgua = [0, 1, 2].map(i => { const m = add(A.mergulhador({ roupa: C.marinha, faixa: C.marinhaFaixa, nadadeira: '#e9eef5', capacete: true, arpao: false, saco: false }), 6.42 + i * 0.03);
  const l = A.luzLanterna(); m.userData.braco.add(l); l.position.set(0.42, 0, 0.6); m.userData.luz = l; return m; });
const gustSup = add(A.pessoa({ mergulho: true, camisa: C.gustRoupa, faixa: C.gustGarrafa, garrafa: C.gustGarrafa, chapeu: 'capacete', barba: '#b98a58', pele: '#e2b08f' }), 6.1);
const gust = add(A.mergulhador({ roupa: C.gustRoupa, faixa: C.gustGarrafa, garrafa: C.gustGarrafa, nadadeira: C.gustGarrafa, capacete: true, arpao: false, saco: false }), 6.4);
const luzG = A.luzLanterna(); gust.userData.braco.add(luzG); luzG.position.set(0.42, 0, 0.6);
const lampG = A.luzLanterna(); gust.userData.lampada.add(lampG); lampG.position.set(0.05, 0, 0.6); lampG.scale.setScalar(1.25);
/* objetos */
const arpaoChao = add(A.arpaoSolto(), 5.6);
const garrafa = add(A.garrafaReserva(), 5.6); garrafa.position.set(A.GARRAFA_CHAO[0], A.GARRAFA_CHAO[1], 5.6); garrafa.rotation.z = 0.12;
const saco = add(A.sacoPeixes(), 5.62); saco.position.set(A.SACO_CHAO[0], A.SACO_CHAO[1], 5.62);
const estaca = add(A.estaca(), 6.05); estaca.position.set(4.55, 0, 6.05);
const coroas = [0, 1, 2, 3, 4, 5].map(() => add(A.coroa(), 6.75));

/* ---------- caminhos ---------- */
/* peixe (0 a 20,6 s): dentro da fenda vai devagar, para a lanterna pegá-lo */
const F = caminho([[0, 1.3, -5.0], [1.0, 0.6, -5.3], [1.4, 1.4, -5.8], [2.2, 4.0, -7.5], [3.0, 6.5, -9.6], [3.6, 7.6, -10.5], [4.1, 7.1, -9.2], [5.0, 4.5, -7.6], [6.0, 2.0, -6.8], [7.0, -0.5, -6.3], [8.0, -2.6, -6.7], [9.0, -3.7, -8.0], [10.0, -3.1, -9.8], [11.0, -2.7, -11.7], [11.8, -2.4, -12.5],
  [12.3, -1.5, -12.5], [12.8, 0.0, -13.35], [13.3, 1.6, -12.5], [13.8, 3.0, -13.35], [14.4, 4.4, -12.25], [15.0, 5.8, -12.7], [15.6, 7.0, -12.1], [16.1, 8.0, -11.4], [16.5, 8.9, -11.05], [17.0, 9.6, -11.2], [17.6, 10.1, -11.35], [18.2, 10.4, -11.4], [18.6, 10.9, -11.3], [19.3, 12.5, -11.5], [20.0, 14.6, -12.4], [20.6, 16.4, -12.8]]);
/* Erasto: até 15,6 s persegue o peixe com atraso; depois fenda, túneis, perde a saída */
const atraso = t => t < 9 ? 1.1 : t < 11.8 ? lerp(1.1, 0.75, (t - 9) / 2.8) : 0.75;
const kE = [[0.97, -1.62, -2.75], [1.35, -1.25, -3.5], [1.8, -0.4, -4.4]];
for (let t = 2.3; t <= 15.6; t += 0.25) { const p = F.pos(t - atraso(t)); kE.push([t, p[0] - 0.35, p[1] + 0.08]); }
kE.push([16.3, 7.0, -11.95], [17.0, 7.7, -11.3], [17.6, 7.88, -11.15], [18.25, 7.95, -11.1], [18.75, 8.85, -11.02], [19.3, 10.2, -11.25],
  [20.2, 12.6, -11.75], [21.0, 14.8, -12.55], [21.8, 17.2, -12.9], [22.6, 19.3, -13.45], [23.4, 20.5, -14.5], [24.1, 21.05, -15.5], [24.5, 21.25, -15.75], [24.8, 21.45, -16.2], [25.6, 22.6, -18.0], [26.3, 23.6, -19.3], [26.7, 24.0, -19.55],
  [27.3, 23.75, -19.4], [28.2, 23.2, -18.95], [28.9, 23.4, -19.15], [29.8, 24.6, -19.75], [30.8, 26.2, -20.45], [31.8, 27.4, -21.3], [32.8, 28.4, -22.3], [34.2, 29.0, -22.8]);
const E = caminho(kE);
/* direção forçada de Erasto (vira para voltar em 26,7 s) */
const dirE = t => (t >= 26.75 && t < 28.95) ? -1 : null;
/* Marinha: pulam (44,6 / 45,0 / 45,4), descem e ficam em volta do arpão */
const FIM_M = [[22.5, -18.25], [23.2, -19.05], [25.6, -20.15]];
const M = [0, 1, 2].map(i => { const tj = 44.6 + i * 0.4, xj = 3.3 - i * 0.55;
  return caminho([[tj + 0.3, xj, -2.6], [tj + 1.5, 5.0 - i * 0.4, -6.6], [47.0, 8.6, -11.0 - i * 0.1], [47.6, 15.5 - i * 0.6, -12.6], [48.3, FIM_M[i][0] - 0.4, FIM_M[i][1] + 0.3], [49.0, FIM_M[i][0], FIM_M[i][1]], [54.4, FIM_M[i][0] + 0.15, FIM_M[i][1] + 0.05]]); });
/* Gust: 1º mergulho (68 a 75,5), volta (83,2 a 84,8); 2º mergulho (87 a 89); corrente (91,5 a 95,9) */
const KG1 = [[68.35, 3.0, -2.9], [69.0, 4.0, -6.0], [69.6, 6.0, -9.6], [70.0, 8.6, -11.05], [70.6, 12.0, -11.6], [71.2, 15.5, -12.6], [71.8, 18.8, -13.2], [72.3, 20.6, -14.7], [72.8, 21.7, -16.8], [73.3, 23.2, -19.1], [73.8, 26.0, -20.4], [74.3, 28.2, -22.1], [74.9, 29.2, -23.3], [75.5, 29.4, -23.5]];
const G1 = caminho(KG1);
const GV = caminho([[83.1, 29.4, -23.5], [83.6, 26.5, -20.6], [84.0, 21.2, -15.9], [84.4, 12.0, -11.6], [84.7, 6.0, -9.6], [85.0, 3.6, -3.0]]);
const G2 = caminho([[87.0, 28.6, -22.6], [88.0, 29.9, -23.4], [89.0, 31.0, -23.85], [91.5, 31.4, -24.0], [92.3, 31.75, -23.6], [93.0, 32.2, -21.0], [93.9, 32.6, -17.0], [94.8, 33.0, -13.6], [95.5, 33.05, -12.3], [95.9, 33.05, -11.6], [96.5, 33.1, -11.55]]);

function rumo(P, t, base = 0.25) {
  const a = P.pos(t - base), b = P.pos(t + base); const vx = b[0] - a[0], vy = b[1] - a[1]; const v = Math.hypot(vx, vy) / (2 * base);
  const a2 = P.pos(t - 0.6), b2 = P.pos(t + 0.6); const dir = (b2[0] - a2[0]) < -0.15 ? -1 : 1;
  const ang = v < 0.25 ? 0 : clamp(Math.atan2(vy, Math.abs(vx)), -0.9, 0.9); return { dir, ang: ang * clamp(v / 0.6), v };
}
const cabeca = (P, t, d) => { const p = P.pos(t), r = rumo(P, t); const dd = d ?? r.dir; return [p[0] + Math.cos(r.ang) * 0.62 * dd, p[1] + Math.sin(r.ang) * 0.62]; };

/* cabo-guia: estaca na borda + o caminho de Gust amostrado no tempo (desenrola junto com ele) */
const pg = [[4.55, 0.1], [4.25, -0.2], [3.7, -1.2]]; for (let t = 68.35; t <= 75.5; t += 0.1) { const p = G1.pos(t); pg.push([p[0] - 0.25, p[1] - 0.18]); }
const cabo = add(A.caboGuia(pg), 5.95);
const caboU = t => t < 67.0 ? 0 : t < 68.35 ? 3 / pg.length * seg(t, 67.0, 68.3) : (3 + (pg.length - 3) * clamp((t - 68.35) / (75.5 - 68.35))) / pg.length;

/* ---------- bolhas (respiração de quem está na água) e respingos ---------- */
const bolhas = [];
const nascer = (tb, x, y, n, esp = 0.25, teto = A.AGUA_Y) => { for (let k = 0; k < n; k++) { const b = A.bolha(0.05 + rnd() * 0.07); b.userData = { tb: tb + k * 0.07, x: x + (rnd() - 0.5) * esp, y: y + (rnd() - 0.5) * esp, v: 0.9 + rnd() * 0.6, f: rnd() * 6, teto }; add(b, 6.6); bolhas.push(b); } };
nascer(0.98, -1.62, -2.9, 12, 0.7);
const respira = (P, t0, t1, passo = 1.55, d) => { for (let tb = t0; tb < t1; tb += passo) { const [x, y] = cabeca(P, tb, d ? d(tb) : undefined); nascer(tb, x, y + 0.15, 5); } };
respira(E, 2.0, 34.2); M.forEach((P, i) => respira(P, 45.2 + i * 0.4, 54.3, 1.7)); respira(G1, 68.5, 82.9, 1.6); respira(GV, 83.2, 84.9, 1.0); respira(G2, 87.1, 95.4, 1.5);
function animarBolhas(t) { for (const b of bolhas) { const u = b.userData, age = t - u.tb; const y = u.y + age * u.v, x = u.x + Math.sin(age * 4 + u.f) * 0.07;
  const noTunel = u.x > 8.6 && u.y < -10; b.visible = age > 0 && y < u.teto - 0.08 && !(noTunel && age > 0.9) && age < 9; b.position.x = x; b.position.y = y; } }
const gotas = []; for (let k = 0; k < 24; k++) { const g = A.gota(0.07 + rnd() * 0.09); g.userData = { vx: (rnd() - 0.5) * 3.4, vy: 2.8 + rnd() * 2.8 }; add(g, 6.7); gotas.push(g); }
const RESP = [[0.95, -1.62], [44.85, 3.3], [45.25, 2.75], [45.65, 2.2], [68.25, 3.3], [86.45, 3.3]];
function animarRespingos(t) {
  let ativo = null; for (const r of RESP) if (t >= r[0] && t < r[0] + 1.2) ativo = r;
  gotas.forEach((g, k) => { if (!ativo || k >= (ativo[0] < 1 ? 24 : 12)) { g.visible = false; return; } const age = t - ativo[0], u = g.userData; const y = A.AGUA_Y + u.vy * age - 9.8 * age * age / 2; g.visible = y > A.AGUA_Y - 0.05; g.position.set(ativo[1] + u.vx * age, y, 6.7); });
  RESP.forEach((r, i) => { const c = coroas[i], age = t - r[0]; c.visible = age > 0 && age < 0.75; if (!c.visible) return; c.position.set(r[1], A.AGUA_Y, 6.75); c.scale.set(0.4 + 0.9 * clamp(age / 0.35), Math.sin(Math.min(1, age / 0.75) * Math.PI) * 1.1, 1); });
}
/* lodo levantado pelas nadadeiras (21 a 23,4 e 26,4 a 28,6) */
const lodos = []; for (const [a, b] of [[20.9, 23.4], [26.3, 28.7]]) for (let tb = a; tb < b; tb += 0.16) { const l = A.lodo(0.25); const p = E.pos(tb), r = rumo(E, tb); const d = dirE(tb) ?? r.dir;
  l.userData.d = { tb, x: p[0] - d * (0.9 + rnd() * 0.5) + (rnd() - 0.5) * 0.5, y: p[1] - 0.15 + (rnd() - 0.5) * 0.5, r: 0.5 + rnd() * 0.7, f: rnd() * 6 }; add(l, 6.5); lodos.push(l); }
function animarLodo(t) { for (const l of lodos) { const u = l.userData.d, age = t - u.tb; l.visible = age > 0 && age < 5.5; if (!l.visible) continue;
  const s = 0.3 + u.r * clamp(age / 1.4) * 1.6; l.scale.setScalar(s); l.position.set(u.x + Math.sin(age * 0.6 + u.f) * 0.2, u.y + age * 0.05, 6.5); l.userData.malha.material.opacity = 0.6 * clamp(age / 0.4) * (1 - clamp((age - 3.5) / 2)); } }
/* correnteza: riscos que sobem pela fissura (91,5 a 95,7) */
const FIS = caminho(A.FISSURA.map((p, i) => [i, p[0], p[1]]));
const riscos = []; for (let k = 0; k < 16; k++) { const r = A.risco(0.7 + rnd() * 0.6); r.userData = { f: rnd(), dx: (rnd() - 0.5) * 0.5, v: 0.55 + rnd() * 0.3 }; add(r, 6.95); riscos.push(r); }
function animarRiscos(t) { const on = J(t, 91.6, 95.8, 0.3); for (const r of riscos) { r.visible = on > 0.01; if (!r.visible) continue; const u = r.userData, q = (u.f + (t - 91.6) * u.v * 0.6) % 1;
  const p = FIS.pos(q * 4), a = FIS.pos(Math.max(0, q * 4 - 0.05)); r.position.set(p[0] + u.dx, p[1] - 0.5, 6.95); r.rotation.z = Math.atan2(p[1] - a[1], p[0] - a[0]) - Math.PI / 2; r.material && (r.material.opacity = 0.55 * on); } }
/* anéis: grito (109,4 e 111,0), gota (102,65), resposta distante (113,95) */
const aneis = [[109.4, 0], [109.8, 0], [111.0, 0], [111.35, 0], [102.65, 1], [113.95, 2], [114.4, 2]].map(([tb, tipo]) => { const a = A.anel(); a.userData = { tb, tipo }; add(a, 6.97); return a; });
function animarAneis(t) { const [hx, hy] = [gust.position.x + 0.05, gust.position.y + 0.62];
  for (const a of aneis) { const u = a.userData, age = t - u.tb; const dur = u.tipo === 1 ? 1.2 : 1.6; a.visible = age > 0 && age < dur; if (!a.visible) continue;
    const r = u.tipo === 0 ? 0.4 + age * 4 : u.tipo === 1 ? 0.1 + age * 0.9 : 0.3 + age * 2.6; a.scale.set(r, u.tipo === 1 ? r * 0.3 : r, 1);
    if (u.tipo === 0) a.position.set(hx, hy, 6.97); else if (u.tipo === 1) a.position.set(34.55, A.LAGOA_Y, 6.97); else a.position.set(28.2, -8.2, 6.97);
    a.material && (a.material.opacity = (u.tipo === 2 ? 0.45 : 0.8) * (1 - age / dur)); } }
/* gota que cai da estalactite (102,1 a 102,65) */
const gotaG = add(A.gota(0.09), 6.6);

/* ---------- câmera: trechos [t, x, y, altura]; cada trecho é contínuo, a troca entre trechos é corte ---------- */
const segueE = []; for (let t = 19.3; t <= 34.2; t += 0.9) { const p = E.pos(t); const h = t < 21 ? 6.3 : t < 23.6 ? 5.4 : t < 27.5 ? 6.0 : t < 29.4 ? 5.2 : 7.5; segueE.push([t, p[0] + 0.2, p[1] + (t > 29.4 && t < 31.9 ? -1.5 : 0.6), h]); }
const segueG = []; for (let t = 68.9; t <= 74.2; t += 0.55) { const p = G1.pos(t); segueG.push([t, p[0] + 0.3, p[1] + 0.7, 7.5]); }
const segueG2 = []; for (let t = 91.5; t <= 95.6; t += 0.5) { const p = G2.pos(t); segueG2.push([t, p[0], p[1] + 0.8, 7]); }
const CAM = [
  [[0, -0.95, -2.6, 15], [0.9, -1.0, -2.9, 15], [1.6, -0.4, -4.4, 13], [2.4, 2.4, -6.6, 11.5], [3.3, 6.0, -9.2, 10], [4.4, 8.3, -10.9, 8], [5.4, 5.4, -9.0, 11], [6.7, 2.6, -7.4, 11],
    ...[7.6, 8.6].map(tt => { const p = E.pos(tt); return [tt, p[0] + 0.3, p[1] + 0.9, 9]; }),
    [9.6, -2.6, -1.7, 9.5], [10.9, 1.8, -6.6, 22], [11.7, -0.5, -11.4, 10], [13.0, 0.8, -12.0, 9], [14.4, 3.2, -12.0, 9], [15.5, 5.6, -11.6, 8.5], [16.6, 7.3, -11.3, 7.5], [17.6, 7.9, -11.2, 7], [18.6, 8.6, -11.1, 6.5], ...segueE,
    [34.9, 13, -9, 32], [35.6, -3.3, 0.9, 7.5], [36.6, -3.5, 0.9, 7], [39.4, -3.7, 1.0, 6.0], [40.6, -3.8, 1.1, 4.8], [42.5, -3.8, 1.0, 5.4]],
  [[42.6, 4.6, -0.6, 13], [44.3, 4.0, -0.7, 13.5], [46.0, 3.6, -1.0, 14], [46.9, 11, -9, 28], [48.1, 23.4, -19.2, 7.5], [50.0, 24.0, -19.6, 7.0], [52.0, 26.6, -21.0, 7.5], [54.3, 27.6, -21.8, 8]],
  [[54.4, 27.6, -21.8, 8], [55.0, 13, -9, 30], [55.7, 4.9, 0.9, 9], [57.6, 4.8, 0.9, 9], [58.8, 4.4, 0.9, 9.5]],
  [[58.75, -3.0, 1.0, 8.5], [60.6, -3.5, 1.0, 7.5], [61.9, -3.4, 1.0, 7.5], [63.0, 0.15, 1.4, 18], [64.9, 0.25, 1.4, 18]],
  [[65.0, 4.9, 1.35, 4.2], [67.0, 4.8, 1.1, 4.6], [67.9, 4.5, 0.2, 6], [68.5, 3.6, -2.0, 7.5], ...segueG, [74.6, 29.0, -22.9, 6], [75.4, 29.9, -23.65, 4.8], [79.0, 30.2, -23.8, 4.8], [80.6, 29.9, -23.5, 5.5],
    [82.6, 29.7, -23.3, 6], [83.4, 25, -18, 18], [84.2, 11, -6, 28], [85.0, 3.8, 0.4, 9.5], [86.9, 3.6, -0.8, 9.5]],
  [[87.0, 29.2, -23.0, 6.5], [89.0, 30.6, -23.6, 6], [91.5, 31.2, -23.7, 6], ...segueG2, [95.9, 33.05, -11.3, 6], [96.6, 33.2, -10.9, 5.5], [97.4, 35, -8.6, 12], [98.6, 35.2, -8.2, 14], [99.7, 35, -3.5, 26], [101.0, 35, -3.5, 26],
    [101.6, 33.9, -9.0, 8], [103.5, 33.8, -9.4, 7.5], [104.8, 33.4, -10.6, 5], [105.9, 33.25, -10.85, 3.4], [107.3, 33.25, -10.85, 3.4], [108.4, 34.0, -9.4, 9], [112.4, 34.0, -9.4, 10], [117, 34.0, -9.4, 11]],
].map(k => ({ t0: k[0][0], xy: caminho(k.map(q => [q[0], q[1], q[2]])), h: caminho(k.map(q => [q[0], q[3], 0])) }));
function cam(t) { let c = CAM[0]; for (const s of CAM) if (t >= s.t0) c = s; const [x, y] = c.xy.pos(t); return [x, y, c.h.pos(t)[0]]; }

/* ---------- escuridão ---------- */
function escuroGeral(t) {
  if (t < 20.9) return 0; if (t < 34.3) return 0.15 + 0.18 * J(t, 21, 23.5, 0.4) + 0.2 * J(t, 26.5, 29.3, 0.4);
  if (t < 46) return 0; if (t < 54.4) return 0.22 * seg(t, 46.9, 48.1); if (t < 69.9) return 0; if (t < 83.2) return 0.25 * seg(t, 69.9, 70.4);
  if (t < 87) return 0; if (t < 88.6) return 0.3; if (t < 89.03) return 0.3 + 0.5 * (Math.sin(t * 60) > 0 ? 1 : 0);
  if (t < 91.4) return 0.97; if (t < 95.75) return lerp(0.97, 0.72, seg(t, 91.4, 92.0)); if (t < 96.35) return 0.74;
  if (t < 112.4) return lerp(0.74, 0.5, seg(t, 96.35, 97.2)) - 0.25 * J(t, 104.6, 107.6, 0.5); return lerp(0.5, 0.88, seg(t, 112.4, 113.4));
}
/* céu: anoitece em 40,5 (o filho nunca subiu); amanhece com a Marinha; anoitece quando Gust volta e amanhece de novo (manhã seguinte) */
function ceu(t) { if (t < 40.3) return 0; if (t < 42.6) return 0.9 * seg(t, 40.4, 42.0); if (t < 83.6) return 0; if (t < 85.1) return 0.8 * seg(t, 83.6, 84.6); return 0.8 * (1 - seg(t, 85.2, 86.6)); }

let blocos = [];
function cena(t, tv) {
  const [cx, cy, ch0] = cam(t); const ch = ch0 / PALCO.s; const mpp = ch / 1920;   // unidades do mundo por pixel de 1080x1920
  enquadrar(camera, cx + (540 - PALCO.cx) * mpp + (t > 27.75 && t < 28.3 ? Math.sin(t * 70) * 0.06 : 0), cy - (960 - PALCO.cy) * mpp, ch); ajustarTracos(W, H, Math.pow(16 / ch, 0.35));
  mundo.userData.animar(t); noite.userData.noite(ceu(t), t);
  fundo.userData.escuro(escuroGeral(t)); fundo.userData.tunelEscuro(0.45);

  /* pai: espera, procura, mão no rosto; depois triste com a mãe */
  pai.visible = t < 42.6 || t >= 58.7;
  pai.userData.pose({ t, olhar: t < 0.9 ? [1, 0] : t > 62.8 ? [1, 0] : [0.6, -1], maoTesta: Math.max(seg(t, 9.15, 9.6) * (1 - seg(t, 11, 11.6)), seg(t, 38.7, 39.1), seg(t, 59.0, 59.4) * 0.35), preocupado: Math.max(seg(t, 9.2, 9.8) * 0.5, seg(t, 36.6, 38) * 0.7, t > 59 ? 0.9 : 0) });
  /* Erasto em pé: abaixa a máscara, agacha, pula */
  { const tau = t - 0.42; emPe.visible = t < 0.97;
    if (tau < 0) { emPe.position.set(-3.1, 0, 6.2); emPe.rotation.z = 0; emPe.userData.pose({ t, mascara: seg(t, 0.08, 0.3), agacha: seg(t, 0.28, 0.42), olhar: [0.6, -0.6] }); }
    else { emPe.position.set(-3.1 + 1.48 * clamp(tau / 0.55), 6.27 * tau - 39.3 * tau * tau / 2, 6.2); emPe.rotation.z = -0.15 * clamp(tau / 0.4); emPe.userData.pose({ t, mascara: 1, olhar: [0.3, -1], bracos: 1 }); } }
  /* Erasto nadando (0,97 a 34,3) */
  erasto.visible = t >= 0.97 && t < 34.3;
  if (erasto.visible) { const p = E.pos(t), r = rumo(E, t); let ang = r.ang, dir = dirE(t) ?? r.dir; if (t < 1.6) { ang = lerp(Math.PI / 2, ang, seg(t, 1.0, 1.6)); dir = 1; }
    const recuo = J(t, 24.3, 24.85, 0.12); /* encosta na ponta afiada e recolhe a mão */
    erasto.position.set(p[0] - recuo * 0.15, p[1] + recuo * 0.12, 6.4);
    erasto.userData.pose({ t, chute: clamp(0.4 + r.v / 2.2, 0.4, 1.6) * (t > 26.7 && t < 29 ? 1.5 : 1), mira: t < 26.9 ? Math.max(seg(t, 7.6, 7.9) * (1 - seg(t, 8.9, 9.2)), 0.25) : 0, angulo: ang, dir, semArpao: t >= 26.95, bracoExtra: -0.9 * recuo + (t > 29.4 ? Math.sin(t * 2.3) * 0.25 : 0), olhar: t > 26.7 && t < 29.4 ? [Math.sin(t * 5), 0.3] : [1, 0] }); }
  /* lanterna de Erasto: acende em 18,1 (pisca uma vez) */
  { const on = t >= 18.1 ? (t < 18.16 ? 1 : t < 18.22 ? 0 : 1) : 0; luzE.visible = on > 0; luzE.scale.setScalar(on ? 0.85 + 0.15 * seg(t, 18.1, 18.4) : 1); }
  /* peixe */
  fish.visible = t < 20.6; if (fish.visible) { const p = F.pos(t), r = rumo(F, t, 0.12); fish.position.set(p[0], p[1], 5.5); fish.userData.pose({ t, nado: clamp(r.v / 2, 0.5, 2), dir: r.dir, angulo: r.ang }); }
  /* arpão cai da mão em 26,95 e fica no chão do túnel */
  arpaoChao.visible = t >= 26.95; if (arpaoChao.visible) { const p0 = E.pos(26.95), u = seg(t, 26.95, 27.9); arpaoChao.position.set(lerp(p0[0] - 0.3, A.ARPAO_CHAO[0], u), lerp(p0[1] - 0.2, A.ARPAO_CHAO[1], u), 5.6); arpaoChao.rotation.z = lerp(-0.5, 0.08, u) + Math.sin(t * 3) * 0.05 * (1 - u); }
  /* garrafa vazia e saco: só aparecem quando Gust chega (antes, a câmera nunca passa ali) */
  garrafa.visible = saco.visible = t > 70;

  /* Marinha na superfície: chegam pela direita (42,7 a 44,1), pulam; voltam de cabeça baixa (55,6) e vão embora (57,9) */
  marinhaSup.forEach((m, i) => { const xs = 4.75 + i * 0.75, tj = 44.6 + i * 0.4;
    if (t < 54) { m.visible = t >= 42.6 && t < tj + 0.32; const u = seg(t, 42.7 + i * 0.15, 44.1 + i * 0.15); const tau = t - tj;
      if (tau < 0) { m.position.set(lerp(11.5 + i * 0.8, xs, u), 0, 6.0 + i * 0.05); m.rotation.z = 0; m.userData.pose({ t, andar: u > 0 && u < 1 ? 1 : 0, dir: -1, mascara: seg(t, tj - 0.5, tj - 0.25), agacha: seg(t, tj - 0.2, tj) }); }
      else { m.position.set(xs - (xs - (3.3 - i * 0.55)) * clamp(tau / 0.3), 5.0 * tau - 39 * tau * tau / 2, 6.0 + i * 0.05); m.rotation.z = 0.5 * clamp(tau / 0.3); m.userData.pose({ t, dir: -1, mascara: 1 }); } }
    else { m.visible = t >= 55.6 && t < 59.4; m.rotation.z = 0; const sai = seg(t, 57.9 + i * 0.12, 59.4); m.position.set(xs + sai * 6, 0, 6.0 + i * 0.05); m.userData.pose({ t, andar: sai > 0 && sai < 1 ? 1 : 0, dir: t > 57.9 ? 1 : -1, cabecaBaixa: 1 - seg(t, 57.8, 58.1), mascara: 0 }); } });
  /* Marinha na água */
  marinhaAgua.forEach((m, i) => { const P = M[i]; m.visible = t >= 44.9 + i * 0.4 && t < 54.4; if (!m.visible) return; const p = P.pos(t), r = rumo(P, t); const parado = t > 48.8;
    m.position.set(p[0] + (parado ? Math.sin(t * 1.3 + i) * 0.06 : 0), p[1] + (parado ? Math.sin(t * 1.7 + i * 2) * 0.06 : 0), 6.42 + i * 0.03);
    const d = parado ? (i === 2 ? 1 : 1) : r.dir; m.userData.pose({ t: t + i, chute: parado ? 0.5 : clamp(0.6 + r.v / 2, 0.6, 1.8), angulo: parado ? (i === 2 ? -0.15 : -0.35) : r.ang, dir: d, parado, bracoExtra: parado ? Math.sin(t * 0.9 + i * 2) * 0.35 : 0 });
    m.userData.luz.visible = t > 46.5; });

  /* mãe: entra pela esquerda (59,3 a 60,6), nega com a cabeça, telefona */
  mae.visible = t >= 59.2 && t < 65; { const u = seg(t, 59.3, 60.6); mae.position.set(lerp(-8.5, -3.05, u), 0, 5.9);
    mae.userData.pose({ t, andar: u > 0 && u < 1 ? 1 : 0, dir: 1, nega: J(t, 60.7, 61.7, 0.1), telefone: seg(t, 61.9, 62.3), olhar: t > 62.8 ? [1, 0] : [0.6, -0.6], triste: t < 61.9 ? 1 : 0 }); }
  /* Gust na superfície: chega (62,7 a 64,0), abaixa a máscara (65,4), amarra o cabo na estaca (67,0), pula (67,9) */
  { const tj = 67.9, tau = t - tj; gustSup.visible = t >= 62.6 && t < tj + 0.38; const u = seg(t, 62.7, 64.0);
    if (tau < 0) { gustSup.position.set(lerp(11, 5.05, u), 0, 6.1); gustSup.rotation.z = 0; gustSup.userData.pose({ t, andar: u > 0 && u < 1 ? 1 : 0, dir: -1, mascara: seg(t, 65.3, 65.6), olhar: t < 65.2 ? [1, 0] : [0.8, -0.5], agacha: Math.max(J(t, 66.9, 67.5, 0.15), seg(t, 67.6, 67.9)), bracoE: 0 }); }
    else { gustSup.position.set(5.05 - 1.75 * clamp(tau / 0.38), 5.0 * tau - 39 * tau * tau / 2, 6.1); gustSup.rotation.z = 0.55 * clamp(tau / 0.3); gustSup.userData.pose({ t, dir: -1, mascara: 1 }); } }
  estaca.visible = t >= 66.95; cabo.userData.progresso(caboU(t));
  /* Gust na água */
  { let P = null; if (t >= 68.3 && t < 83.1) P = G1; else if (t >= 83.1 && t < 85.0) P = GV; else if (t >= 87 && t < 112.4 + 5) P = G2;
    gust.visible = !!P; luzG.visible = false; lampG.visible = false;
    if (P) { const p = P.pos(t), r = rumo(P, t); let ang = r.ang, dir = r.dir, parado = r.v < 0.3, chute = clamp(0.5 + r.v / 2, 0.5, 1.8), bracoExtra = 0, semBocal = false, grita = 0;
      if (t < 68.9) { ang = lerp(-Math.PI / 2 + 0.3, r.ang, seg(t, 68.3, 68.9)); dir = 1; }
      if (t >= 75.5 && t < 83.1) { dir = 1; ang = -0.2; bracoExtra = t > 82.4 && t < 83.1 ? Math.sin(t * 12) * 0.3 : -0.5 + Math.sin(t * 0.8) * 0.2; }
      if (t >= 91.5 && t < 95.8) { ang = Math.PI / 2 + Math.sin(t * 3.1) * 0.7; dir = 1; chute = 2; }
      if (t >= 95.8) { const sob = seg(t, 95.75, 96.1); ang = Math.PI / 2 * (0.85 - 0.3 * J(t, 104.6, 107.6, 0.5)); dir = 1; parado = true; semBocal = t > 101.45; grita = (t > 109.38 && t < 110.4) || (t > 111.0 && t < 111.9) ? 1 : 0;
        gust.position.set(p[0], p[1] + sob * 0.0 + Math.sin(t * 1.6) * 0.04, 6.4); }
      else gust.position.set(p[0], p[1], 6.4);
      gust.userData.pose({ t, chute, angulo: ang, dir, parado, bracoExtra, semBocal, grita, olhar: t > 103.6 ? [0.2, 0.6] : [1, 0] });
      /* olho arregalado quando percebe que Erasto pode estar vivo */
      gust.userData.olho.scale.setScalar(1 + 0.45 * seg(t, 105.6, 106.0));
      /* lanterna de mão: acesa no 1º mergulho e no 2º até apagar (88,6 a 89,03 pisca) */
      const pisca = t >= 88.6 && t < 89.03 ? (Math.sin(t * 60) > 0 ? 1 : 0) : 1; luzG.visible = (t >= 69.4 && t < 85.0) || (t >= 87 && t < 89.03 && pisca);
      /* lâmpada do capacete: acende na gruta (96,35) */
      lampG.visible = t >= 96.35 && !(t < 96.5 && t > 96.42); lampG.rotation.z = -0.9 + Math.sin(t * 0.6) * 0.35; } }

  animarBolhas(t); animarRespingos(t); animarLodo(t); animarRiscos(t); animarAneis(t);
  { const u = (t - 102.0) / 0.62; gotaG.visible = u > 0 && u < 1; gotaG.position.set(34.55, lerp(-5.7, A.LAGOA_Y, u * u), 6.6); }

  return quadro(scene, (c, W, H) => {
    const k = W / 1080, ox = (PALCO.cx - 540 * PALCO.s) * k, oy = (PALCO.cy - 960 * PALCO.s) * k;
    const P = (x, y) => { const p = paraTela(camera, x, y, W, H); return [(p[0] - ox) / PALCO.s, (p[1] - oy) / PALCO.s]; };   // alvo em coordenadas de antes do palco
    G.vinheta(c, W, H, clamp((-cy - 3) / 9) * 0.35 + seg(t, 17.5, 19.3) * 0.25);
    c.save(); c.translate(ox, oy); c.scale(PALCO.s, PALCO.s);
    /* 0 a 19,3 (take aprovado) */
    G.pilula(c, W, H, ['UMA HISTÓRIA REAL', 'MÉXICO'], Math.max(J(t, 0.1, 2.4), J(t, 10.35, 11.5)), seg(t, 10.55, 10.75) * (1 - seg(t, 11.2, 11.5)), 0.112);
    G.cracha(c, W, H, 'PESCADOR SUBMARINO · 31', 'ERASTO VALDEZ', J(t, 6.7, 9.0, 0.35), 0.17);
    { const a = P(9.55, -10.45); G.rotulo(c, W, H, 'UMA FENDA ESTREITA', a, [clamp(a[0] - W * 0.12, W * 0.3, W * 0.7), a[1] - H * 0.2], J(t, 16.99, 19.25, 0.3)); }
    /* túneis */
    { const a = P(10.6, -10.7); G.rotulo(c, W, H, '19 M', a, [W * 0.5, H * 0.2], J(t, 19.4, 20.8, 0.25)); }
    G.titulo(c, W, H, [['VISIBILIDADE'], ['< 1 M', C.destaque]], J(t, 21.1, 23.2, 0.25), 0.16, 78);
    { const a = P(21.9, -15.6); G.rotulo(c, W, H, 'AFIADA COMO FACA', a, [W * 0.5, H * 0.2], J(t, 23.6, 25.5, 0.25)); }
    G.titulo(c, W, H, [['SEM'], ['SAÍDA', '#ff5a4a']], J(t, 27.7, 29.25, 0.2), 0.17, 120);
    G.mapa(c, W, H, J(t, 29.5, 31.85, 0.25), seg(t, 29.55, 31.2), t, 0.33);
    G.medidor(c, W, H, 'GARRAFA DE AR PEQUENA', lerp(0.3, 0.08, seg(t, 32.1, 34.0)), J(t, 31.95, 34.2, 0.25), 0.18, t);
    /* superfície: a espera */
    G.relogio(c, W, H, '1 MINUTO', J(t, 36.6, 37.55, 0.15), 0.2 * seg(t, 36.7, 37.4), '#ffffff', 0.17);
    G.relogio(c, W, H, '10 MINUTOS', J(t, 37.55, 38.65, 0.12), lerp(0.2, 2.2, seg(t, 37.6, 38.5)), '#ffffff', 0.17);
    G.relogio(c, W, H, '1 HORA', J(t, 38.65, 39.8, 0.12), lerp(2.2, 12.2, seg(t, 38.7, 39.5)), '#ff5a4a', 0.17);
    /* Marinha */
    G.cracha(c, W, H, 'BUSCA E RESGATE', 'MARINHA DO MÉXICO', J(t, 42.8, 45.6, 0.35), 0.15);
    G.titulo(c, W, H, [['DIA'], ['6', C.destaque]], J(t, 46.1, 47.9, 0.2), 0.16, 120);
    { const a = P(A.ARPAO_CHAO[0], A.ARPAO_CHAO[1]); G.rotulo(c, W, H, 'ARPÃO', a, [a[0] - W * 0.1, H * 0.3], J(t, 48.6, 50.4, 0.25)); }
    { const a = P(A.ARPAO_CHAO[0] + 0.5, A.ARPAO_CHAO[1] + 0.2); G.rotulo(c, W, H, '57 M', a, [W * 0.78, H * 0.22], J(t, 48.9, 50.4, 0.25)); }
    G.titulo(c, W, H, [['DEPOIS DISSO:'], ['NADA', '#ff5a4a']], J(t, 50.2, 54.2, 0.25), 0.17, 84);
    G.calendario(c, W, H, 1 + 6 * seg(t, 54.7, 56.5), J(t, 54.5, 57.4, 0.25), 0.17);
    G.carimbo(c, W, H, ['BUSCA', 'ENCERRADA'], J(t, 57.05, 58.9, 0.12), 0.36);
    /* família e Gust */
    G.cracha(c, W, H, 'MERGULHADOR DE CAVERNAS (EUA)', 'HARRY GUST', J(t, 63.3, 65.9, 0.35), 0.15);
    G.titulo(c, W, H, [['ACHAR O'], ['CORPO', C.destaque]], J(t, 66.4, 67.85, 0.2), 0.17, 104);
    G.padraoBusca(c, W, H, J(t, 69.5, 72.4, 0.25), seg(t, 69.6, 72.0), 0.2);
    { const a = P(A.ARPAO_CHAO[0], A.ARPAO_CHAO[1]); G.rotulo(c, W, H, '57 M', a, [W * 0.72, H * 0.22], J(t, 73.0, 74.1, 0.2)); }
    { const a = P(A.GARRAFA_CHAO[0], A.GARRAFA_CHAO[1] + 0.1); G.rotulo(c, W, H, 'GARRAFA RESERVA VAZIA', a, [W * 0.5, H * 0.17], J(t, 75.35, 78.9, 0.25)); }
    { const a = P(A.SACO_CHAO[0], A.SACO_CHAO[1] + 0.05); G.rotulo(c, W, H, 'SACO DE PEIXES', a, [W * 0.62, H * 0.3], J(t, 77.55, 80.5, 0.25)); }
    G.titulo(c, W, H, [['O AR ACABOU'], ['AQUI', '#ff5a4a']], J(t, 79.0, 80.55, 0.2), 0.17, 90);
    { const a = P(A.GARRAFA_CHAO[0] + 0.3, A.GARRAFA_CHAO[1] - 0.1); G.rotulo(c, W, H, '65 M', a, [W * 0.25, H * 0.3], J(t, 79.1, 80.55, 0.2)); }
    G.medidor(c, W, H, 'AR DE GUST', lerp(0.32, 0.2, seg(t, 80.8, 82.2)), J(t, 80.65, 82.5, 0.25), 0.18, t);
    G.titulo(c, W, H, [['NA MANHÃ'], ['SEGUINTE', C.destaque]], J(t, 85.05, 86.8, 0.25), 0.17, 96);
    G.titulo(c, W, H, [['30 MIN']], J(t, 87.1, 89.2, 0.2), 0.12, 84);
    G.bateria(c, W, H, 'BATERIA DA LANTERNA', lerp(0.75, 0.0, seg(t, 87.3, 89.0)), J(t, 87.2, 89.4, 0.2), 0.24);
    G.titulo(c, W, H, [['UMA CORRENTE'], ['FORTE', C.destaque]], J(t, 92.2, 95.3, 0.25), 0.17, 92);
    G.titulo(c, W, H, [['UMA GRUTA'], ['SECA', C.destaque]], J(t, 97.2, 101.0, 0.25), 0.15, 104);
    G.checklist(c, W, H, [['AR', J(t, 101.55, 103.5, 0.3)], ['ÁGUA', J(t, 102.85, 103.5, 0.3)]], 0.15);
    { const a = P(gust.position.x + 0.15, gust.position.y + 0.8); G.balao(c, W, H, '¿HAY ALGUIEN AQUÍ?', a, [W * 0.5, H * 0.24], J(t, 109.3, 110.85, 0.15));
      G.balao(c, W, H, 'TEM ALGUÉM AQUI?', a, [W * 0.5, H * 0.24], J(t, 110.95, 112.3, 0.15)); }
    G.cartaoParte(c, W, H, seg(t, 112.6, 113.0), t);
    c.restore();
    G.preto(c, W, H, 0.9 * J(t, 89.6, 91.25, 0.25));
    desenharLegenda(c, W, H, blocos, tv, LEGENDA);
  });
}
for (const f of FONTES) await carregarFonte(f.nome, f.url, f.peso);
blocos = blocosDeLegenda(await (await fetch('../narracao/palavras.txt')).text(), DUR, LEGENDA);
window.frame = (tv) => cena(T(tv), tv);
window.READY = true;
