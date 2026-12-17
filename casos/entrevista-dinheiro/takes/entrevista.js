/* Vídeo inteiro do caso entrevista-dinheiro numa página só (36 planos; lista em PLANO.md).
   Câmeras (papel 4): A = geral por cima do ombro da candidata; B = close do recrutador (câmera perto da candidata);
   C = close da candidata (câmera perto do recrutador). Cortes: ../narracao/cortes.json (andam junto com as falas).
   Atuação (papel 5): boca pelo volume da própria fala (boca.json); expressão por fala (tabela EXPR); reação de quem ouve (REACAO);
   gestos com causa: celular vibra (E1), currículo puxado (E3), clique da caneta (E4), tapa na mesa (E5), digitação (E6), carimbo (E7).
   Parâmetros de teste: ?plano=A|B|C fixa a câmera. Nada aqui lê a pasta da referência. */
import { THREE, aplicarEstilo, grp, clamp, lerp, ease, seg } from '../../../nucleo/core.js';
import { criarPalco } from '../../../nucleo/palco.js';
import { carregarFonte } from '../../../nucleo/legenda.js';
import * as A from '../pecas.js';
import { TOON, LEGENDA, FONTE, PALETA } from '../estilo.js';
aplicarEstilo(TOON);
await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso);
const ler = async (u) => (await fetch(u)).json();
const LEG = await ler('./legendas.json'), BOCA = await ler('./boca.json'), CORTES = await ler('../narracao/cortes.json');
const DUR = LEG.duracao; const FALAS = LEG.falas; const F = Object.fromEntries(FALAS.map(f => [f.id, f]));
const Q = new URLSearchParams(location.search); const FIXO = Q.get('plano');

const { W, H, camera, quadro, renderer } = criarPalco({ fov: 50, perto: 0.03, longe: 40 });
const cena = new THREE.Scene(); cena.background = new THREE.Color(PALETA.parede);
/* luz: teto claro + janela à esquerda */
cena.add(new THREE.HemisphereLight('#ffffff', '#8a8178', 1.5));
const sol = new THREE.DirectionalLight('#fff8ef', 1.7); sol.position.set(-1.2, 3.4, 1.8); sol.target.position.set(0, 0.6, -0.2);
sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.02;
Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 0.5, far: 8 }); cena.add(sol, sol.target);
cena.add(new THREE.AmbientLight('#ffffff', 0.35));

A.sala(cena);
const POS_R = [-0.66, 0, -0.1], POS_C = [0.64, 0, -0.05];
A.mesa(cena);
A.cadeiraGiratoria(cena, [POS_R[0] - 0.04, 0, POS_R[2]], Math.PI / 2);
A.poltronaMadeira(cena, [POS_C[0] + 0.06, 0, POS_C[2]], -Math.PI / 2);
const TAMPO = 0.74;
A.monitor(cena, [-0.12, TAMPO, -0.48], 0);
const tec = A.teclado(cena, [-0.36, TAMPO, -0.2], -Math.PI / 2);
A.caneca(cena, [0.3, TAMPO, -0.5]);
A.pastaAmarela(cena, [0.0, TAMPO + 0.008, -0.15], 0.15);
A.papel(cena, [0.02, TAMPO + 0.017, -0.13], 0.05);
const cv = A.papel(cena, [0.06, TAMPO + 0.019, 0.22], Math.PI / 2 + 0.1, { curriculo: true });
const marca = A.marcaCarimbo(cena, [0, 0, 0], 0);
const cel = A.celular(cena, [0.3, TAMPO, 0.26], 0.4);
const canetaMesa = A.caneta(cena, [-0.3, TAMPO + 0.006, 0.3], 0.3);
const carimboMesa = A.carimbo(cena, [-0.3, TAMPO, -0.38]);

