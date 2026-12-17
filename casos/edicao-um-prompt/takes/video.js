/* Vídeo do caso edicao-um-prompt: tela vertical em três andares; a faixa 16:9 do meio troca de plano conforme docs/PLANO.md.
   window.frame(t) devolve o quadro em JPEG. Lê só arquivos do próprio caso (narracao/ e o código); nada de referencia/. */
import { THREE, K, ease, easeOut, back, clamp, lerp, aplicarEstilo } from '../../../nucleo/core.js';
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
const cenaCidade = new THREE.Scene(); cenaCidade.background = P.ceuPorDoSol(); cenaCidade.fog = new THREE.Fog('#f0a27a', 60, 300); cenaCidade.add(P.cidade());
luzes(cenaCidade, { ceu: '#ffc9a0', chao: '#3b2f45', hi: 1.2, cor: '#ffb070', di: 2.4, dir: [-30, 12, -100] });
const camWeb = new THREE.PerspectiveCamera(36, BW / BH, 0.05, 100);
const camCidade = new THREE.PerspectiveCamera(45, BW / BH, 1, 1200);

/* ---------- dados da narração ---------- */
const palavras = await (await fetch('../narracao/palavras.json')).json();
const boca = await (await fetch('../narracao/boca.json')).json();
const BL = G.blocos(palavras);
const quando = (w, depois = 0) => { const p = palavras.find(q => q.a >= depois - 0.001 && q.w.replace(/[.,?!]/g, '') === w); return p ? p.a : 0; };
for (const f of FONTES) await carregarFonte(f.nome, f.url, f.peso);

/* ---------- retratos do elenco (colagens) ---------- */
const retratos = [];
{ const r2 = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r2.setPixelRatio(1); r2.setSize(360, 270); r2.outputColorSpace = THREE.SRGBColorSpace;
  const cam = new THREE.PerspectiveCamera(30, 360 / 270, 0.05, 50);
  P.ELENCO.forEach((o, i) => { const s = new THREE.Scene(); s.background = new THREE.Color(o.fundo); luzes(s, { dir: [2, 3, 4] }); const p = P.pessoa(o); s.add(p);
    p.pose({ cab: [0.05, (i % 2 ? 0.25 : -0.2), 0.03 * (i % 3 - 1)] }); p.boca(i % 3 === 0 ? 0.35 : 0.05); p.olhar(i % 2 ? -0.6 : 0.6, 0);
    cam.position.set(0, 1.52, 2.1); cam.lookAt(0, 1.42, 0); r2.render(s, cam); const c = document.createElement('canvas'); c.width = 360; c.height = 270; c.getContext('2d').drawImage(r2.domElement, 0, 0); retratos.push(c); });
  r2.dispose(); }

/* ---------- atuação do criador ---------- */
const REP = { p: [0.42, 0.32, 0.2], r: [0, 0, 0.2], d: [0.3, 0.3, 0.3, 0.3, 0.3] }, REPD = { p: [-0.42, 0.32, 0.2], r: [0, 0, -0.2], d: [0.3, 0.3, 0.3, 0.3, 0.3] };
const ABERTA = (x, y, z, rz = 0.15) => ({ p: [x, y, z], r: [-0.1, 0, rz], d: [0.05, 0.05, 0.1, 0.15, 0.2] });
const SOLTA = (x, y, z, rz = 0.3) => ({ p: [x, y, z], r: [0.3, 0, rz], d: [0.4, 0.45, 0.55, 0.6, 0.65] });
/* teclas da mão esquerda (lado direito da tela) e da direita: [tempo, pose] */
const GESTO_E = [[0, REP], [0.25, ABERTA(0.36, 0.98, 0.5)], [1.2, ABERTA(0.4, 1.02, 0.5, 0.3)], [1.9, SOLTA(0.45, 0.9, 0.45)], [2.9, SOLTA(0.4, 0.95, 0.45)], [3.25, { p: [0.36, 1.08, 0.5], r: [-0.2, 0, 0.2], d: [0.5, 0.6, 0.6, 0.6, 0.6] }],
  [4.0, SOLTA(0.4, 0.88, 0.45)], [4.8, REP], [6.3, REP], [6.7, ABERTA(0.3, 0.98, 0.5, 0.4)], [7.4, ABERTA(0.34, 1.02, 0.5, 0.1)], [8.1, SOLTA(0.36, 0.95, 0.48)],
  [8.8, { p: [0.3, 0.95, 0.5], r: [-1.0, 0, 0.3], d: [0.1, 0.1, 0.15, 0.2, 0.25] }], [9.7, { p: [0.33, 1.0, 0.5], r: [-1.1, 0, 0.4], d: [0.1, 0.1, 0.15, 0.2, 0.25] }], [10.4, SOLTA(0.4, 0.8, 0.4)], [11.0, REP],
  [12.7, REP], [13.1, SOLTA(0.36, 0.95, 0.48)], [13.6, ABERTA(0.34, 1.0, 0.5, 0.2)], [14.3, { p: [0.32, 1.05, 0.5], r: [-0.3, 0, 0.1], d: [0.3, 0.05, 0.6, 0.7, 0.7] }], [15.0, SOLTA(0.38, 0.92, 0.46)], [15.6, REP], [99, REP]];
