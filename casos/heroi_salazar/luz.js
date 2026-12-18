/* Motor de luz do caso: renderer físico (sombras macias, ACES), pós-processo (oclusão GTAO, bloom, vinheta, grão)
   e legenda por cima. Cada plano exporta { ini, fim, montar() -> { scene, camera, mover(cam, tl, t) } } com tempo do roteiro.
   A página define window.frame(t) e window.READY. t é o tempo local do trecho; o tempo do roteiro é ini + t. */
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { carregarFonte } from '../../nucleo/legenda.js';
import { FONTE, FONTE2 } from './estilo.js';
import { PALAVRAS } from './narracao.js';
import { blocosLegenda, desenharLegenda, desenharTarja } from './legenda.js';
import { ROTULOS, TRANSICAO, DUR_TRANS, IMPACTOS, INCLINA, PALCO, PALCO_PLANO } from './ritmo.js';
import { MEDIDAS } from './medidas.js';

/* lente em mm (full frame, lado maior 36 mm na vertical) -> campo de visão vertical */
export const lente = (mm) => 2 * Math.atan(18 / mm) * 180 / Math.PI;
export const suave = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

const VinhetaGrao = {
  uniforms: { tDiffuse: { value: null }, forca: { value: 0.55 }, grao: { value: 0.035 }, semente: { value: 0 }, aspecto: { value: 9 / 16 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float forca, grao, semente, aspecto; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + semente) * 43758.5453); }
    void main(){ vec4 c = texture2D(tDiffuse, vUv); vec2 d = (vUv - 0.5) * vec2(aspecto, 1.0) * 1.6;
      float v = 1.0 - forca * smoothstep(0.35, 1.05, length(d)); c.rgb *= v;
      float n = (h(vUv * 1000.0) - 0.5) * grao; c.rgb += n * (0.3 + c.rgb); gl_FragColor = c; }`,
};

/* Cada plano é montado só quando o tempo chega nele (cenas ficam em cache dentro dos módulos);
   o pós-processo do plano anterior é descartado para caber os 37 planos na memória da placa. */
export async function iniciar(planos, { inicio = 0 } = {}) {
  await carregarFonte(FONTE.nome, FONTE.url, FONTE.peso); await carregarFonte(FONTE2.nome, FONTE2.url, FONTE2.peso);
  const P = new URLSearchParams(location.search); const W = +(P.get('w') || 1080), H = +(P.get('h') || 1920);
  if (P.get('inicio')) inicio = +P.get('inicio');
  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(1); renderer.setSize(W, H);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const out = document.createElement('canvas'); out.width = W; out.height = H; document.body.appendChild(out); const ctx = out.getContext('2d');
  const k = W / 1080;
  let atual = null;
  const montar = async (p) => {
    if (atual && atual.p === p) return atual;
    if (atual) { atual.comp.renderTarget1.dispose(); atual.comp.renderTarget2.dispose(); atual.comp.passes.forEach(x => x.dispose && x.dispose()); }
    const m = await p.montar({ renderer, W, H });
    const camera = m.camera || new THREE.PerspectiveCamera(50, W / H, 0.05, 400); camera.aspect = W / H; camera.updateProjectionMatrix();
    const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
    const comp = new EffectComposer(renderer, rt); comp.setPixelRatio(1); comp.setSize(W, H);
    comp.addPass(new RenderPass(m.scene, camera));
    /* rodada 4: oclusão desligada. Ela era calculada sem os recortes e pintada por cima deles:
       o fundo (cadeiras, parede) aparecia através dos personagens. */
    if (m.ao !== false && m.aoForcado) {
      const ao = new GTAOPass(m.scene, camera, W, H);
      ao.updateGtaoMaterial({ radius: m.aoRaio ?? 0.5, distanceExponent: 1.5, thickness: 1.0, scale: 1.0, samples: 16 });
      ao.blendIntensity = m.ao ?? 0.85;
      /* os recortes 2D não entram no cálculo de oclusão (seriam retângulos) */
      const ov = ao.overrideVisibility.bind(ao);
      ao.overrideVisibility = () => { ov(); m.scene.traverse(o => { if (o.userData.recorte) o.visible = false; }); };
      comp.addPass(ao);
    }
    /* profundidade de campo só onde o original tem fundo borrado (ex.: mãos no P17) */
    if (m.foco) comp.addPass(new BokehPass(m.scene, camera, { focus: m.foco.distancia, aperture: m.foco.abertura, maxblur: m.foco.max ?? 0.012 }));
    /* cena por cima (nítida, com luz própria): recortes em primeiro plano que não podem entrar no desfoque */
    if (m.sobre) { const rp = new RenderPass(m.sobre, camera); rp.clear = false; rp.clearDepth = true; comp.addPass(rp); }
    const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), m.bloom?.forca ?? 0.7, m.bloom?.raio ?? 0.55, m.bloom?.limiar ?? 1.0);
    comp.addPass(bloom);
    const vg = new ShaderPass(VinhetaGrao); vg.uniforms.forca.value = m.vinheta ?? 0.55; vg.uniforms.aspecto.value = W / H; comp.addPass(vg);
    comp.addPass(new OutputPass());
    renderer.toneMappingExposure = m.exposicao ?? 1.0;
    atual = { p, ...p, ...m, camera, comp, vg, bloom };
    return atual;
  };
  const blocos = blocosLegenda(PALAVRAS);
  window.frame = async (tl) => {
    const t = inicio + tl;
    const p = await montar(planos.find(x => t >= x.ini && t < x.fim) || planos[planos.length - 1]);
    p.mover(p.camera, t - p.ini, t, p);
    /* tranco dos impactos (cai em ~0,3 s) e quadro inclinado nos planos tensos */
    let f = 0; for (const [ti, F] of IMPACTOS) if (t >= ti && t < ti + 0.4) f += F * Math.exp(-(t - ti) / 0.1);
    const giro = (INCLINA[p.n] || 0) + 0.012 * f * Math.sin(t * 61);
    if (giro) p.camera.rotateZ(giro);
    /* palco único da área segura: tudo o que é 3D encolhe 0,91 em torno de (505, 362) e sobe para y 330 */
    const pp = PALCO_PLANO[p.n] || {}, s = pp.s ?? PALCO.s, ox = (PALCO.cx - (pp.x ?? PALCO.cx) / s + 14 * f * Math.sin(t * 90)) * k, oy = (PALCO.yOrig - (pp.y ?? PALCO.yDest) / s + 10 * f * Math.cos(t * 77)) * k;
    p.camera.setViewOffset(W, H, ox, oy, W / s, H / s);
    p.camera.updateProjectionMatrix();
    p.vg.uniforms.semente.value = (t * 37.13) % 100;
    p.comp.render();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; ctx.globalAlpha = 1;
    const dt = t - p.ini, tipo = TRANSICAO[p.n];
    if (tipo && dt < DUR_TRANS && tipo !== 'flash') {
      /* chicote: o plano entra de lado com rastro; zoom: entra grande e assenta. Borrão forte no começo. */
      const u = dt / DUR_TRANS, e = (1 - u) * (1 - u);
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      for (let i = 0; i < 6; i++) {
        ctx.globalAlpha = i ? 0.22 : 1; ctx.filter = `blur(${(10 * e + 0.5) * k}px)`;
        if (tipo === 'chicote') ctx.drawImage(renderer.domElement, (W * 0.45 * e) + i * 26 * e * k, 0);
        else { const z = 1 + 0.3 * e + i * 0.02 * e; ctx.drawImage(renderer.domElement, W / 2 - W * z / 2, H * 0.45 - H * z * 0.45, W * z, H * z); }
      }
      ctx.globalAlpha = 1; ctx.filter = 'none';
    } else ctx.drawImage(renderer.domElement, 0, 0);
    if (tipo === 'flash' && dt < DUR_TRANS) { ctx.fillStyle = `rgba(255,250,240,${0.9 * (1 - dt / DUR_TRANS)})`; ctx.fillRect(0, 0, W, H); }
    ctx.save(); ctx.scale(k, k);
    if (p.depois) p.depois(ctx, t - p.ini, t);
    if (ROTULOS[p.n]) desenharTarja(ctx, t, ROTULOS[p.n]);
    if (!p.semLegenda) desenharLegenda(ctx, blocos, t, vermelha);
    ctx.restore();
    return out.toDataURL('image/jpeg', 0.93);
  };
  window.READY = true;
}

/* como no Stálin: legenda branca; vermelha só no gancho (licença do isqueiro e a multa), em "Ele anota"
   e na pergunta final. Nunca vermelha nas frases sobre as vítimas. */
const vermelha = (t) => (t >= 6.74 && t < 9.59) || (t >= 11.54 && t < 13.85) || (t >= 39.47 && t < 40.18) || t >= 64.65;

/* ---------- câmera medida ----------
   fração acumulada do movimento em u (0..1) com a taxa de cada terço medida no original */
export function acumulado(ter, u) {
  const a = ter.map(Math.abs), s = a[0] + a[1] + a[2] || 1; let c = 0;
  for (let i = 0; i < 3; i++) { const ini = i / 3, fim = (i + 1) / 3; if (u >= fim) c += a[i] / 3; else { c += a[i] * Math.max(0, u - ini); break; } }
  return c / (s / 3);
}
const _a = new THREE.Vector3(), _d = new THREE.Vector3();
/* n = número do plano no original. pos/alvo: câmera e ponto que ela mira no início. mm: lente.
   O avanço (dolly) faz o que está na distância do alvo crescer exatamente o zoom medido, com o perfil medido.
   Opções: zoom (%) e perfil ([3 taxas]) para trocar o medido quando a medida não vale (anotado no plano);
   ajuste = multiplica o zoom em escala logarítmica, calibrado medindo o nosso render; pan = usa o pan medido. */
export function camMedida(cam, tl, M, { pos, alvo, mm, zoom, perfil, ajuste = 1, pan = false, panPx, rolar = 0 }) {
  const D = M.fim - M.ini, u = Math.min(1, Math.max(0, tl / D));
  const Z = zoom ?? M.zoom, w = acumulado(perfil ?? M.zoom_ter, u);
  const s = Math.exp(Math.log(1 + Z / 100) * ajuste * w);
  _a.set(...alvo); _d.set(...pos).sub(_a); const d0 = _d.length();
  cam.position.copy(_a).addScaledVector(_d.normalize(), d0 / s);
  cam.fov = lente(mm); cam.lookAt(_a);
  if (pan || panPx) {
    const f = 960 / Math.tan(cam.fov * Math.PI / 360);
    const dx = panPx ? panPx[0] : M.dx, dy = panPx ? panPx[1] : M.dy;
    const wx = acumulado(M.dx_ter, u), wy = acumulado(M.dy_ter, u);
    cam.rotateY(Math.atan(dx * wx / f)); cam.rotateX(Math.atan(dy * wy / f));
  }
  if (rolar) cam.rotateZ(rolar);
}

/* Plano do filme com câmera medida.
   n = número do plano no original (tempos e câmera saem de MEDIDAS[n]).
   base(ctx) -> { scene, ... } (cenário em cache). cam = opções de camMedida (pos, alvo, mm, ajuste...).
   animar(b, t, tl, camera) roda depois da câmera. op.visual = ao/bloom/vinheta/foco/exposicao; op.sobre(b) = cena nítida por cima;
   op.plano = semLegenda/depois; op.mover substitui camMedida quando o plano tem movimento próprio (anotado no plano). */
export const AJUSTE = {};
export function plano(n, base, cam, animar, op = {}) {
  const M = MEDIDAS[String(n)];
  return { n, ini: M.ini, fim: M.fim, ...(op.plano || {}),
    montar(ctx) {
      const b = base(ctx);
      const camera = new THREE.PerspectiveCamera(lente(cam.mm || 35), 9 / 16, cam.perto ?? 0.05, cam.longe ?? 400);
      return { ...(b.visual || {}), ...(op.visual || {}), scene: b.scene, sobre: op.sobre ? op.sobre(b) : undefined, camera,
        mover(c, tl, t) {
          c.up.set(...(cam.up || [0, 1, 0]));
          if (op.mover) op.mover(c, tl, t, M, b); else camMedida(c, tl, M, { ...cam, ajuste: (cam.ajuste ?? 1) * (AJUSTE[n] ?? 1) });
          if (animar) animar(b, t, tl, c);
        } };
    } };
}

/* boca pela narração: abre nas palavras do intervalo */
export function bocaNarracao(t, a = -1, b = 999) {
  if (t < a || t > b) return 0;
  for (const [, i, f] of PALAVRAS) if (t >= i && t <= f) { const u = (t - i) / Math.max(0.05, f - i); return 0.25 + 0.75 * Math.abs(Math.sin(u * Math.PI * Math.max(1, Math.round((f - i) / 0.13)))); }
  return 0;
}
