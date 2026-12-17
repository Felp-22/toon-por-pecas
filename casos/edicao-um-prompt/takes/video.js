/* Vídeo do caso edicao-um-prompt: tela vertical em três andares; a faixa 16:9 do meio troca de plano conforme docs/PLANO.md.
   window.frame(t) devolve o quadro em JPEG. Lê só arquivos do próprio caso (narracao/ e o código); nada de referencia/. */
import { THREE, K, ease, easeOut, easeIn, back, clamp, lerp, aplicarEstilo, ctex } from '../../../nucleo/core.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import * as P from '../pecas.js';
import * as G from '../graficos.js';
import { TOON, TELA, FONTES, PALETA as C } from '../estilo.js';
aplicarEstilo(TOON);

const Q = new URLSearchParams(location.search); const W = +(Q.get('w') || 1080), H = +(Q.get('h') || 1920); const k = W / TELA.W;
const BW = W, BH = Math.round(TELA.faixaH * k), BY = Math.round(TELA.faixaY * k);
const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const X = out.getContext('2d');
const banda = document.createElement('canvas'); banda.width = BW; banda.height = BH; const B = banda.getContext('2d');
const camada = () => { const c = document.createElement('canvas'); c.width = BW; c.height = BH; return c; };
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(BW, BH); renderer.outputColorSpace = THREE.SRGBColorSpace;