const GESTO_D = [[0, REPD], [6.4, REPD], [6.8, ABERTA(-0.3, 0.95, 0.48, -0.4)], [7.5, ABERTA(-0.33, 0.98, 0.48, -0.1)], [8.2, SOLTA(-0.36, 0.9, 0.45, -0.3)], [8.7, REPD], [99, REPD]];
function poseEm(teclas, t) { let i = 0; while (i < teclas.length - 2 && t > teclas[i + 1][0]) i++; const [ta, a] = teclas[i], [tb, b] = teclas[i + 1]; const u = ease(clamp((t - ta) / Math.max(0.3, Math.min(0.45, tb - ta)))); return { p: a.p.map((v, j) => lerp(v, b.p[j], u)), r: a.r.map((v, j) => lerp(v, b.r[j], u)), d: a.d.map((v, j) => lerp(v, b.d[j], u)) }; }
function atuar(t) {
  const fala = boca.v[Math.min(boca.v.length - 1, Math.max(0, Math.round(t * boca.fps)))] || 0;
  const acento = palavras.reduce((m, p) => Math.max(m, Math.exp(-Math.pow((t - p.a - 0.08) / 0.07, 2)) * (p.w.length > 5 ? 1 : 0.4)), 0);
  criador.pose({ cab: [0.03 + 0.03 * Math.sin(t * 2.1) - 0.035 * acento, 0.07 * Math.sin(t * 0.63) + 0.03 * Math.sin(t * 1.7), 0.04 * Math.sin(t * 0.9 + 1)], maoE: poseEm(GESTO_E, t), maoD: poseEm(GESTO_D, t) });
  criador.boca(fala); criador.position.y = 0.006 * Math.sin(t * 1.6); criador.rotation.y = 0.04 * Math.sin(t * 0.45);
  const pis = [1.1, 3.9, 6.05, 9.2, 11.9, 14.6, 17.2]; let b = 0; for (const p of pis) b = Math.max(b, 1 - Math.abs(t - p) / 0.07); criador.piscar(clamp(b));
  criador.olhar(0.08 * Math.sin(t * 0.8), 0.05);
}
/* ---------- câmeras ---------- */
function webcam(pos, alvo, fov = 36) { camWeb.position.set(...pos); camWeb.lookAt(...alvo); camWeb.fov = fov; camWeb.updateProjectionMatrix(); }
const WEB = [[0.05, 1.5, 2.15], [0, 1.42, 0]];
/* ---------- passes ---------- */
const cQuarto = camada(), cBoneco = camada(), cTmp = camada();
function passe(cena, cam, alvo, fundo = true) { renderer.setClearColor(0x000000, fundo ? 1 : 0); renderer.render(cena, cam); const x = alvo.getContext('2d'); x.clearRect(0, 0, BW, BH); x.drawImage(renderer.domElement, 0, 0); return alvo; }
function desenhar(x, img, desfoque = 0, escuro = 0) { x.save(); if (desfoque) x.filter = `blur(${desfoque * k}px)`; x.drawImage(img, 0, 0); x.restore(); if (escuro) { x.fillStyle = `rgba(0,0,0,${escuro})`; x.fillRect(0, 0, BW, BH); } }
/* quadro da webcam inteiro (quarto desfocado de leve + criador) numa camada própria, para usar dentro de janelas */
function quadroWebcam(t, desfoque = 2.2, desfoqueBoneco = 0) { atuar(t); passe(cenaQuarto, camWeb, cQuarto); passe(cenaBoneco, camWeb, cBoneco, false); const x = cTmp.getContext('2d'); x.clearRect(0, 0, BW, BH); desenhar(x, cQuarto, desfoque); desenhar(x, cBoneco, desfoqueBoneco); return cTmp; }
function olhosNaTela() { return criador.olhos.map(o => { const v = new THREE.Vector3(); o.e.getWorldPosition(v); v.project(camWeb); return [(v.x + 1) / 2 * BW, (1 - v.y) / 2 * BH]; }); }
const leg = (t, y = 0.82, o) => G.legenda(B, BL, t, BW / 2, BH * y, { tam: 34 * k, ...o });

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
  { id: 'P12', a: T_.pasta - 0.03, b: 999, f(t) { const u = t - T_.pasta; const g = B.createRadialGradient(BW / 2, BH * 0.45, 0, BW / 2, BH * 0.45, BW * 0.6); g.addColorStop(0, '#0d2a6b'); g.addColorStop(1, C.azulEscuro); B.fillStyle = g; B.fillRect(0, 0, BW, BH);
      const s = lerp(0.75, 1.08, easeOut(clamp(u / 1.6))) + 0.015 * Math.sin(u * 5); G.pasta(B, BW / 2, BH * 0.43, 230 * k * s, 0.5 + 0.5 * Math.sin(u * 4));
      G.pilula(B, 'Pocket Creative Director', BW / 2, BH * 0.43 + 150 * k * s, 30 * k, clamp((t - T_.computador) / 0.25)); leg(t, 0.88); } },
];
/* criador recortado sobre o fundo atual (planos 10 e 11) */
function recorte(t) { webcam(...WEB); atuar(t); passe(cenaBoneco, camWeb, cBoneco, false); desenhar(B, cBoneco); }
function visor(t) { if (t < T_.mais) return; const [a, b] = olhosNaTela(); const u = easeOut(clamp((t - T_.mais) / 0.12)); const cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]) * 2.1, h = 58 * k; B.save(); B.translate(cx - (1 - u) * BW * 0.6, cy); B.rotate(ang); G.retangulo(B, -w / 2, -h / 2, w, h, 10 * k); B.fillStyle = '#0b0b0e'; B.fill();
  B.fillStyle = 'rgba(255,255,255,0.18)'; G.retangulo(B, -w / 2 + 6 * k, -h / 2 + 5 * k, w - 12 * k, h * 0.3, 6 * k); B.fill(); B.restore(); }