/* personagens */
const R = A.personagem('gato'), C = A.personagem('coelha');
R.raiz.position.set(POS_R[0], 0.515, POS_R[2]); R.raiz.rotation.y = Math.PI / 2; cena.add(R.raiz);
C.raiz.position.set(POS_C[0], 0.5, POS_C[2]); C.raiz.rotation.y = -Math.PI / 2; cena.add(C.raiz);
/* objetos que passam para a mão: filhos da pata (regra do método) */
const canetaMao = A.caneta(R.bracos[0].mao, [0.0, -0.06, 0.03], 0); canetaMao.g.rotation.set(0.2, Math.PI / 2, 1.2); canetaMao.g.visible = false;
const carimboMao = A.carimbo(R.bracos[0].mao, [0, -0.1, 0.0]); carimboMao.visible = false;

/* ---------------- expressões ---------------- */
const N = { olhos: 'abertos', preocupado: 0, tipoBoca: 'feliz' };
const EXPR = { /* expressão de quem fala, durante a fala e um pouco depois */
  F01: {}, F03: {}, F05: {}, F08: {}, F10: {}, F13: {}, F15: { preocupado: 0.75 }, F17: {}, F19: {}, F21: { preocupado: 0.5 },
  F24: { olhos: 'semi' }, F26: { preocupado: 0.8 }, F28: { olhos: 'felizes' }, F31: {}, F32: { olhos: 'felizes' }, F34: { preocupado: 0.6 },
  F36: { preocupado: 1 }, F39: { preocupado: 0.7, olhos: 'semi' }, F42: { preocupado: 1, tipoBoca: 'triste' }, F44: { preocupado: 1, olhos: 'semi', tipoBoca: 'triste' },
  F02: {}, F04: { olhos: 'semi' }, F06: {}, F07: { preocupado: 0.8 }, F09: { olhos: 'piscaD' }, F11: {}, F12: { preocupado: 0.6 }, F14: { olhos: 'semi' },
  F16: { preocupado: 0.7 }, F18: {}, F20: {}, F22: { preocupado: 0.5 }, F23: {}, F25: {}, F27: { preocupado: 0.7 }, F29: { olhos: 'felizes' },
  F30: {}, F33: {}, F35: { preocupado: 0.5 }, F37: {}, F38: {}, F40: { preocupado: 0.8 }, F41: { olhos: 'felizes' }, F43: {}, F45: { olhos: 'felizes' },
};
const REACAO = { /* expressão de quem ouve, a partir do meio da fala do outro */
  F02: { R: { preocupado: 0.3 } }, F04: { R: { preocupado: 0.4 } }, F07: { R: { preocupado: 0.5 } }, F09: { R: { preocupado: 0.4 } },
  F12: { R: { preocupado: 0.7, olhos: 'semi' } }, F14: { R: { preocupado: 0.5 } }, F16: { R: { preocupado: 0.7 } }, F18: { R: { preocupado: 0.4 } },
  F20: { R: { preocupado: 0.5 } }, F23: { R: { preocupado: 0.6 } }, F25: { R: { preocupado: 0.7 } }, F27: { R: { preocupado: 0.8 } },
  F30: { R: { preocupado: 0.8, olhos: 'semi' } }, F33: { R: { preocupado: 0.9, olhos: 'semi' } }, F35: { R: { preocupado: 0.8 } },
  F38: { R: { preocupado: 0.9 } }, F41: { R: { preocupado: 1 } }, F43: { R: { preocupado: 1, olhos: 'semi', tipoBoca: 'triste' } },
  F15: { C: { olhos: 'semi' } }, F21: { C: { olhos: 'abertos' } }, F26: { C: { preocupado: 0.6 } }, F28: { C: { olhos: 'abertos' } },
  F32: { C: { olhos: 'semi' } }, F34: { C: { olhos: 'semi' } }, F36: { C: { olhos: 'semi' } }, F42: { C: { olhos: 'semi' } },
};
function ultimaFala(quem, t, folga = 0) { let u = null; for (const f of FALAS) if (f.quem === quem && f.inicio - folga <= t) u = f; return u; }
function falaDoOutro(quem, t) { let u = null; for (const f of FALAS) if (f.quem !== quem && f.inicio + (f.fim - f.inicio) * 0.5 <= t) u = f; return u; }
function expressao(quem, t) {
  const minha = ultimaFala(quem, t, 0.08), outra = falaDoOutro(quem, t);
  if (minha && (!outra || outra.inicio < minha.inicio || t < minha.fim + 0.6)) return { ...N, ...EXPR[minha.id] };
  if (outra && REACAO[outra.id] && REACAO[outra.id][quem]) return { ...N, ...REACAO[outra.id][quem] };
  if (minha) { const e = { ...N, ...EXPR[minha.id] }; if (e.olhos === 'piscaD') e.olhos = 'abertos'; return e; }
  return { ...N };
}
const boca = (quem, t) => { const a = BOCA[quem]; const i = Math.min(a.length - 1, Math.max(0, Math.floor(t * BOCA.fps))); return a[i]; };
const falando = (quem, t) => FALAS.some(f => f.quem === quem && t >= f.inicio - 0.03 && t <= f.fim + 0.05);
function piscar(t, periodo, fase) { const x = ((t + fase) % periodo); return x < 0.07 ? x / 0.07 : x < 0.14 ? 1 - (x - 0.07) / 0.07 : 0; }
const tri = (t, a, b) => (t < a || t > b) ? 0 : Math.sin(Math.PI * (t - a) / (b - a));