/* ---------- luzes ---------- */
function luzes(s, o = {}) {
  s.add(new THREE.HemisphereLight(o.ceu || '#fff6ec', o.chao || '#8c7f72', o.hi ?? 1.45));
  const d = new THREE.DirectionalLight(o.cor || '#fff1de', o.di ?? 2.0); d.position.set(...(o.dir || [3, 4, 4])); s.add(d, d.target); return d;
}
/* ---------- cenas ---------- */
const cenaQuarto = new THREE.Scene(); cenaQuarto.background = new THREE.Color(C.parede); cenaQuarto.add(P.quarto()); luzes(cenaQuarto, { dir: [3, 3, 2] });
const cenaBoneco = new THREE.Scene(); luzes(cenaBoneco, { dir: [2.5, 3, 4] });
const criador = P.pessoa({ fone: true, estilo: 'ondulado', semente: 21 }); cenaBoneco.add(criador);
const chifres = P.chifres(criador);
const mesaG = P.mesa(); cenaBoneco.add(mesaG);
const cenaCidade = new THREE.Scene(); cenaCidade.background = P.ceuPorDoSol(); cenaCidade.fog = new THREE.Fog('#f0a27a', 60, 300); cenaCidade.add(P.cidade());
luzes(cenaCidade, { ceu: '#ffc9a0', chao: '#3b2f45', hi: 1.2, cor: '#ffb070', di: 2.4, dir: [-30, 12, -100] });
/* agência: a mesma sala com luz de dia (P17) ou no escuro, só com os monitores (P31) */
const cenaAg = new THREE.Scene(); const ag = P.agencia(); cenaAg.add(ag);
const agClaro = new THREE.Group(), agEscuro = new THREE.Group(); cenaAg.add(agClaro, agEscuro);
agClaro.add(new THREE.HemisphereLight('#ffffff', '#8c8f96', 1.5)); { const d = new THREE.DirectionalLight('#fff4e4', 1.8); d.position.set(4, 6, 5); agClaro.add(d); }
agEscuro.add(new THREE.HemisphereLight('#4a5a88', '#0b0d14', 0.55)); { const d = new THREE.DirectionalLight('#7fb2ff', 1.1); d.position.set(0, 2, 6); agEscuro.add(d); }
/* quarto escuro do editor (P38) */
const cenaEsc = new THREE.Scene(); cenaEsc.background = new THREE.Color('#07080c'); const esc = P.quartoEscuro(); cenaEsc.add(esc);
cenaEsc.add(new THREE.HemisphereLight('#3a4a70', '#05060a', 0.5)); { const d = new THREE.DirectionalLight('#9cc4ff', 1.7); d.position.set(0, 1.5, -1); d.target.position.set(0, 1.2, 1); cenaEsc.add(d, d.target); }
/* trilha e lago (P40) */
const ceuDia = ctex(64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6fa8dc'); g.addColorStop(0.7, '#cfe3f0'); g.addColorStop(1, '#f3e2b8'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
const cenaTrilha = new THREE.Scene(); cenaTrilha.background = ceuDia; cenaTrilha.fog = new THREE.Fog('#cfe3f0', 25, 80); const tri = P.trilha(); cenaTrilha.add(tri);
luzes(cenaTrilha, { ceu: '#fff6dc', chao: '#4d6a3a', hi: 1.4, cor: '#fff0c8', di: 2.2, dir: [-4, 8, 3] });
const cenaLago = new THREE.Scene(); cenaLago.background = P.ceuPorDoSol(); cenaLago.fog = new THREE.Fog('#f0a27a', 120, 420); const lag = P.lago(); cenaLago.add(lag);
luzes(cenaLago, { ceu: '#ffc9a0', chao: '#3b2f45', hi: 1.2, cor: '#ffb070', di: 2.2, dir: [-14, 8, -200] });
/* "cena de filme" para desmontar (P34) */
const cenaJogo = new THREE.Scene(); const jogo = P.mesaJogo(); cenaJogo.add(jogo);
cenaJogo.add(new THREE.HemisphereLight('#ffe2b0', '#1a0f0f', 0.7)); { const d = new THREE.DirectionalLight('#ffe7b8', 2.4); d.position.set(0.3, 4, 1.4); d.target.position.set(0, 0.8, 0.6); cenaJogo.add(d, d.target); }
const camWeb = new THREE.PerspectiveCamera(36, BW / BH, 0.05, 100);
const camCidade = new THREE.PerspectiveCamera(45, BW / BH, 1, 1200);
const camX = new THREE.PerspectiveCamera(40, BW / BH, 0.05, 1500);
function mirar(c, pos, alvo, fov) { c.position.set(...pos); c.lookAt(...alvo); if (fov) { c.fov = fov; c.updateProjectionMatrix(); } }

/* ---------- dados da narração ---------- */
const palavras = await (await fetch('../narracao/palavras.json')).json();
const boca = await (await fetch('../narracao/boca.json')).json();
const BL = G.blocos(palavras);
const quando = (w, depois = 0) => { const p = palavras.find(q => q.a >= depois - 0.001 && q.w.replace(/[.,?!]/g, '') === w); return p ? p.a : 0; };
for (const f of FONTES) await carregarFonte(f.nome, f.url, f.peso);

/* ---------- retratos do elenco (colagens) e miniaturas de vídeo ---------- */
const retratos = [];
{ const r2 = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r2.setPixelRatio(1); r2.setSize(360, 270); r2.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(30, 360 / 270, 0.05, 50);
  P.ELENCO.forEach((o, i) => { const s = new THREE.Scene(); s.background = new THREE.Color(o.fundo); luzes(s, { dir: [2, 3, 4] }); const p = P.pessoa(o); s.add(p);
    p.pose({ cab: [0.05, (i % 2 ? 0.25 : -0.2), 0.03 * (i % 3 - 1)] }); p.boca(i % 3 === 0 ? 0.35 : 0.05); p.olhar(i % 2 ? -0.6 : 0.6, 0);
    cam.position.set(0, 1.52, 2.1); cam.lookAt(0, 1.42, 0); r2.render(s, cam); const c = document.createElement('canvas'); c.width = 360; c.height = 270; c.getContext('2d').drawImage(r2.domElement, 0, 0); retratos.push(c); });
  r2.dispose(); }
const minis = [];
{ const cores = ['#1f3b73', '#7a2e3b', '#2f5d3a', '#6b4a1f', '#3b2f6b', '#1f5f6b', '#6b1f55', '#4a4a4a'];
  for (let i = 0; i < 16; i++) { const c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d'); x.fillStyle = cores[i % 8]; x.fillRect(0, 0, 320, 180);
    x.drawImage(retratos[(i * 3) % 8], 60, 20, 200, 150, 150, 10, 180, 170); x.fillStyle = '#fff'; x.fillRect(16, 40, 120, 18); x.fillRect(16, 66, 90, 18); x.fillStyle = i % 3 ? '#ffe14a' : '#4ff0ff'; x.fillRect(16, 92, 60, 18); minis.push(c); } }

/* ---------- atuação do criador ---------- */
const REP = { p: [0.42, 0.32, 0.2], r: [0, 0, 0.2], d: [0.3, 0.3, 0.3, 0.3, 0.3] }, REPD = { p: [-0.42, 0.32, 0.2], r: [0, 0, -0.2], d: [0.3, 0.3, 0.3, 0.3, 0.3] };
const ABERTA = (x, y, z, rz = 0.15) => ({ p: [x, y, z], r: [-0.1, 0, rz], d: [0.05, 0.05, 0.1, 0.15, 0.2] });
const SOLTA = (x, y, z, rz = 0.3) => ({ p: [x, y, z], r: [0.3, 0, rz], d: [0.4, 0.45, 0.55, 0.6, 0.65] });
const APONTA = (x, y, z) => ({ p: [x, y, z], r: [1.2, 0, 0.1], d: [0.8, 0, 1, 1, 1] });
const DEDOS = [[1, 0, 1, 1, 1], [1, 0, 0, 1, 1], [1, 0, 0, 0, 1], [1, 0, 0, 0, 0], [0, 0, 0, 0, 0]];
const CONTA = (n, x = 0.3, y = 1.12, z = 0.48) => ({ p: [x, y, z], r: [0, 0, 0.12], d: DEDOS[n - 1] });
const PUNHO = (x, y, z) => ({ p: [x, y, z], r: [0, 0, 0.2], d: [0.9, 1, 1, 1, 1] });
const CORTA = (x, y, z) => ({ p: [x, y, z], r: [0.2, 0, 1.3], d: [0.1, 0, 0, 0, 0] });
const NAO = (lado) => ({ p: [0.31 + 0.03 * lado, 1.08, 0.5], r: [0, 0, 0.1 + 0.25 * lado], d: [0.1, 0, 0, 0, 0] });
const GARRA = (x, y, z) => ({ p: [x, y, z], r: [0, 0, 0.2 * Math.sign(x)], d: [0.2, 0.7, 0.7, 0.7, 0.7] });
const PALMA = (x, y, z) => ({ p: [x, y, z], r: [-1.1, 0, 0.3 * Math.sign(x)], d: [0.1, 0.1, 0.15, 0.2, 0.25] });
const APERTA = (z) => ({ p: [0.1, 1.22, z], r: [1.2, 0, 0], d: [0.8, 0, 1, 1, 1] });
const SI = { p: [-0.1, 0.95, 0.38], r: [-1.2, 0, -0.4], d: [0.8, 0, 1, 1, 1] };
/* teclas da mão esquerda (lado direito da tela) e da direita: [tempo, pose]; cada gesto nasce de uma palavra de ênfase */
const GESTO_E = [[0, REP], [0.25, ABERTA(0.36, 0.98, 0.5)], [1.2, ABERTA(0.4, 1.02, 0.5, 0.3)], [1.9, SOLTA(0.45, 0.9, 0.45)], [2.9, SOLTA(0.4, 0.95, 0.45)], [3.25, { p: [0.36, 1.08, 0.5], r: [-0.2, 0, 0.2], d: [0.5, 0.6, 0.6, 0.6, 0.6] }],
  [4.0, SOLTA(0.4, 0.88, 0.45)], [4.8, REP], [6.3, REP], [6.7, ABERTA(0.3, 0.98, 0.5, 0.4)], [7.4, ABERTA(0.34, 1.02, 0.5, 0.1)], [8.1, SOLTA(0.36, 0.95, 0.48)],
  [8.8, { p: [0.3, 0.95, 0.5], r: [-1.0, 0, 0.3], d: [0.1, 0.1, 0.15, 0.2, 0.25] }], [9.7, { p: [0.33, 1.0, 0.5], r: [-1.1, 0, 0.4], d: [0.1, 0.1, 0.15, 0.2, 0.25] }], [10.4, SOLTA(0.4, 0.8, 0.4)], [11.0, REP],
  [12.7, REP], [13.1, SOLTA(0.36, 0.95, 0.48)], [13.6, ABERTA(0.34, 1.0, 0.5, 0.2)], [14.3, { p: [0.32, 1.05, 0.5], r: [-0.3, 0, 0.1], d: [0.3, 0.05, 0.6, 0.7, 0.7] }], [15.0, SOLTA(0.38, 0.92, 0.46)], [15.6, REP],
  [17.5, REP], [17.8, ABERTA(0.34, 1.0, 0.5, 0.3)], [18.27, ABERTA(0.42, 1.1, 0.5, 0.45)], [19.2, ABERTA(0.4, 1.06, 0.5, 0.4)], [19.43, APONTA(0.3, 1.05, 0.55)], [20.0, SOLTA(0.4, 0.9, 0.45)], [20.3, REP],
  [22.8, REP], [23.1, CONTA(1)], [24.05, CONTA(2)], [24.52, CONTA(3)], [25.12, CONTA(4)], [25.32, CONTA(5)], [25.85, CORTA(0.32, 1.15, 0.5)], [26.05, CORTA(0.32, 0.95, 0.5)], [26.36, CORTA(0.32, 1.1, 0.5)], [26.6, SOLTA(0.4, 0.9, 0.45)], [26.8, REP],
  [31.0, REP], [31.27, PUNHO(0.3, 1.08, 0.5)], [31.5, PUNHO(0.3, 0.98, 0.52)], [31.8, SOLTA(0.4, 0.9, 0.45)], [32.0, REP],
  [33.8, REP], [34.4, PALMA(0.46, 1.0, 0.45)], [35.2, SOLTA(0.4, 0.9, 0.45)], [35.5, REP],
  [37.5, REP], [37.67, NAO(1)], [37.82, NAO(-1)], [37.97, NAO(1)], [38.12, NAO(-1)], [38.3, SOLTA(0.4, 0.9, 0.45)],
  [39.86, SOLTA(0.4, 0.9, 0.45)], [39.88, CORTA(0.32, 1.12, 0.5)], [40.2, CORTA(0.32, 0.95, 0.5)], [40.87, CORTA(0.32, 1.12, 0.5)], [41.2, CORTA(0.32, 0.95, 0.5)], [41.8, CORTA(0.32, 1.12, 0.5)], [42.2, ABERTA(0.38, 1.0, 0.5, 0.3)], [43.4, SOLTA(0.4, 0.9, 0.45)], [43.9, REP],
  [45.8, REP], [46.2, SOLTA(0.3, 0.98, 0.5)], [46.5, APERTA(0.7)], [46.84, APERTA(0.85)], [47.15, SOLTA(0.36, 0.95, 0.5)], [47.5, REP],
  [48.3, REP], [48.56, ABERTA(0.42, 1.12, 0.5, 0.5)], [49.8, ABERTA(0.5, 1.2, 0.45, 0.7)], [50.4, SOLTA(0.4, 0.9, 0.45)], [50.7, REP],
  [55.5, REP], [56.0, GARRA(0.35, 1.06, 0.5)], [56.54, GARRA(0.37, 1.12, 0.56)], [57.1, SOLTA(0.4, 0.9, 0.45)], [57.4, REP],
  [58.8, REP], [59.13, PALMA(0.36, 0.98, 0.5)], [60.2, SOLTA(0.4, 0.9, 0.45)], [60.58, REP],
  [70.6, REP], [70.92, NAO(1)], [71.07, NAO(-1)], [71.22, NAO(1)], [71.37, NAO(-1)], [71.65, SOLTA(0.4, 0.9, 0.45)], [72.0, REP],
  [72.9, REP], [73.14, ABERTA(0.48, 1.08, 0.45, 0.6)], [74.4, SOLTA(0.4, 0.9, 0.45)], [74.8, REP],
  [88.5, REP], [89.0, CONTA(3)], [89.95, CONTA(2)], [90.85, CONTA(1)], [99, CONTA(1)]];
const GESTO_D = [[0, REPD], [6.4, REPD], [6.8, ABERTA(-0.3, 0.95, 0.48, -0.4)], [7.5, ABERTA(-0.33, 0.98, 0.48, -0.1)], [8.2, SOLTA(-0.36, 0.9, 0.45, -0.3)], [8.7, REPD],
  [18.0, REPD], [18.27, ABERTA(-0.42, 1.1, 0.5, -0.45)], [19.2, ABERTA(-0.4, 1.06, 0.5, -0.4)], [20.0, SOLTA(-0.4, 0.9, 0.45, -0.3)], [20.3, REPD],
  [25.6, REPD], [25.89, ABERTA(-0.4, 1.02, 0.5, -0.3)], [26.5, SOLTA(-0.4, 0.9, 0.45, -0.3)], [26.8, REPD],
  [33.9, REPD], [34.4, PALMA(-0.46, 1.0, 0.45)], [35.2, SOLTA(-0.4, 0.9, 0.45, -0.3)], [35.5, REPD],
  [48.3, REPD], [48.56, ABERTA(-0.42, 1.12, 0.5, -0.5)], [49.8, ABERTA(-0.5, 1.2, 0.45, -0.7)], [50.4, SOLTA(-0.4, 0.9, 0.45, -0.3)], [50.7, REPD],
  [55.5, REPD], [56.0, GARRA(-0.35, 1.06, 0.5)], [56.54, GARRA(-0.37, 1.12, 0.56)], [57.1, SOLTA(-0.4, 0.9, 0.45, -0.3)], [57.4, REPD],
  [58.8, REPD], [59.13, PALMA(-0.36, 0.98, 0.5)], [60.2, SOLTA(-0.4, 0.9, 0.45, -0.3)], [60.58, REPD],
  [71.8, REPD], [72.06, SI], [72.6, SOLTA(-0.4, 0.9, 0.45, -0.3)], [72.95, REPD], [73.14, ABERTA(-0.48, 1.08, 0.45, -0.6)], [74.4, SOLTA(-0.4, 0.9, 0.45, -0.3)], [75.8, REPD], [76.07, SI], [76.8, SOLTA(-0.4, 0.9, 0.45, -0.3)], [77.2, REPD], [99, REPD]];
/* corpo: [tempo, inclinação para a câmera, inclinação de lado, cabeça para baixo, cabeça de lado] */
const CORPO = [[0, 0, 0, 0, 0], [2.9, 0, 0, 0, 0], [3.25, 0.05, 0, 0, 0], [3.9, 0, 0, 0, 0], [4.8, 0.04, 0.03, 0, 0], [5.6, 0, 0, 0, 0], [8.6, 0.04, -0.04, 0, 0.1], [10.4, 0, 0, 0, 0], [13.9, 0.05, 0, 0, 0], [14.9, 0, 0, 0, 0],
  [17.45, 0, 0, 0, 0.35], [18.15, 0, 0, 0, 0], [18.3, 0.04, 0.04, 0, 0], [19.9, 0, 0, 0, 0], [22.9, 0, 0, 0, 0], [23.2, 0.03, 0, 0, 0], [25.9, 0.06, 0, 0, 0], [26.7, 0, 0, 0, 0],
  [31.1, 0, 0, 0, 0], [31.3, 0.08, 0, 0, 0], [31.85, 0, 0, 0, 0], [34.4, -0.03, 0.05, 0, 0], [35.4, 0, 0, 0, 0], [37.6, 0.05, -0.03, 0, 0], [38.4, 0, 0, 0, 0],
  [45.8, 0, 0, 0, 0], [46.3, 0.12, 0, 0, 0], [47.15, 0.12, 0, 0, 0], [47.5, 0, 0, 0, 0], [48.5, -0.03, 0.04, 0, 0], [50.4, 0, 0, 0, 0],
  [55.6, 0, 0, 0, 0], [56.0, 0.1, 0, 0, 0], [57.15, 0.1, 0, 0, 0], [57.45, 0, 0, 0, 0], [59.1, 0.05, 0.04, 0, 0], [60.5, 0, 0, 0, 0],
  [70.7, 0, 0, 0, 0], [71.0, 0.02, -0.04, 0, 0], [72.06, -0.05, 0.05, 0, 0], [72.7, 0, 0, 0, 0], [73.1, 0.04, 0, 0, 0], [74.6, 0, 0, 0, 0], [76.0, 0.07, 0, 0, 0], [77.0, 0, 0, 0, 0],
  [87.1, 0, 0, 0, 0], [87.3, 0.03, 0, 0.25, 0.45], [87.95, 0.03, 0, 0.25, 0.45], [88.15, 0, 0, 0, 0], [88.9, 0.06, 0, 0, 0], [99, 0.06, 0, 0, 0]];
const NEGA = [[37.67, 38.4], [70.89, 71.9]];          /* balança a cabeça dizendo "não" */
const DIGITA = [[20.3, 22.8], [38.35, 39.86]];        /* mãos no teclado do notebook */
const PISCA = [1.1, 3.9, 6.05, 9.2, 11.9, 14.6, 17.2, 19.95, 22.6, 27.0, 31.0, 33.7, 35.4, 39.7, 45.6, 47.5, 50.6, 54.9, 57.3, 60.4, 66.0, 70.6, 72.5, 74.6, 77.1, 88.0, 89.6];
function poseEm(teclas, t) { let i = 0; while (i < teclas.length - 2 && t > teclas[i + 1][0]) i++; const [ta, a] = teclas[i], [tb, b] = teclas[i + 1]; const u = ease(clamp((t - ta) / Math.max(0.15, Math.min(0.45, tb - ta)))); return { p: a.p.map((v, j) => lerp(v, b.p[j], u)), r: a.r.map((v, j) => lerp(v, b.r[j], u)), d: a.d.map((v, j) => lerp(v, b.d[j], u)) }; }
function corpoEm(t) { let i = 0; while (i < CORPO.length - 2 && t > CORPO[i + 1][0]) i++; const a = CORPO[i], b = CORPO[i + 1]; const u = ease(clamp((t - a[0]) / Math.max(0.2, Math.min(0.4, b[0] - a[0])))); return a.slice(1).map((v, j) => lerp(v, b[j + 1], u)); }
const EXTRA = { giro: 0 };
function atuar(t) {
  const fala = boca.v[Math.min(boca.v.length - 1, Math.max(0, Math.round(t * boca.fps)))] || 0;
  const acento = palavras.reduce((m, p) => Math.max(m, Math.exp(-Math.pow((t - p.a - 0.08) / 0.07, 2)) * (p.w.length > 5 ? 1 : 0.4)), 0);
  const [ix, iz, cx, cy] = corpoEm(t); const nega = NEGA.some(([a, b]) => t >= a && t < b) ? 0.13 * Math.sin((t - 37) * 17) : 0;
  const dig = DIGITA.some(([a, b]) => t >= a && t < b);
  let maoE = poseEm(GESTO_E, t), maoD = poseEm(GESTO_D, t), cab = [0.03 + 0.03 * Math.sin(t * 2.1) - 0.035 * acento + cx, 0.07 * Math.sin(t * 0.63) + 0.03 * Math.sin(t * 1.7) + cy + nega, 0.04 * Math.sin(t * 0.9 + 1)];
  if (dig) { const tap = (i, f) => 0.25 + 0.4 * Math.max(0, Math.sin(t * 23 + i * 1.9 + f));
    maoE = { p: [0.15 + 0.03 * Math.sin(t * 2.7), 0.78 + 0.012 * Math.max(0, Math.sin(t * 13)), 0.43], r: [1.45, 0, 0.1], d: [0.3, tap(0, 0), tap(1, 0), tap(2, 0), tap(3, 0)] };
    maoD = { p: [-0.15 + 0.03 * Math.sin(t * 2.3 + 1), 0.78 + 0.012 * Math.max(0, Math.sin(t * 13 + 2)), 0.43], r: [1.45, 0, -0.1], d: [0.3, tap(0, 3), tap(1, 3), tap(2, 3), tap(3, 3)] };
    cab = [0.3 + 0.02 * Math.sin(t * 1.3), 0.04 * Math.sin(t * 0.7), 0]; }
  criador.pose({ cab, maoE, maoD });
  criador.boca(fala); criador.position.y = 0.006 * Math.sin(t * 1.6); criador.rotation.set(ix, 0.04 * Math.sin(t * 0.45) + EXTRA.giro, iz);
  let b = 0; for (const p of PISCA) b = Math.max(b, 1 - Math.abs(t - p) / 0.07); criador.piscar(clamp(b));
  if (dig) criador.olhar(0, -1); else if (t > 87.2 && t < 88.05) criador.olhar(-0.9, -0.7); else criador.olhar(0.08 * Math.sin(t * 0.8), 0.05);
}
/* ---------- câmeras ---------- */
function webcam(pos, alvo, fov = 36) { camWeb.position.set(...pos); camWeb.lookAt(...alvo); camWeb.fov = fov; camWeb.updateProjectionMatrix(); }
const WEB = [[0.05, 1.5, 2.15], [0, 1.42, 0]];
/* ---------- passes ---------- */
const cQuarto = camada(), cBoneco = camada(), cTmp = camada(), cA = camada(), cB = camada(), cC = camada(), cD = camada();
function passe(cena, cam, alvo, fundo = true) { renderer.setClearColor(0x000000, fundo ? 1 : 0); renderer.render(cena, cam); const x = alvo.getContext('2d'); x.clearRect(0, 0, BW, BH); x.drawImage(renderer.domElement, 0, 0); return alvo; }
function desenhar(x, img, desfoque = 0, escuro = 0) { x.save(); if (desfoque) x.filter = `blur(${desfoque * k}px)`; x.drawImage(img, 0, 0); x.restore(); if (escuro) { x.fillStyle = `rgba(0,0,0,${escuro})`; x.fillRect(0, 0, BW, BH); } }
/* quadro da webcam inteiro (quarto desfocado de leve + criador) numa camada própria, para usar dentro de janelas */
function quadroWebcam(t, desfoque = 2.2, desfoqueBoneco = 0) { atuar(t); passe(cenaQuarto, camWeb, cQuarto); passe(cenaBoneco, camWeb, cBoneco, false); const x = cTmp.getContext('2d'); x.clearRect(0, 0, BW, BH); desenhar(x, cQuarto, desfoque); desenhar(x, cBoneco, desfoqueBoneco); return cTmp; }
function olhosNaTela() { return criador.olhos.map(o => { const v = new THREE.Vector3(); o.e.getWorldPosition(v); v.project(camWeb); return [(v.x + 1) / 2 * BW, (1 - v.y) / 2 * BH]; }); }
const leg = (t, y = 0.82, o) => G.legenda(B, BL, t, BW / 2, BH * y, { tam: 34 * k, ...o });
const fundo = (cor) => { B.fillStyle = cor; B.fillRect(0, 0, BW, BH); };
const ondulado = (cor1, cor2) => { const g = B.createRadialGradient(BW / 2, BH * 0.45, 0, BW / 2, BH * 0.45, BW * 0.65); g.addColorStop(0, cor1); g.addColorStop(1, cor2); B.fillStyle = g; B.fillRect(0, 0, BW, BH); };
const num = (n) => Math.round(n).toLocaleString('pt-BR');
const fora = (lado, y) => [lado < 0 ? -BW * 0.35 : BW * 1.35, y, lado * 0.6, 0.7]; /* ponto de partida das telas voando */

/* ---------- planos (docs/PLANO.md) ---------- */
const T_ = { todo: quando('todo'), tem: quando('tem'), medo: quando('medo'), nem: quando('nem'), editor2: quando('editor', 4), Entao: quando('Então'), Quem: quando('Quem'), O: quando('O', 10), Johannes: quando('Johannes'), Forseth: quando('Forseth'),
  E6: quando('E', 12.5), mais: quando('mais'), temido: quando('temido'), mundo: quando('mundo'), pasta: quando('pasta'), computador: quando('computador'), Ela: quando('Ela', 17) };
const PLANOS = [
  { id: 'P01', a: 0, b: T_.todo, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t), 0, 0); leg(t); const u = easeOut(clamp(t / 0.38)); B.fillStyle = '#fff'; B.fillRect(-u * BW * 0.75, 0, BW * 0.75 * (1 - u) + 1, BH); } },
  { id: 'P02', a: T_.todo, b: T_.tem - 0.36, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t), 0, 0);
      const lug = [[0.12, 0.2, -0.05], [0.1, 0.58, 0.04], [0.27, 0.4, -0.03], [0.88, 0.2, 0.05], [0.9, 0.58, -0.04], [0.73, 0.4, 0.03]];
      lug.forEach(([px, py, g], i) => { const t0 = T_.todo + i * 0.2; if (t < t0) return; G.janela(B, px * BW, py * BH, 200 * k, 150 * k, (x, w, h) => G.cobrir(x, retratos[i], w, h), { escala: back(clamp((t - t0) / 0.18)), giro: g, raio: 10 * k }); }); leg(t); } },
  { id: 'P03', a: T_.tem - 0.36, b: quando('E', 4) - 0.06, f(t) { const u = t - (T_.tem - 0.36);
      camCidade.position.set(-20 + u * 6, 46 - u * 2, 70); camCidade.lookAt(10 + u * 4, 0, -80); passe(cenaCidade, camCidade, cQuarto); desenhar(B, cQuarto);
      webcam(...WEB); atuar(t); chifres.visible = t > T_.tem; chifres.cresce(back(clamp((t - T_.tem) / 0.25))); P.olhosVermelhos(criador, t > T_.medo - 0.05);
      passe(cenaBoneco, camWeb, cBoneco, false); desenhar(B, cBoneco); G.brilhoOlhos(B, olhosNaTela(), 38 * k * clamp((t - T_.medo + 0.05) / 0.15), 1);
      G.textoGrande(B, 'medo', BW * 0.8, BH * 0.5, 92 * k, T_.medo, t, { peso: 600 }); leg(t, 0.82); chifres.visible = false; P.olhosVermelhos(criador, false); } },
  { id: 'P04', a: quando('E', 4) - 0.06, b: T_.Entao - 0.08, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t, 9, 9), 0, 0); B.fillStyle = 'rgba(0,0,0,0.22)'; B.fillRect(0, 0, BW, BH);
      G.neon(B, 'NEM É', BW / 2, BH * 0.38, 150 * k, T_.nem, t); G.neon(B, 'EDITOR.', BW / 2, BH * 0.64, 150 * k, T_.editor2, t); } },
  { id: 'P05', a: T_.Entao - 0.08, b: T_.Quem - 0.06, f(t) { webcam([0.05, 1.5, 1.95], [0, 1.43, 0]); B.drawImage(quadroWebcam(t), 0, 0); leg(t); } },
  { id: 'P06', a: T_.Quem - 0.06, b: T_.O - 0.07, f(t) { const u = ease((t - T_.Quem) / 2); webcam([0.05, 1.5, lerp(1.95, 1.7, u)], [0, 1.45, 0]); B.drawImage(quadroWebcam(t), 0, 0); leg(t, 0.82); } },
  { id: 'P07', a: T_.O - 0.07, b: T_.Johannes - 0.12, f(t) { const u = easeOut((t - T_.O + 0.07) / 0.6); B.fillStyle = '#fff'; B.fillRect(0, 0, BW, BH); webcam(...WEB); const q = quadroWebcam(t);
      const h = BH * lerp(0.62, 0.8, u), w = h * 9 / 16; G.janela(B, BW / 2, BH / 2, w, h, (x, ww, hh) => G.cobrir(x, q, ww, hh, 0.5, 0.5), { raio: 18 * k, fundo: '#111', borda: '#1b1b1b', bordaL: 6 * k }); } },
  { id: 'P08', a: T_.Johannes - 0.12, b: T_.E6 - 0.06, f(t) { webcam([-0.36, 1.52, 1.6], [-0.36, 1.5, 0], 36); B.drawImage(quadroWebcam(t, 3), 0, 0);
      G.textoGrande(B, 'O nome dele é', BW * 0.05, BH * 0.36, 34 * k, T_.Johannes - 0.12, t, { alinha: 'left', peso: 500 });
      G.textoGrande(B, 'Johannes', BW * 0.05, BH * 0.47, 70 * k, T_.Johannes, t, { alinha: 'left', peso: 600 }); G.textoGrande(B, 'Forseth.', BW * 0.05, BH * 0.6, 70 * k, T_.Forseth, t, { alinha: 'left', peso: 600 }); } },
  { id: 'P09', a: T_.E6 - 0.06, b: T_.mais - 0.04, f(t) { B.fillStyle = '#fff'; B.fillRect(0, 0, BW, BH); webcam(...WEB); const q = quadroWebcam(t); const u = t - T_.E6;
      G.janela(B, BW / 2, BH / 2, BW * 0.68, BH * 0.68, (x, w, h) => { G.cobrir(x, q, w, h, 0.5, 0.5, 1 + u * 0.03); G.legenda(x, BL, t, w / 2, h * 0.7, { tam: 26 * k }); }, { escala: lerp(0.92, 1, easeOut(u / 0.3)), raio: 8 * k }); } },
  { id: 'P10', a: T_.mais - 0.04, b: T_.mundo + 0.32, f(t) { flutuantes(t, '#fff', 0); recorte(t); visor(t); leg(t, 0.84, {}); G.textoGrande(B, 'o criador mais', BW * 0.86, BH * 0.36, 30 * k, T_.mais - 0.04, t, { peso: 500, cor: '#222', sombra: false });
      G.textoGrande(B, 'temido', BW * 0.86, BH * 0.47, 84 * k, T_.temido, t, { peso: 600, cor: '#1b1b1b', sombra: false }); } },
  { id: 'P11', a: T_.mundo + 0.32, b: T_.pasta - 0.03, f(t) { flutuantes(t, C.vermelho, 1); recorte(t); visor(t); G.textoGrande(B, 'temido', BW * 0.86, BH * 0.47, 84 * k, 0, t, { peso: 600, salto: false }); } },
  { id: 'P12', a: T_.pasta - 0.03, b: T_.Ela - 0.03, f(t) { const u = t - T_.pasta; const g = B.createRadialGradient(BW / 2, BH * 0.45, 0, BW / 2, BH * 0.45, BW * 0.6); g.addColorStop(0, '#0d2a6b'); g.addColorStop(1, C.azulEscuro); B.fillStyle = g; B.fillRect(0, 0, BW, BH);
      const s = lerp(0.75, 1.08, easeOut(clamp(u / 1.6))) + 0.015 * Math.sin(u * 5); G.pasta(B, BW / 2, BH * 0.43, 230 * k * s, 0.5 + 0.5 * Math.sin(u * 4));
      G.pilula(B, 'Pocket Creative Director', BW / 2, BH * 0.43 + 150 * k * s, 30 * k, clamp((t - T_.computador) / 0.25)); leg(t, 0.88); } },
];
/* criador recortado sobre o fundo atual (planos 10, 11, 23, 28 e 31) */
function recorte(t, pos = WEB[0], alvo = WEB[1]) { webcam(pos, alvo); atuar(t); passe(cenaBoneco, camWeb, cBoneco, false); desenhar(B, cBoneco); }
function visor(t) { if (t < T_.mais) return; const [a, b] = olhosNaTela(); const u = easeOut(clamp((t - T_.mais) / 0.12)); const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.1, h = 58 * k; B.save(); B.translate(cx - (1 - u) * BW * 0.6, cy); B.rotate(ang); G.retangulo(B, -w / 2, -h / 2, w, h, 10 * k); B.fillStyle = '#0b0b0e'; B.fill();
  B.fillStyle = 'rgba(255,255,255,0.18)'; G.retangulo(B, -w / 2 + 6 * k, -h / 2 + 5 * k, w - 12 * k, h * 0.3, 6 * k); B.fill(); B.restore(); }
