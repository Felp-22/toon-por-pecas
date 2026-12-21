/* Planos do Vargas 2D: um plano por ideia, corte na palavra-chave (tempos da voz aprovada em heroi_vargas/narracao.js).
   Cada plano: ini/fim (s), tarja (ano + rótulo), câmera [t local, x, y, zoom, giro], entrada (transição), impactos (tremida), desenhar. */
import { clamp, suave, ease, saida, lerp, entre, pulo, tela } from './m2d.js';
import * as P from './pecas.js';
import { VOCE, ESPOSA, FILHA, AVO, CENSOR, JORNALISTA, POLICIA, MILITARES, VARGAS, DITADORES } from '../heroi_vargas/elenco.js';
import { desenharPessoa } from '../heroi_vargas/recortes.js';

const { txt, ret, el, poli, pessoa, piscar, raios, liso, img, brilho, ondas, TINTA } = P;
const VARGAS_C = P.VARGAS_C;
const LOCK = 94 / 30; /* quadro 94 = 3,133 s: a roleta trava aqui, quando a voz começa "Getúlio" (3,151 s) */

/* braço para a pessoa (x, yPe, alt) alcançar o ponto de tela (sx, sy) */
const alcance = (lado, x, yPe, alt, sx, sy) => { const s = alt / 1000; return P.bracoAte(lado, (sx - (x - 250 * s)) / s, (sy - (yPe - 976 * s)) / s); };
const SOLTO = [0.12, 0.05, 0.12, 0.05];
/* carimbo grande que bate na tela (escala cai de 1,6 a 1 em 0,14 s) */
function bate(c, t0, t, fn) { if (t < t0) return; const u = clamp((t - t0) / 0.14), s = 1.6 - 0.6 * saida(u); c.save(); c.globalAlpha = clamp(u * 3); c.scale(s, s); fn(c); c.restore(); }
function selo(c, x, y, s, rot, texto, t0, t, cor = '#d0141a') { if (t < t0) return; c.save(); c.translate(x, y); c.rotate(rot); bate(c, t0, t, (g) => { g.lineWidth = 14; g.strokeStyle = cor; g.font = `900 ${s}px Poppins`; const w = g.measureText(texto).width + 60; g.fillStyle = 'rgba(255,250,240,0.92)'; g.beginPath(); g.roundRect(-w / 2, -s * 0.75, w, s * 1.5, 16); g.fill(); g.stroke(); txt(g, texto, 0, 4, { tam: s, cor }); }); c.restore(); }
/* número grande do ano no cenário */
function anoGrande(c, s, x, y, t0, t, { cor = '#f5c518', tam = 230 } = {}) { if (t < t0) return; c.save(); c.translate(x, y); bate(c, t0, t, (g) => txt(g, s, 0, 0, { tam, cor, borda: 24, corBorda: TINTA })); c.restore(); }

/* ---------- carrossel da roleta (gancho) ---------- */
const ROLETA = DITADORES.filter(([n]) => !['GADDAFI', 'KIM JONG-IL', 'SADDAM'].includes(n)); /* só quem governou no século 20 */
const IV = ROLETA.findIndex(([n]) => n === 'VARGAS');
const CW = 380, CH = 520;
const cartas = new Map();
function carta(nome, o, ouro = 0) {
  const k = nome + ouro; if (cartas.has(k)) return cartas.get(k);
  const cv = tela(CW, CH), c = cv.getContext('2d');
  ret(c, 6, 6, CW - 12, CH - 12, ouro ? '#ffe9a0' : '#fbf3de', 26, 8);
  c.save(); c.beginPath(); c.roundRect(24, 24, CW - 48, CH - 150, 16); c.clip();
  raios(c, CW / 2, 200, ouro ? '#2fae5a' : '#c0231b', ouro ? '#f5c518' : '#e0402a', 16);
  const alt = 760, yPe = 200 + (976 - 175) * alt / 1000; pessoa(c, o, CW / 2, yPe, alt, { braco: SOLTO }, { sombra: false });
  c.restore(); c.beginPath(); c.roundRect(24, 24, CW - 48, CH - 150, 16); P.ct(c, 6);
  ret(c, 24, CH - 116, CW - 48, 90, ouro ? '#0c6a2a' : '#1a1206', 14, 6);
  txt(c, nome, CW / 2, CH - 70, { tam: 54, cor: ouro ? '#f5c518' : '#fff', max: CW - 80 });
  cartas.set(k, cv); return cv;
}
function giroRoleta(t) { /* ângulo do carrossel: a carta do Vargas chega à frente exatamente no quadro do LOCK */
  const passo = Math.PI * 2 / ROLETA.length, fim = -IV * passo, voltas = 3.2 * Math.PI * 2;
  if (t >= LOCK) return fim; const u = clamp(t / LOCK); return fim + voltas * Math.pow(1 - u, 2.6);
}

/* ---------- sala da casa (vários planos) ---------- */
function sala(L, { escuro = 0.35, janela = true } = {}) {
  L.camada(0.45, (c) => { P.parede(c, 1180, escuro); if (janela) P.janelaNoite(c, 90, 430, 280, 360); });
  L.camada(0.7, (c) => P.piso(c, 1180, '#8a5a32', escuro * 0.8));
}
const VARGAS_TRISTE = { desenho: (c, an) => desenharPessoa(c, { ...VARGAS, humor: 'preocupada' }, an) };
const vozAte = (t, a, b) => t > a && t < b ? 0.35 + 0.35 * Math.abs(Math.sin(t * 17)) : 0;

export const FIM_VOZ = 73.3, CTA_INI = 70.56, TOTAL = 73.7;

