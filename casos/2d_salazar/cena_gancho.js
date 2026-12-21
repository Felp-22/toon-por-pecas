/* P1 roleta dos ditadores (só som de roleta, trava no quadro 139 = 4,633 s, a voz começa o nome em 4,630 s)
   e P2 o Salazar grande no gabinete. Nada desfocado na frente no gancho. */
import { W, H, camera, camada, raios, vinheta, texto, caixa, clamp, sai, suave, mola, LARANJA, FONTE, pessoa, piscar, falar } from './motor2d.js';
import { retRed, contorno, elipse, desenharPessoa } from './pessoa.js';
import { DITADORES, desenharSalazar } from './elenco.js';

export const TRAVA = 139 / 30;          /* 4,6333 s */
const N = DITADORES.length, ALVO = 11;  /* SALAZAR */
/* a roleta anda carta a carta (um tique por carta), os tiques ficam mais espaçados e o último termina na trava */
const PASSOS = 26, FIM_P = ALVO + N * 3, INI_P = FIM_P - PASSOS;
const TIQUES = (() => { const d = []; for (let k = 0; k < PASSOS; k++) d.push(Math.pow(k / (PASSOS - 1), 2.2)); const s = d.reduce((a, b) => a + 0.07 + b * 0.5, 0);
  const out = []; let t = 0.15; const esc = (TRAVA - 0.15) / s; for (let k = 0; k < PASSOS; k++) { const dur = (0.07 + d[k] * 0.5) * esc; out.push([t, dur]); t += dur; } return out; })();
export const TEMPOS_TIQUE = TIQUES.map(([t, d]) => +(t + d).toFixed(3));   /* fim de cada passo (som de tique) */
export function posRoleta(t) {
  if (t <= TIQUES[0][0]) return INI_P;
  for (let k = 0; k < PASSOS; k++) { const [a, d] = TIQUES[k]; if (t < a + d) return INI_P + k + Math.pow((t - a) / d, k < PASSOS - 4 ? 1 : 2.2); }
  return FIM_P;
}

/* carta de um ditador (420 x 600), retrato de busto */
function carta(c, i, brilho = 0) {
  const [nome, o] = DITADORES[i];
  c.fillStyle = 'rgba(0,0,0,0.35)'; retRed(c, -200, -284, 420, 600, 34); c.fill();
  retRed(c, -210, -300, 420, 600, 34); c.fillStyle = '#f4e6c8'; c.fill();
  c.save(); retRed(c, -190, -280, 380, 440, 24); c.clip();
  c.fillStyle = i === ALVO ? '#2f6a8a' : ['#7a3a2a', '#3a5a4a', '#5a4a7a', '#6a5a2a'][i % 4]; c.fillRect(-200, -290, 400, 460);
  c.save(); c.translate(-250 * 0.86, -262); c.scale(0.86, 0.86);
  if (o.desenho) o.desenho(c, { braco: [0.1, 0.03, 0.1, 0.03] }); else desenharPessoa(c, o, { braco: [0.1, 0.03, 0.1, 0.03] });
  c.restore(); c.restore();
  retRed(c, -190, -280, 380, 440, 24); contorno(c, 6);
  texto(c, nome, 0, 228, 74, i === ALVO ? '#c8202a' : '#2a1a12', { larg: 360 });
  retRed(c, -210, -300, 420, 600, 34); c.lineWidth = 10; c.strokeStyle = '#2a1408'; c.stroke();
  if (brilho > 0) { c.save(); c.globalAlpha = brilho; c.lineWidth = 18; c.strokeStyle = LARANJA; retRed(c, -222, -312, 444, 624, 40); c.stroke(); c.restore(); }
}