/* janelinhas flutuando no fundo branco (ou vermelho, apagadas) */
function flutuantes(t, cor, apagado, fotos = retratos, t0 = T_.mais) { B.fillStyle = cor; B.fillRect(0, 0, BW, BH); const u = t - t0;
  const lug = [[0.08, 0.15], [0.2, 0.75], [0.62, 0.1], [0.95, 0.72], [0.4, 0.92], [0.97, 0.12], [0.05, 0.55]];
  lug.forEach(([px, py], i) => G.janela(B, (px + 0.02 * Math.sin(u * 0.9 + i)) * BW, (py - u * 0.03 * (1 + i % 3)) * BH, 170 * k, 120 * k, (x, w, h) => { G.cobrir(x, fotos[(i + 2) % fotos.length], w, h); if (apagado) { x.fillStyle = 'rgba(80,0,0,0.6)'; x.fillRect(0, 0, w, h); } }, { giro: 0.06 * Math.sin(i * 2.1), raio: 8 * k, alfa: apagado ? 0.55 : 1 })); }

/* ---------- conteúdo das janelas de edição (P16 e P36) ---------- */
const OFICIOS = ['corte', 'cor', 'gráficos', 'som', 'legenda'];
function oficio(x, w, h, qual, t) {
  x.fillStyle = '#16181e'; x.fillRect(0, 0, w, h); x.fillStyle = '#23262e'; x.fillRect(0, 0, w, h * 0.17);
  x.font = `600 ${h * 0.1}px Poppins`; x.fillStyle = '#e9ecf2'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(qual, w * 0.06, h * 0.085);
  const cx = w / 2, cy = h * 0.58;
  if (qual === 'corte') { for (let f = 0; f < 3; f++) for (let c = 0; c < 4; c++) { x.fillStyle = ['#7d6cff', '#4ff0ff', '#ff9a3c'][f]; G.retangulo(x, w * 0.06 + c * w * 0.23, h * (0.32 + f * 0.2), w * 0.21, h * 0.14, 3); x.fill(); }
    const lx = w * (0.3 + 0.4 * ((t * 0.7) % 1)); x.fillStyle = '#ff3b3b'; x.fillRect(lx - 1.5, h * 0.25, 3, h * 0.72); }
  if (qual === 'cor') { for (let i = 0; i < 3; i++) { const g = x.createConicGradient(t + i, w * (0.2 + i * 0.3), cy); ['#ff4d4d', '#ffd24d', '#4dff88', '#4dd2ff', '#9a4dff', '#ff4d4d'].forEach((c, j) => g.addColorStop(j / 5, c)); x.fillStyle = g; x.beginPath(); x.arc(w * (0.2 + i * 0.3), cy, h * 0.24, 0, 7); x.fill(); x.fillStyle = '#16181e'; x.beginPath(); x.arc(w * (0.2 + i * 0.3), cy, h * 0.06, 0, 7); x.fill(); } }
  if (qual === 'gráficos') { x.fillStyle = '#ff5fa2'; x.beginPath(); x.arc(w * 0.25, cy, h * 0.18, 0, 7); x.fill(); x.fillStyle = '#ffd24d'; x.beginPath(); x.moveTo(w * 0.5, cy - h * 0.2); x.lineTo(w * 0.62, cy + h * 0.18); x.lineTo(w * 0.38, cy + h * 0.18); x.fill();
    for (let i = 0; i < 3; i++) { x.fillStyle = '#4ff0ff'; const bh = h * (0.12 + 0.1 * (1 + Math.sin(t * 3 + i))); x.fillRect(w * (0.72 + i * 0.07), cy + h * 0.2 - bh, w * 0.05, bh); } }
  if (qual === 'som') { x.fillStyle = '#3ddc84'; for (let i = 0; i < 34; i++) { const a = Math.abs(Math.sin(i * 0.7 + t * 9) * Math.sin(i * 0.23 + t * 2)) * h * 0.3 + 2; x.fillRect(w * 0.06 + i * w * 0.026, cy - a, w * 0.016, a * 2); } }
  if (qual === 'legenda') { x.fillStyle = '#2b2f39'; x.fillRect(w * 0.06, h * 0.25, w * 0.88, h * 0.5); x.fillStyle = '#fff'; x.font = `700 ${h * 0.11}px Poppins`; x.textAlign = 'center'; x.fillText('legenda', cx, h * 0.62); x.fillStyle = '#ffe14a'; x.fillRect(w * 0.32, h * 0.82, w * 0.36, h * 0.05); }
}