/* ---------------- planos e câmera ---------------- */
const TIPOS = 'ABCACBCACBCBCACBCBCACBACBCABCBCABCAC';
const CUTS = CORTES.novo; const planoEm = t => { let i = 0; while (i + 1 < CUTS.length && t >= CUTS[i + 1]) i++; return i; };
const CAM = {
  A: { pos: [2.3, 1.6, 0.95], alvo: [-0.3, 0.95, -0.25], fov: 41 },
  B: { pos: [0.5, 1.06, 0.56], alvo: [-0.66, 0.97, -0.12], fov: 56 },
  C: { pos: [-0.5, 1.08, 0.52], alvo: [0.64, 1.04, -0.06], fov: 58 },
};
const v3 = a => new THREE.Vector3(...a);
function poeCamera(t) {
  const i = planoEm(t); const tipo = FIXO || TIPOS[i]; const c = CAM[tipo]; const t0 = CUTS[i], t1 = CUTS[i + 1] ?? DUR; const u = (t - t0) / Math.max(0.1, t1 - t0);
  let p = v3(c.pos), a = v3(c.alvo), fov = c.fov;
  if (Q.get('cam')) { const k = Q.get('cam').split(',').map(Number); p = v3(k.slice(0, 3)); a = v3(k.slice(3, 6)); fov = k[6]; }
  if (!FIXO && (i === 26 || i === 34)) { p.lerp(v3([1.55, 1.5, 1.1]), ease(u) * 0.8); fov = lerp(41, 35, ease(u)); } /* P27: aproximação lenta no silêncio; P35: aproximação para o carimbo ficar visível */
  const d = 0.004; p.x += Math.sin(t * 0.7 + i) * d; p.y += Math.sin(t * 0.53 + i * 2) * d; /* câmera na mão, bem leve */
  camera.position.copy(p); camera.lookAt(a); camera.fov = fov; camera.updateProjectionMatrix();
  return { i, tipo };
}