/* janelinhas flutuando no fundo branco (ou vermelho, apagadas) */
function flutuantes(t, fundo, apagado) { B.fillStyle = fundo; B.fillRect(0, 0, BW, BH); const u = t - T_.mais;
  const lug = [[0.08, 0.15], [0.2, 0.75], [0.62, 0.1], [0.95, 0.72], [0.4, 0.92], [0.97, 0.12], [0.05, 0.55]];
  lug.forEach(([px, py], i) => G.janela(B, (px + 0.02 * Math.sin(u * 0.9 + i)) * BW, (py - u * 0.03 * (1 + i % 3)) * BH, 170 * k, 120 * k, (x, w, h) => { G.cobrir(x, retratos[(i + 2) % retratos.length], w, h); if (apagado) { x.fillStyle = 'rgba(80,0,0,0.6)'; x.fillRect(0, 0, w, h); } }, { giro: 0.06 * Math.sin(i * 2.1), raio: 8 * k, alfa: apagado ? 0.55 : 1 })); }

/* ---------- quadro ---------- */
window.frame = (t) => {
  X.fillStyle = '#000'; X.fillRect(0, 0, W, H); B.clearRect(0, 0, BW, BH);
  const p = PLANOS.find(q => t >= q.a && t < q.b) || PLANOS[PLANOS.length - 1]; p.f(t);
  X.drawImage(banda, 0, BY); G.faixas(X, W, H);
  return out.toDataURL('image/jpeg', 0.92);
};
window.PLANOS = PLANOS.map(p => ({ id: p.id, a: +p.a.toFixed(3), b: +Math.min(p.b, 99).toFixed(3) }));
window.READY = true;