/* ---------- a "cena de filme" em camadas (P34) ---------- */
function cenaFilme(t) { const u = t - 65.38; mirar(camX, [0.15 - u * 0.03, 1.6, 3.7 - u * 0.05], [0, 1.15, 0.4], 34); jogo.lum.rotation.z = 0.04 * Math.sin(t * 1.3);
  jogo.homem.pose({ maoE: { p: [0.3, 0.83, 0.5], r: [1.5, 0, 0.3], d: [0.4, 0.4, 0.4, 0.4, 0.4] }, maoD: { p: [-0.32 + 0.02 * Math.sin(t * 2), 0.83, 0.45], r: [1.5, 0, -0.3], d: [0.6, 0.6, 0.6, 0.6, 0.6] }, cab: [0.08, 0.15 * Math.sin(t * 0.8), 0] });
  jogo.homem.visible = false; passe(cenaJogo, camX, cA);
  jogo.homem.visible = true; jogo.fundo.visible = false; jogo.lum.visible = false; passe(cenaJogo, camX, cB, false); jogo.fundo.visible = true; jogo.lum.visible = true;
  const x = cC.getContext('2d'); x.clearRect(0, 0, BW, BH); x.drawImage(cA, 0, 0); x.drawImage(cB, 0, 0); return cC; }
function silhueta(src, cor) { const x = cD.getContext('2d'); x.clearRect(0, 0, BW, BH); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, BW, BH); x.globalCompositeOperation = 'source-over'; return cD; }
function coracao(x, cx, cy, r, u) { if (u <= 0) return; const s = back(u); x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = '#ff2d55'; x.shadowColor = 'rgba(0,0,0,0.4)'; x.shadowBlur = r * 0.4;
  x.beginPath(); x.moveTo(0, r * 0.35); x.bezierCurveTo(-r * 1.1, -r * 0.4, -r * 0.45, -r * 1.05, 0, -r * 0.45); x.bezierCurveTo(r * 0.45, -r * 1.05, r * 1.1, -r * 0.4, 0, r * 0.35); x.fill(); x.restore(); }