/* ---------------- atuação por quadro ---------------- */
function atuar(P, quem, t, plano) {
  const e = expressao(quem, t); const b = boca(quem, t); const fala = falando(quem, t);
  const pis = (e.olhos === 'abertos' || e.olhos === 'semi') ? piscar(t, quem === 'R' ? 3.3 : 3.9, quem === 'R' ? 0.8 : 2.1) : 0;
  P.rosto({ ...e, boca: fala ? b : 0, piscar: pis, olhar: e.olhar });
  /* corpo: respira, balança ao falar; nos closes vira um pouco para a câmera (trapaça de 3/4) */
  P.tronco.scale.y = 0.95 * (1 + 0.012 * Math.sin(t * 2.4 + (quem === 'R' ? 0 : 1.3)));
  const fazClose = (quem === 'R' && plano.tipo === 'B') || (quem === 'C' && plano.tipo === 'C');
  P.corpo.rotation.y = fazClose ? (quem === 'R' ? 0.22 : -0.22) : 0;
  P.cabeca.rotation.x = (fala ? -0.05 * b + 0.025 * Math.sin(t * 7.1) * b : 0) + 0.015 * Math.sin(t * 0.9);
  P.pescoco.rotation.z = 0.035 * Math.sin(t * 1.3 + (quem === 'R' ? 0 : 2)) * (fala ? 1.6 : 0.7);
  P.corpo.rotation.x = 0; P.corpo.position.set(0, 0, 0);
  for (const br of P.bracos) { br.ombro.rotation.set(0, 0, br.s * 0.35); br.mao.scale.set(1, 1, 1); }
  if (fala) { const br = P.bracos[quem === 'R' ? 1 : 0]; br.ombro.rotation.x = -0.25 - 0.35 * b; } /* pata acompanha a fala */
  for (const o of P.orelhas) { o.rotation.x = 0; o.rotation.z = 0; }
  if (quem === 'C') P.orelhas.forEach((o, k) => { o.rotation.z = (k ? -1 : 1) * (0.04 + 0.05 * Math.sin(t * 2.1 + k)) ; o.rotation.x = -0.06 * b; });
}
function gestos(t) {
  /* E1: celular vibra na mesa (8,50 a 9,20) e a candidata olha para ele */
  const vib = t >= 8.5 && t <= 9.2; cel.g.position.x = 0.3 + (vib ? Math.sin(t * 190) * 0.0025 : 0); cel.g.position.z = 0.26 + (vib ? Math.cos(t * 170) * 0.002 : 0);
  cel.acender(t >= 8.5 && t <= 10.6);
  const olha = seg(t, 8.5, 8.75) * (1 - seg(t, 9.15, 9.45));
  C.cabeca.rotation.x += 0.22 * olha; C.pescoco.rotation.y = -0.35 * olha;
  /* E3: o recrutador puxa o currículo para perto dele (15,94 a 16,54) */
  const ux = seg(t, 15.94, 16.54); cv.position.set(lerp(0.06, -0.3, ux), TAMPO + 0.019, lerp(0.22, 0.06, ux)); cv.rotation.z = lerp(Math.PI / 2 + 0.1, Math.PI / 2 - 0.05, ux);
  if (t > 15.6 && t < 16.7) { const br = R.bracos[0]; const k = tri(t, 15.6, 16.7); br.ombro.rotation.x = -1.3 * k; br.mao.scale.y = 1 + 0.6 * k; R.corpo.rotation.x = 0.18 * k; }
  /* E4: caneta na pata a partir do corte para o close (16,52) até largar antes de digitar; clique em F13 */
  const temCaneta = t >= 16.2 && t < CUTS[26]; /* larga a caneta no corte para o P27, antes de digitar */ canetaMao.g.visible = temCaneta; canetaMesa.g.visible = !temCaneta;
  if (temCaneta) { const br = R.bracos[0]; br.ombro.rotation.x = Math.min(br.ombro.rotation.x, -0.75); }
  const tc = D('F13').inicio + 0.01; canetaMao.botao.position.x = -0.07 + (t >= tc && t < tc + 0.12 ? 0.006 : 0);
  if (t >= tc - 0.25 && t < tc + 0.2) R.bracos[0].ombro.rotation.x -= 0.12 * tri(t, tc - 0.25, tc + 0.2);
  /* E5: a candidata bate a pata na mesa em "Põe o dinheiro de volta" (34,19) */
  const ts = D('F27').inicio + 0.14;
  if (t > ts - 0.35 && t < ts + 0.6) { const br = C.bracos[1]; const sobe = seg(t, ts - 0.35, ts - 0.1), bate = seg(t, ts - 0.1, ts), volta = seg(t, ts + 0.25, ts + 0.6);
    br.ombro.rotation.x = lerp(lerp(-0.3, -2.2, sobe), -1.25, bate) * (1 - volta) + (-0.3) * volta; C.corpo.rotation.x = 0.16 * (sobe * (1 - volta)); br.mao.scale.y = 1.35 * (1 - volta) + volta; }
  /* E6: o recrutador digita no silêncio (fim de F33 + 0,22 s, por 1,19 s) */
  const td = D('F33').fim + 0.22; const dig = seg(t, td - 0.3, td) * (1 - seg(t, td + 1.19, td + 1.45));
  if (dig > 0) { R.corpo.rotation.x = 0.2 * dig; R.bracos.forEach((br, k) => { br.ombro.rotation.x = -1.15 * dig - 0.08 * Math.max(0, Math.sin(t * 31 + k * 1.7)) * dig; br.mao.scale.y = 1 + 0.4 * dig; }); }
  tec.teclas.forEach((k, j) => { k.position.y = 0.021 - (dig > 0.5 && Math.sin(t * 31 + j * 2.3) > 0.85 ? 0.004 : 0); });
  /* E7: carimbo. Pega o carimbo fora de quadro (no fim do close dela, P34, antes do corte para o aberto), levanta e carimba o currículo (F44 + 1,74 s) */
  const tk = D('F44').inicio + 1.74; const temCarimbo = t >= CUTS[34] - 0.25; carimboMao.visible = temCarimbo; carimboMesa.visible = !temCarimbo;
  if (temCarimbo) { const br = R.bracos[0]; const sobe = seg(t, tk - 0.6, tk - 0.15), desce = seg(t, tk - 0.12, tk), volta = seg(t, tk + 0.35, tk + 0.8);
    br.ombro.rotation.x = lerp(lerp(-0.9, -1.85, sobe), -1.2, desce) * (1 - volta) + -0.9 * volta; br.mao.scale.y = 1.35; R.corpo.rotation.x = 0.12 + 0.1 * desce * (1 - volta); }
  marca.visible = t >= tk; marca.position.set(cv.position.x, TAMPO + 0.021, cv.position.z); marca.rotation.set(-Math.PI / 2, 0, Math.PI / 2);
}
const D = id => F[id];