export const PLANOS = [
  /* 1 · gancho: carrossel de ditadores do século 20; trava no Vargas no quadro do nome */
  { nome: 'roleta', ini: 0, fim: 3.68, gancho: true, impactos: [LOCK], cam: [[0, 0, -40, 1.0], [3.0, 0, 0, 1.04], [3.68, 0, 30, 1.1]],
    desenhar(L, tl, t) {
      L.camada(0.25, (c) => raios(c, 540, 930, '#7a1410', '#a01c14', 26, t * 0.15));
      L.camada(0.6, (c) => { brilho(c, 540, 930, 620, 'rgba(255,200,90,0.45)'); c.fillStyle = 'rgba(20,6,4,0.35)'; el(c, 540, 1300, 560, 70); c.fill(); });
      L.camada(1, (c) => {
        const base = giroRoleta(t), passo = Math.PI * 2 / ROLETA.length;
        const itens = ROLETA.map(([n, o], i) => { const a = base + i * passo; return { n, o, i, x: 540 + Math.sin(a) * 430, z: Math.cos(a) }; }).sort((a, b) => a.z - b.z);
        for (const it of itens) {
          const frente = it.i === IV && t >= LOCK;
          const s0 = 0.6 + 0.65 * (it.z + 1) / 2; const pop = frente ? 1 + 0.14 * Math.sin(clamp((t - LOCK) / 0.18) * Math.PI) + 0.2 * suave((t - LOCK - 0.15) / 0.4) : 1;
          const s = s0 * pop, y = 900 - (1 - it.z) * 40;
          c.save(); c.translate(it.x, y); c.scale(s, s);
          if (frente) brilho(c, 0, 0, 420, 'rgba(255,220,80,0.8)');
          c.drawImage(carta(it.n, it.o, frente ? 1 : 0), -CW / 2, -CH / 2);
          if (it.z < 0.98 || !frente) { c.fillStyle = `rgba(20,6,4,${clamp(0.62 * (1 - it.z) / 2 + (t >= LOCK && it.i !== IV ? 0.25 : 0))})`; c.beginPath(); c.roundRect(-CW / 2 + 6, -CH / 2 + 6, CW - 12, CH - 12, 26); c.fill(); }
          c.restore();
        }
      });
    } },
  /* 2 · GETÚLIO VARGAS em close, raios verde e amarelo */
  { nome: 'vargas', ini: 3.68, fim: 4.38, gancho: true, entrada: 'zoom', impactos: [3.72], cam: [[0, 0, 0, 1.0], [0.7, 0, -20, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.2, (c) => raios(c, 540, 760, '#0c6a2a', '#2fae5a', 22, -t * 0.25));
      L.camada(0.5, (c) => brilho(c, 540, 760, 640, 'rgba(255,230,90,0.6)'));
      L.camada(1, (c) => { pessoa(c, VARGAS_C, 540, 2150, 1700, { braco: SOLTO, piscar: 0, boca: 0 }, { sombra: false }); });
      L.camada(1.15, (c) => { c.save(); c.translate(478, 1205); const a = pulo(t, 3.72, 0.25); c.scale(a, a); ret(c, -330, -62, 660, 124, '#f5c518', 18, 8); txt(c, 'GETÚLIO VARGAS', 0, 4, { tam: 70, cor: '#0c3a16', max: 610 }); c.restore(); });
    } },
  /* 3 · toda noite o rádio é dele: sala, família perto do rádio; em "dele" o painel fica vermelho */
  { nome: 'radio_noite', ini: 4.38, fim: 6.58, ano: '1937', rotulo: 'TODA NOITE', impactos: [6.05], cam: [[0, -40, 0, 1.0], [2.2, 50, -30, 1.08]],
    desenhar(L, tl, t) {
      sala(L, { escuro: 0.45 });
      const v = entre(t, 6.0, 6.2);
      L.camada(1, (c) => {
        P.mesinha(c, 720, 1000, 480); P.radio(c, 720, 1000, 1.05, { p: lerp(0.3, 0.7, v), aceso: 1, verm: v, letreiro: v > 0.5 ? 'GOVERNO' : '', vibra: v, t });
        if (v > 0.3) { img(c, P.BALAO(), 720, 480, 420 * pulo(t, 6.05, 0.2), 315 * pulo(t, 6.05, 0.2)); }
        pessoa(c, FILHA, 170, 1330, 720, { piscar: piscar(t, 1), olhar: 1, braco: SOLTO }, {});
        pessoa(c, VOCE, 400, 1340, 1000, { piscar: piscar(t), olhar: 1, braco: [0.12, 0.05, ...alcance(1, 400, 1340, 1000, 600, 990)] }, {});
        if (v > 0.5) { c.fillStyle = `rgba(255,30,20,${0.12 * v})`; c.fillRect(-420, -420, 1920, 2760); }
      });
      L.camada(1.45, (c) => P.abajur(c, 1000, 1500, 1.6, 1), { foco: 7 });
    } },
  /* 4 · Brasil, 1937: Rio ao entardecer, grua descendo */
  { nome: 'rio_1937', ini: 6.58, fim: 9.07, ano: '1937', rotulo: 'RIO DE JANEIRO', entrada: 'chicote', impactos: [7.42], cam: [[0, 0, -260, 1.0], [2.0, 0, 0, 1.05], [2.49, 0, 10, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.1, (c) => { P.ceu(c, ['#ff7a3a', '#ffb45a', '#ffe0a0'], 1000); brilho(c, 760, 760, 300, 'rgba(255,255,200,0.9)'); el(c, 760, 760, 90, 90); c.fillStyle = '#fff1b0'; c.fill(); });
      L.camada(0.3, (c) => { P.morros(c, 1000, '#3d6a4a'); c.fillStyle = '#2a6a9a'; c.fillRect(-420, 1000, 1920, 200); c.fillStyle = 'rgba(255,230,160,0.5)'; for (let i = 0; i < 8; i++) c.fillRect(560 + Math.sin(t * 2 + i) * 30, 1020 + i * 20, 400 - i * 40, 6); });
      L.camada(0.7, (c) => { const cores = ['#e8a86a', '#d88a5a', '#f0c88a', '#c96a4a', '#e8d0a0']; for (let i = 0; i < 9; i++) P.predio(c, -200 + i * 170, 1340, 150, 300 + (i * 97) % 260, cores[i % 5], { seed: i + 3, luz: 0.25 }); P.calcada(c, 1340); });
      L.camada(1, (c) => { anoGrande(c, '1937', 520, 640, 7.42, t, { tam: 260 }); });
      L.camada(1.4, (c) => { ret(c, 920, 300, 30, 1500, '#2a2a2e', 6, 6); el(c, 935, 300, 60, 40); c.fillStyle = '#ffe9a0'; c.fill(); P.ct(c, 6); }, { foco: 8 });
    } },
  /* 5 · a polícia: botas marchando, câmera no chão */
  { nome: 'botas', ini: 9.07, fim: 10.27, ano: '1937', rotulo: 'A POLÍCIA', impactos: [9.24, 9.6, 9.96], cam: [[0, -60, 0, 1.02], [1.2, 60, 0, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.3, (c) => { liso(c, '#e8dcc0'); for (let i = 0; i < 10; i++) ret(c, -300 + i * 200, 200, 90, 1100, '#fbf3de', 6, 5); P.escadaria(c, 1100, 4); });
      L.camada(0.7, (c) => { c.fillStyle = '#8a7a62'; c.fillRect(-420, 1250, 1920, 1500); for (let i = 0; i < 7; i++) P.perna(c, -120 + i * 200, 1280, 0.55, Math.max(0, Math.sin(t * 8.6 + i * Math.PI))); });
      L.camada(1, (c) => { for (let i = 0; i < 3; i++) P.perna(c, 60 + i * 330, 1420, 1.0, Math.max(0, Math.sin(t * 8.6 + i * Math.PI + 1))); });
    } },
  /* 6 · cerca o Congresso: fachada larga com fila de policiais de costas */
  { nome: 'congresso', ini: 10.27, fim: 11.33, ano: '1937', rotulo: 'O CONGRESSO', entrada: 'zoom', impactos: [10.3], cam: [[0, 40, 0, 1.0], [1.06, -40, -20, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.15, (c) => P.ceu(c, ['#6aa0d8', '#a8d0f0', '#e8f4ff'], 1100));
      L.camada(0.5, (c) => { P.palacio(c, 540, 1160, 0.92, { faixa: 'CONGRESSO' }); c.fillStyle = '#b8aa8a'; c.fillRect(-420, 1160, 1920, 1600); });
      L.camada(1, (c) => { for (let i = 0; i < 5; i++) pessoa(c, { ...POLICIA[i % 3], costas: true }, 130 + i * 205, 1350 + (i % 2) * 20, 640, { braco: SOLTO }); });
    } },
  /* 7 · e ele fecha as portas: portas batem em "portas" */
  { nome: 'portas', ini: 11.33, fim: 12.46, ano: '1937', rotulo: 'PORTAS FECHADAS', entrada: 'chicote', impactos: [11.72, 12.05], cam: [[0, 0, 40, 1.08], [0.4, 0, 0, 1.0], [1.13, 0, -10, 1.03]],
    desenhar(L, tl, t) {
      L.camada(0.5, (c) => { liso(c, '#d8c8a2'); for (const x of [-60, 1140]) ret(c, x - 80, -400, 160, 2000, '#fbf3de', 6, 6); c.fillStyle = '#b8aa8a'; c.fillRect(-420, 1300, 1920, 1500); });
      L.camada(1, (c) => { const f = clamp(Math.pow((t - 11.38) / 0.34, 2)); P.portaDupla(c, 540, 1300, 760, 960, f); if (t > 12.05) { selo(c, 540, 820, 110, -0.08, 'FECHADO', 12.05, t); } });
      L.camada(1.4, (c) => pessoa(c, { ...POLICIA[0], costas: true }, 110, 2300, 1900, { braco: SOLTO }, { sombra: false }), { foco: 9 });
    } },
  /* 8 · dias depois: calendário de 10 a 27 de novembro */
  { nome: 'dias_depois', ini: 12.46, fim: 13.41, ano: '1937', rotulo: 'DIAS DEPOIS', impactos: [13.3], cam: [[0, 0, 0, 1.0], [0.95, 0, -20, 1.07, 0.03]],
    desenhar(L, tl, t) {
      L.camada(0.2, (c) => raios(c, 540, 780, '#e8a020', '#f5c518', 20, t * 0.3));
      L.camada(1, (c) => { const D = [10, 13, 17, 20, 24, 27], k = Math.min(D.length - 1, Math.floor(clamp(tl / 0.84) * (D.length - 1))), u = clamp(tl / 0.84) * (D.length - 1) - k; P.calendario(c, 540, 820, 560, 720, D[k] + ' NOV', D[Math.min(D.length - 1, k + 1)] + ' NOV', k >= D.length - 1 ? 1 : u, '1937'); });
    } },
  /* 9 · as bandeiras dos estados: travelling pela fila de mastros */
  { nome: 'bandeiras', ini: 13.41, fim: 14.97, ano: '1937', rotulo: 'BANDEIRAS DOS ESTADOS', entrada: 'chicote', cam: [[0, -220, 0, 1.02], [1.56, 220, -20, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.15, (c) => P.ceu(c, ['#5a8ad0', '#9ac0ea', '#d8ecff'], 1200));
      L.camada(0.55, (c) => { for (let i = 0; i < 9; i++) P.bandeira(c, -260 + i * 220, 560, 170, 115, 40 + i, t + i * 0.3); c.fillStyle = '#b8aa8a'; c.fillRect(-420, 1180, 1920, 1600); });
      L.camada(1, (c) => { for (let i = 0; i < 5; i++) P.bandeira(c, -250 + i * 360, 420 + (i % 2) * 80, 300, 200, 10 + i, t + i * 0.5); });
      L.camada(1.5, (c) => { ret(c, 600, -400, 50, 2800, '#6a4a2a', 6, 6); }, { foco: 10 });
    } },
  /* 10 · vão pra fogueira: bandeiras caindo na pira */
  { nome: 'fogueira', ini: 14.97, fim: 15.71, ano: '27 NOV 1937', rotulo: 'FOGUEIRA', entrada: 'flashQuente', impactos: [15.0], cam: [[0, 0, -30, 1.06], [0.74, 0, 0, 1.0]],
    desenhar(L, tl, t) {
      L.camada(0.2, (c) => { P.ceu(c, ['#1a0a20', '#4a1a20', '#8a2a14'], 1100); });
      L.camada(0.6, (c) => { c.fillStyle = '#3a1a10'; c.fillRect(-420, 1200, 1920, 1600); for (let i = 0; i < 8; i++) pessoa(c, { ...POLICIA[i % 3], costas: true }, -100 + i * 180, 1260, 420, { braco: SOLTO }); });
      L.camada(1, (c) => { P.fogo(c, 540, 1300, 1.25, t, 1); P.faiscas(c, 540, 1100, 700, t);
        for (let i = 0; i < 4; i++) { const u = clamp((tl - i * 0.12) / 0.6); if (u <= 0) continue; c.save(); c.translate(lerp(160 + i * 260, 540, u), lerp(380, 1080, u * u)); c.rotate(u * (i % 2 ? 2 : -2)); c.globalAlpha = 1 - clamp((u - 0.85) / 0.15); c.drawImage(P.BANDEIRA(20 + i), -120, -80, 240, 160); c.strokeStyle = TINTA; c.lineWidth = 5; c.strokeRect(-120, -80, 240, 160); c.restore(); } });
    } },
  /* 11 · em 1938: mapa do Brasil, rádios acendendo pelo país */
  { nome: 'mapa_1938', ini: 15.71, fim: 17.89, ano: '1938', rotulo: 'O PAÍS INTEIRO', entrada: 'zoom', impactos: [15.97], cam: [[0, 0, 20, 1.0], [2.18, 0, -10, 1.07]],
    desenhar(L, tl, t) {
      L.camada(0.2, (c) => raios(c, 540, 800, '#1a4a9a', '#2a62b8', 24, t * 0.2));
      L.camada(0.7, (c) => { P.mapaBrasil(c, 540, 800, 0.95, '#2fae5a'); });
      L.camada(1, (c) => {
        const pts = [[-43.2, -22.9], [-46.6, -23.5], [-38.5, -12.9], [-34.9, -8.0], [-60, -3.1], [-49.3, -25.4], [-51.2, -30], [-47.9, -15.8], [-38.5, -3.7], [-56, -15.6], [-67.8, -9.9], [-48.5, -1.4]];
        pts.forEach(([lo, la], i) => { const [x, y] = P.noMapa(540, 800, 0.95, lo, la); const a = pulo(t, 17.59 + i * 0.025, 0.2); if (a <= 0) return; c.save(); c.translate(x, y); c.scale(a * 0.18, a * 0.18); P.radio(c, 0, 0, 1, { aceso: 1, p: 0.6 }); c.restore(); });
        anoGrande(c, '1938', 540, 560, 15.97, t, { tam: 240 });
      });
    } },
  /* 12 · toda rádio é obrigada: fachada cheia de janelas com rádio; em "obrigada" todos viram ao mesmo tempo */
  { nome: 'janelas', ini: 17.89, fim: 19.35, ano: '1938', rotulo: 'OBRIGATÓRIO', entrada: 'chicote', impactos: [18.79], cam: [[0, 0, 60, 1.0], [1.46, 0, -40, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.2, (c) => P.ceu(c, ['#1a1440', '#2a2a6a', '#3a3a7a'], 1500));
      L.camada(1, (c) => {
        ret(c, 20, 330, 1040, 1100, '#c9845a', 6, 8);
        const v = entre(t, 18.78, 18.88);
        for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const x = 190 + i * 340, y = 470 + j * 250; ret(c, x - 130, y - 100, 260, 200, '#ffd86a', 6, 6); c.save(); c.beginPath(); c.rect(x - 130, y - 100, 260, 200); c.clip(); P.radio(c, x, y + 95, 0.36, { aceso: 1, p: lerp(0.15 + ((i * 4 + j) * 0.137) % 0.7, 0.62, v), verm: v }); c.restore(); ret(c, x - 140, y + 96, 280, 20, '#8a5a32', 4, 5); }
        if (t > 18.79) selo(c, 540, 900, 120, -0.06, 'OBRIGADA', 18.79, t);
      });
    } },
  /* 13 · tocar o mesmo programa: três rádios diferentes, o mesmo balão */
  { nome: 'mesmo_programa', ini: 19.35, fim: 21.14, ano: '1938', rotulo: 'O MESMO PROGRAMA', impactos: [19.9], cam: [[0, 120, 0, 1.06], [1.79, -60, 0, 1.0]],
    desenhar(L, tl, t) {
      L.camada(0.3, (c) => { liso(c, '#e8c48a'); for (let i = 0; i < 4; i++) ret(c, -420 + i * 520, 300, 30, 1200, '#b8864a', 0, 0); });
      L.camada(0.7, (c) => { ret(c, -420, 1080, 1920, 50, '#6a3a1e', 0, 6); ret(c, -420, 1130, 1920, 1600, '#7a4422', 0, 0); });
      L.camada(1, (c) => { const X = [-60, 540, 1140]; X.forEach((x, i) => { P.radio(c, x, 1090, 0.8 + (i === 1) * 0.15, { aceso: 1, p: 0.62, verm: 0.4 }); const a = pulo(t, 19.88 + i * 0.12, 0.25); if (a > 0) img(c, P.BALAO(), x, 520 - (i === 1) * 30, 360 * a, 270 * a); }); });
    } },
  /* 14 · a Hora do Brasil: letreiro aceso e OBRIGATÓRIO */
  { nome: 'hora_do_brasil', ini: 21.14, fim: 22.28, ano: '1938', rotulo: 'HORA DO BRASIL', entrada: 'zoom', impactos: [21.17, 21.6], cam: [[0, 0, 0, 1.0], [1.14, 0, -10, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.2, (c) => raios(c, 540, 780, '#0c6a2a', '#1a8a3a', 24, t * 0.3));
      L.camada(1, (c) => { P.letreiro(c, 540, 760, 900, 460, ['HORA', 'DO BRASIL'], { acende: clamp(tl / 0.35), t, cor2: '#f5c518' }); selo(c, 540, 1110, 80, -0.05, 'OBRIGATÓRIO', 21.6, t); });
    } },
  /* 15 · você liga o rádio pra ouvir samba */
  { nome: 'liga_samba', ini: 22.28, fim: 24.12, ano: '1938', rotulo: 'SÁBADO À NOITE', entrada: 'chicote', impactos: [23.6], cam: [[0, 60, 0, 1.03], [1.84, -40, -20, 1.08]],
    desenhar(L, tl, t) {
      sala(L, { escuro: 0.2 });
      L.camada(1, (c) => {
        const liga = entre(t, 22.58, 22.75), dança = t > 23.6 ? Math.sin(t * 9) : 0;
        P.mesinha(c, 730, 1010, 480); P.radio(c, 730, 1010, 1.05, { p: 0.25, aceso: liga, t, vibra: t > 23.6 ? 0.6 : 0 });
        if (t > 23.6) for (let i = 0; i < 4; i++) { const u = ((t - 23.6) * 0.9 + i * 0.25) % 1; img(c, P.NOTAS(), 730 + Math.sin(u * 6 + i) * 120 + (i - 1.5) * 60, 460 - u * 220, 150, 150, Math.sin(t * 4 + i) * 0.3, 1 - u * 0.6); }
        const br = t < 23.4 ? [0.12, 0.05, ...alcance(1, 380, 1340, 1050, 610, 1000)] : [-0.2 - 0.3 * dança, 1.9, -0.25 + 0.3 * dança, 1.9];
        pessoa(c, { ...VOCE, humor: t > 23.5 ? 'alegre' : 'neutra' }, 380 + dança * 12, 1340, 1050, { piscar: piscar(t), olhar: 0.8, braco: br, frente: false });
      });
      L.camada(1.5, (c) => P.poltrona(c, -40, 1800, 1.4, '#8a2a22'), { foco: 9 });
    } },
  /* 16 · entra o discurso do governo: o balão empurra as notas */
  { nome: 'discurso', ini: 24.12, fim: 25.81, ano: '1938', rotulo: 'DISCURSO DO GOVERNO', entrada: 'flash', impactos: [24.5], cam: [[0, 0, 40, 1.08], [1.69, 0, 0, 1.0, -0.02]],
    desenhar(L, tl, t) {
      L.camada(0.3, (c) => { P.parede(c, 1250, 0.2); P.piso(c, 1250, '#8a5a32', 0.15); });
      L.camada(1, (c) => {
        P.mesinha(c, 540, 1260, 620); P.radio(c, 540, 1260, 1.45, { p: 0.25, aceso: 1, verm: entre(t, 24.45, 24.6), letreiro: t > 24.5 ? 'GOVERNO' : '', vibra: 1, t });
        for (let i = 0; i < 3; i++) { const u = clamp((t - 24.4) / 0.5); img(c, P.NOTAS(), 300 + i * 220 + u * (i - 1) * 500, 420 + u * u * 900, 140, 140, u * 3, 1 - u); }
        const a = pulo(t, 24.5, 0.3); if (a > 0) img(c, P.BALAO(), 540, 600, 540 * a, 405 * a, Math.sin(t * 6) * 0.03);
      });
    } },
  /* 17 · você troca de estação: mão no botão, ponteiro corre */
  { nome: 'troca_estacao', ini: 25.81, fim: 27.34, ano: '1938', rotulo: 'OUTRA ESTAÇÃO', entrada: 'chicote', cam: [[0, 0, 0, 1.0], [1.53, 30, 0, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.4, (c) => { liso(c, '#7a3e1a'); for (let i = 0; i < 12; i++) ret(c, -420 + i * 170, -420, 12, 2800, '#6a3414', 0, 0); });
      L.camada(1, (c) => {
        const p = lerp(0.25, 0.85, ease((t - 26.1) / 1.0));
        P.radio(c, 470, 1900, 3.2, { p, aceso: 1, t, letreiro: '' });
        const ang = (t - 26.1) * 2.2; c.save(); c.translate(860, 1150); c.rotate(ang); el(c, 0, 0, 150, 150); c.fillStyle = '#3a1e0c'; c.fill(); P.ct(c, 8); for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); ret(c, 130, -10, 40, 20, '#2a1408', 4, 3); } ret(c, -14, -140, 28, 80, '#d4a43a', 6, 4); c.restore();
        P.mao(c, 900, 1260, 1.1, -0.3 + Math.sin(ang) * 0.1, VOCE.pele);
      });
    } },
  /* 18 · mesmo discurso: por cima do ombro, câmera inclinada */
  { nome: 'mesmo_discurso', ini: 27.34, fim: 28.47, ano: '1938', rotulo: 'MESMO DISCURSO', impactos: [27.76], cam: [[0, 0, 0, 1.02, 0.0], [1.13, 0, -20, 1.07, 0.05]],
    desenhar(L, tl, t) {
      sala(L, { escuro: 0.35, janela: false });
      L.camada(1, (c) => { P.mesinha(c, 700, 1000, 480); P.radio(c, 700, 1000, 1.0, { p: 0.85, aceso: 1, verm: 0.7, letreiro: 'GOVERNO', vibra: 1, t }); const a = pulo(t, 27.76, 0.25); if (a > 0) img(c, P.BALAO(), 640, 560, 400 * a, 300 * a); });
      L.camada(1.35, (c) => pessoa(c, { ...VOCE, costas: true }, 260, 2420, 2000, { braco: SOLTO }, { sombra: false }), { foco: 6 });
    } },
  /* 19 · apelido "fala sozinho": o avô cochila, o rádio segue falando */
  { nome: 'fala_sozinho', ini: 28.47, fim: 31.57, ano: '1938', rotulo: 'O APELIDO', entrada: 'zoom', impactos: [30.31], cam: [[0, -60, 0, 1.0], [3.1, 40, -30, 1.07]],
    desenhar(L, tl, t) {
      sala(L, { escuro: 0.4 });
      L.camada(1, (c) => {
        P.poltrona(c, 330, 1330, 1.1, '#8a2a22');
        pessoa(c, { ...AVO, sentado: true, humor: 'neutra' }, 330, 1180, 860, { piscar: 1, braco: [0.25, 0.4, 0.25, 0.4] }, { sombra: false });
        const z = (t * 0.8) % 1; txt(c, 'Z', 430 + z * 80, 420 - z * 120, { tam: 60 + z * 30, cor: '#fff', borda: 10 }); txt(c, 'z', 400 + ((z + 0.5) % 1) * 80, 470 - ((z + 0.5) % 1) * 120, { tam: 44, cor: '#fff', borda: 8 });
        P.mesinha(c, 800, 1040, 380); P.radio(c, 800, 1040, 0.85, { p: 0.6, aceso: 1, vibra: 1, t, letreiro: 'BLÁ BLÁ' });
        img(c, P.BALAO(), 760, 480, 360, 270, Math.sin(t * 5) * 0.04);
        if (t > 30.3) { c.save(); c.translate(560, 1180); const a = pulo(t, 30.31, 0.25); c.scale(a, a); c.rotate(-0.04); ret(c, -380, -80, 760, 160, '#f5c518', 20, 8); txt(c, '"FALA SOZINHO"', 0, 4, { tam: 84, cor: '#c01a12', max: 720 }); c.restore(); }
      });
    } },
  /* 20 · em 1939 nasce o DIP: as letras descem na fachada */
  { nome: 'dip_nasce', ini: 31.57, fim: 33.75, ano: '1939', rotulo: 'NASCE O DIP', entrada: 'chicote', impactos: [31.83, 33.42], cam: [[0, 0, -120, 1.0], [2.18, 0, 20, 1.05]],
    desenhar(L, tl, t) {
      L.camada(0.15, (c) => P.ceu(c, ['#8ab8e0', '#c0dcf0', '#eef6ff'], 1200));
      L.camada(0.5, (c) => { P.predio(c, -380, 1300, 300, 700, '#b89a7a', { seed: 2 }); P.predio(c, 1040, 1300, 340, 800, '#a88a6a', { seed: 4 }); P.calcada(c, 1300); });
      L.camada(1, (c) => {
        P.fachada(c, 540, 1300, 860, 980, { cor: '#e0d0aa', placa2: 'DEPARTAMENTO DE IMPRENSA E PROPAGANDA', placa: '', luz: 0.4 });
        const u = ease((t - 32.4) / 1.0); const y = lerp(-200, 470, u);
        if (t > 33.42) { ret(c, 150, 400, 780, 170, '#1a1a1a', 10, 7); txt(c, 'DIP', 540, 485, { tam: 150, cor: '#f5c518' }); }
        else { c.strokeStyle = '#3a3a3a'; c.lineWidth = 6; c.beginPath(); c.moveTo(400, -400); c.lineTo(400, y - 80); c.moveTo(680, -400); c.lineTo(680, y - 80); c.stroke(); ret(c, 150, y - 85, 780, 170, '#1a1a1a', 10, 7); txt(c, 'DIP', 540, y, { tam: 150, cor: '#f5c518' }); }
        anoGrande(c, '1939', 540, 1180, 31.83, t, { tam: 150 });
      });
    } },
  /* 21 · manda na imprensa: o homem do DIP e as pilhas de jornal */
  { nome: 'imprensa', ini: 33.75, fim: 35.58, ano: '1939', rotulo: 'MANDA NA IMPRENSA', impactos: [34.84], cam: [[0, 0, 0, 1.06], [1.83, 0, -20, 1.0]],
    desenhar(L, tl, t) {
      L.camada(0.3, (c) => { liso(c, '#4a5a4a'); img(c, P.RETRATO(), 540, 560, 330, 440); });
      L.camada(1, (c) => {
        pessoa(c, CENSOR, 540, 1700, 1250, { piscar: piscar(t, 2), braco: [-0.5, 1.5, -0.5, 1.5], frente: true });
        P.mesaEscritorio(c, 540, 1140, 1000);
        for (let k = 0; k < 2; k++) { const a = pulo(t, 34.84 + k * 0.1, 0.18); if (a <= 0) continue; for (let i = 0; i < 4; i++) { c.save(); c.translate(250 + k * 580, 1140 - i * 34 - (1 - a) * 300); c.rotate((i - 1.5) * 0.04); ret(c, -150, -30, 300, 34, '#f2ead6', 4, 4); c.fillStyle = '#5a5650'; c.fillRect(-120, -18, 200, 8); c.restore(); } }
      });
    } },
  /* 22 · e na propaganda: cartazes colados na parede */
  { nome: 'propaganda', ini: 35.58, fim: 36.35, ano: '1939', rotulo: 'PROPAGANDA', entrada: 'chicote', impactos: [35.62, 35.9, 36.16], cam: [[0, -40, 0, 1.0], [0.77, 40, 0, 1.05]],
    desenhar(L, tl, t) {
      L.camada(0.4, (c) => { liso(c, '#b8a07a'); for (let i = 0; i < 30; i++) ret(c, -420 + (i % 6) * 320 + (Math.floor(i / 6) % 2) * 160, -420 + Math.floor(i / 6) * 120, 300, 100, null, 0, 2); });
      L.camada(1, (c) => { [[250, 760, -0.05, 35.62], [820, 700, 0.04, 35.9], [540, 860, 0.0, 36.16]].forEach(([x, y, r, t0]) => { const a = pulo(t, t0, 0.15); if (a > 0) img(c, P.CARTAZ(), x, y, 430 * a, 616 * a, r); }); });
    } },
  /* 23 · antes de você ler o jornal: a mão do censor puxa o jornal */
  { nome: 'jornal_puxado', ini: 36.35, fim: 37.95, ano: '1939', rotulo: 'ANTES DE VOCÊ', impactos: [37.3], cam: [[0, 0, 0, 1.0], [1.6, -30, -20, 1.07]],
    desenhar(L, tl, t) {
      L.camada(0.4, (c) => { P.parede(c, 1250, 0.1); P.piso(c, 1250, '#8a5a32'); });
      L.camada(1, (c) => {
        const u = ease((t - 37.28) / 0.35);
        pessoa(c, { ...VOCE, humor: u > 0.3 ? 'preocupada' : 'neutra' }, 360, 1360, 1060, { piscar: piscar(t), olhar: 1, braco: [0.12, 0.05, ...alcance(1, 360, 1360, 1060, 660 + u * 300, 900 - u * 200)] });
        img(c, P.JORNAL({ manchete: 'NOTÍCIAS DO DIA' }), 720 + u * 420, 860 - u * 200, 360, 480, 0.06 + u * 0.4);
        if (u > 0) { c.save(); c.translate(1000 + u * 340, 700 - u * 200); c.rotate(-1.2); ret(c, -60, 0, 120, 700, '#4a4e58', 30, 6); c.restore(); }
      });
    } },
  /* 24 · o censor lê primeiro (e corta) */
  { nome: 'censor_le', ini: 37.95, fim: 39.31, ano: '1939', rotulo: 'O CENSOR LÊ PRIMEIRO', entrada: 'zoom', impactos: [38.75], cam: [[0, 0, -20, 1.0], [1.36, 0, 10, 1.07]],
    desenhar(L, tl, t) {
      L.camada(0.3, (c) => { liso(c, '#3a4a3a'); P.luzCone(c, 540, -100, 1400, 1700, 'rgba(255,230,150,0.35)'); });
      L.camada(1, (c) => {
        pessoa(c, { ...CENSOR, humor: 'brava' }, 540, 1760, 1500, { piscar: 0, olhar: Math.sin(t * 3) * 0.6, braco: [-0.6, 1.7, -0.6, 1.7], frente: true });
        const corte = clamp((t - 38.6) / 0.6);
        img(c, P.JORNAL({ manchete: 'GOVERNO FECHA O CONGRESSO', recorte: corte }), 540, 1050, 520, 693, 0);
        P.tesoura(c, 330 + corte * 420, 905, 1.1, 0.25 + 0.2 * Math.abs(Math.sin(t * 14)), 0);
      });
    } },
  /* 25 · música, filme, teatro: mesa vista de cima, cada coisa entra na palavra */
  { nome: 'mesa_cima', ini: 39.31, fim: 41.27, ano: '1939', rotulo: 'TUDO PASSA POR ELE', entrada: 'chicoteV', impactos: [39.33, 40.17, 40.5], cam: [[0, 0, 0, 1.0, 0], [1.96, 0, 0, 1.08, 0.04]],
    desenhar(L, tl, t) {
      L.camada(0.6, (c) => { liso(c, '#7a4422'); c.strokeStyle = 'rgba(40,20,8,0.35)'; c.lineWidth = 5; for (let i = 0; i < 30; i++) { c.beginPath(); c.moveTo(-420, -420 + i * 110); c.bezierCurveTo(200, -380 + i * 110, 800, -460 + i * 110, 1500, -400 + i * 110); c.stroke(); } });
      L.camada(1, (c) => {
        img(c, P.JORNAL({ manchete: 'SAMBA NOVO' }), 820, 1180, 380, 506, 0.3);
        const ent = (t0, x0, y0, x, y) => { const u = saida((t - t0) / 0.22); return [lerp(x0, x, u), lerp(y0, y, u), u]; };
        let [x, y] = ent(39.33, -400, 600, 330, 600); P.disco(c, x, y, 230, t * 2);
        [x, y] = ent(40.16, 1500, 700, 780, 640); P.rolo(c, x, y, 150, t);
        [x, y] = ent(40.49, 540, 2300, 520, 1060); P.mascara(c, x, y, 1.6, -0.15);
        txt(c, t > 39.33 ? 'MÚSICA' : '', 330, 870, { tam: 64, cor: '#fff', borda: 12 }); txt(c, t > 40.16 ? 'FILME' : '', 780, 870, { tam: 64, cor: '#fff', borda: 12 }); txt(c, t > 40.49 ? 'TEATRO' : '', 520, 1290, { tam: 64, cor: '#fff', borda: 12 });
      });
    } },
  /* 26 · tudo passa pela mesa dele: carimbo bate em "mesa" */
  { nome: 'carimbo', ini: 41.27, fim: 42.96, ano: '1939', rotulo: 'A MESA DELE', impactos: [42.17, 42.5], cam: [[0, 0, 0, 1.05], [0.9, 0, 0, 1.0], [1.69, 0, -20, 1.04]],
    desenhar(L, tl, t) {
      L.camada(0.3, (c) => { liso(c, '#4a5a4a'); img(c, P.RETRATO(), 820, 560, 300, 400, 0.02); });
      L.camada(1, (c) => {
        const desce = t < 42.17 ? 1 - ease((t - 41.6) / 0.57) : t < 42.5 ? 0 : clamp((t - 42.5) / 0.3) * 0.3;
        pessoa(c, CENSOR, 300, 1640, 1200, { piscar: piscar(t, 1), braco: [0.12, 0.05, ...alcance(1, 300, 1640, 1200, 640, 980 - desce * 300)] });
        P.mesaEscritorio(c, 540, 1080, 1100);
        img(c, P.JORNAL({ manchete: 'SAMBA NOVO' }), 680, 1040, 300, 120, 0.05);
        P.carimbador(c, 650, 1060 - desce * 300, 0.9);
        if (t > 42.17) { const a = pulo(t, 42.17, 0.15); img(c, P.CARIMBO(), 540, 760, 640 * a, 240 * a, -0.08); }
      });
    } },
  /* 27 · em 1940: o jornal O Estado de S. Paulo */
  { nome: 'estadao', ini: 42.96, fim: 44.56, ano: '1940', rotulo: 'SÃO PAULO', entrada: 'chicote', impactos: [43.2], cam: [[0, 0, -100, 1.0], [1.6, 0, 0, 1.05]],
    desenhar(L, tl, t) {
      L.camada(0.15, (c) => P.ceu(c, ['#9ab8d0', '#c8dae8', '#eef4f8'], 1200));
      L.camada(0.5, (c) => { P.predio(c, -400, 1320, 340, 900, '#8a8a8a', { seed: 6 }); P.predio(c, 1000, 1320, 380, 760, '#a08a7a', { seed: 9 }); P.calcada(c, 1320); });
      L.camada(1, (c) => { P.fachada(c, 540, 1320, 880, 1000, { cor: '#d8ccb8', placa: 'O ESTADO', placa2: 'DE S. PAULO', corPlaca: '#14141a', corTexto: '#fff', luz: 0.5, seed: 8 }); anoGrande(c, '1940', 540, 1160, 43.2, t, { tam: 150 }); });
    } },
  /* 28 · a polícia toma o jornal: redação, os policiais entram */
  { nome: 'toma_jornal', ini: 44.56, fim: 47.15, ano: '1940', rotulo: 'A POLÍCIA TOMA O JORNAL', entrada: 'zoom', impactos: [45.09], cam: [[0, 60, 0, 1.0], [2.59, -40, -20, 1.07]],
    desenhar(L, tl, t) {
      L.camada(0.4, (c) => { liso(c, '#c8b48a'); for (let i = 0; i < 3; i++) P.janelaNoite(c, -200 + i * 520, 400, 260, 320); c.fillStyle = 'rgba(255,240,200,0.5)'; c.fillRect(-420, -420, 1920, 2760); P.piso(c, 1200, '#6a5a4a'); });
      L.camada(1, (c) => {
        const sai = ease((t - 45.4) / 1.4), entra = ease((t - 44.6) / 0.6);
        P.mesaEscritorio(c, 360, 1060, 520); P.maquinaEscrever(c, 360, 1060, 0.9);
        pessoa(c, { ...JORNALISTA, humor: 'preocupada' }, 360 - sai * 520, 1360, 1000, { piscar: piscar(t), olhar: -1, braco: sai > 0 ? [0.3, 0.6, 0.3, 0.6] : [-0.3, 1.2, -0.3, 1.2] });
        for (let i = 0; i < 2; i++) pessoa(c, POLICIA[i], lerp(1300 + i * 200, 700 + i * 230, entra), 1350 + i * 10, 1040, { piscar: piscar(t, i), braco: i === 0 && t > 45.09 ? [0.12, 0.05, -1.6, 0.2] : SOLTO });
      });
    } },
  /* 29 · dizendo que achou armas lá dentro: caixote com "ARMAS?" */
  { nome: 'armas', ini: 47.15, fim: 48.79, ano: '1940', rotulo: 'A ACUSAÇÃO', entrada: 'chicote', impactos: [47.86], cam: [[0, 0, 0, 1.0], [1.64, -30, -20, 1.08, 0.03]],
    desenhar(L, tl, t) {
      L.camada(0.4, (c) => { liso(c, '#5a4a3a'); P.luzCone(c, 600, -200, 1200, 1700, 'rgba(255,230,160,0.3)'); P.piso(c, 1250, '#4a3a2a'); });
      L.camada(1, (c) => {
        P.caixote(c, 640, 1250, 1.1, { rotulo: t > 47.85 ? 'ARMAS?' : '' });
        const a = pulo(t, 47.86, 0.3); if (a > 0) { c.save(); c.translate(640, 520); c.scale(a, a); txt(c, '?', 0, 0, { tam: 320, cor: '#ff3a2f', borda: 24 }); c.restore(); }
      });
      L.camada(1.3, (c) => pessoa(c, POLICIA[1], 170, 1880, 1550, { braco: [0.12, 0.05, ...alcance(1, 170, 1880, 1550, 560, 980)], piscar: 0 }, { sombra: false }), { foco: 4 });
    } },
  /* 30 · o jornal só volta pros donos */
  { nome: 'volta_donos', ini: 48.79, fim: 50.68, ano: '1940 → 1945', rotulo: 'O JORNAL VOLTA', impactos: [49.55], cam: [[0, -60, 0, 1.06], [1.89, 60, 0, 1.0]],
    desenhar(L, tl, t) {
      L.camada(0.2, (c) => raios(c, 540, 700, '#e8a020', '#f5c518', 20, t * 0.2));
      L.camada(1, (c) => {
        const u = ease((t - 49.2) / 0.8);
        img(c, P.JORNAL({ nome: 'O ESTADO DE S. PAULO', manchete: 'DE VOLTA' }), 540, lerp(1700, 760, u), 520, 693, lerp(0.5, -0.04, u));
        pessoa(c, { ...JORNALISTA, humor: 'alegre' }, 200, 1380, 900, { piscar: piscar(t), braco: [-1.8, 0.6, 0.12, 0.05] });
        pessoa(c, { ...JORNALISTA, seed: 140, corRoupa: '#3a3a40', cabelo: 'repartido', corCabelo: '#6a6a66', velho: true, humor: 'alegre', bigode: 'grosso' }, 880, 1380, 920, { piscar: piscar(t, 1), braco: [0.12, 0.05, -1.8, 0.6] }, { espelho: true });
      });
    } },
  /* 31 · em 1945: contador de anos */
  { nome: 'ano_1945', ini: 50.68, fim: 52.77, ano: '1945', rotulo: 'CINCO ANOS DEPOIS', entrada: 'zoom', impactos: [51.4, 52.0], cam: [[0, 0, 0, 1.0], [2.09, 0, -20, 1.06]],
    desenhar(L, tl, t) {
      L.camada(0.25, (c) => raios(c, 540, 800, '#7a1410', '#a01c14', 24, t * 0.25));
      L.camada(1, (c) => { const k = Math.min(5, Math.floor(clamp((t - 50.7) / 1.3) * 5.99)); P.calendario(c, 540, 820, 620, 780, 1940 + k, 1940 + Math.min(5, k + 1), k >= 5 ? 1 : ((t - 50.7) / 1.3 * 6) % 1); });
    } },
  /* 32 · quem critica o governo: dois cochichando no bar, o retrato olhando */
  { nome: 'critica', ini: 52.77, fim: 54.33, ano: '1945', rotulo: 'CRITICAR O GOVERNO', entrada: 'chicote', cam: [[0, 0, 0, 1.0, 0], [1.56, -40, -20, 1.08, -0.05]],
    desenhar(L, tl, t) {
      L.camada(0.35, (c) => { liso(c, '#3a5a4a'); for (let i = 0; i < 12; i++) ret(c, -420 + i * 170, -420, 80, 2800, '#34503f', 0, 0); img(c, P.RETRATO(), 540, 560, 280, 373); P.piso(c, 1200, '#5a3a22'); });
      L.camada(1, (c) => {
        pessoa(c, { ...VOCE, humor: 'preocupada' }, 300, 1400, 1050, { piscar: piscar(t), olhar: 1, braco: [0.12, 0.05, ...alcance(1, 300, 1400, 1050, 500, 520)], boca: vozAte(t, 52.8, 54.3) * 0.4 });
        pessoa(c, { ...JORNALISTA, humor: 'preocupada' }, 790, 1400, 1050, { piscar: piscar(t, 1), olhar: -1, braco: SOLTO }, { espelho: true });
        ret(c, 300, 1080, 480, 34, '#6a3a1e', 6, 6); ret(c, 520, 1110, 40, 300, '#5a2e14', 4, 5);
      });
    } },
  /* 33 · pode ser preso: batidas na porta, sombras de quepe, luz vermelha */
  { nome: 'preso', ini: 54.33, fim: 56.09, ano: '1945', rotulo: 'POLÍCIA POLÍTICA', entrada: 'flash', impactos: [54.36, 54.62, 54.9], cam: [[0, 0, 30, 1.08], [1.76, 0, 0, 1.0]],
    desenhar(L, tl, t) {
      const vm = 0.5 + 0.5 * Math.sin(t * 7);
      L.camada(0.4, (c) => { P.parede(c, 1300, 0.55); P.piso(c, 1300, '#5a3a22', 0.5); });
      L.camada(1, (c) => {
        ret(c, 220, 330, 640, 980, '#6a3414', 8, 8); ret(c, 290, 400, 500, 420, '#f0e0b0', 6, 6);
        c.save(); c.beginPath(); c.rect(290, 400, 500, 420); c.clip(); c.fillStyle = 'rgba(20,10,30,0.85)'; for (const x of [430, 650]) { el(c, x, 620, 80, 90); c.fill(); c.beginPath(); c.moveTo(x - 110, 560); c.quadraticCurveTo(x, 470, x + 110, 560); c.closePath(); c.fill(); c.fillRect(x - 130, 700, 260, 200); } c.restore();
        ret(c, 290, 870, 500, 360, '#7a3e1a', 6, 6); el(c, 780, 900, 22, 22); c.fillStyle = '#d4a43a'; c.fill(); P.ct(c, 4);
        for (const [k, t0] of [[0, 54.36], [1, 54.62], [2, 54.9]]) if (t > t0 && t < t0 + 0.3) txt(c, 'TOC!', 160 + k * 380, 1000 - k * 60, { tam: 90, cor: '#fff', borda: 14 });
        c.fillStyle = `rgba(255,20,20,${0.18 + 0.14 * vm})`; c.fillRect(-420, -420, 1920, 2760);
      });
    } },
  /* 34 · oito anos sem eleição: urna trancada e empoeirada */
  { nome: 'sem_eleicao', ini: 56.09, fim: 57.69, ano: '1937–1945', rotulo: 'SEM ELEIÇÃO', entrada: 'chicote', impactos: [56.12, 57.13], cam: [[0, 0, 0, 1.0], [1.6, 0, -20, 1.07]],
    desenhar(L, tl, t) {
      L.camada(0.3, (c) => { liso(c, '#4a4a52'); P.luzCone(c, 540, -200, 1300, 1700, 'rgba(255,240,200,0.3)'); P.piso(c, 1300, '#3a3a40'); });
      L.camada(1, (c) => { P.urna(c, 540, 1300, 1.5, t, 1); c.save(); c.translate(540, 520); const a = pulo(t, 56.12, 0.25); c.scale(a, a); ret(c, -300, -100, 600, 200, '#c0231b', 20, 8); txt(c, '8 ANOS', 0, 6, { tam: 130, cor: '#fff' }); c.restore(); });
    } },
  /* 35 · em 1945 os militares: escadaria do palácio */
  { nome: 'militares', ini: 57.69, fim: 60.18, ano: '1945', rotulo: 'OS MILITARES', entrada: 'zoom', impactos: [57.9, 59.63], cam: [[0, 0, 60, 1.0], [2.49, 0, -40, 1.07]],
    desenhar(L, tl, t) {
      L.camada(0.15, (c) => P.ceu(c, ['#6a7a9a', '#9aaac0', '#d0d8e4'], 1100));
      L.camada(0.5, (c) => { P.palacio(c, 540, 860, 0.7, { fecha: 1 }); P.escadaria(c, 860, 8); });
      L.camada(1, (c) => { const sobe = ease((t - 59.6) / 0.6); const X = [260, 540, 820]; X.forEach((x, i) => pessoa(c, MILITARES[i % 2], x, 1380 - sobe * 60 - (i === 1) * 20, 1000, { piscar: piscar(t, i), braco: SOLTO })); anoGrande(c, '1945', 540, 520, 57.9, t, { tam: 200 }); });
    } },
  /* 36 · tiram o Vargas do poder: ele sai do gabinete, o retrato cai */
  { nome: 'tiram_vargas', ini: 60.18, fim: 61.97, ano: '29 OUT 1945', rotulo: 'FORA DO PODER', impactos: [60.2, 61.12], cam: [[0, -40, 0, 1.04], [1.79, 40, -10, 1.0]],
    desenhar(L, tl, t) {
      L.camada(0.35, (c) => { P.parede(c, 1250, 0.1); P.piso(c, 1250, '#6a3a1e');
        const q = clamp((t - 61.08) / 0.3); c.save(); c.translate(540, 560 + q * q * 600); c.rotate(q * 0.5); c.drawImage(P.RETRATO(), -165, -220, 330, 440); c.restore(); });
      L.camada(1, (c) => {
        const sai = ease((t - 60.4) / 1.4);
        pessoa(c, MILITARES[0], 170, 1380, 1000, { piscar: piscar(t), braco: [0.12, 0.05, -1.3, 0.2] });
        pessoa(c, VARGAS_TRISTE, lerp(560, 1260, sai), 1380, 980, { piscar: piscar(t, 1), olhar: -1, braco: SOLTO });
        pessoa(c, MILITARES[1], 900, 1380, 1000, { piscar: piscar(t, 2), braco: SOLTO }, { espelho: true });
      });
    } },
  /* 37 · mas o programa ficou: a sala vazia, o rádio ainda ligado */
  { nome: 'programa_ficou', ini: 61.97, fim: 63.12, ano: '1945 → HOJE', rotulo: 'O PROGRAMA FICOU', entrada: 'chicote', impactos: [62.68], cam: [[0, 0, 0, 1.0], [1.15, 0, -20, 1.07]],
    desenhar(L, tl, t) {
      sala(L, { escuro: 0.5 });
      L.camada(1, (c) => { P.mesinha(c, 540, 1060, 560); P.radio(c, 540, 1060, 1.3, { p: 0.6, aceso: 1, t, vibra: 1, letreiro: 'AINDA NO AR' }); ondas(c, 540, 400, t, { r0: 60, passo: 70, lw: 12 }); });
    } },
  /* 38 · hoje se chama A Voz do Brasil */
  { nome: 'voz_do_brasil', ini: 63.12, fim: 65.17, ano: 'HOJE', rotulo: 'A VOZ DO BRASIL', entrada: 'zoom', impactos: [64.24], cam: [[0, 0, 0, 1.0], [2.05, 0, -20, 1.07]],
    desenhar(L, tl, t) {
      L.camada(0.2, (c) => raios(c, 540, 780, '#0c6a2a', '#1a8a3a', 24, t * 0.3));
      L.camada(1, (c) => { const v = t > 64.24; c.save(); c.translate(540, 780); const s = v ? 1 + 0.12 * Math.sin(clamp((t - 64.24) / 0.2) * Math.PI) : 1; c.scale(s, s); P.letreiro(c, 0, 0, 920, 480, v ? ['A VOZ', 'DO BRASIL'] : ['HORA', 'DO BRASIL'], { acende: 1, t, cor2: '#f5c518' }); c.restore();
        if (!v) { c.globalAlpha = clamp((t - 63.6) / 0.6); txt(c, '1938', 540, 1160, { tam: 90, cor: '#fff', borda: 12 }); c.globalAlpha = 1; } else selo(c, 540, 1150, 90, -0.04, 'HOJE', 64.24, t, '#0c6a2a'); });
    } },
  /* 39 · as rádios ainda são obrigadas a tocar: rádio de carro, celular e torres */
  { nome: 'radios_hoje', ini: 65.17, fim: 68.06, ano: 'HOJE', rotulo: 'AINDA OBRIGATÓRIO', entrada: 'chicote', impactos: [66.57], cam: [[0, -80, 0, 1.0], [2.89, 60, -30, 1.07]],
    desenhar(L, tl, t) {
      L.camada(0.15, (c) => { P.ceu(c, ['#1a1440', '#3a2a6a', '#7a4a8a'], 1100); });
      L.camada(0.45, (c) => { for (let i = 0; i < 4; i++) P.antena(c, -150 + i * 420, 1100, 520 + (i % 2) * 120, t + i * 0.3); for (let i = 0; i < 10; i++) P.predio(c, -400 + i * 200, 1150, 180, 200 + (i * 73) % 240, '#2a2440', { seed: i, luz: 0.5, telhado: 0, janelaCor: '#3a3460' }); });
      L.camada(1, (c) => { P.radioModerno(c, 480, 960, 820, 300, 'A VOZ DO BRASIL', t); P.celular(c, 860, 700, 0.75, 'A VOZ DO BRASIL', t); selo(c, 470, 1220, 80, -0.05, 'OBRIGADAS', 66.57, t); });
    } },
  /* 40 · você sobreviveria? close com luz vermelha */
  { nome: 'sobreviveria', ini: 68.06, fim: 70.56, ano: 'E VOCÊ?', rotulo: 'SOBREVIVERIA?', entrada: 'zoom', impactos: [68.45], cam: [[0, 0, 0, 1.0], [2.5, 0, -30, 1.08]],
    desenhar(L, tl, t) {
      const vm = 0.5 + 0.5 * Math.sin(t * 4);
      L.camada(0.3, (c) => { raios(c, 540, 700, '#3a0a08', '#5a1410', 22, t * 0.1); img(c, P.RETRATO(), 860, 520, 240, 320, 0.05); });
      L.camada(1, (c) => { pessoa(c, { ...VOCE, humor: 'preocupada' }, 500, 2250, 1750, { piscar: piscar(t), olhar: 0, suor: t, braco: SOLTO }, { sombra: false }); c.fillStyle = `rgba(255,20,20,${0.12 + 0.1 * vm})`; c.fillRect(-420, -420, 1920, 2760); });
    } },
  /* 41 · CTA: segue pra ver o próximo (o texto, a seta e o botão vêm do m2d.cta) */
  { nome: 'cta', ini: 70.56, fim: 73.75, ano: '', rotulo: 'SEGUE O PERFIL', entrada: 'flash', cam: [[0, 0, 0, 1.0], [3.1, 0, -20, 1.05]],
    desenhar(L, tl, t) {
      L.camada(0.25, (c) => raios(c, 540, 900, '#7a1410', '#a01c14', 26, t * 0.2));
      L.camada(1, (c) => pessoa(c, { ...VOCE, humor: 'alegre' }, 860, 1880, 1300, { piscar: piscar(t), olhar: -1, braco: [0.12, 0.05, ...alcance(1, 860, 1880, 1300, 760, 1000)], frente: true }));
    } },
];
