/* Montagem do caso: palco na área segura, legenda com palavras vermelhas, tarja da marca e troca de takes pelo tempo.
   Cada take é um módulo que exporta { ini, fim, montar(palco) -> { scene, camera(t), depois?(ctx, W, H, t) } } com t local. */
import { THREE, aplicarEstilo, clamp } from '../../nucleo/core.js';
import { criarPalco } from '../../nucleo/palco.js';
import { carregarFonte } from '../../nucleo/legenda.js';
import { TOON, LEG, TARJA, PALCO, VERMELHAS, FONTE, FONTE2 } from './estilo.js';
import { PALAVRAS } from './narracao.js';

export async function iniciarFilme(takes, { duracao } = {}) {
  aplicarEstilo(TOON);
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await carregarFonte(FONTE2.nome, FONTE2.url, FONTE2.peso);
  const palco = criarPalco({ fov: 40 });
  const { W, H, renderer, ctx, out } = palco;
  const k = W / 1080; /* tudo medido em 1080x1920 e escalado para prévias */
  /* matriz da área segura: escala s e desloca para o centro (cx) e para cima */
  const M = new THREE.Matrix4().set(PALCO.s, 0, 0, (PALCO.cx - 540) / 540, 0, PALCO.s, 0, PALCO.sobe / 960, 0, 0, 1, 0, 0, 0, 0, 1);
  const montados = [];
  for (const tk of takes) { const m = tk.montar({ ...palco, k }); montados.push({ ...tk, ...m }); }
  const blocos = blocosLegenda(PALAVRAS);
  window.frame = (t) => {
    const tk = montados.find(x => t >= x.ini && t < x.fim) || montados[montados.length - 1];
    const tl = t - tk.ini, cam = tk.cam || palco.camera;
    tk.camera(cam, tl);
    cam.updateProjectionMatrix(); cam.projectionMatrix.premultiply(M); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    renderer.setClearColor(tk.fundo || '#000000');
    renderer.render(tk.scene, cam); ctx.drawImage(renderer.domElement, 0, 0);
    ctx.save(); ctx.scale(k, k);
    if (tk.depois) tk.depois(ctx, 1080, 1920, tl, t);
    if (t < TARJA.ate) desenharTarja(ctx, t);
    if (!(tk.semLegenda && t >= tk.semLegenda[0] && t < tk.semLegenda[1])) desenharLegenda(ctx, blocos, t);
    ctx.restore();
    return out.toDataURL('image/jpeg', 0.92);
  };
  window.READY = true;
}

/* blocos de 1 a 3 palavras, quebrando em pontuação; até LEG.maxChars caracteres */
export function blocosLegenda(pal) {
  const out = []; let cur = null;
  for (const [w0, a, b] of pal) {
    const w = w0.toUpperCase(); const limpa = w.replace(/[.,:!?]/g, '');
    if (cur && ([...cur.w, limpa].join(' ').length > LEG.maxChars || cur.w.length >= LEG.maxPalavras)) {
      const leva = []; while (cur.w.length > 1 && LEG.ligacao.includes(cur.w[cur.w.length - 1].toLowerCase())) leva.unshift(cur.w.pop());
      out.push(cur); cur = { w: leva, a: leva.length ? cur.fimLiga : a, b };
    }
    if (!cur) cur = { w: [], a, b };
    cur.w.push(limpa + (w.endsWith('?') ? '?' : '')); cur.b = b; cur.fimLiga = a;
    if (/[.,:!?]$/.test(w0)) { out.push(cur); cur = null; }
  }
  if (cur) out.push(cur);
  for (let i = 0; i < out.length; i++) out[i].ate = i + 1 < out.length ? Math.min(out[i + 1].a, out[i].b + 0.6) : out[i].b + 0.6;
  return out;
}
export function desenharLegenda(ctx, blocos, t, vermelha = null) {
  const c = blocos.find(x => t >= x.a - 0.03 && t < x.ate); if (!c) return;
  const age = t - c.a; const pop = age < 0.09 ? 0.86 + 0.14 * clamp(age / 0.09) : 1;
  let fs = LEG.size; ctx.font = `${LEG.peso} ${fs}px ${LEG.fonte}`;
  const partes = c.w.map(w => ({ w, red: vermelha ? vermelha(c.a) : VERMELHAS.includes(w.replace(/[?]/g, '')) }));
  const esp = fs * 0.28; const medir = () => partes.reduce((s, p) => s + ctx.measureText(p.w).width, 0) + esp * (partes.length - 1);
  let L = medir(); if (L > LEG.larg) { fs = Math.floor(fs * LEG.larg / L); ctx.font = `${LEG.peso} ${fs}px ${LEG.fonte}`; L = medir(); }
  ctx.save(); ctx.translate(LEG.x, LEG.y); ctx.scale(pop, pop); ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let x = -L / 2;
  for (const p of partes) {
    ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.16; ctx.strokeStyle = '#0b0708';
    ctx.shadowColor = p.red ? 'rgba(255,40,40,.55)' : 'rgba(0,0,0,.85)'; ctx.shadowBlur = fs * 0.35; ctx.strokeText(p.w, x, 0);
    ctx.shadowBlur = 0; ctx.fillStyle = p.red ? '#ff2a2f' : '#ffffff'; ctx.fillText(p.w, x, 0);
    x += ctx.measureText(p.w).width + esp;
  }
  ctx.restore();
}
export function desenharTarja(ctx, t) {
  ctx.save(); ctx.font = `900 64px Poppins`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const x = 505; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = '#1a0304'; ctx.shadowColor = 'rgba(255,30,30,.9)'; ctx.shadowBlur = 28; ctx.strokeText(TARJA.texto, x, TARJA.y, 860);
  ctx.shadowBlur = 0; ctx.fillStyle = '#ff2b30'; ctx.fillText(TARJA.texto, x, TARJA.y, 860); ctx.restore(); /* 860 px: cabe em x 75–935 (área segura) */
}