const W_ = (w, d = 0) => quando(w, d);
const T2 = { Pocket: W_('Pocket'), Director: W_('Director'), Um: W_('Um', 20), Horas: W_('Horas'), corte: W_('corte', 22), cor: W_('cor', 22), graficos: W_('gráficos'), som: W_('som'), legenda: W_('legenda'), pra: W_('pra', 25.5), e9: W_('e', 26.5),
  industria: W_('indústria'), editores: W_('editores', 28), E10: W_('E', 30.5), Claude: W_('Claude'), Code: W_('Code'), ia: W_('ia'), Todo: W_('Todo', 33), Ou: W_('Ou'), quantidade: W_('quantidade'), qualidade: W_('qualidade'),
  Nunca: W_('Nunca'), dois: W_('dois', 37), Entao2: W_('Então', 38), Cada1: W_('Cada', 39), Cada2: W_('Cada', 40.5), Cada3: W_('Cada', 41.5), E18: W_('E', 43.8), lembrou: W_('lembrou'), Ai: W_('Aí'), apertou: W_('apertou'), gravar: W_('gravar'),
  Um20: W_('Um', 47), seis: W_('seis'), quatrocentos: W_('quatrocentos'), seguidores: W_('seguidores'), Em21: W_('Em', 50), dez: W_('dez'), E22: W_('E', 52.9), tocou: W_('tocou'), nem2: W_('nem', 54), E23: W_('E', 55.2), deviam: W_('deviam'), medo2: W_('medo', 55),
  Comecaram: W_('Começaram'), Porque: W_('Porque'), DaVinci: W_('DaVinci'), After: W_('After'), Premiere: W_('Premiere'), Mostra: W_('Mostra'), ama: W_('ama'), desmonta: W_('desmonta'), quadro: W_('quadro', 68), monta: W_('monta', 69), novo: W_('novo'),
  Ela28: W_('Ela', 70.5), Ele29: W_('Ele', 72), E30: W_('É', 72.7), departamento: W_('departamento'), que30: W_('que', 74.5), quem: W_('quem', 76), E31: W_('E', 77.2), ta: W_('tá'), beta: W_('beta'), Em32: W_('Em', 78.9), cliente: W_('cliente'),
  Ele33: W_('Ele', 82.3), fim: W_('fim'), Ele34: W_('Ele', 85.5), Beleza: W_('Beleza'), Vamos: W_('Vamos'), tres: W_('três'), dois36: W_('dois', 89.5), um36: W_('um', 90.5) };
const FIM = 91.4;
const MSGS = [['oi! vi seu vídeo', 0], ['como você editou isso?', 0], ['posso editar pra você?', 0], ['faço edição, topa?', 0], ['me contrata, por favor', 0], ['quero entrar no time', 0]];
const tMsgs = [T2.Comecaram, W_('mandar'), W_('mensagem'), W_('Pedindo'), W_('trabalhar'), W_('com', 60)];