function p1(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.0], [TRAVA, 0, -10, 1.04], [TRAVA + 0.37, 0, -30, 1.1]], tl);
  const giro = tl * (0.35 + 1.2 * (1 - clamp(tl / TRAVA)));
  camada(c, cam, 0.15, (k) => { raios(k, 540, 980, 18, '#8a2a1a', '#a8442a', giro); vinheta(k, 0.6); });
  /* mesa de fundo do carrossel */
  camada(c, cam, 0.6, (k) => { k.fillStyle = '#4a1a10'; elipse(k, 540, 1420, 700, 130); k.fill(); k.fillStyle = 'rgba(0,0,0,0.3)'; elipse(k, 540, 1430, 560, 80); k.fill(); brilhoTrava(k, tl); });
  const p = posRoleta(tl), travou = tl >= TRAVA - 1e-6;
  const pt = travou ? FIM_P : p;
  camada(c, cam, 1, (k) => {
    const lista = [];
    for (let d = -3; d <= 3; d++) { const idx = Math.round(pt) + d, off = idx - pt; if (Math.abs(off) > 2.6) continue; lista.push([idx, off]); }
    lista.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
    for (const [idx, off] of lista) {
      const i = ((idx % N) + N) % N, a = Math.abs(off);
      const x = 540 + Math.sin(clamp(off / 2.4, -1, 1) * Math.PI / 2) * 520, y = 975 + a * a * 22;
      let s = 1.22 - a * 0.3;
      let brilho = 0;
      if (travou && Math.abs(off) < 0.01) { const e = tl - TRAVA; s = 1.22 * (1 + 0.06 * mola(e / 0.4)); brilho = 1; k.translate(0, -20 * sai(e / 0.2)); }
      k.save(); k.translate(x, y); k.scale(s, s); k.globalAlpha = 1; carta(k, i, brilho);
      if (a > 0.5) { k.fillStyle = `rgba(30,8,4,${clamp((a - 0.5) * 0.45, 0, 0.55)})`; retRed(k, -210, -300, 420, 600, 34); k.fill(); }
      k.restore();
    }
    /* ponteiro: triângulo laranja em cima da carta do meio (sem linha) */
    k.fillStyle = LARANJA; k.beginPath(); k.moveTo(505, 575); k.lineTo(575, 575); k.lineTo(540, 630); k.closePath(); k.fill(); k.lineWidth = 6; k.strokeStyle = '#2a1408'; k.stroke();
  });
}
/* na trava: explosão de luz atrás da carta (nada na frente dela) */
function brilhoTrava(k, tl) {
  if (tl < TRAVA - 1e-6) return; const e = tl - TRAVA, a = clamp(1 - e / 0.5) * 0.9 + 0.25;
  const g = k.createRadialGradient(540, 975, 50, 540, 975, 700 * (0.7 + 0.5 * sai(e / 0.3))); g.addColorStop(0, `rgba(255,236,180,${a})`); g.addColorStop(1, 'rgba(255,200,120,0)');
  k.fillStyle = g; k.fillRect(-300, 200, W + 600, 1700);
}

/* gabinete: parede verde-escura, estante, janela com Lisboa ao longe; Salazar grande, de pé atrás da mesa */
export function gabinete(k, { ano = null, folha = 0 } = {}) {
  k.fillStyle = '#2e3a2e'; k.fillRect(-300, -300, W + 600, H + 600);
  k.fillStyle = '#26301f'; for (let x = -300; x < W + 300; x += 120) k.fillRect(x, -300, 8, H + 600);
  k.fillStyle = '#4a2c18'; k.fillRect(-300, 1300, W + 600, 900);
}
function p2(c, tl, tg) {
  const cam = camera([[0, 0, 0, 1.08], [0.59, 0, -20, 1.0]], tl);
  camada(c, cam, 0.2, (k) => { raios(k, 540, 700, 16, '#1e3a5a', '#2a4e74', tl * 0.4); });
  camada(c, cam, 0.5, (k) => {
    /* bandeira lisa verde e vermelha atrás (sem brasão) */
    k.fillStyle = '#1e6a3a'; k.fillRect(120, 380, 300, 520); k.fillStyle = '#c8202a'; k.fillRect(420, 380, 520, 520); contorno(k, 0);
    k.lineWidth = 8; k.strokeStyle = '#1a0d08'; k.strokeRect(120, 380, 820, 520);
    k.fillStyle = 'rgba(0,0,0,0.25)'; k.fillRect(-300, 900, W + 600, 1200);
  });
  camada(c, cam, 1, (k) => {
    k.save(); k.translate(540 - 250 * 1.9, 640 - 175 * 1.9); k.scale(1.9, 1.9);
    desenharSalazar(k, { braco: [0.2, 0.3, 0.2, 0.3], piscar: piscar(tg, 3), olhar: 0 });
    k.restore();
  });
  /* carimbo PORTUGAL */
  const e = tl - 0.12; if (e > 0) { const s = e < 0.1 ? 1.7 - 0.7 * (e / 0.1) : 1; c.save(); c.translate(540, 1150); c.rotate(-0.1); c.scale(s, s);
    retRed(c, -300, -70, 600, 140, 18); c.fillStyle = LARANJA; c.fill(); c.lineWidth = 8; c.strokeStyle = '#1a0d08'; c.stroke();
    texto(c, 'PORTUGAL', 0, 6, 104, '#1a0d08'); c.restore(); }
}

export const planos = [
  { n: 1, ini: 0, fim: 5.0, rotulo: '', desenhar: p1 },
  { n: 2, ini: 5.0, fim: 5.59, trans: 'flash', rotulo: 'O DITADOR', desenhar: p2 },
];