/* ---------------- legenda: uma frase inteira por vez, contorno fino escuro ---------------- */
function legenda(ctx, t) {
  const f = FALAS.find((x, k) => t >= x.inicio - 0.03 && t < Math.min(x.fim + 0.35, (FALAS[k + 1]?.inicio ?? 99) - 0.03)); if (!f) return;
  const fs = Math.round(W * LEGENDA.tamanho); ctx.save(); ctx.font = `${LEGENDA.peso} ${fs}px ${LEGENDA.fonte}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const palavras = f.texto.split(' '); const linhas = []; let cur = '';
  for (const p of palavras) { const tst = cur ? cur + ' ' + p : p; if (ctx.measureText(tst).width > W * LEGENDA.maxLargura && cur) { linhas.push(cur); cur = p; } else cur = tst; }
  linhas.push(cur);
  linhas.forEach((l, k) => { const y = H * LEGENDA.altura + (k - (linhas.length - 1) / 2) * fs * 1.25;
    ctx.lineWidth = fs * LEGENDA.larguraContorno; ctx.strokeStyle = LEGENDA.contorno; ctx.lineJoin = 'round'; ctx.strokeText(l, W / 2, y); ctx.fillStyle = LEGENDA.cor; ctx.fillText(l, W / 2, y); });
  ctx.restore();
}

window.frame = (t) => {
  const plano = poeCamera(t);
  atuar(R, 'R', t, plano); atuar(C, 'C', t, plano); gestos(t);
  return quadro(cena, (ctx) => legenda(ctx, t));
};
window.DURACAO = DUR; window.READY = true;