PLANOS.push(
  /* P13 segunda câmera, de lado; ele vira para a câmera */
  { id: 'P13', a: T_.Ela - 0.03, b: T2.Pocket - 0.02, f(t) { const u = ease((t - T_.Ela) / 0.5); webcam([lerp(1.05, 0.9, u), 1.5, 1.85], [0.05, 1.42, 0]); EXTRA.giro = 0.42 * ease((t - T_.Ela) / 0.35); B.drawImage(quadroWebcam(t, 2.5), 0, 0); leg(t); } },
  /* P14 nome do produto em letra grande sobre a webcam desfocada */
  { id: 'P14', a: T2.Pocket - 0.02, b: T2.Um - 0.05, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t, 9, 7), 0, 0); B.fillStyle = 'rgba(0,0,0,0.25)'; B.fillRect(0, 0, BW, BH);
      G.pasta(B, BW * 0.12, BH * 0.36, 90 * k, 0.6 + 0.4 * Math.sin(t * 4));
      G.textoGrande(B, 'Pocket Creative', BW * 0.06, BH * 0.6, 64 * k, T2.Pocket, t, { alinha: 'left', peso: 600 }); G.textoGrande(B, 'Director.', BW * 0.06, BH * 0.78, 92 * k, T2.Director, t, { alinha: 'left', peso: 700, cor: C.ciano }); } },
  /* P15 um ano atrás: de lado, na mesa, olhando o notebook */
  { id: 'P15', a: T2.Um - 0.05, b: T2.Horas - 0.04, f(t) { const u = t - T2.Um; mesaG.visible = true; webcam([1.75 - u * 0.06, 1.32, 1.55 - u * 0.04], [0, 1.0, 0.35], 40); B.drawImage(quadroWebcam(t, 1.5), 0, 0);
      B.fillStyle = 'rgba(25,55,130,0.22)'; B.fillRect(0, 0, BW, BH); G.vinheta(B, BW, BH, 0.45); if (t < W_('ele', 21)) G.textoGrande(B, 'Um ano atrás', BW * 0.05, BH * 0.84, 64 * k, T2.Um, t, { peso: 700, alinha: 'left' }); else leg(t, 0.86); } },
  /* P16 horas de trabalho: cada palavra é uma tela que voa e pousa em volta dele */
  { id: 'P16', a: T2.Horas - 0.04, b: T2.e9 - 0.03, f(t) { fundo('#0c0e13'); B.strokeStyle = 'rgba(255,255,255,0.04)'; B.lineWidth = 1; for (let i = 0; i < 20; i++) { B.beginPath(); B.moveTo(i * BW / 20, 0); B.lineTo(i * BW / 20, BH); B.stroke(); }
      webcam([0.05, 1.5, 1.9], [0, 1.4, 0]); const q = quadroWebcam(t); const pulso = t > T2.pra ? 1 + 0.04 * Math.sin((t - T2.pra) * 14) * Math.exp(-(t - T2.pra) * 2) : 1;
      G.janela(B, BW / 2, BH * 0.46, BW * 0.34, BW * 0.34 * 9 / 16, (x, w, h) => G.cobrir(x, q, w, h), { raio: 8 * k, borda: C.ciano, bordaL: 3 * k, escala: back(clamp((t - T2.Horas) / 0.25)) });
      G.relogio(B, BW * 0.5 - BW * 0.17, BH * 0.46 - BW * 0.095, 34 * k, (t - T2.Horas) * 9, clamp((t - T2.Horas) / 0.2));
      const dest = [[0.16, 0.24, -0.06], [0.84, 0.24, 0.05], [0.15, 0.7, 0.04], [0.85, 0.7, -0.05], [0.5, 0.13, 0.02]]; const ts = [T2.corte, T2.cor, T2.graficos, T2.som, T2.legenda];
      OFICIOS.forEach((o, i) => { const [px, py, g] = dest[i]; const lado = px < 0.5 ? -1 : 1; G.voar(B, t, ts[i] - 0.12, 0.42, fora(i === 4 ? -1 : lado, BH * (i === 4 ? -0.2 : py)), [px * BW, py * BH, g, pulso], BW * 0.26, BW * 0.26 * 0.6, (x, w, h) => oficio(x, w, h, o, t), { raio: 8 * k, arco: BH * 0.08 }); });
      if (t < T2.pra) leg(t, 0.92); else { B.fillStyle = 'rgba(0,0,0,0.45)'; B.fillRect(0, BH * 0.8, BW, BH * 0.2); G.textoGrande(B, 'pra cada vídeo', BW / 2, BH * 0.9, 58 * k, T2.pra, t, { peso: 700 }); } } },
  /* P17 a indústria: a sala de agência numa janela, rostos entrando em volta */
  { id: 'P17', a: T2.e9 - 0.03, b: T2.editores - 0.03, f(t) { fundo('#f4f4f2'); agencia(t, false); const tt = [T2.industria, W_('inteira'), W_('de', 27.9), W_('agências')];
      faces(t, tt, false); G.textoGrande(B, 'indústria', BW / 2, BH * 0.88, 76 * k, T2.industria, t, { peso: 700, cor: '#141414', sombra: false }); } },
  /* P18 e editores: o fundo fica vermelho e tudo escurece */
  { id: 'P18', a: T2.editores - 0.03, b: T2.E10 - 0.04, f(t) { fundo(C.vermelho); agencia(t, true); faces(t, [0, 0, 0, 0], true, [W_('em', 29), W_('volta'), W_('disso')]);
      G.textoGrande(B, 'agências e editores', BW / 2, BH * 0.88, 50 * k, T2.editores, t, { peso: 700 }); } },
  /* P19 ele decide; o ícone da ferramenta pula na tela */
  { id: 'P19', a: T2.E10 - 0.04, b: T2.ia - 0.04, f(t) {
      if (t < T2.Claude - 0.03) { webcam([0.05, 1.5, 1.95], [0, 1.43, 0]); B.drawImage(quadroWebcam(t), 0, 0); leg(t); return; }
      fundo('#fbfaf7'); const u = t - T2.Claude; const s = lerp(1, 1.12, easeOut(u / 0.8));
      G.icone(B, BW * 0.36, BH * 0.45, 190 * k * s, '#f08a4b', '#c8552a', 'terminal', null, clamp(u / 0.3));
      G.textoGrande(B, 'Claude Code', BW * 0.52, BH * 0.45, 70 * k, T2.Code - 0.05, t, { alinha: 'left', peso: 700, cor: '#1b1b1b', sombra: false }); leg(t, 0.85, { cor: '#1b1b1b', sombra: 'rgba(0,0,0,0)' }); } },
  /* P20 a biblioteca de vídeos: miniaturas voam e formam a grade, que rola */
  { id: 'P20', a: T2.ia - 0.04, b: T2.Todo - 0.03, f(t) { fundo('#111317'); const u = t - T2.ia; const rol = u * 26 * k;
      for (let i = 0; i < 15; i++) { const c = i % 5, r = (i / 5) | 0; const px = BW * (0.12 + c * 0.19), py = BH * (0.2 + r * 0.3) - rol;
        G.voar(B, t, T2.ia + i * 0.035, 0.35, [BW * 1.3, py + BH * 0.2, 0.5, 0.6], [px, py, 0, 1], BW * 0.17, BW * 0.17 * 9 / 16, (x, w, h) => G.cobrir(x, minis[i], w, h), { raio: 6 * k, mola: false }); }
      leg(t, 0.9); } },
  /* P21 todo mundo: rostos aparecem em volta dele, um por palavra */
  { id: 'P21', a: T2.Todo - 0.03, b: T2.Ou - 0.03, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t, 7, 4), 0, 0); B.fillStyle = 'rgba(0,0,0,0.2)'; B.fillRect(0, 0, BW, BH);
      const ts = ['Todo', 'mundo', 'disse', 'mesma', 'coisa', 'pra'].map(w => W_(w, 33.5)); const lug = [[0.14, 0.22, -0.05], [0.86, 0.22, 0.05], [0.1, 0.58, 0.04], [0.9, 0.58, -0.04], [0.28, 0.4, -0.03], [0.72, 0.4, 0.03]];
      lug.forEach(([px, py, g], i) => { if (t < ts[i]) return; G.janela(B, px * BW, py * BH, 190 * k, 140 * k, (x, w, h) => G.cobrir(x, retratos[(i + 3) % 8], w, h), { escala: back(clamp((t - ts[i]) / 0.18)), giro: g, raio: 10 * k }); }); leg(t, 0.84); } },
  /* P22 quantidade (muitas miniaturas pequenas) contra qualidade (uma só, grande, no azul) */
  { id: 'P22', a: T2.Ou - 0.03, b: T2.Nunca - 0.04, f(t) { fundo('#000'); const lin = easeOut((t - T2.Ou) / 0.4); B.fillStyle = '#333'; B.fillRect(BW / 2 - 1, BH * (0.5 - 0.45 * lin), 2, BH * 0.9 * lin);
      for (let i = 0; i < 30; i++) { const c = i % 6, r = (i / 6) | 0; G.voar(B, t, T2.quantidade + i * 0.012, 0.25, [BW * 0.25, BH * 1.3, 0.3, 0.3], [BW * (0.06 + c * 0.075), BH * (0.15 + r * 0.14), 0, 1], BW * 0.068, BW * 0.068 * 9 / 16, (x, w, h) => G.cobrir(x, minis[i % 16], w, h), { raio: 3 * k, mola: false }); }
      if (t > T2.quantidade) G.textoGrande(B, 'quantidade,', BW * 0.25, BH * 0.86, 52 * k, T2.quantidade, t, { peso: 700 });
      if (t > T2.qualidade - 0.05) { const u = easeOut((t - T2.qualidade + 0.05) / 0.25); const g = B.createLinearGradient(BW / 2, 0, BW, BH); g.addColorStop(0, '#1f49e0'); g.addColorStop(1, '#0a1f7a'); B.fillStyle = g; B.fillRect(BW / 2 + 1, 0, BW / 2 * u, BH);
        G.janela(B, BW * 0.75, BH * 0.42, BW * 0.36, BW * 0.36 * 9 / 16, (x, w, h) => G.cobrir(x, minis[5], w, h), { escala: back(clamp((t - T2.qualidade) / 0.3)), raio: 10 * k, borda: '#fff', bordaL: 3 * k });
        G.textoGrande(B, 'qualidade.', BW * 0.75, BH * 0.86, 52 * k, T2.qualidade, t, { peso: 700 }); }
      if (t < T2.quantidade) leg(t, 0.5); } },
  /* P23 nunca os dois: ele balança a cabeça; o fundo fica vermelho */
  { id: 'P23', a: T2.Nunca - 0.04, b: T2.Entao2 - 0.02, f(t) { fundo(t > T2.dois ? C.vermelho : '#000'); recorte(t);
      G.textoGrande(B, 'nunca', BW * 0.2, BH * 0.45, 46 * k, T2.Nunca, t, { peso: 600 }); G.textoGrande(B, 'os dois.', BW * 0.8, BH * 0.5, 84 * k, T2.dois, t, { peso: 700, cor: C.ciano }); } },
  /* P24 ele ensina a ferramenta: mãos no teclado, vistas de cima */
  { id: 'P24', a: T2.Entao2 - 0.02, b: T2.Cada1 - 0.04, f(t) { mesaG.visible = true; const u = t - T2.Entao2; webcam([0.5 - u * 0.04, 1.62, 0.38], [0, 0.76, 0.5], 46); B.drawImage(quadroWebcam(t, 1), 0, 0); G.vinheta(B, BW, BH, 0.4); leg(t, 0.86); } },
  /* P25 cada corte, cada estilo, cada observação: as anotações voam para dentro da janela da ferramenta */
  { id: 'P25', a: T2.Cada1 - 0.04, b: T2.E18 - 0.03, f(t) { fundo('#0d1017'); webcam([0.05, 1.5, 1.9], [0, 1.4, 0]); const q = quadroWebcam(t);
      G.janela(B, BW * 0.25, BH * 0.4, BW * 0.36, BW * 0.36 * 9 / 16, (x, w, h) => G.cobrir(x, q, w, h), { raio: 8 * k, borda: C.ciano, bordaL: 3 * k });
      G.janela(B, BW * 0.7, BH * 0.42, BW * 0.46, BH * 0.7, (x, w, h) => { x.fillStyle = '#f5f6f8'; x.fillRect(0, 0, w, h); x.fillStyle = '#e1e4ea'; x.fillRect(0, 0, w, h * 0.09);
        x.font = `600 ${h * 0.05}px Poppins`; x.fillStyle = '#333'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('Pocket Creative Director', w * 0.05, h * 0.045); }, { raio: 10 * k });
      const notas = [['corte', T2.Cada1, '#2a5bff'], ['estilo', T2.Cada2, '#7d3cff'], ['observação', T2.Cada3, '#ff6a2a'], ['ritmo', W_('ele', 42.7), '#1fae6b'], ['zoom', W_('daria'), '#d42a7a'], ['texto', W_('um', 43.2), '#2a9bd4'], ['música', W_('editor', 43.3), '#b38a00']];
      notas.forEach(([nome, t0, cor], i) => { const r = i % 3, c = (i / 3) | 0; G.voar(B, t, t0 - 0.1, 0.4, [BW * 0.25, BH * 0.4, -0.4, 0.3], [BW * (0.57 + r * 0.13), BH * (0.24 + c * 0.22), 0.03 * (i % 2 ? 1 : -1), 1], BW * 0.12, BH * 0.18, (x, w, h) => G.papel(x, w, h, nome, cor), { raio: 4 * k, mola: true }); });
      [['cada corte,', T2.Cada1, 0.2], ['cada estilo,', T2.Cada2, 0.5], ['cada observação', T2.Cada3, 0.8]].forEach(([s, t0, px]) => G.textoGrande(B, s, BW * px, BH * 0.9, 36 * k, t0, t, { peso: 700 })); } },
  /* P26 ela lembrou de tudo: a grade cinza ganha cor numa onda */
  { id: 'P26', a: T2.E18 - 0.03, b: T2.Ai - 0.04, f(t) { fundo('#2a2c31'); for (let i = 0; i < 24; i++) { const c = i % 6, r = (i / 6) | 0; const on = clamp((t - T2.lembrou - c * 0.07 - r * 0.04) / 0.2);
        G.janela(B, BW * (0.1 + c * 0.16), BH * (0.14 + r * 0.24), BW * 0.145, BW * 0.145 * 9 / 16, (x, w, h) => { x.save(); x.filter = `grayscale(${1 - on}) brightness(${0.6 + 0.4 * on})`; G.cobrir(x, minis[i % 16], w, h); x.restore(); }, { raio: 4 * k, escala: 1 + 0.08 * Math.sin(Math.PI * on) }); }
      if (t > T2.lembrou) { B.save(); B.shadowColor = C.ciano; B.shadowBlur = 40 * k; G.textoGrande(B, 'lembrou', BW / 2, BH * 0.47, 120 * k, T2.lembrou, t, { peso: 800, corSombra: 'rgba(79,240,255,0.9)' }); B.restore(); }
      leg(t, 0.9); } },
  /* P27 ele aperta o gravar: visor de câmera, ele se aproxima e aperta */
  { id: 'P27', a: T2.Ai - 0.04, b: T2.Um20 - 0.03, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t), 0, 0); const REC = 47.1; G.visorRec(B, BW, BH, t > REC, t - REC);
      if (t > REC && t < REC + 0.12) { B.fillStyle = 'rgba(255,255,255,0.35)'; B.fillRect(0, 0, BW, BH); } leg(t, 0.84); } },
  /* P28 seis mil e quatrocentos: contador sobe ao lado dele */
  { id: 'P28', a: T2.Um20 - 0.03, b: T2.Em21 - 0.03, f(t) { flutuantes(t, '#fff', 0, minis, T2.Um20); recorte(t, [0.5, 1.45, 2.7], [0.5, 1.35, 0]);
      const n = 6400 * easeOut(clamp((t - T2.seis) / (T2.quatrocentos + 0.5 - T2.seis)));
      if (t > T2.seis - 0.05) { B.save(); B.font = `800 ${110 * k}px Poppins`; B.textAlign = 'center'; B.textBaseline = 'middle'; B.fillStyle = '#111'; B.fillText(num(n), BW * 0.72, BH * 0.44); B.restore(); }
      G.textoGrande(B, 'seguidores', BW * 0.72, BH * 0.6, 44 * k, T2.seguidores, t, { peso: 600, cor: '#2a5bff', sombra: false }); if (t < T2.seis) leg(t, 0.86); } },
  /* P29 em menos de um mês: o quarto no escuro, um calendário passa; 10.000 no vermelho */
  { id: 'P29', a: T2.Em21 - 0.03, b: T2.E22 - 0.03, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t, 10, 8), 0, 0); B.fillStyle = 'rgba(0,0,0,0.6)'; B.fillRect(0, 0, BW, BH);
      if (t >= T2.dez) { fundo(C.vermelho); G.textoGrande(B, '10.000', BW / 2, BH * 0.5, 150 * k, T2.dez, t, { peso: 800 }); return; }
      G.textoGrande(B, 'Em menos de um mês,', BW / 2, BH * 0.25, 48 * k, T2.Em21, t, { peso: 600 });
      const dia = 1 + Math.floor(29 * clamp((t - W_('mês')) / (T2.dez - W_('mês') - 0.05))); G.janela(B, BW / 2, BH * 0.58, BW * 0.16, BW * 0.18, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = C.vermelho; x.fillRect(0, 0, w, h * 0.25);
        x.fillStyle = '#111'; x.font = `800 ${h * 0.5}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(dia), w / 2, h * 0.62); }, { raio: 8 * k, escala: back(clamp((t - W_('um', 51)) / 0.25)) }); } },
  /* P30 a linha do tempo intocada: o cursor passeia e nunca encosta nela */
  { id: 'P30', a: T2.E22 - 0.03, b: T2.E23 - 0.03, f(t) { fundo('#f4f4f2'); const u = t - T2.E22;
      G.janela(B, BW / 2, BH * 0.44, BW * 0.78, BH * 0.72, (x, w, h) => G.programa(x, w, h, { agulha: 0.25 + u * 0.08, previa: (y, pw, ph) => G.cobrir(y, minis[3], pw, ph), rotulo: 'linha do tempo' }), { raio: 10 * k, escala: lerp(0.95, 1, easeOut(u / 0.4)) });
      const cx = BW * (0.45 + 0.12 * Math.sin(u * 1.6)), cy = BH * (0.3 + 0.12 * Math.min(1, u / 1.2)) + (t > T2.nem2 - 0.3 ? -BH * 0.1 * ease((t - T2.nem2 + 0.3) / 0.4) : 0); G.cursor(B, cx, cy, 1.3 * k);
      if (t > T2.nem2) { B.fillStyle = 'rgba(244,244,242,0.8)'; B.fillRect(0, BH * 0.78, BW, BH * 0.22); G.textoGrande(B, 'nem uma vez.', BW / 2, BH * 0.89, 60 * k, T2.nem2, t, { peso: 800, cor: C.vermelho, sombra: false }); }
      else leg(t, 0.9, { cor: '#111', sombra: 'rgba(0,0,0,0)' }); } },
  /* P31 os editores que deviam ter medo: escritório escuro, os chifres voltam */
  { id: 'P31', a: T2.E23 - 0.03, b: T2.Comecaram - 0.03, f(t) { agenciaEscura(t); webcam(...WEB); atuar(t); chifres.visible = t > T2.deviam; chifres.cresce(back(clamp((t - T2.deviam) / 0.25))); P.olhosVermelhos(criador, t > T2.medo2 - 0.05);
      passe(cenaBoneco, camWeb, cBoneco, false); desenhar(B, cBoneco); G.brilhoOlhos(B, olhosNaTela(), 38 * k * clamp((t - T2.medo2 + 0.05) / 0.15), 1);
      G.textoGrande(B, 'medo', BW * 0.8, BH * 0.5, 92 * k, T2.medo2, t, { peso: 600 }); if (t < T2.medo2) leg(t, 0.84); chifres.visible = false; P.olhosVermelhos(criador, false); } },
  /* P32 começaram a mandar mensagem: balões chegam um a um */
  { id: 'P32', a: T2.Comecaram - 0.03, b: T2.Porque - 0.03, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t, 6, 3), 0, 0); B.fillStyle = 'rgba(0,0,0,0.25)'; B.fillRect(0, 0, BW, BH);
      MSGS.forEach(([s], i) => G.balao(B, BW * (i % 2 ? 0.72 : 0.3), BH * (0.12 + i * 0.12), s, 24 * k, clamp((t - tMsgs[i]) / 0.25), retratos[(i + 1) % 8])); leg(t, 0.88); } },
  /* P33 ela edita dentro dos programas: a pasta no centro, três ícones voam e se ligam a ela */
  { id: 'P33', a: T2.Porque - 0.03, b: T2.Mostra - 0.04, f(t) { const q = cC.getContext('2d'); G.programa(q, BW, BH, { agulha: 0.4 + (t - T2.Porque) * 0.03 }); desenhar(B, cC, 8, 0.55);
      G.pasta(B, BW / 2, BH * 0.34, 150 * k * back(clamp((t - T2.Porque) / 0.3)), 0.5 + 0.5 * Math.sin(t * 4));
      const ic = [[T2.DaVinci, 0.2, '#2b8a8f', '#13474f', 'roda', 'DaVinci Resolve'], [T2.After, 0.5, '#4b3fa8', '#241c5e', 'camadas', 'After Effects'], [T2.Premiere, 0.8, '#3d5fd1', '#1b2c6e', 'claquete', 'Premiere']];
      ic.forEach(([t0, px, c1, c2, sim, nome]) => { if (t < t0) return; const u = clamp((t - t0) / 0.3); const x0 = px < 0.5 ? -0.2 : px > 0.5 ? 1.2 : 0.5, y0 = px === 0.5 ? 1.3 : 0.7;
        const cx = BW * lerp(x0, px, easeOut(u)), cy = BH * lerp(y0, 0.68, easeOut(u)); if (u >= 1) { B.strokeStyle = 'rgba(79,240,255,0.7)'; B.lineWidth = 3 * k; B.setLineDash([8 * k, 6 * k]); B.lineDashOffset = -t * 40; B.beginPath(); B.moveTo(BW / 2, BH * 0.42); B.lineTo(cx, cy - 60 * k); B.stroke(); B.setLineDash([]); }
        G.icone(B, cx, cy, 104 * k, c1, c2, sim, nome, 1); });
      leg(t, 0.1); } },
  /* P34 mostra uma edição que você ama: a cena se desmonta em camadas, quadro a quadro, e se monta de novo */
  { id: 'P34', a: T2.Mostra - 0.04, b: T2.Ela28 - 0.03, f(t) { fundo('#101114'); const cena = cenaFilme(t);
      const sep = t < T2.desmonta ? 0 : t < T2.monta ? easeOut((t - T2.desmonta) / 0.45) : 1 - ease((t - T2.monta) / 0.4);
      const w = BW * lerp(0.74, 0.4, sep), h = w * 9 / 16, y = BH * lerp(0.44, 0.38, sep);
      if (sep < 0.02) { G.janela(B, BW / 2, y, w, h, (x, ww, hh) => G.cobrir(x, cena, ww, hh), { raio: 8 * k, borda: '#2a2c31', bordaL: 3 * k }); coracao(B, BW / 2 + w * 0.42, y + h * 0.36, 34 * k, clamp((t - T2.ama) / 0.25)); }
      else {
        const lay = [[cA, -1, (x, ww, hh) => { x.save(); x.filter = 'invert(1) hue-rotate(180deg)'; G.cobrir(x, cA, ww, hh); x.restore(); }], [cB, 0, (x, ww, hh) => { x.fillStyle = '#000'; x.fillRect(0, 0, ww, hh); G.cobrir(x, silhueta(cB, C.vermelho), ww, hh); }],
          [cB, 1, (x, ww, hh) => { x.fillStyle = '#0b0b0e'; x.fillRect(0, 0, ww, hh); x.strokeStyle = '#fff'; x.lineWidth = 2; for (let i = 1; i < 3; i++) { x.beginPath(); x.moveTo(ww * i / 3, 0); x.lineTo(ww * i / 3, hh); x.moveTo(0, hh * i / 3); x.lineTo(ww, hh * i / 3); x.stroke(); }
            x.globalAlpha = 0.5; G.cobrir(x, silhueta(cB, '#ffffff'), ww, hh); x.globalAlpha = 1; x.strokeRect(4, 4, ww - 8, hh - 8); }]];
        lay.forEach(([, i, des]) => G.janela(B, BW / 2 + i * BW * 0.31 * sep, y + Math.abs(i) * BH * 0.03 * sep, w, h, des, { raio: 6 * k, giro: i * 0.08 * sep, alfa: i === 0 ? 1 : sep }));
      }
      if (t > T2.quadro - 0.05 && t < T2.monta + 0.4) { for (let i = 0; i < 7; i++) { const u = easeOut(clamp((t - T2.quadro - i * 0.09) / 0.3)); const fx = BW * (0.08 + i * 0.14) + (1 - u) * BW;
          G.janela(B, fx, BH * 0.8, BW * 0.12, BW * 0.12 * 9 / 16, (x, ww, hh) => { x.save(); if (i % 2) x.filter = 'invert(1) hue-rotate(180deg)'; G.cobrir(x, cena, ww, hh, 0.5, 0.5, 1 + i * 0.08); x.restore(); }, { raio: 3 * k, borda: '#fff', bordaL: 1.5 * k }); } }
      if (t > T2.novo && t < T2.novo + 0.15) { B.fillStyle = `rgba(255,255,255,${0.6 * (1 - (t - T2.novo) / 0.15)})`; B.fillRect(0, 0, BW, BH); }
      if (t > T2.novo) G.textoGrande(B, 'de novo.', BW / 2, BH * 0.88, 64 * k, T2.novo, t, { peso: 800 }); else if (t > T2.quadro && t < T2.monta) G.textoGrande(B, 'quadro a quadro', BW / 2, BH * 0.62, 46 * k, T2.quadro, t, { peso: 700 }); else leg(t, 0.9); } },
  /* P35 ela não tem bom gosto (ele balança a cabeça); ele tem (aponta para si) */
  { id: 'P35', a: T2.Ela28 - 0.03, b: T2.E30 - 0.03, f(t) { webcam([0.05, 1.5, 2.0], [0, 1.42, 0]); B.drawImage(quadroWebcam(t), 0, 0); leg(t); } },
  /* P36 um departamento criativo inteiro: ele no topo; os ofícios voam e se ligam a ele */
  { id: 'P36', a: T2.E30 - 0.03, b: T2.E31 - 0.03, f(t) { fundo('#f3f1ec'); const u = t - T2.E30;
      for (let i = 0; i < 6; i++) G.janela(B, BW * (0.08 + i * 0.17), BH * (0.95 - ((u * 0.05 + i * 0.37) % 1.2)), 90 * k, 120 * k, (x, w, h) => G.papel(x, w, h, null, '#c9ccd3'), { giro: 0.2 * Math.sin(i * 1.7 + u * 0.5), raio: 3 * k, alfa: 0.7 });
      webcam([0.05, 1.5, 1.9], [0, 1.4, 0]); const q = quadroWebcam(t); const manda = t > T2.quem ? easeOut((t - T2.quem) / 0.3) : 0;
      const pos = OFICIOS.map((o, i) => [BW * (0.12 + i * 0.19), BH * 0.6]);
      pos.forEach(([px, py], i) => { if (t < T2.departamento + i * 0.12) return; B.strokeStyle = '#9aa0aa'; B.lineWidth = 2 * k; B.beginPath(); B.moveTo(BW / 2, BH * 0.36); B.lineTo(px, py - BH * 0.08); B.stroke(); });
      G.janela(B, BW / 2, BH * 0.22, BW * 0.3 * (1 + 0.12 * manda), BW * 0.3 * 9 / 16 * (1 + 0.12 * manda), (x, w, h) => G.cobrir(x, q, w, h), { raio: 8 * k, borda: manda ? C.ciano : '#1b1b1b', bordaL: (3 + 3 * manda) * k });
      OFICIOS.forEach((o, i) => G.voar(B, t, T2.departamento + i * 0.12, 0.4, [pos[i][0], BH * 1.3, (i - 2) * 0.3, 0.6], [pos[i][0], pos[i][1], 0, 1 - 0.15 * manda], BW * 0.17, BW * 0.17 * 0.6, (x, w, h) => oficio(x, w, h, o, t), { raio: 6 * k, alfa: 1 - 0.35 * manda }));
      if (t < T2.que30) { /* digitado letra a letra, junto da digitação (72,85 a 74,0 s) */ const txt = 'departamento criativo'; const n = Math.floor(txt.length * clamp((t - 72.85) / 1.15)); B.save(); B.font = `800 ${56 * k}px Poppins`; B.textBaseline = 'middle'; B.textAlign = 'left';
        const x0 = BW / 2 - B.measureText(txt).width / 2; B.fillStyle = '#141414'; B.fillText(txt.slice(0, n), x0, BH * 0.88);
        if (n < txt.length || (t * 3 | 0) % 2 === 0) { B.fillStyle = C.azulPasta; B.fillRect(x0 + B.measureText(txt.slice(0, n)).width + 4 * k, BH * 0.88 - 30 * k, 5 * k, 60 * k); } B.restore(); } else leg(t, 0.88, { cor: '#141414', sombra: 'rgba(0,0,0,0)' }); } },
  /* P37 tá em beta: changelog rolando */
  { id: 'P37', a: T2.E31 - 0.03, b: T2.Em32 - 0.03, f(t) { fundo('#c9ccd1'); const u = t - T2.E31;
      G.janela(B, BW / 2, BH * 0.42, BW * 0.6, BH * 0.7, (x, w, h) => G.changelog(x, w, h, u * 0.12), { raio: 10 * k });
      G.pilula(B, 'BETA', BW * 0.75, BH * 0.14, 30 * k, clamp((t - T2.beta) / 0.2)); G.textoGrande(B, 'tá em beta.', BW / 2, BH * 0.88, 64 * k, T2.ta, t, { peso: 800 }); if (t < T2.ta) leg(t, 0.88); } },
  /* P38 em algum lugar: um editor de costas, no escuro; a notificação chega no monitor */
  { id: 'P38', a: T2.Em32 - 0.03, b: T2.Ele33 - 0.03, f(t) { const u = clamp((t - T2.Em32) / 3.2); mirar(camX, [lerp(1.1, 0.55, ease(u)), lerp(1.85, 1.7, u), lerp(3.0, 2.15, ease(u))], [0, 1.25, -1.05], 40);
      const not = clamp((t - T2.cliente) / 0.35); esc.editor.cabeca.rotation.set(-0.05 + 0.05 * not, 0.12 * not, 0); passe(cenaEsc, camX, cA); desenhar(B, cA);
      const v = new THREE.Vector3(0.3, 0.2, 0.01); esc.tela.localToWorld(v); v.project(camX); const nx = (v.x + 1) / 2 * BW, ny = (1 - v.y) / 2 * BH;
      G.notificacao(B, nx, ny, 300 * k, 'Pocket Creative Director', 'o cliente instalou', not, (x, cx, cy, r) => G.pasta(x, cx, cy, r * 1.3, 0.5)); G.vinheta(B, BW, BH, 0.5); leg(t, 0.88); } },
  /* P39 os editores e o fim de semana: colagem de rostos; vermelho em "fim" */
  { id: 'P39', a: T2.Ele33 - 0.03, b: T2.Ele34 - 0.03, f(t) { const ver = t > T2.fim; fundo(ver ? C.vermelho : '#16181d'); const u = t - T2.Ele33;
      for (let i = 0; i < 8; i++) { const c = i % 4, r = (i / 4) | 0; G.janela(B, BW * (0.14 + c * 0.24) + Math.sin(u * 0.8 + i) * 6 * k, BH * (0.25 + r * 0.38) - u * 5 * k * (1 + i % 2), BW * 0.2, BW * 0.2 * 0.75,
        (x, w, h) => { G.cobrir(x, retratos[(i + 5) % 8], w, h); if (ver) { x.fillStyle = 'rgba(80,0,0,0.55)'; x.fillRect(0, 0, w, h); } }, { raio: 8 * k, escala: back(clamp((t - T2.Ele33 - i * 0.05) / 0.25)), giro: 0.04 * Math.sin(i * 2.3), alfa: ver ? 0.6 : 1 }); }
      if (ver) G.textoGrande(B, 'fim de semana.', BW / 2, BH * 0.5, 84 * k, T2.fim, t, { peso: 800 });
      else { /* a notícia chega aos editores (83 a 85 s) */ [83.0, 83.5, 84.0].forEach((t0, i) => G.notificacao(B, BW * (0.3 + i * 0.2), BH * (0.16 + i * 0.22), 270 * k, 'Pocket Creative Director', 'o cliente instalou', clamp((t - t0) / 0.3), (x, cx, cy, r) => G.pasta(x, cx, cy, r * 1.3, 0.5))); leg(t, 0.92); } } },
  /* P40 ele vai ter de volta: trilha na floresta, depois o lago ao pôr do sol */
  { id: 'P40', a: T2.Ele34 - 0.03, b: T2.Beleza - 0.03, f(t) { const corte = W_('de', 86); const u = t - T2.Ele34;
      if (t < corte) { tri.pessoa.position.set(Math.sin(-(-2 - u * 1.2) / 1.5 * 0.18) * 1.2, 0, -2 - u * 1.2); tri.pessoa.andar(t); mirar(camX, [tri.pessoa.position.x + 0.6, 2.2, tri.pessoa.position.z + 4.2], [tri.pessoa.position.x, 1.2, tri.pessoa.position.z - 3], 45); passe(cenaTrilha, camX, cA); }
      else { const v = t - corte; lag.pessoa.andar(0, 0); mirar(camX, [2.2 - v * 0.3, 1.9, 6.5 - v * 0.4], [0, 3, -60], 40); passe(cenaLago, camX, cA); }
      desenhar(B, cA); leg(t, 0.86); } },
  /* P41 beleza, Carl: ele olha para baixo, para o lado */
  { id: 'P41', a: T2.Beleza - 0.03, b: T2.Vamos - 0.03, f(t) { webcam(...WEB); B.drawImage(quadroWebcam(t), 0, 0); leg(t); } },
  /* P42 três, dois, um: mais perto; a mão conta */
  { id: 'P42', a: T2.Vamos - 0.03, b: FIM, f(t) { const u = ease((t - T2.Vamos) / 3); webcam([0.05, 1.5, lerp(2.0, 1.75, u)], [0, 1.4, 0]); B.drawImage(quadroWebcam(t), 0, 0);
      [[T2.tres, '3'], [T2.dois36, '2'], [T2.um36, '1']].forEach(([t0, s], i, arr) => { const t1 = i + 1 < arr.length ? arr[i + 1][0] : 99; if (t >= t0 && t < t1) G.textoGrande(B, s, BW * 0.09, BH * 0.45, 170 * k, t0, t, { peso: 800 }); });
      leg(t, 0.86); } },
  /* P43 corte seco para preto */
  { id: 'P43', a: FIM, b: 999, f() { fundo('#000'); } },
);
/* agência: a sala numa janela (P17/P18) com câmera passeando */
function agencia(t, escura) { const u = t - T2.e9; agClaro.visible = !escura; agEscuro.visible = !!escura; cenaAg.background = new THREE.Color(escura ? '#0b0d14' : '#dfe3e8');
  ag.pessoas.forEach((p, i) => { p.cabeca.rotation.set(0.12 + 0.04 * Math.sin(t * 1.3 + i), 0.1 * Math.sin(t * 0.7 + i * 1.7), 0); });
  mirar(camX, [5.5 - u * 0.5, 3.4, 5.5], [0, 1.1, -2.4], 40); passe(cenaAg, camX, cA);
  G.janela(B, BW / 2, BH * 0.4, BW * 0.6, BW * 0.6 * 9 / 16, (x, w, h) => { G.cobrir(x, cA, w, h); if (escura) { x.fillStyle = 'rgba(60,0,0,0.45)'; x.fillRect(0, 0, w, h); } G.legenda(x, BL, t, w / 2, h * 0.86, { tam: 26 * k }); }, { raio: 10 * k, escala: lerp(0.92, 1, easeOut((t - T2.e9) / 0.3)) }); }
function faces(t, ts, apagado, ts2 = []) { const lug = [[0.08, 0.18, -0.06], [0.92, 0.2, 0.05], [0.07, 0.62, 0.05], [0.93, 0.6, -0.05], [0.24, 0.84, 0.03], [0.76, 0.84, -0.03], [0.5, 0.06, 0.02]];
  lug.forEach(([px, py, g], i) => { const t0 = i < 4 ? ts[i] : ts2[i - 4] ?? 99; if (t < t0) return; G.janela(B, px * BW + Math.sin(t + i) * 4 * k, py * BH, 150 * k, 112 * k, (x, w, h) => { G.cobrir(x, retratos[(i + 1) % 8], w, h); if (apagado) { x.fillStyle = 'rgba(80,0,0,0.6)'; x.fillRect(0, 0, w, h); } }, { escala: back(clamp((t - t0) / 0.18)), giro: g, raio: 8 * k, alfa: apagado ? 0.7 : 1 }); }); }
/* escritório escuro desfocado atrás do criador (P31) */
function agenciaEscura(t) { agClaro.visible = false; agEscuro.visible = true; cenaAg.background = new THREE.Color('#06070b'); mirar(camX, [1.5 - (t - T2.E23) * 0.2, 2.2, 5.5], [0, 1.2, -2.4], 40); passe(cenaAg, camX, cA); desenhar(B, cA, 5, 0.25);
  const g = B.createRadialGradient(BW / 2, BH / 2, BH * 0.2, BW / 2, BH / 2, BW * 0.6); g.addColorStop(0, 'rgba(120,0,0,0)'); g.addColorStop(1, 'rgba(120,0,0,0.45)'); B.fillStyle = g; B.fillRect(0, 0, BW, BH); }

/* ---------- quadro ---------- */
window.frame = (t) => {
  X.fillStyle = '#000'; X.fillRect(0, 0, W, H); B.clearRect(0, 0, BW, BH); EXTRA.giro = 0; mesaG.visible = false;
  const p = PLANOS.find(q => t >= q.a && t < q.b) || PLANOS[PLANOS.length - 1]; p.f(t);
  X.drawImage(banda, 0, BY); G.faixas(X, W, H);
  return out.toDataURL('image/jpeg', 0.92);
};
window.PLANOS = PLANOS.map(p => ({ id: p.id, a: +p.a.toFixed(3), b: +Math.min(p.b, 99).toFixed(3) }));
window.READY = true;
